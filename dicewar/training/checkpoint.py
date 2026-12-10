"""Versioned checkpoint IO. Loading permits tensors and primitive containers only."""
import os
from pathlib import Path

import torch

from . import CHECKPOINT_VERSION, ENCODER_VERSION, TRAINING_VERSION
from .config import validate_config

FORMAT = "dicewars-training"


def load_checkpoint(path):
    data = torch.load(Path(path), map_location="cpu", weights_only=True)
    if (not isinstance(data, dict) or data.get("format") != FORMAT
            or type(data.get("version")) is not int or data["version"] not in (1, CHECKPOINT_VERSION)):
        raise ValueError("Unsupported training checkpoint format/version.")
    if data.get("encoder_version") != ENCODER_VERSION:
        raise ValueError("Checkpoint observation encoder version does not match.")
    required = {"config", "model", "update"}
    if not required.issubset(data):
        raise ValueError("Incomplete training checkpoint.")
    if type(data["update"]) is not int or data["update"] < 0:
        raise ValueError("Invalid checkpoint update number.")
    config = data["config"]
    if not isinstance(config, dict):
        raise ValueError("Checkpoint config must be an object.")
    if "opponents" not in config:
        if data["version"] != 1:
            raise ValueError("Checkpoint is missing its opponent configuration.")
        # A changed default must never silently change an old experiment.
        config = {**config, "opponents": {"mode": "self_play"}}
    data["config"] = validate_config(config)
    return data


def save_checkpoint(path, payload):
    """Atomic replacement within the already-owned run directory."""
    target = Path(path)
    target.parent.mkdir(parents=True, exist_ok=True)
    data = {**payload, "format": FORMAT, "version": CHECKPOINT_VERSION,
            "encoder_version": ENCODER_VERSION, "training_version": TRAINING_VERSION}
    temporary = target.with_name(target.name + ".partial")
    try:
        with temporary.open("wb") as stream:
            torch.save(data, stream)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(temporary, target)
    finally:
        temporary.unlink(missing_ok=True)
