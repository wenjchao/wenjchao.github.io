"""Behavioral tests for the learner timeline, outcome boundaries, and resume."""

import copy
from dataclasses import asdict
import io
import random
import unittest
from unittest.mock import patch

import torch

from dicewars import DiceWarsEnv, HeuristicAgent, HeuristicConfig, OriginalAgent, RandomAgent
from training.arena import LearnerArena, opponent_metadata
from training.model import GraphPolicy, NeuralAgent


class EndTurnAgent:
    def __init__(self):
        self.calls = 0

    def act(self, observation):
        self.calls += 1
        return 0


class AttackAgent(EndTurnAgent):
    def __init__(self, action):
        super().__init__()
        self.action = action

    def act(self, observation):
        self.calls += 1
        return self.action


def fixture_env(players=3, territories=6, **limits):
    env = DiceWarsEnv(players=players, territories=territories,
                      seed=19, map_style="island", **limits)
    env.order = list(range(players))
    env.cursor = 0
    return env


def injected_arena(env, opponents=None, learner_seat=0):
    if opponents is None:
        opponents = {p: EndTurnAgent() for p in range(env.players)
                     if p != learner_seat}
    # Only arrange a deterministic board/turn for tests. Production construction
    # still uses the real DiceWarsEnv without any fixtures or rewritten rules.
    with patch("training.arena.DiceWarsEnv", return_value=env):
        return LearnerArena({}, learner_seat, opponents, env.seed, episode_id=7)


def battle_env(players=3, attacker=0, defender=1):
    env = fixture_env(players=players, territories=max(players, 6))
    source = 0
    target = env.board["neighbors"][source][0]
    env.owners = [2 if players > 2 else attacker] * env.n
    env.owners[source] = attacker
    env.owners[target] = defender
    env.dice = [1] * env.n
    env.dice[source] = 8
    env.cursor = env.order.index(attacker)
    env.rng = random.Random(0)
    env.validate()
    return env, source, target


