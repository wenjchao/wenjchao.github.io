"""Encoding invariants and graph policy behavior, independent of PPO."""

import copy
import math
import unittest

import torch

from dicewars import DiceWarsEnv
from training.encoding import batch_observations, encode_observation
from training.model import GraphPolicy, NeuralAgent


def small_observation():
    """Five-territory example with known legal actions, no hidden environment."""
    return {
        "players": 3, "territory_count": 5, "player_id": 0, "current_player": 0,
        "owners": [0, 1, 1, 0, 2], "dice": [4, 2, 5, 1, 3],
        "adjacency": [
            [0, 1, 0, 1, 0],
            [1, 0, 1, 1, 1],
            [0, 1, 0, 0, 1],
            [1, 1, 0, 0, 0],
            [0, 1, 1, 0, 0],
        ],
        "stock": [0, 16, 32], "turn_order": [2, 0, 1],
        "steps": 20, "max_steps": 100, "turns": 5, "max_turns": 20,
        "legal_actions": [2, 0], "terminated": False, "truncated": False,
    }


def permute_territories(observation, permutation):
    """Permutation gives old territory index at each new index."""
    result = copy.deepcopy(observation)
    count = len(permutation)
    inverse = {old: new for new, old in enumerate(permutation)}
    result["owners"] = [observation["owners"][old] for old in permutation]
    result["dice"] = [observation["dice"][old] for old in permutation]
    result["adjacency"] = [[observation["adjacency"][a][b] for b in permutation]
                           for a in permutation]
    action_map = {0: 0}
    for action in observation["legal_actions"]:
        if action:
            source, target = divmod(action - 1, count)
            action_map[action] = 1 + inverse[source] * count + inverse[target]
    result["legal_actions"] = [action_map[action] for action in observation["legal_actions"]]
    return result, action_map


class EncodingTests(unittest.TestCase):
    def test_explicit_map_and_all_legal_candidates(self):
        encoded = encode_observation(small_observation())
        self.assertEqual(encoded["nodes"][0], [1., 0., 0., 0., 0., 0., 0., 0., .5])
        self.assertEqual(encoded["nodes"][1], [0., 1., 0., 0., 0., 0., 0., 0., .25])
        self.assertEqual(encoded["context"][:9], [1., 1., 0., 1., 1., .25, 1., 1., .5])
        self.assertEqual(encoded["context"][9:24], [0.] * 15)
        self.assertEqual(encoded["context"][24:], [3 / 8, 5 / 64, .8, .75])
        self.assertEqual(encoded["action_ids"], [0, 2])
        self.assertEqual(encoded["pairs"], [[-1, -1], [0, 1]])
        # A legal losing attack remains a candidate; no strategy threshold.
        obs = small_observation()
        obs["dice"][0], obs["dice"][1] = 2, 8
        self.assertEqual(encode_observation(obs)["action_ids"], [0, 2])

    def test_turn_order_relative_slots_keep_eliminated_players(self):
        obs = small_observation()
        obs.update(players=4, stock=[1, 2, 3, 4], turn_order=[2, 0, 3, 1], player_id=0)
        encoded = encode_observation(obs)
        # Rotated order: 0, 3 (eliminated), 1, 2. Player 1 remains slot 2.
        self.assertEqual(encoded["nodes"][1][2], 1.0)
        self.assertEqual(encoded["nodes"][4][3], 1.0)
        self.assertEqual(encoded["context"][3:6], [1., 0., 4 / 64])

    def test_absolute_player_relabel_does_not_change_encoding(self):
        original = small_observation()
        remap = {0: 2, 1: 0, 2: 1}
        renamed = copy.deepcopy(original)
        renamed["owners"] = [remap[owner] for owner in original["owners"]]
        renamed["player_id"] = remap[original["player_id"]]
        renamed["turn_order"] = [remap[player] for player in original["turn_order"]]
        renamed["stock"] = [0] * 3
        for player in range(3):
            renamed["stock"][remap[player]] = original["stock"][player]
        self.assertEqual(encode_observation(original), encode_observation(renamed))

    def test_private_visual_and_strategy_fields_are_ignored(self):
        original = small_observation()
        noisy = copy.deepcopy(original)
        noisy.update(seed=123, rng=[999] * 10, geometry="do not read", features=[[999]],
                     destroyed_dice=[100] * 3, gained_dice=[200] * 3, lost_dice=[300] * 3,
                     action_scores=[999], opponent_version=42, neighbors=[[999]],
                     action_mask=[999], history=["private"], winner=2)
        self.assertEqual(encode_observation(original), encode_observation(noisy))
        self.assertEqual(original, small_observation(), "Encoding must not mutate its input")

    def test_padding_and_variable_player_territory_counts(self):
        observations = [small_observation()]
        for players, count in [(2, 4), (8, 12)]:
            env = DiceWarsEnv(players=players, territories=count, seed=64 + players, map_style="island")
            observations.append(env.observe())
        batch = batch_observations(observations)
        self.assertEqual(batch["nodes"].shape, (3, 12, 9))
        self.assertEqual(batch["context"].shape, (3, 28))
        self.assertEqual(batch["node_mask"].dtype, torch.bool)
        self.assertEqual(batch["action_mask"].dtype, torch.bool)
        for row, obs in enumerate(observations):
            count = obs["territory_count"]
            expected = sorted(obs["legal_actions"])
            self.assertEqual(batch["action_ids"][row, batch["action_mask"][row]].tolist(), expected)
            self.assertTrue((batch["action_ids"][row, ~batch["action_mask"][row]] == -1).all())
            self.assertFalse(batch["node_mask"][row, count:].any())
            self.assertFalse(batch["nodes"][row, count:].any())
            self.assertFalse(batch["adjacency"][row, count:].any())
            self.assertFalse(batch["adjacency"][row, :, count:].any())

    def test_malformed_public_contract_is_rejected(self):
        for field, invalid in [("players", True), ("dice", [1]), ("turn_order", [0, 0, 1]),
                               ("legal_actions", [0, 0]), ("legal_actions", [2])]:
            with self.subTest(field=field, value=invalid):
                obs = small_observation()
                obs[field] = invalid
                with self.assertRaises(ValueError):
                    encode_observation(obs)
        with self.assertRaises(ValueError):
            batch_observations([])


class PolicyTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        torch.set_num_threads(1)

    def setUp(self):
        torch.manual_seed(1709)
        self.model = GraphPolicy(hidden_size=24, layers=2)

    def test_territory_permutation_equivariance_for_actions_and_value(self):
        env = DiceWarsEnv(players=4, territories=12, seed=202, map_style="island")
        original = env.observe()
        permutation = [8, 1, 10, 4, 2, 0, 11, 5, 3, 9, 7, 6]
        renamed, mapping = permute_territories(original, permutation)
        batch = batch_observations([original, renamed])
        result = self.model(batch)
        self.assertTrue(torch.allclose(result["value"][0], result["value"][1], atol=2e-6, rtol=2e-6))
        indices = {action: i for i, action in enumerate(sorted(renamed["legal_actions"]))}
        for index, old_action in enumerate(sorted(original["legal_actions"])):
            new_index = indices[mapping[old_action]]
            self.assertTrue(torch.allclose(result["logits"][0, index], result["logits"][1, new_index],
                                           atol=2e-6, rtol=2e-6), old_action)

    def test_batch_padding_does_not_change_prediction_or_use_action_ids(self):
        obs = small_observation()
        larger = DiceWarsEnv(players=8, territories=16, seed=22, map_style="island").observe()
        solo = self.model(batch_observations([obs]))
        batch = batch_observations([obs, larger])
        together = self.model(batch)
        self.assertTrue(torch.allclose(solo["logits"][0], together["logits"][0, :2], atol=2e-6))
        self.assertTrue(torch.allclose(solo["value"][0], together["value"][0], atol=2e-6))
        self.assertTrue(torch.isneginf(together["logits"][~batch["action_mask"]]).all())
        batch["action_ids"].fill_(999999)
        altered = self.model(batch)
        self.assertTrue(torch.equal(together["logits"], altered["logits"]))
        self.assertTrue(torch.equal(together["value"], altered["value"]))

    def test_sample_log_probability_recomputation_and_rng_replay(self):
        obs = small_observation()
        agent = NeuralAgent(self.model)
        rng = torch.get_rng_state().clone()
        decision = agent.sample(obs)
        torch.set_rng_state(rng)
        repeated = agent.sample(obs)
        self.assertEqual(decision, repeated)
        self.assertIn(decision["action_id"], obs["legal_actions"])
        self.assertIs(type(decision["action_id"]), int)
        output = self.model(batch_observations([obs]))
        distribution = torch.distributions.Categorical(logits=output["logits"][0])
        log_prob = distribution.log_prob(torch.tensor(decision["action_index"]))
        self.assertEqual(decision["log_prob"], log_prob.item())
        self.assertEqual(decision["value"], output["value"][0].item())
        self.assertIs(type(agent.act(obs)), int)

    def test_forced_end_turn_and_terminal_observation(self):
        obs = small_observation()
        obs["legal_actions"] = [0]
        decision = NeuralAgent(self.model).sample(obs)
        self.assertEqual(decision["action_id"], 0)
        self.assertEqual(decision["log_prob"], 0.0)
        obs["legal_actions"] = []
        obs["terminated"] = True
        batch = batch_observations([obs])
        result = self.model(batch)
        self.assertTrue(torch.isfinite(result["value"]).all())
        self.assertTrue(torch.isneginf(result["logits"]).all())
        with self.assertRaises(ValueError):
            NeuralAgent(self.model).sample(obs)

    def test_gradients_reach_graph_attack_end_and_value_parameters(self):
        batch = batch_observations([small_observation()])
        output = self.model(batch)
        loss = -output["logits"].log_softmax(-1)[0, 1] + (output["value"] - 1).square().mean()
        loss.backward()
        for name in ("node_encoder", "context_encoder", "message_layers", "attack_head", "end_head", "value_head"):
            gradients = [p.grad for p in getattr(self.model, name).parameters()]
            self.assertTrue(all(g is not None and torch.isfinite(g).all() for g in gradients), name)
            self.assertGreater(sum(g.abs().sum().item() for g in gradients), 0.0, name)
        self.assertTrue(math.isfinite(loss.item()))
        self.assertEqual(self.model.architecture, {"hidden_size": 24, "layers": 2})

    def test_agent_actions_remain_legal_across_real_game(self):
        env = DiceWarsEnv(players=3, territories=9, seed=7, map_style="island", max_steps=80)
        agent = NeuralAgent(self.model)
        while not env.done:
            obs = env.observe()
            action = agent.act(obs)
            self.assertIn(action, obs["legal_actions"])
            env.step(action)


if __name__ == "__main__":
    unittest.main()
