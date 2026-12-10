"""End-to-end evidence for complete self-play checkpoints and CLI artifacts."""
import copy
import gzip
import io
import json
from contextlib import redirect_stdout, redirect_stderr
from pathlib import Path
import tempfile
import unittest

import torch

from training.checkpoint import load_checkpoint, save_checkpoint
from training.config import DEFAULT_CONFIG, load_config, validate_config
from training.train import Trainer, main


SMALL = {
    "seed": 17,
    "game": {"players": 3, "territories": 8, "max_steps": 120, "max_turns": 40},
    "model": {"hidden_size": 16, "layers": 1},
    "opponents": {"mode": "self_play"},
    "self_play": {"num_envs": 2, "pool_size": 2, "snapshot_interval": 1},
    "ppo": {"rollout_steps": 20, "minibatch_size": 10, "epochs": 2},
}


class TrainingTests(unittest.TestCase):
    def assert_tree_equal(self, left, right, path="root"):
        self.assertIs(type(left), type(right), path)
        if isinstance(left, torch.Tensor):
            self.assertTrue(torch.equal(left, right), path)
        elif isinstance(left, dict):
            self.assertEqual(set(left), set(right), path)
            for key in left:
                self.assert_tree_equal(left[key], right[key], path + "." + str(key))
        elif isinstance(left, (tuple, list)):
            self.assertEqual(len(left), len(right), path)
            for index, (a, b) in enumerate(zip(left, right)):
                self.assert_tree_equal(a, b, path + "." + str(index))
        else:
            self.assertEqual(left, right, path)

    def test_full_checkpoint_resume_matches_uninterrupted_future(self):
        trainer = Trainer(SMALL)
        trainer.train_update()
        initial = trainer.checkpoint()
        # The test must cover real games continuing across the checkpoint.
        self.assertTrue(any(a is not None for a in initial["collector"]["arenas"]))
        with tempfile.TemporaryDirectory() as temp:
            checkpoint = Path(temp) / "saved.pt"
            save_checkpoint(checkpoint, initial)
            expected_batches = [trainer.train_update() for _ in range(2)]
            expected_state = trainer.checkpoint()
            resumed = Trainer.resume(load_checkpoint(checkpoint))
            actual_batches = [resumed.train_update() for _ in range(2)]
            for expected, actual in zip(expected_batches, actual_batches):
                self.assert_tree_equal(expected[1:], actual[1:])  # records and outcomes
                for key, value in expected[0].items():
                    if not key.endswith("_seconds"):
                        self.assertEqual(value, actual[0][key], key)
            self.assert_tree_equal(expected_state, resumed.checkpoint())
            self.assertFalse(checkpoint.with_name("saved.pt.partial").exists())

    def test_opponents_remain_frozen_across_learner_updates(self):
        config = copy.deepcopy(SMALL)
        config["ppo"]["rollout_steps"] = 1
        config["self_play"]["num_envs"] = 1
        config["game"].update(max_steps=5000, max_turns=1000)
        trainer = Trainer(config)
        trainer.train_update()
        arena = trainer.collector.arenas[0]
        self.assertIsNotNone(arena)
        frozen = arena.state_dict()["opponents"]
        self.assertTrue(all(not p.requires_grad for a in arena.opponents.values() for p in a.model.parameters()))
        self.assertTrue(all(a.model is not trainer.model for a in arena.opponents.values()))
        trainer.train_update()
        self.assert_tree_equal(frozen, arena.state_dict()["opponents"])

    def test_cli_saves_auditable_rollouts_and_resumes_into_new_directory(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            config_path = root / "input.json"
            config_path.write_text(json.dumps(SMALL))
            run, resumed = root / "run", root / "resume"
            with redirect_stdout(io.StringIO()):
                self.assertEqual(main(["--config", str(config_path), "--updates", "1", "--output", str(run)]), 0)
                self.assertEqual(main(["--resume", str(run / "latest.pt"), "--updates", "1", "--output", str(resumed)]), 0)
            self.assertEqual(load_checkpoint(resumed / "latest.pt")["update"], 2)
            self.assertEqual(load_checkpoint(resumed / "initial.pt")["update"], 1)
            self.assertEqual(json.loads((resumed / "manifest.json").read_text())["starting_update"], 1)
            self.assertEqual(len((run / "metrics.jsonl").read_text().splitlines()), 1)
            with gzip.open(run / "rollouts/update-000001.jsonl.gz", "rt") as stream:
                rows = [json.loads(line) for line in stream]
            self.assertEqual(len(rows), SMALL["ppo"]["rollout_steps"])
            for row in rows:
                self.assertEqual(row["action_id"], row["candidate_action_ids"][row["action_index"]])
                self.assertIn("advantage", row)
                self.assertIn("value_target", row)
                self.assertNotIn("rng", row["observation"])
                self.assertNotIn("seed", row["observation"])
            before = (run / "latest.pt").read_bytes()
            with redirect_stderr(io.StringIO()), self.assertRaises(SystemExit):
                main(["--config", str(config_path), "--output", str(run)])
            self.assertEqual(before, (run / "latest.pt").read_bytes())

    def test_resume_rejects_changed_runtime_or_engine(self):
        state = Trainer(SMALL).checkpoint()
        for key in ("python_version", "torch_version", "engine_sha256"):
            altered = {**state, key: "different"}
            with self.subTest(key=key), self.assertRaises(ValueError):
                Trainer.resume(altered)

    def test_config_validation_catches_wrong_experiment_settings(self):
        invalid = ({"typo": 2}, {"model": {"layer": 4}}, {"seed": True},
                   {"ppo": {"gamma": 0.99}}, {"ppo": {"learning_rate": float("nan")}},
                   {"game": {"players": 8, "territories": 7}}, {"self_play": {"num_envs": 0}})
        for config in invalid:
            with self.subTest(config=config), self.assertRaises(ValueError):
                validate_config(config)
        result = validate_config(SMALL)
        result["ppo"]["gamma"] = 0
        self.assertEqual(DEFAULT_CONFIG["ppo"]["gamma"], 1)
        shipped = Path(__file__).resolve().parents[1] / "configs/default.json"
        self.assertEqual(load_config(shipped), DEFAULT_CONFIG)


if __name__ == "__main__":
    unittest.main()
