"""Interleaved learner environments against fixed built-in or learned opponents."""
import copy
import random

import torch

from dicewars import make_agent

from .arena import LearnerArena, opponent_metadata
from .model import GraphPolicy, NeuralAgent


def copy_weights(model):
    return {key: value.detach().cpu().clone() for key, value in model.state_dict().items()}


def frozen_model(architecture, weights):
    # Model construction is not an exploration event and must not use its RNG.
    with torch.random.fork_rng(devices=[]):
        result = GraphPolicy(**architecture)
        result.load_state_dict(weights)
    result.eval()
    result.requires_grad_(False)
    return result


class Collector:
    def __init__(self, config):
        self.config = copy.deepcopy(config)
        self.rng = random.Random(config["seed"] ^ 0x51F1A7)
        self.arenas = [None] * config["self_play"]["num_envs"]
        self.next_slot = 0
        self.next_episode = 0
        self.total_engine_steps = 0
        self.total_learner_steps = 0
        self.total_results = 0

    def collect(self, model, history, policy_version, steps):
        if type(steps) is not int or steps < 1:
            raise ValueError("rollout steps must be positive.")
        model.eval()
        learner = NeuralAgent(model)
        mode = self.config["opponents"]["mode"]
        latest = {"version": policy_version, "model": copy_weights(model)} if mode == "self_play" else None
        cache = {}
        records, outcomes = [], []
        engine_start = self.total_engine_steps

        def get_opponent(snapshot):
            version = snapshot["version"]
            if version not in cache:
                cache[version] = frozen_model(model.architecture, snapshot["model"])
            agent = NeuralAgent(cache[version])
            agent.version = version
            return agent

        def new_arena():
            players = self.config["game"]["players"]
            seat = self.rng.randrange(players)
            opponents = {}
            for player in range(players):
                if player != seat:
                    if mode == "builtin":
                        kinds = ("original", "heuristic", "random")
                        weights = [self.config["opponents"][kind + "_weight"] for kind in kinds]
                        kind = self.rng.choices(kinds, weights=weights, k=1)[0]
                        opponents[player] = make_agent(kind, seed=self.rng.randrange(2**52))
                    else:
                        snapshot = latest if (not history or self.rng.random() < self.config["self_play"]["latest_opponent_probability"]) else self.rng.choice(history)
                        opponents[player] = get_opponent(snapshot)
            seed = self.rng.randrange(2**52)
            arena = LearnerArena(self.config["game"], seat, opponents, seed, self.next_episode)
            self.next_episode += 1
            self.total_engine_steps += arena.engine_steps
            return arena

        def finish(arena):
            outcomes.append(arena.outcome())
            self.total_results += 1

        while len(records) < steps:
            slot = self.next_slot
            self.next_slot = (slot + 1) % len(self.arenas)
            arena = self.arenas[slot]
            if arena is None:
                # Some seats can be eliminated before ever getting an action.
                # Count their outcomes, never invent a training action for them.
                while True:
                    arena = new_arena()
                    if not arena.done:
                        break
                    finish(arena)
                self.arenas[slot] = arena
            observation = arena.observation
            decision = learner.sample(observation)
            transition = arena.step(decision["action_id"])
            self.total_engine_steps += transition["engine_steps"]
            self.total_learner_steps += 1
            records.append({
                "episode_id": arena.episode_id, "learner_seat": arena.learner_seat,
                "observation": observation,
                "candidate_action_ids": sorted(observation["legal_actions"]),
                "action_id": decision["action_id"], "action_index": decision["action_index"],
                "old_log_prob": decision["log_prob"], "old_value": decision["value"],
                "reward": transition["reward"], "next_observation": transition["next_observation"],
                "player_terminal": transition["player_terminal"],
                "episode_terminated": transition["episode_terminated"],
                "episode_truncated": transition["episode_truncated"],
                "engine_steps": transition["engine_steps"],
                "policy_version": policy_version,
                "opponent_versions": {str(p): a.version for p, a in arena.opponents.items()
                                      if isinstance(a, NeuralAgent)},
                "opponents": {str(p): opponent_metadata(a) for p, a in arena.opponents.items()},
            })
            if transition["player_terminal"]:
                finish(arena)
                self.arenas[slot] = None
        return records, {"outcomes": outcomes, "learner_steps": len(records),
                         "engine_steps": self.total_engine_steps-engine_start,
                         "wins": sum(o["outcome"] == "win" for o in outcomes),
                         "losses": sum(o["outcome"] == "loss" for o in outcomes),
                         "truncated": sum(o["outcome"] == "truncated" for o in outcomes)}

    def state_dict(self):
        arenas, models = [], {}
        for arena in self.arenas:
            if arena is None:
                arenas.append(None)
                continue
            state = arena.state_dict()
            # Intern common frozen opponents to avoid checkpoint size growing
            # by players * environments copies of the same weights.
            for opponent in state["opponents"]:
                if opponent["kind"] != "neural":
                    continue
                key = str(opponent["version"])
                weights = opponent.pop("model_state")
                if key not in models:
                    models[key] = weights
                opponent["model_key"] = key
            arenas.append(state)
        return {"version": 2, "rng": self.rng.getstate(), "arenas": arenas, "models": models,
                "next_slot": self.next_slot, "next_episode": self.next_episode,
                "total_engine_steps": self.total_engine_steps,
                "total_learner_steps": self.total_learner_steps, "total_results": self.total_results}

    @classmethod
    def from_state_dict(cls, config, state):
        if (not isinstance(state, dict) or type(state.get("version")) is not int
                or state["version"] not in (1, 2)
                or not isinstance(state.get("arenas"), list)
                or len(state["arenas"]) != config["self_play"]["num_envs"]):
            raise ValueError("Collector version/environment count does not match.")
        if not isinstance(state.get("models"), dict):
            raise ValueError("Collector models must be a dictionary.")
        counters = {}
        for key in ("next_slot", "next_episode", "total_engine_steps", "total_learner_steps", "total_results"):
            value = state[key]
            if type(value) is not int or value < 0:
                raise ValueError("Invalid collector counter " + key)
            counters[key] = value
        if counters["next_slot"] >= len(state["arenas"]):
            raise ValueError("Invalid next collector slot.")
        # Validate identity references before constructing any model. Reusing an
        # episode ID can silently join unrelated players' GAE trajectories;
        # inconsistent model keys can silently restore the wrong opponent.
        episode_ids = set()
        for saved in state["arenas"]:
            if saved is None:
                continue
            if not isinstance(saved, dict):
                raise ValueError("Saved arena must be a dictionary or None.")
            episode_id = saved.get("episode_id")
            if type(episode_id) is not int or episode_id < 0 or episode_id in episode_ids:
                raise ValueError("Arena episode IDs must be unique nonnegative integers.")
            episode_ids.add(episode_id)
            if not isinstance(saved.get("opponents"), list):
                raise ValueError("Saved arena opponents must be a list.")
            for opponent in saved["opponents"]:
                if not isinstance(opponent, dict):
                    raise ValueError("Saved opponent must be a dictionary.")
                kind = opponent.get("kind", "neural" if saved.get("version") == 1 else None)
                mode = config["opponents"]["mode"]
                if ((mode == "builtin" and kind not in ("original", "heuristic", "random"))
                        or (mode == "self_play" and kind != "neural")):
                    raise ValueError("Saved opponent kind disagrees with the training mode.")
                if kind != "neural":
                    continue
                version = opponent.get("version")
                if type(version) is not int or version < 0:
                    raise ValueError("Opponent version must be a nonnegative integer.")
                key = opponent.get("model_key")
                if key != str(version) or key not in state["models"]:
                    raise ValueError("Opponent model_key must match its version and refer to a saved model.")
        if episode_ids and counters["next_episode"] <= max(episode_ids):
            raise ValueError("next_episode must be greater than every saved arena episode ID.")
        result = cls(config)
        result.rng.setstate(state["rng"])
        result.arenas = []
        shared_models = {}
        for saved in state["arenas"]:
            if saved is None:
                result.arenas.append(None)
                continue
            arena_state = copy.deepcopy(saved)
            for opponent in arena_state["opponents"]:
                kind = opponent.get("kind", "neural" if arena_state.get("version") == 1 else None)
                if kind == "neural":
                    opponent["model_state"] = state["models"][opponent.pop("model_key")]
            arena = LearnerArena.from_state_dict(arena_state)
            for agent in arena.opponents.values():
                if not isinstance(agent, NeuralAgent):
                    continue
                if agent.version in shared_models:
                    agent.model = shared_models[agent.version]
                else:
                    agent.model.requires_grad_(False)
                    shared_models[agent.version] = agent.model
            game = arena.env.snapshot()["config"]
            if game != config["game"]:
                raise ValueError("Restored arena game settings disagree with training config.")
            result.arenas.append(arena)
        for key, value in counters.items():
            setattr(result, key, value)
        return result
