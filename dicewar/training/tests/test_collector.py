"""Checkpoint identity invariants protect opponent selection and GAE grouping."""

import copy
import random
import unittest

import torch

from dicewars import DiceWarsEnv
from training.arena import LearnerArena
from training.collector import Collector, copy_weights, frozen_model
from training.config import validate_config
from training.model import GraphPolicy, NeuralAgent


class CollectorCheckpointTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        torch.set_num_threads(1)

    def setUp(self):
        torch.manual_seed(47)
        self.config = validate_config({
            "game": {"players": 2, "territories": 6, "map_style": "island",
                     "max_steps": 200, "max_turns": 80},
            "model": {"hidden_size": 16, "layers": 1},
            "opponents": {"mode": "self_play"},
            "self_play": {"num_envs": 2},
        })
        self.model = GraphPolicy(**self.config["model"])
        opponent_model = frozen_model(self.model.architecture, copy_weights(self.model))
        self.collector = Collector(self.config)
        for slot, seed in enumerate((18, 19)):
            initial = DiceWarsEnv(**self.config["game"], seed=seed)
            seat = initial.current_player
            opponent = NeuralAgent(opponent_model)
            opponent.version = 4
            self.collector.arenas[slot] = LearnerArena(
                self.config["game"], seat, {1 - seat: opponent}, seed, episode_id=10 + slot)
        self.collector.next_episode = 12
        self.state = self.collector.state_dict()

    def assert_rejected_without_rng_consumption(self, state, message):
        torch_state = torch.get_rng_state().clone()
        python_state = random.getstate()
        with self.assertRaisesRegex(ValueError, message):
            Collector.from_state_dict(self.config, state)
        self.assertTrue(torch.equal(torch.get_rng_state(), torch_state))
        self.assertEqual(random.getstate(), python_state)

    def test_valid_identity_table_preserves_sharing_and_exact_continuation(self):
        torch_state = torch.get_rng_state().clone()
        restored = Collector.from_state_dict(self.config, self.state)
        self.assertTrue(torch.equal(torch.get_rng_state(), torch_state))
        agents = [next(iter(arena.opponents.values())) for arena in restored.arenas]
        self.assertIs(agents[0].model, agents[1].model)
        self.assertEqual([arena.episode_id for arena in restored.arenas], [10, 11])
        self.assertEqual(restored.next_episode, 12)
        self.assertFalse(any(parameter.requires_grad for parameter in agents[0].model.parameters()))
        history = [{"version": 0, "model": copy_weights(self.model)}]
        expected = self.collector.collect(self.model, history, policy_version=0, steps=12)
        expected_rng = torch.get_rng_state().clone()
        torch.set_rng_state(torch_state)
        actual = restored.collect(self.model, history, policy_version=0, steps=12)
        self.assertEqual(actual, expected)
        self.assertTrue(torch.equal(torch.get_rng_state(), expected_rng))

    def test_duplicate_episode_ids_are_rejected_even_for_different_slots(self):
        broken = copy.deepcopy(self.state)
        broken["arenas"][1]["episode_id"] = broken["arenas"][0]["episode_id"]
        self.assert_rejected_without_rng_consumption(broken, "episode IDs")

    def test_episode_ids_must_be_nonnegative_real_integers(self):
        for value in (-1, True, 1.5, "10", None):
            with self.subTest(value=value):
                broken = copy.deepcopy(self.state)
                broken["arenas"][0]["episode_id"] = value
                self.assert_rejected_without_rng_consumption(broken, "episode IDs")

    def test_next_episode_cannot_reuse_an_active_identity(self):
        for value in (0, 10, 11):
            with self.subTest(value=value):
                broken = copy.deepcopy(self.state)
                broken["next_episode"] = value
                self.assert_rejected_without_rng_consumption(broken, "next_episode")

    def test_opponent_versions_must_be_nonnegative_real_integers(self):
        for value in (-1, True, 4.0, "4", None):
            with self.subTest(value=value):
                broken = copy.deepcopy(self.state)
                broken["arenas"][0]["opponents"][0]["version"] = value
                self.assert_rejected_without_rng_consumption(broken, "Opponent version")

    def test_existing_but_wrong_model_reference_is_rejected(self):
        broken = copy.deepcopy(self.state)
        broken["models"]["9"] = copy.deepcopy(broken["models"]["4"])
        # Both keys exist, so a mere missing-key check would silently load this.
        broken["arenas"][0]["opponents"][0]["model_key"] = "9"
        self.assert_rejected_without_rng_consumption(broken, "model_key")

    def test_missing_and_noncanonical_model_references_are_rejected(self):
        missing = copy.deepcopy(self.state)
        del missing["models"]["4"]
        self.assert_rejected_without_rng_consumption(missing, "model_key")
        for key in (4, "04", None):
            with self.subTest(key=key):
                broken = copy.deepcopy(self.state)
                broken["arenas"][0]["opponents"][0]["model_key"] = key
                self.assert_rejected_without_rng_consumption(broken, "model_key")

    def test_empty_initial_collector_can_restore_next_episode_zero(self):
        empty = Collector(self.config)
        restored = Collector.from_state_dict(self.config, empty.state_dict())
        self.assertEqual(restored.arenas, [None, None])
        self.assertEqual(restored.next_episode, 0)


if __name__ == "__main__":
    unittest.main()
