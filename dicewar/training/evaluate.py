"""Evaluate a saved policy against fixed built-in opponents; never train it."""

import argparse
import copy
import hashlib
import json
from pathlib import Path

import torch

from dicewars import DiceWarsEnv, MAP_STYLES, integer, make_agent
from training import TRAINING_VERSION
from training.checkpoint import load_checkpoint
from training.model import GraphPolicy, NeuralAgent


OPPONENTS = ("random", "original", "heuristic")


def load_agent(path, greedy=False):
    """Return (CPU inference agent, checkpoint metadata) without restoring RNGs.

    Loading for evaluation must not resume the training collector or optimizer.
    Checkpoint deserialization is delegated to the weights-only loader.
    """
    if type(greedy) is not bool:
        raise ValueError("greedy must be a boolean")
    checkpoint = load_checkpoint(path)
    architecture = checkpoint["config"]["model"]
    model = GraphPolicy(hidden_size=architecture["hidden_size"],
                        layers=architecture["layers"])
    model.load_state_dict(checkpoint["model"], strict=True)
    model.cpu().eval()
    return NeuralAgent(model, greedy=greedy), checkpoint


def evaluation_game_config(checkpoint, players=None, territories=None,
                           max_steps=None, max_turns=None):
    """Validate all overrides before generating any evaluation boards."""
    game = copy.deepcopy(checkpoint["config"]["game"])
    for key, value in (("players", players), ("territories", territories),
                       ("max_steps", max_steps), ("max_turns", max_turns)):
        if value is not None:
            game[key] = value
    integer(game["players"], "players", 2, 8)
    integer(game["territories"], "territories", game["players"], 64)
    integer(game["max_steps"], "max_steps", 1, 10000000)
    integer(game["max_turns"], "max_turns", 1, 1000000)
    if game["map_style"] not in MAP_STYLES:
        raise ValueError("Invalid map_style")
    return {key: game[key] for key in
            ("players", "territories", "map_style", "max_steps", "max_turns")}


def validate_options(games, seed, torch_seed, threads, opponent):
    integer(games, "games", 1, 1000000)
    integer(seed, "seed", 0, 2**53 - games)
    integer(torch_seed, "torch_seed", 0, 2**63 - games)
    integer(threads, "threads", 1, 64)
    if opponent not in OPPONENTS:
        raise ValueError("opponent must be random, original or heuristic")


def _opponent_seed(torch_seed, game_index, seat):
    # A separate policy RNG stream: no draws from the environment or Torch.
    text = "dicewars-evaluation-opponent:%s:%s:%s" % (torch_seed, game_index, seat)
    return int.from_bytes(hashlib.sha256(text.encode("ascii")).digest()[:8], "big")


