"""Hand-derived return targets and actual graph-policy optimization checks."""

import copy
import math
import unittest

import torch
from torch import nn

from dicewars import DiceWarsEnv
from training.arena import LearnerArena
from training.model import GraphPolicy, NeuralAgent
from training.ppo import compute_gae, prepare_targets, update_policy


CONFIG = {
    "gae_lambda": .99, "epochs": 2, "minibatch_size": 8,
    "clip_epsilon": .2, "value_coefficient": .5, "entropy_coefficient": .01,
    "max_grad_norm": .5, "target_kl": .5,
}


class KnownValue(nn.Module):
    """Return the public remaining-step fraction, so targets are hand-checkable."""

    def forward(self, batch):
        return {"value": batch["context"][:, 26]}


def observation_with_remaining_fraction(fraction):
    env = DiceWarsEnv(players=2, territories=4, seed=3, map_style="island", max_steps=100)
    obs = env.observe()
    obs["steps"] = int(round(100 * (1 - fraction)))
    return obs


def collect_small_rollout(model, count=24):
    """Collect real single-player trajectories against the frozen same model."""
    learner = NeuralAgent(model)
    records = []
    episode = 0
    while len(records) < count:
        arena = LearnerArena(
            {"players": 2, "territories": 6, "map_style": "island", "max_steps": 80, "max_turns": 30},
            learner_seat=episode % 2,
            opponents={1 - episode % 2: NeuralAgent(model)}, seed=300 + episode, episode_id=episode,
        )
        while not arena.done and len(records) < count:
            obs = arena.observation
            decision = learner.sample(obs)
            transition = arena.step(decision["action_id"])
            records.append({
                "episode_id": episode, "learner_seat": arena.learner_seat,
                "observation": obs, "candidate_action_ids": sorted(obs["legal_actions"]),
                "action_id": decision["action_id"], "action_index": decision["action_index"],
                "old_log_prob": decision["log_prob"], "old_value": decision["value"],
                "next_observation": transition["next_observation"], "reward": transition["reward"],
                "player_terminal": transition["player_terminal"], "policy_version": 0,
            })
        episode += 1
        if episode > 100:
            raise AssertionError("Small rollout failed to collect enough learner decisions")
    return records