class ArenaTests(unittest.TestCase):
    def test_end_turn_returns_same_learner_after_opponents(self):
        env = fixture_env()
        arena = injected_arena(env)
        before = arena.observation
        result = arena.step(0)
        self.assertEqual(result["engine_steps"], 3)
        self.assertEqual(result["next_observation"]["current_player"], 0)
        self.assertEqual(result["next_observation"]["player_id"], 0)
        self.assertEqual(result["next_observation"]["steps"], before["steps"] + 3)
        self.assertEqual([a.calls for a in arena.opponents.values()], [1, 1])
        self.assertFalse(result["player_terminal"])
        self.assertEqual(result["reward"], 0.0)
        self.assertIsNone(result["outcome"])
        with self.assertRaises(ValueError):
            arena.outcome()
        copied = arena.observation
        copied["dice"][0] = 999
        self.assertNotEqual(arena.env.dice[0], 999)

    def test_attack_does_not_artificially_advance_turn(self):
        env, source, target = battle_env()
        arena = injected_arena(env)
        result = arena.step(env.attack_id(source, target))
        self.assertEqual(result["engine_steps"], 1)
        self.assertEqual(result["next_observation"]["current_player"], 0)
        self.assertTrue(result["info"]["learner_event"]["won"])
        self.assertEqual(env.owners[target], 0)
        self.assertEqual(env.turns, 0)
        self.assertEqual([a.calls for a in arena.opponents.values()], [0, 0])
        self.assertFalse(result["player_terminal"])
        self.assertEqual(result["reward"], 0.0)

    def test_final_capture_reward_one_and_no_more_actions(self):
        env, source, target = battle_env(players=2)
        arena = injected_arena(env)
        result = arena.step(env.attack_id(source, target))
        self.assertEqual(result["reward"], 1.0)
        self.assertTrue(result["player_terminal"])
        self.assertTrue(result["episode_terminated"])
        self.assertFalse(result["episode_truncated"])
        self.assertIsNone(result["next_observation"])
        self.assertEqual(arena.outcome()["outcome"], "win")
        self.assertEqual(arena.outcome()["winner"], 0)
        before = env.snapshot()
        with self.assertRaises(ValueError):
            arena.step(0)
        self.assertEqual(env.snapshot(), before)

    def test_elimination_before_first_decision_has_no_fake_action(self):
        env, source, target = battle_env(attacker=1, defender=0)
        opponents = {1: AttackAgent(env.attack_id(source, target)), 2: EndTurnAgent()}
        arena = injected_arena(env, opponents)
        self.assertTrue(arena.done)
        self.assertIsNone(arena.observation)
        self.assertEqual(arena.engine_steps, 1)
        self.assertFalse(env.terminated)
        self.assertFalse(env.truncated)
        self.assertIsNone(env.winner)
        self.assertEqual(arena.outcome()["outcome"], "loss")
        self.assertEqual(opponents[2].calls, 0)
        with self.assertRaises(ValueError):
            arena.step(0)

    def test_elimination_after_action_stops_without_global_termination(self):
        env, source, target = battle_env(attacker=1, defender=0)
        env.cursor = 0
        opponents = {1: AttackAgent(env.attack_id(source, target)), 2: EndTurnAgent()}
        arena = injected_arena(env, opponents)
        result = arena.step(0)
        self.assertTrue(result["player_terminal"])
        self.assertFalse(result["episode_terminated"])
        self.assertFalse(result["episode_truncated"])
        self.assertEqual(result["engine_steps"], 2)
        self.assertEqual(result["reward"], 0.0)
        self.assertIsNone(result["next_observation"])
        self.assertIsNone(arena.outcome()["winner"])
        self.assertEqual(arena.outcome()["outcome"], "loss")
        self.assertEqual(opponents[2].calls, 0)

    def test_formal_caps_are_player_terminal_with_zero_reward(self):
        for limit in ({"max_steps": 2}, {"max_turns": 2}):
            with self.subTest(limit=limit):
                arena = injected_arena(fixture_env(**limit))
                result = arena.step(0)
                self.assertTrue(result["player_terminal"])
                self.assertFalse(result["episode_terminated"])
                self.assertTrue(result["episode_truncated"])
                self.assertEqual(result["reward"], 0.0)
                self.assertIsNone(result["next_observation"])
                self.assertEqual(result["engine_steps"], 2)
                self.assertEqual(arena.outcome()["outcome"], "truncated")

    def test_cap_can_happen_before_first_learner_decision(self):
        env = fixture_env(max_steps=1)
        env.cursor = 1
        arena = injected_arena(env)
        self.assertTrue(arena.done)
        self.assertEqual(arena.engine_steps, 1)
        self.assertEqual(arena.outcome()["outcome"], "truncated")
        self.assertIsNone(arena.observation)

    def test_illegal_learner_actions_preserve_env_and_opponents(self):
        arena = injected_arena(fixture_env())
        invalid = [-1, True, 1.0, arena.env.action_count, "0"]
        invalid.append(next(a for a in range(arena.env.action_count)
                            if a not in arena.env.legal_actions()))
        for action in invalid:
            with self.subTest(action=action):
                before = arena.env.snapshot()
                with self.assertRaises((ValueError, TypeError)):
                    arena.step(action)
                self.assertEqual(arena.env.snapshot(), before)
                self.assertEqual([a.calls for a in arena.opponents.values()], [0, 0])

    def test_invalid_seat_configuration_is_rejected(self):
        for learner, opponents in ((True, {1: EndTurnAgent(), 2: EndTurnAgent()}),
                                   (0, {1: EndTurnAgent()}),
                                   (0, {1: EndTurnAgent(), 2: object()}),
                                   (0, {True: EndTurnAgent(), 2: EndTurnAgent()})):
            with self.subTest(learner=learner, opponents=opponents):
                with self.assertRaises(ValueError):
                    injected_arena(fixture_env(), opponents, learner)

    def test_neural_checkpoint_restores_sampling_and_environment_exactly(self):
        torch.manual_seed(83)
        model = GraphPolicy(hidden_size=16, layers=1)
        opponents = {p: NeuralAgent(model, greedy=False) for p in (1, 2)}
        opponents[1].version = 11
        opponents[2].version = "initial"
        arena = injected_arena(fixture_env(max_steps=60), opponents)
        state = arena.state_dict()
        self.assertEqual(state["version"], 2)
        self.assertTrue(all(row["kind"] == "neural" for row in state["opponents"]))
        # The exact file-loading policy used by training accepts this structure.
        buffer = io.BytesIO()
        torch.save(state, buffer)
        buffer.seek(0)
        state = torch.load(buffer, weights_only=True)
        torch_before = torch.get_rng_state().clone()
        python_before = random.getstate()
        restored = LearnerArena.from_state_dict(state)
        self.assertTrue(torch.equal(torch.get_rng_state(), torch_before))
        self.assertEqual(random.getstate(), python_before)
        self.assertEqual(restored.env.snapshot(), arena.env.snapshot())
        self.assertEqual(restored.episode_id, 7)
        self.assertEqual(restored.opponents[1].version, 11)
        self.assertEqual(restored.opponents[2].version, "initial")
        self.assertFalse(restored.opponents[1].greedy)
        # Both arenas receive the same learner actions and policy-sampling RNG.
        for _ in range(8):
            if arena.done:
                break
            rng = torch.get_rng_state().clone()
            result = arena.step(0)
            expected_rng = torch.get_rng_state().clone()
            torch.set_rng_state(rng)
            actual = restored.step(0)
            self.assertEqual(actual, result)
            self.assertEqual(restored.env.snapshot(), arena.env.snapshot())
            self.assertTrue(torch.equal(torch.get_rng_state(), expected_rng))

    def test_checkpoint_copies_parameters_and_rejects_wrong_boundary(self):
        model = GraphPolicy(hidden_size=16, layers=1)
        arena = injected_arena(fixture_env(),
                               {p: NeuralAgent(model) for p in (1, 2)})
        state = arena.state_dict()
        key, parameter = next(iter(model.named_parameters()))
        saved = state["opponents"][0]["model_state"][key].clone()
        with torch.no_grad():
            parameter.add_(1)
        self.assertTrue(torch.equal(state["opponents"][0]["model_state"][key], saved))
        broken = copy.deepcopy(state)
        broken["environment"]["cursor"] = 1
        before = torch.get_rng_state().clone()
        with self.assertRaises(ValueError):
            LearnerArena.from_state_dict(broken)
        self.assertTrue(torch.equal(torch.get_rng_state(), before))
        with self.assertRaises(ValueError):
            injected_arena(fixture_env()).state_dict()

    def test_builtin_checkpoint_preserves_each_rng_and_heuristic_configuration(self):
        config = HeuristicConfig(attack_threshold=.81, full_stack_threshold=.51,
                                 noise=.13, friendly_weight=.23)
        opponents = {1: OriginalAgent(111), 2: HeuristicAgent(222, config), 3: RandomAgent(333)}
        # Save advanced streams, so restoring only the initial seeds would fail.
        for seat, agent in opponents.items():
            for _ in range(7 + seat):
                agent.rng.random()
        arena = injected_arena(fixture_env(players=4, territories=8, max_steps=80), opponents)
        torch_before = torch.get_rng_state().clone()
        python_before = random.getstate()
        rng_before = {p: a.rng.getstate() for p, a in opponents.items()}
        state = arena.state_dict()
        self.assertEqual(state["version"], 2)
        self.assertEqual([r["kind"] for r in state["opponents"]], ["original", "heuristic", "random"])
        self.assertEqual(state["opponents"][1]["heuristic_config"], asdict(config))
        self.assertTrue(all("model_state" not in row for row in state["opponents"]))
        buffer = io.BytesIO()
        torch.save(state, buffer)
        buffer.seek(0)
        restored = LearnerArena.from_state_dict(torch.load(buffer, weights_only=True))
        self.assertTrue(torch.equal(torch.get_rng_state(), torch_before))
        self.assertEqual(random.getstate(), python_before)
        self.assertEqual([type(a) for a in restored.opponents.values()],
                         [OriginalAgent, HeuristicAgent, RandomAgent])
        self.assertEqual(asdict(restored.opponents[2].config), asdict(config))
        self.assertEqual({p: a.rng.getstate() for p, a in opponents.items()}, rng_before)
        self.assertEqual({p: a.rng.getstate() for p, a in restored.opponents.items()}, rng_before)
        for _ in range(12):
            if arena.done:
                break
            expected = arena.step(0)
            actual = restored.step(0)
            self.assertEqual(actual, expected)
            self.assertEqual(restored.env.snapshot(), arena.env.snapshot())
            self.assertEqual({p: a.rng.getstate() for p, a in restored.opponents.items()},
                             {p: a.rng.getstate() for p, a in arena.opponents.items()})
        self.assertGreater(arena.engine_steps, 0)
        self.assertTrue(torch.equal(torch.get_rng_state(), torch_before))
        self.assertEqual(random.getstate(), python_before)

    def test_legacy_version_one_neural_arena_still_loads(self):
        model = GraphPolicy(hidden_size=16, layers=1)
        opponents = {p: NeuralAgent(model) for p in (1, 2)}
        opponents[1].version = 3
        arena = injected_arena(fixture_env(), opponents)
        legacy = arena.state_dict()
        legacy["version"] = 1
        for row in legacy["opponents"]:
            del row["kind"]
        restored = LearnerArena.from_state_dict(legacy)
        self.assertEqual(restored.env.snapshot(), arena.env.snapshot())
        self.assertEqual(opponent_metadata(restored.opponents[1]), {"kind": "neural", "version": 3})
        self.assertEqual(opponent_metadata(restored.opponents[2]), {"kind": "neural", "version": None})
        self.assertEqual(restored.state_dict()["version"], 2)

    def test_mixed_neural_builtin_arena_restores_all_sampling_streams(self):
        model = GraphPolicy(hidden_size=16, layers=1)
        opponents = {1: NeuralAgent(model), 2: OriginalAgent(20),
                     3: HeuristicAgent(30), 4: RandomAgent(40)}
        opponents[1].version = 8
        arena = injected_arena(fixture_env(players=5, territories=10, max_steps=80), opponents)
        restored = LearnerArena.from_state_dict(arena.state_dict())
        self.assertEqual(opponent_metadata(restored.opponents[1]), {"kind": "neural", "version": 8})
        self.assertEqual(opponent_metadata(restored.opponents[2]), {"kind": "original"})
        for _ in range(8):
            if arena.done:
                break
            rng = torch.get_rng_state().clone()
            expected = arena.step(0)
            after = torch.get_rng_state().clone()
            torch.set_rng_state(rng)
            actual = restored.step(0)
            self.assertEqual(actual, expected)
            self.assertEqual(restored.env.snapshot(), arena.env.snapshot())
            self.assertTrue(torch.equal(torch.get_rng_state(), after))
            for seat in (2, 3, 4):
                self.assertEqual(arena.opponents[seat].rng.getstate(), restored.opponents[seat].rng.getstate())

    def test_new_checkpoint_requires_known_explicit_opponent_kind(self):
        arena = injected_arena(fixture_env(), {1: OriginalAgent(1), 2: RandomAgent(2)})
        for kind in ("unknown", "custom", None, {"kind": "random"}):
            with self.subTest(kind=kind):
                broken = arena.state_dict()
                broken["opponents"][0]["kind"] = kind
                torch_before = torch.get_rng_state().clone()
                python_before = random.getstate()
                with self.assertRaisesRegex(ValueError, "kind"):
                    LearnerArena.from_state_dict(broken)
                self.assertTrue(torch.equal(torch.get_rng_state(), torch_before))
                self.assertEqual(random.getstate(), python_before)
        missing = arena.state_dict()
        del missing["opponents"][0]["kind"]
        with self.assertRaisesRegex(ValueError, "kind"):
            LearnerArena.from_state_dict(missing)

    def test_outcome_identifies_builtin_opponents_even_before_first_action(self):
        env, _, _ = battle_env(attacker=1, defender=0)
        opponents = {1: OriginalAgent(7), 2: RandomAgent(9)}
        arena = injected_arena(env, opponents)
        self.assertTrue(arena.done)
        self.assertEqual(arena.outcome()["opponents"],
                         {"1": {"kind": "original"}, "2": {"kind": "random"}})
        self.assertEqual(arena.outcome()["outcome"], "loss")
        self.assertEqual(opponent_metadata(HeuristicAgent(2)), {"kind": "heuristic"})
        self.assertEqual(opponent_metadata(EndTurnAgent()), {"kind": "custom"})
        self.assertNotIn("rng", str(arena.outcome()["opponents"]))

    def test_custom_builtin_subclass_is_not_silently_serialized_as_builtin(self):
        class DifferentRandomAgent(RandomAgent):
            def act(self, observation):
                return 0

        custom = DifferentRandomAgent(1)
        self.assertEqual(opponent_metadata(custom), {"kind": "custom"})
        arena = injected_arena(fixture_env(), {1: custom, 2: RandomAgent(2)})
        with self.assertRaises(ValueError):
            arena.state_dict()


if __name__ == "__main__":
    unittest.main()