def evaluate_checkpoint(path, opponent="random", games=60, seed=1000000,
                        torch_seed=2026, greedy=False, players=None,
                        territories=None, max_steps=None, max_turns=None,
                        threads=1):
    """Run complete global games, including after the learner is eliminated.

    Win rate always divides by *all* requested games. Truncations remain a
    distinct result, even when the learner was eliminated before the timeout.
    Evaluation is sequential; threads controls Torch's CPU operator threads.
    """
    validate_options(games, seed, torch_seed, threads, opponent)
    # Validate overrides before model construction / environment generation.
    for name, value, low, high in (("players", players, 2, 8),
                                   ("territories", territories, 2, 64),
                                   ("max_steps", max_steps, 1, 10000000),
                                   ("max_turns", max_turns, 1, 1000000)):
        if value is not None:
            integer(value, name, low, high)
    old_threads = torch.get_num_threads()
    try:
        torch.set_num_threads(threads)
        # Isolate evaluation from a caller's training RNG, including the random
        # initialization whose tensors will immediately be replaced on load.
        with torch.random.fork_rng(devices=[]):
            agent, checkpoint = load_agent(path, greedy=greedy)
            game = evaluation_game_config(checkpoint, players, territories,
                                          max_steps, max_turns)
            results = []
            for index in range(games):
                policy_seed = torch_seed + index
                torch.manual_seed(policy_seed)
                env = DiceWarsEnv(seed=seed + index, **game)
                learner = index % game["players"]
                opponent_seeds = [_opponent_seed(torch_seed, index, p)
                                  if p != learner else None
                                  for p in range(game["players"])]
                opponents = [make_agent(opponent, seed=opponent_seeds[p])
                             if p != learner else None
                             for p in range(game["players"])]
                with torch.inference_mode():
                    while not env.done:
                        p = env.current_player
                        acting = agent if p == learner else opponents[p]
                        action = acting.act(env.observe(p))
                        env.step(action, player_id=p)
                outcome = ("truncated" if env.truncated else
                           "win" if env.winner == learner else "loss")
                results.append({"game_index": index, "seed": seed + index,
                                "policy_seed": policy_seed,
                                "opponent_seeds": opponent_seeds,
                                "learner_seat": learner, "outcome": outcome,
                                "winner": env.winner, "steps": env.steps,
                                "turns": env.turns, "terminated": env.terminated,
                                "truncated": env.truncated})
    finally:
        torch.set_num_threads(old_threads)

    def summarize(rows):
        wins = sum(row["outcome"] == "win" for row in rows)
        return {"games": len(rows), "wins": wins,
                "losses": sum(row["outcome"] == "loss" for row in rows),
                "truncated": sum(row["outcome"] == "truncated" for row in rows),
                "win_rate": wins / len(rows) if rows else None}

    return {
        "format": "dicewars-evaluation", "version": 1,
        "training_version": TRAINING_VERSION, "torch_version": str(torch.__version__),
        "checkpoint": str(Path(path).resolve()),
        "checkpoint_format": checkpoint["format"],
        "checkpoint_version": checkpoint["version"],
        "model_update": checkpoint["update"],
        "model_config": copy.deepcopy(checkpoint["config"]["model"]),
        "training_config": copy.deepcopy(checkpoint["config"]),
        "game_config": game, "opponent": opponent, "greedy": greedy,
        "seed": seed, "torch_seed": torch_seed, "threads": threads,
        "win_rate_denominator": "all games, including truncations",
        "summary": summarize(results),
        "by_seat": [{"seat": p, **summarize([row for row in results
                                             if row["learner_seat"] == p])}
                    for p in range(game["players"])],
        "games": results,
        "interpretation": "Evaluation evidence only; a short run does not establish playing strength.",
    }


def write_report(report, output):
    """Exclusive creation prevents accidental replacement of prior evidence."""
    with Path(output).open("x", encoding="utf-8") as stream:
        json.dump(report, stream, ensure_ascii=False, indent=2, allow_nan=False)
        stream.write("\n")


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("checkpoint", type=Path)
    parser.add_argument("--opponent", choices=OPPONENTS, default="random")
    parser.add_argument("--games", type=int, default=60)
    parser.add_argument("--seed", type=int, default=1000000, help="First independent environment seed")
    parser.add_argument("--torch-seed", type=int, default=2026, help="Separate policy sampling seed")
    parser.add_argument("--output", type=Path)
    parser.add_argument("--greedy", action="store_true", help="Choose highest logit instead of sampling")
    parser.add_argument("--players", type=int)
    parser.add_argument("--territories", type=int)
    parser.add_argument("--max-steps", type=int)
    parser.add_argument("--max-turns", type=int)
    parser.add_argument("--threads", type=int, default=1, help="Torch CPU threads, not parallel games")
    args = parser.parse_args(argv)
    try:
        validate_options(args.games, args.seed, args.torch_seed, args.threads, args.opponent)
        if args.output is not None:
            if args.output.exists():
                raise FileExistsError("Report already exists: %s" % args.output)
            if not args.output.parent.is_dir():
                raise ValueError("Report parent directory does not exist: %s" % args.output.parent)
        report = evaluate_checkpoint(
            args.checkpoint, opponent=args.opponent, games=args.games,
            seed=args.seed, torch_seed=args.torch_seed, greedy=args.greedy,
            players=args.players, territories=args.territories,
            max_steps=args.max_steps, max_turns=args.max_turns, threads=args.threads)
        if args.output is not None:
            write_report(report, args.output)
        print(json.dumps(report, ensure_ascii=False, indent=2, allow_nan=False))
    except (ValueError, OSError, KeyError, TypeError, RuntimeError) as error:
        parser.exit(1, "Evaluation failed: %s\n" % error)


if __name__ == "__main__":
    main()
