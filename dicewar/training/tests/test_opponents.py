"""Opponent selection, truthful metadata, and exact mixed-opponent resume."""

from pathlib import Path
import random
import tempfile
import unittest
from unittest.mock import patch

import torch

from dicewars import HeuristicAgent, OriginalAgent, RandomAgent
from training import CHECKPOINT_VERSION, ENCODER_VERSION
from training.arena import LearnerArena
from training.checkpoint import load_checkpoint, save_checkpoint
from training.collector import Collector
from training.config import validate_config
from training.model import GraphPolicy, NeuralAgent
from training.train import Trainer


KINDS = ("original", "heuristic", "random")
CLASSES = {"original": OriginalAgent, "heuristic": HeuristicAgent, "random": RandomAgent}


def small_config(**overrides):
    settings = {
        "seed": 17,
        "game": {"players": 4, "territories": 12, "map_style": "island",
                 "max_steps": 160, "max_turns": 80},
        "model": {"hidden_size": 8, "layers": 1},
        "opponents": {"mode": "builtin", "original_weight": 1.0,
                      "heuristic_weight": 1.0, "random_weight": 1.0},
        "self_play": {"num_envs": 2, "pool_size": 2, "snapshot_interval": 1},
        "ppo": {"rollout_steps": 12, "minibatch_size": 6, "epochs": 1},
    }
    for group, values in overrides.items():
        if isinstance(values, dict):
            settings[group].update(values)
        else:
            settings[group] = values
    return validate_config(settings)


def kind_of(agent):
    # The baselines inherit from one another, so test their exact concrete type.
    for kind, cls in CLASSES.items():
        if type(agent) is cls:
            return kind
    if isinstance(agent, NeuralAgent):
        return "neural"
    raise AssertionError("Unexpected opponent: %r" % type(agent))


class ArenaCaptured(Exception):
    pass


def capture_first_opponents(collector, model):
    """Stop at the arena boundary, before any environment or policy acts."""
    captured = {}

    def capture(game_config, learner_seat, opponents, seed, episode_id):
        captured.update(learner_seat=learner_seat, opponents=opponents,
                        seed=seed, episode_id=episode_id)
        raise ArenaCaptured()

    with patch("training.collector.LearnerArena", side_effect=capture):
        try:
            collector.collect(model, [], policy_version=0, steps=1)
        except ArenaCaptured:
            return captured
    raise AssertionError("Collector did not construct an arena")


class OpponentTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.old_threads = torch.get_num_threads()
        torch.set_num_threads(1)

    @classmethod
    def tearDownClass(cls):
        torch.set_num_threads(cls.old_threads)

    def assert_tree_equal(self, left, right, path="root"):
        self.assertIs(type(left), type(right), path)
        if isinstance(left, torch.Tensor):
            self.assertTrue(torch.equal(left, right), path)
        elif isinstance(left, dict):
            self.assertEqual(set(left), set(right), path)
            for key in left:
                self.assert_tree_equal(left[key], right[key], path + "." + str(key))
        elif isinstance(left, (list, tuple)):
            self.assertEqual(len(left), len(right), path)
            for index, (a, b) in enumerate(zip(left, right)):
                self.assert_tree_equal(a, b, path + "." + str(index))
        else:
            self.assertEqual(left, right, path)

    def test_default_is_mixed_builtins_and_invalid_distributions_fail(self):
        self.assertEqual(validate_config({})["opponents"], {
            "mode": "builtin", "original_weight": 1.0,
            "heuristic_weight": 1.0, "random_weight": 1.0,
        })
        invalid = [
            {"mode": "unknown"}, {"mode": True}, {"random_weight": True},
            {"random_weight": -1}, {"original_weight": float("nan")},
            {"heuristic_weight": float("inf")}, {"heuristic_weight": "1"},
            {"original_weight": 0, "heuristic_weight": 0, "random_weight": 0},
            {"random_weigth": 1},
        ]
        for opponents in invalid:
            with self.subTest(opponents=opponents), self.assertRaises(ValueError):
                validate_config({"opponents": {"mode": "builtin", **opponents}})

    def test_each_selection_constructs_the_requested_real_agent(self):
        config = small_config()
        collector = Collector(config)
        model = GraphPolicy(**config["model"])
        # Exercise each choices result deterministically, not a flaky frequency
        # assertion over random draws. These remain actual baseline instances.
        with patch.object(collector.rng, "choices", side_effect=[[k] for k in KINDS]) as choices:
            result = capture_first_opponents(collector, model)
        self.assertEqual([kind_of(a) for a in result["opponents"].values()], list(KINDS))
        self.assertEqual(choices.call_count, 3)
        for call in choices.call_args_list:
            self.assertEqual(tuple(call.args[0]), KINDS)
            self.assertEqual(call.kwargs["weights"], [1.0, 1.0, 1.0])
            self.assertEqual(call.kwargs["k"], 1)
        self.assertEqual(set(result["opponents"]), set(range(4)) - {result["learner_seat"]})
        # Each seat owns its generator; it is neither the collector generator
        # nor an accidental shared opponent generator.
        rng_ids = [id(a.rng) for a in result["opponents"].values()]
        self.assertEqual(len(set(rng_ids)), 3)
        self.assertNotIn(id(collector.rng), rng_ids)

    def test_single_positive_weight_always_selects_only_that_kind(self):
        for selected in KINDS:
            with self.subTest(selected=selected):
                weights = {kind + "_weight": float(kind == selected) for kind in KINDS}
                config = small_config(opponents=weights)
                result = capture_first_opponents(Collector(config), GraphPolicy(**config["model"]))
                self.assertEqual([kind_of(a) for a in result["opponents"].values()], [selected] * 3)

    def test_selection_is_seeded_and_does_not_consume_policy_or_global_rng(self):
        config = small_config()
        model = GraphPolicy(**config["model"])
        left, right = Collector(config), Collector(config)
        torch_before = torch.get_rng_state().clone()
        python_before = random.getstate()
        # The capture occurs before an environment is constructed, so neither
        # map/battle draws nor model actions can influence opponent selection.
        a = capture_first_opponents(left, model)
        b = capture_first_opponents(right, model)
        self.assertTrue(torch.equal(torch_before, torch.get_rng_state()))
        self.assertEqual(python_before, random.getstate())
        self.assertEqual((a["seed"], a["learner_seat"]), (b["seed"], b["learner_seat"]))
        self.assertEqual(left.rng.getstate(), right.rng.getstate())
        for seat, opponent in a["opponents"].items():
            self.assertEqual(kind_of(opponent), kind_of(b["opponents"][seat]))
            self.assertEqual(opponent.rng.getstate(), b["opponents"][seat].rng.getstate())

    def test_records_and_finished_outcomes_name_the_actual_fixed_opponents(self):
        config = small_config(game={"max_steps": 10}, ppo={"rollout_steps": 24})
        trainer = Trainer(config)
        created = {}

        def create_arena(game_config, learner_seat, opponents, seed, episode_id):
            arena = LearnerArena(game_config, learner_seat, opponents, seed, episode_id)
            created[episode_id] = (arena, dict(opponents))
            return arena

        with patch("training.collector.LearnerArena", side_effect=create_arena):
            _, records, outcomes = trainer.train_update()
        self.assertTrue(outcomes)
        for row in records + outcomes:
            arena, agents = created[row["episode_id"]]
            expected = {str(seat): {"kind": kind_of(agent)} for seat, agent in agents.items()}
            self.assertEqual(row["opponents"], expected)
            self.assertTrue(all(arena.opponents[seat] is agent for seat, agent in agents.items()))
        for row in records:
            self.assertEqual(row["opponent_versions"], {})
            for observation in (row["observation"], row["next_observation"]):
                if observation is not None:
                    self.assertNotIn("opponents", observation)
                    self.assertNotIn("opponent_versions", observation)
                    self.assertNotIn("opponent_kinds", observation)
        # Every recorded learner sample was collected from a neural policy,
        # even though all other seats use baseline algorithms.
        self.assertTrue(all(row["policy_version"] == 0 for row in records))

    def test_builtin_checkpoint_restores_generators_and_full_training_future(self):
        trainer = Trainer(small_config(ppo={"rollout_steps": 6}))
        trainer.train_update()
        initial = trainer.checkpoint()
        live_arenas = [a for a in initial["collector"]["arenas"] if a is not None]
        self.assertTrue(live_arenas, "This test must exercise games crossing the checkpoint")
        # Fixed seed 17 produces all three algorithms in the first continuing
        # arena. Assert the fixture coverage, not a random sampling frequency.
        self.assertEqual({opponent["kind"] for arena in live_arenas
                          for opponent in arena["opponents"]}, set(KINDS))
        for arena in live_arenas:
            for opponent in arena["opponents"]:
                self.assertIn(opponent["kind"], KINDS)
                self.assertIn("rng_state", opponent)
                self.assertNotIn("model_key", opponent)
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "mixed.pt"
            save_checkpoint(path, initial)
            expected = [trainer.train_update() for _ in range(2)]
            expected_state = trainer.checkpoint()
            loaded = load_checkpoint(path)
            self.assertEqual(loaded["version"], CHECKPOINT_VERSION)
            self.assertEqual(loaded["config"]["opponents"]["mode"], "builtin")
            resumed = Trainer.resume(loaded)
            actual = [resumed.train_update() for _ in range(2)]
        for predicted, result in zip(expected, actual):
            self.assert_tree_equal(predicted[1:], result[1:])
            for key in predicted[0]:
                if not key.endswith("_seconds"):
                    self.assertEqual(predicted[0][key], result[0][key], key)
        self.assert_tree_equal(expected_state, resumed.checkpoint())

    def test_v1_checkpoint_without_opponent_settings_resumes_self_play(self):
        config = small_config(opponents={"mode": "self_play"}, ppo={"rollout_steps": 6})
        trainer = Trainer(config)
        trainer.train_update()
        legacy = trainer.checkpoint()
        legacy.update(format="dicewars-training", version=1,
                      encoder_version=ENCODER_VERSION, training_version="0.1.0")
        del legacy["config"]["opponents"]
        legacy["collector"]["version"] = 1
        for arena in legacy["collector"]["arenas"]:
            if arena is not None:
                arena["version"] = 1
                for opponent in arena["opponents"]:
                    opponent.pop("kind", None)
        self.assertTrue(any(a is not None for a in legacy["collector"]["arenas"]))
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "version-one.pt"
            torch.save(legacy, path)  # save_checkpoint intentionally emits v2.
            expected = trainer.train_update()
            expected_state = trainer.checkpoint()
            loaded = load_checkpoint(path)
            self.assertEqual(loaded["config"]["opponents"]["mode"], "self_play")
            resumed = Trainer.resume(loaded)
            for arena in resumed.collector.arenas:
                if arena is not None:
                    self.assertTrue(all(isinstance(a, NeuralAgent) for a in arena.opponents.values()))
            actual = resumed.train_update()
        self.assert_tree_equal(expected[1:], actual[1:])
        self.assert_tree_equal(expected_state, resumed.checkpoint())


if __name__ == "__main__":
    unittest.main()