class GAETests(unittest.TestCase):
    def assertSequenceAlmostEqual(self, actual, expected):
        self.assertEqual(len(actual), len(expected))
        for a, b in zip(actual, expected):
            self.assertAlmostEqual(a, b, places=6)

    def test_interleaved_trajectories_terminal_and_rollout_bootstrap(self):
        # A0, B0, A1-terminal, B1-rollout-cut; B's final value is bootstrapped.
        advantage, returns = compute_gae(
            rewards=[0., 0., 1., 0.], values=[.2, .4, .6, .5],
            next_values=[.6, .5, 123., .8], terminals=[False, False, True, False],
            trajectory_ids=["A", "B", "A", "B"], gae_lambda=.5,
        )
        self.assertSequenceAlmostEqual(advantage, [.6, .25, .4, .3])
        self.assertSequenceAlmostEqual(returns, [.8, .65, 1., .8])

    def test_lambda_one_equals_terminal_monte_carlo_return(self):
        advantage, returns = compute_gae(
            rewards=[0., 0., 1.], values=[.2, .7, .4],
            next_values=[.7, .4, 999.], terminals=[False, False, True],
            trajectory_ids=[0, 0, 0], gae_lambda=1.,
        )
        self.assertSequenceAlmostEqual(advantage, [.8, .3, .6])
        self.assertSequenceAlmostEqual(returns, [1., 1., 1.])

    def test_lambda_one_bootstraps_only_unfinished_tail(self):
        advantage, returns = compute_gae(
            rewards=[0., 0.], values=[.2, .6], next_values=[.6, .8],
            terminals=[False, False], trajectory_ids=[0, 0], gae_lambda=1.,
        )
        self.assertSequenceAlmostEqual(advantage, [.6, .2])
        self.assertSequenceAlmostEqual(returns, [.8, .8])

    def test_terminal_cuts_even_if_trajectory_key_is_reused(self):
        advantage, returns = compute_gae(
            rewards=[0., 1., 0.], values=[.2, .6, .3], next_values=[.6, 999., .7],
            terminals=[False, True, False], trajectory_ids=[0, 0, 0], gae_lambda=1.,
        )
        self.assertSequenceAlmostEqual(advantage, [.8, .4, .4])
        self.assertSequenceAlmostEqual(returns, [1., 1., .7])

    def test_lambda_zero_is_one_step_td(self):
        advantage, returns = compute_gae(
            rewards=[0., 1.], values=[.2, .6], next_values=[.6, 999.],
            terminals=[False, True], trajectory_ids=[0, 0], gae_lambda=0.,
        )
        self.assertSequenceAlmostEqual(advantage, [.4, .4])
        self.assertSequenceAlmostEqual(returns, [.6, 1.])

    def test_formal_limit_or_confirmed_loss_has_zero_target_without_bootstrap(self):
        # The training task defines a formal cap as a completed no-win result.
        advantage, returns = compute_gae(
            rewards=[0.], values=[.7], next_values=[.99], terminals=[True],
            trajectory_ids=[0], gae_lambda=1.,
        )
        self.assertSequenceAlmostEqual(advantage, [-.7])
        self.assertSequenceAlmostEqual(returns, [0.])

    def test_prepare_targets_separates_episodes_and_marks_tail_cuts(self):
        records = [
            {"episode_id": 10, "learner_seat": 0, "old_value": .2, "reward": 0.,
             "player_terminal": False, "next_observation": observation_with_remaining_fraction(.6)},
            {"episode_id": 11, "learner_seat": 0, "old_value": .4, "reward": 0.,
             "player_terminal": False, "next_observation": observation_with_remaining_fraction(.9)},
            {"episode_id": 10, "learner_seat": 0, "old_value": .6, "reward": 1.,
             "player_terminal": True, "next_observation": None},
            {"episode_id": 12, "learner_seat": 1, "old_value": .5, "reward": 0.,
             "player_terminal": False, "next_observation": observation_with_remaining_fraction(.8)},
        ]
        prepare_targets(KnownValue(), records, gae_lambda=1., chunk_size=1)
        self.assertSequenceAlmostEqual([r["next_old_value"] for r in records], [.6, .9, 0., .8])
        self.assertSequenceAlmostEqual([r["advantage"] for r in records], [.8, .5, .4, .3])
        self.assertSequenceAlmostEqual([r["value_target"] for r in records], [1., .9, 1., .8])
        self.assertEqual([r["rollout_cut"] for r in records], [False, True, False, True])

    def test_invalid_gae_array_lengths_and_lambda_are_rejected(self):
        with self.assertRaises(ValueError):
            compute_gae([0], [], [0], [False], [0])
        for value in [-.01, 1.01, float("nan")]:
            with self.subTest(value=value), self.assertRaises(ValueError):
                compute_gae([0], [0], [0], [False], [0], value)


class PPOUpdateTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        torch.set_num_threads(1)

    def setUp(self):
        torch.manual_seed(912)
        self.model = GraphPolicy(hidden_size=16, layers=1)
        self.optimizer = torch.optim.Adam(self.model.parameters(), lr=3e-4)

    def test_real_rollout_has_finite_loss_and_changes_parameters(self):
        records = collect_small_rollout(self.model)
        before = {name: parameter.detach().clone() for name, parameter in self.model.named_parameters()}
        metrics = update_policy(self.model, self.optimizer, records, CONFIG)
        self.assertTrue(all(math.isfinite(value) for value in metrics.values()))
        self.assertGreater(metrics["optimizer_steps"], 0)
        self.assertGreater(metrics["policy_samples"], 0)
        self.assertGreater(metrics["parameter_max_change"], 0.)
        self.assertTrue(any(not torch.equal(parameter, before[name])
                            for name, parameter in self.model.named_parameters()))
        self.assertTrue(any(not torch.equal(parameter, before[name])
                            for name, parameter in self.model.named_parameters()
                            if name.startswith("attack_head.")))
        self.assertEqual(metrics["samples"], len(records))
        self.assertTrue(all("value_target" in row and "rollout_cut" in row for row in records))

    def forced_only_records(self):
        env = DiceWarsEnv(players=2, territories=4, seed=10, map_style="island")
        env.dice = [1] * env.n
        obs = env.observe()
        self.assertEqual(obs["legal_actions"], [0])
        decision = NeuralAgent(self.model).sample(obs)
        # Synthetic final target isolates value learning from actor learning.
        return [{
            "episode_id": 20 + i, "learner_seat": obs["player_id"], "observation": copy.deepcopy(obs),
            "candidate_action_ids": [0], "action_id": 0, "action_index": 0,
            "old_log_prob": decision["log_prob"], "old_value": decision["value"],
            "next_observation": None, "reward": 1., "player_terminal": True,
        } for i in range(2)]

    def assert_forced_update_leaves_heads_unchanged(self):
        records = self.forced_only_records()
        before = {name: parameter.detach().clone() for name, parameter in self.model.named_parameters()}
        metrics = update_policy(self.model, self.optimizer, records, CONFIG)
        self.assertEqual(metrics["policy_samples"], 0)
        self.assertEqual(metrics["policy_loss"], 0.)
        self.assertEqual(metrics["entropy"], 0.)
        self.assertGreater(metrics["parameter_max_change"], 0.)
        for name, parameter in self.model.named_parameters():
            if name.startswith(("attack_head.", "end_head.")):
                self.assertTrue(torch.equal(parameter, before[name]), name)
        self.assertTrue(any(not torch.equal(parameter, before[name])
                            for name, parameter in self.model.named_parameters()
                            if name.startswith("value_head.")))

    def test_forced_only_rows_train_value_but_not_actor_heads(self):
        self.assert_forced_update_leaves_heads_unchanged()

    def test_forced_only_rows_do_not_apply_old_adam_actor_momentum(self):
        # Zero gradients still trigger Adam momentum updates; None gradients do not.
        for parameter in self.model.parameters():
            parameter.grad = torch.ones_like(parameter)
        self.optimizer.step()
        self.optimizer.zero_grad(set_to_none=True)
        self.assert_forced_update_leaves_heads_unchanged()

    def test_candidate_drift_is_rejected(self):
        records = collect_small_rollout(self.model, 1)
        records[0]["candidate_action_ids"] = records[0]["candidate_action_ids"] + [9999]
        with self.assertRaisesRegex(ValueError, "candidate"):
            update_policy(self.model, self.optimizer, records, CONFIG)

    def test_changed_legal_mask_is_rejected(self):
        records = collect_small_rollout(self.model, 12)
        row = next(r for r in records if len(r["candidate_action_ids"]) > 1)
        row["observation"]["legal_actions"] = [0]
        with self.assertRaisesRegex(ValueError, "candidate"):
            update_policy(self.model, self.optimizer, [row], CONFIG)

    def test_selected_action_index_and_id_must_agree(self):
        records = collect_small_rollout(self.model, 12)
        row = next(r for r in records if len(r["candidate_action_ids"]) > 1)
        row["action_index"] = 0
        row["action_id"] = row["candidate_action_ids"][1]
        with self.assertRaises(ValueError):
            update_policy(self.model, self.optimizer, [row], CONFIG)

    def test_selected_padding_index_is_rejected(self):
        records = collect_small_rollout(self.model, 12)
        shortest = min(records, key=lambda row: len(row["candidate_action_ids"]))
        longest = max(records, key=lambda row: len(row["candidate_action_ids"]))
        self.assertLess(len(shortest["candidate_action_ids"]), len(longest["candidate_action_ids"]))
        shortest["action_index"] = len(shortest["candidate_action_ids"])
        with self.assertRaises(ValueError):
            update_policy(self.model, self.optimizer, [shortest, longest], CONFIG)

    def test_empty_rollout_is_rejected(self):
        with self.assertRaises(ValueError):
            update_policy(self.model, self.optimizer, [], CONFIG)


if __name__ == "__main__":
    unittest.main()
