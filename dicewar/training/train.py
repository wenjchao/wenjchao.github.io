"""Train a graph policy with sampled opponents and masked PPO."""
import argparse
import copy
from datetime import datetime, timezone
import gzip
import hashlib
import json
from pathlib import Path
import platform
import random
import sys
import time
import uuid

import torch

import dicewars
from . import TRAINING_VERSION
from .checkpoint import load_checkpoint, save_checkpoint
from .collector import Collector, copy_weights
from .config import load_config, validate_config
from .model import GraphPolicy
from .ppo import update_policy


def engine_hash():
    return hashlib.sha256(Path(dicewars.__file__).read_bytes()).hexdigest()


class Trainer:
    """Stateful CPU trainer; checkpoints are taken only between PPO batches."""
    def __init__(self, config):
        self.config = validate_config(config)
        torch.set_num_threads(self.config["torch_threads"])
        torch.use_deterministic_algorithms(True)
        random.seed(self.config["seed"])
        torch.manual_seed(self.config["seed"])
        self.model = GraphPolicy(**self.config["model"])
        self.model.eval()
        self.optimizer = torch.optim.Adam(self.model.parameters(), lr=self.config["ppo"]["learning_rate"])
        self.collector = Collector(self.config)
        self.history = ([{"version": 0, "model": copy_weights(self.model)}]
                        if self.config["opponents"]["mode"] == "self_play" else [])
        self.update = 0

    def train_update(self):
        started = time.perf_counter()
        records, collection = self.collector.collect(self.model, self.history, self.update,
                                                    self.config["ppo"]["rollout_steps"])
        collected = time.perf_counter()
        metrics = update_policy(self.model, self.optimizer, records, self.config["ppo"])
        self.update += 1
        if (self.config["opponents"]["mode"] == "self_play"
                and self.update % self.config["self_play"]["snapshot_interval"] == 0):
            self.history.append({"version": self.update, "model": copy_weights(self.model)})
            self.history = self.history[-self.config["self_play"]["pool_size"]:]
        finished = time.perf_counter()
        metrics.update(update=self.update, collection_seconds=collected-started,
                       optimization_seconds=finished-collected,
                       total_learner_steps=self.collector.total_learner_steps,
                       total_engine_steps=self.collector.total_engine_steps,
                       total_learner_results=self.collector.total_results,
                       learner_steps=collection["learner_steps"], engine_steps=collection["engine_steps"],
                       wins=collection["wins"], losses=collection["losses"], truncated=collection["truncated"],
                       opponent_pool_versions=[item["version"] for item in self.history],
                       opponent_mode=self.config["opponents"]["mode"])
        return metrics, records, collection["outcomes"]

    def checkpoint(self):
        return {"config": copy.deepcopy(self.config), "model": copy_weights(self.model),
                "optimizer": copy.deepcopy(self.optimizer.state_dict()), "collector": self.collector.state_dict(),
                "history": copy.deepcopy(self.history), "update": self.update,
                "torch_rng": torch.get_rng_state(), "python_rng": random.getstate(),
                "engine_sha256": engine_hash(), "engine_version": dicewars.APP_VERSION,
                "python_version": platform.python_version(), "torch_version": str(torch.__version__)}

    @classmethod
    def resume(cls, data):
        required = {"optimizer", "collector", "history", "torch_rng", "python_rng", "engine_sha256",
                    "python_version", "torch_version"}
        if not required.issubset(data):
            raise ValueError("Checkpoint is usable for inference but lacks complete resume state.")
        if data["engine_sha256"] != engine_hash():
            raise ValueError("Game engine changed; exact training resume requires the original engine.")
        if data["python_version"] != platform.python_version() or data["torch_version"] != str(torch.__version__):
            raise ValueError("Exact resume requires the saved Python and Torch versions; inference remains available.")
        config = copy.deepcopy(data["config"])
        if "opponents" not in config:
            # Also support raw legacy Trainer.checkpoint() payloads.
            config["opponents"] = {"mode": "self_play"}
        result = cls(config)
        result.model.load_state_dict(data["model"], strict=True)
        result.optimizer.load_state_dict(data["optimizer"])
        result.collector = Collector.from_state_dict(result.config, data["collector"])
        result.history = copy.deepcopy(data["history"])
        result.update = data["update"]
        torch.set_rng_state(data["torch_rng"])
        random.setstate(data["python_rng"])
        return result


