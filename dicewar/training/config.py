"""Validated experiment configuration; unknown names fail before a run starts."""
import copy
import json
import math
from pathlib import Path

DEFAULT_CONFIG = {
    "seed": 42,
    "torch_threads": 1,
    "game": {"players": 6, "territories": 30, "map_style": "original",
             "max_turns": 2000, "max_steps": 30000},
    "model": {"hidden_size": 128, "layers": 4},
    "opponents": {"mode": "builtin", "original_weight": 1.0,
                  "heuristic_weight": 1.0, "random_weight": 1.0},
    "self_play": {"num_envs": 16, "latest_opponent_probability": 0.5,
                  "pool_size": 8, "snapshot_interval": 20},
    "ppo": {"rollout_steps": 4096, "minibatch_size": 256, "epochs": 4,
            "learning_rate": 0.0003, "gamma": 1.0, "gae_lambda": 0.99,
            "clip_epsilon": 0.2, "value_coefficient": 0.5,
            "entropy_coefficient": 0.01, "max_grad_norm": 0.5, "target_kl": 0.02},
    "save_rollouts": True,
}


def _integer(value, name, low, high):
    if type(value) is not int or not low <= value <= high:
        raise ValueError(f"{name} must be an integer in [{low}, {high}].")


def _number(value, name, low, high, positive=False):
    if (type(value) not in (int, float) or not math.isfinite(value) or
            not low <= value <= high or (positive and value <= 0)):
        raise ValueError(f"Invalid numeric parameter {name}.")


def validate_config(config):
    """Return a full independent config; accept partial known nested dictionaries."""
    if not isinstance(config, dict) or set(config) - set(DEFAULT_CONFIG):
        raise ValueError("Unknown training config keys or non-object config.")
    result = copy.deepcopy(DEFAULT_CONFIG)
    for key, value in config.items():
        if isinstance(result[key], dict):
            if not isinstance(value, dict) or set(value) - set(result[key]):
                raise ValueError(f"Unknown or invalid {key} config fields.")
            result[key].update(copy.deepcopy(value))
        else:
            result[key] = value
    _integer(result["seed"], "seed", 0, 2**52-1)
    _integer(result["torch_threads"], "torch_threads", 1, 64)
    if type(result["save_rollouts"]) is not bool:
        raise ValueError("save_rollouts must be boolean.")
    game, model, play, ppo = (result[k] for k in ("game", "model", "self_play", "ppo"))
    _integer(game["players"], "players", 2, 8)
    _integer(game["territories"], "territories", game["players"], 64)
    _integer(game["max_turns"], "max_turns", 1, 1000000)
    _integer(game["max_steps"], "max_steps", 1, 10000000)
    if game["map_style"] not in ("original", "classic", "island"):
        raise ValueError("Unknown map_style.")
    _integer(model["hidden_size"], "hidden_size", 8, 1024)
    _integer(model["layers"], "layers", 1, 12)
    opponents = result["opponents"]
    if opponents["mode"] not in ("builtin", "self_play"):
        raise ValueError("opponents.mode must be builtin or self_play.")
    for name in ("original_weight", "heuristic_weight", "random_weight"):
        _number(opponents[name], "opponents." + name, 0, 1000000)
    if sum(opponents[name] for name in ("original_weight", "heuristic_weight", "random_weight")) <= 0:
        raise ValueError("At least one builtin opponent weight must be positive.")
    for key, low, high in (("num_envs", 1, 128), ("pool_size", 1, 128), ("snapshot_interval", 1, 100000)):
        _integer(play[key], key, low, high)
    _number(play["latest_opponent_probability"], "latest_opponent_probability", 0, 1)
    for key, low, high in (("rollout_steps", 1, 1000000), ("minibatch_size", 1, 65536), ("epochs", 1, 100)):
        _integer(ppo[key], key, low, high)
    _number(ppo["gamma"], "gamma", 1, 1)
    _number(ppo["gae_lambda"], "gae_lambda", 0, 1)
    _number(ppo["clip_epsilon"], "clip_epsilon", 0, 1, positive=True)
    for key in ("learning_rate", "max_grad_norm", "target_kl"):
        _number(ppo[key], key, 0, 100, positive=True)
    for key in ("value_coefficient", "entropy_coefficient"):
        _number(ppo[key], key, 0, 100)
    return result


def load_config(path=None):
    return validate_config({} if path is None else json.loads(Path(path).read_text()))