def _json_line(stream, data):
    stream.write(json.dumps(data, ensure_ascii=False, allow_nan=False) + "\n")
    stream.flush()


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", type=Path, help="Partial or complete training JSON configuration")
    parser.add_argument("--updates", type=int, default=10, help="Number of additional PPO updates (also when resuming)")
    parser.add_argument("--output", type=Path, help="New run directory; existing paths are never overwritten")
    parser.add_argument("--resume", type=Path, help="Resume complete state from a checkpoint into a new directory")
    args = parser.parse_args(argv)
    if args.updates < 1:
        parser.error("--updates must be positive")
    if args.config and args.resume:
        parser.error("Resume keeps its saved config; do not combine --config and --resume")
    target = args.output or Path(__file__).parent / "runs" / (datetime.now().strftime("%Y%m%d-%H%M%S") + "-" + uuid.uuid4().hex[:6])
    target = target.resolve()
    try:
        if target.exists():
            raise ValueError("Output path already exists; choose a new run directory: " + str(target))
        trainer = Trainer.resume(load_checkpoint(args.resume)) if args.resume else Trainer(load_config(args.config))
        target.mkdir(parents=True, exist_ok=False)
        (target / "config.json").write_text(json.dumps(trainer.config, ensure_ascii=False, indent=2) + "\n")
        metadata = {"training_version": TRAINING_VERSION, "started_at": datetime.now(timezone.utc).isoformat(),
                    "resume_from": str(args.resume.resolve()) if args.resume else None,
                    "starting_update": trainer.update, "requested_additional_updates": args.updates,
                    "python": sys.version, "torch": str(torch.__version__), "platform": platform.platform(),
                    "device": "cpu", "engine_version": dicewars.APP_VERSION, "engine_sha256": engine_hash(),
                    "objective": "win_probability_before_formal_game_limits",
                    "reward": {"win": 1, "loss": 0, "truncated": 0}, "gamma": 1.0,
                    "opponents": copy.deepcopy(trainer.config["opponents"])}
        (target / "manifest.json").write_text(json.dumps(metadata, ensure_ascii=False, indent=2) + "\n")
        save_checkpoint(target / "initial.pt", trainer.checkpoint())
        save_checkpoint(target / "latest.pt", trainer.checkpoint())
        if trainer.config["save_rollouts"]:
            (target / "rollouts").mkdir()
        print("訓練輸出：", target, flush=True)
        opponents = trainer.config["opponents"]
        if opponents["mode"] == "builtin":
            total_weight = sum(opponents[k + "_weight"] for k in ("original", "heuristic", "random"))
            proportions = ", ".join(f"{k}={opponents[k + '_weight']/total_weight:.1%}"
                                    for k in ("original", "heuristic", "random"))
            print("每局每個對手座位獨立抽選：" + proportions + "；整局固定。", flush=True)
        else:
            print("訓練對手：模型目前的凍結版本／歷史版本。", flush=True)
        print("以自己的決策與勝負回報學習；此次執行不代表已驗證 AI 強度。", flush=True)
        with (target / "metrics.jsonl").open("x") as metrics_file, (target / "episodes.jsonl").open("x") as episodes_file:
            for _ in range(args.updates):
                metrics, records, outcomes = trainer.train_update()
                if trainer.config["save_rollouts"]:
                    with gzip.open(target / "rollouts" / f"update-{trainer.update:06d}.jsonl.gz", "wt", encoding="utf-8") as stream:
                        for row in records:
                            _json_line(stream, row)
                save_checkpoint(target / "latest.pt", trainer.checkpoint())
                if trainer.update % trainer.config["self_play"]["snapshot_interval"] == 0:
                    save_checkpoint(target / f"model-{trainer.update:06d}.pt", trainer.checkpoint())
                _json_line(metrics_file, metrics)
                for outcome in outcomes:
                    _json_line(episodes_file, outcome)
                print(f"更新 {trainer.update}: 決策 {metrics['samples']}，引擎步數 {metrics['engine_steps']}，"
                      f"玩家結果 勝/負/超時={metrics['wins']}/{metrics['losses']}/{metrics['truncated']}，"
                      f"參數最大變化={metrics['parameter_max_change']:.6g}", flush=True)
        print("完成。模型：", target / "latest.pt", flush=True)
        return 0
    except KeyboardInterrupt:
        print("\n已停止；可從最後完成的 latest.pt 續訓：", target, file=sys.stderr)
        return 130
    except (ValueError, KeyError, OSError, RuntimeError) as error:
        parser.exit(2, f"Training error: {error}\n")


if __name__ == "__main__":
    raise SystemExit(main())
