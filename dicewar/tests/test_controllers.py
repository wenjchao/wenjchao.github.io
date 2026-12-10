"""Mid-game takeover, concurrency and deterministic save continuation."""
import copy
import json
import sys
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from dicewars import Session, Conflict, CONTROLLERS, OriginalAgent, HeuristicAgent, RandomAgent


class ControllerTests(unittest.TestCase):
    def setUp(self):
        self.session = Session(["human"] * 3, seed=42, territories=12)
        self.session.act(self.session.env.current_player, self.session.env.legal_actions()[1])

    def body(self, **extra):
        return {"game_id": self.session.game_id, "revision": self.session.revision, **extra}

    def switch(self, controllers):
        return self.session.command("/api/controllers", self.body(controllers=controllers))

    def test_switch_each_controller_preserves_entire_game_and_rng(self):
        s = self.session
        p = s.env.current_player
        untouched = s.agents[(p + 1) % s.env.players]
        # A previously used stream must not be reseeded on takeover.
        s.agents[p].rng.random()
        s.last_tick, s.next_bot_at, s.paused = 123.0, 456.0, True
        for controller in CONTROLLERS:
            before = s.save()
            controllers = s.controllers[:]
            controllers[p] = controller
            view = self.switch(controllers)
            after = s.save()
            for key in set(before) - {"controllers", "controller_history", "revision"}:
                self.assertEqual(after[key], before[key], key)
            self.assertEqual(view["observation"], s.env.observe())
            self.assertEqual(view["config"]["controllers"], controllers)
            self.assertEqual((s.last_tick, s.next_bot_at), (123.0, 456.0))
            self.assertIs(s.agents[(p + 1) % s.env.players], untouched)
            expected = {"original": OriginalAgent, "random": RandomAgent}.get(controller, HeuristicAgent)
            self.assertIs(type(s.agents[p]), expected)
            changed = controllers != before["controllers"]
            self.assertEqual(after["revision"], before["revision"] + int(changed))
            self.assertEqual(len(after["controller_history"]), len(before["controller_history"]) + int(changed))
            self.assertEqual(after["controller_history"][-1]["controllers"], controllers)
            controllers[p] = "invalid"  # Command inputs are not retained by reference.
            self.assertNotIn("invalid", s.controllers)

    def test_human_ai_human_and_external_gates(self):
        s = self.session
        p = s.env.current_player
        controllers = s.controllers[:]
        controllers[p] = "original"
        self.switch(controllers)
        before = s.save()
        with self.assertRaises(ValueError):
            s.command("/api/action", self.body(player_id=p, action=0))
        self.assertEqual(before, s.save())
        s.next_bot_at = s.last_tick = 0
        s.command("/api/tick", self.body(delay_ms=80))
        self.assertEqual(s.env.steps, before["environment"]["steps"] + 1)
        self.switch(["human"] * 3)
        # Being paused must not block the new human player's legal action.
        s.command("/api/control", self.body(paused=True))
        before = s.env.steps
        s.command("/api/action", self.body(player_id=s.env.current_player, action=0))
        self.assertEqual(s.env.steps, before + 1)
        self.switch(["external"] * 3)
        s.command("/api/control", self.body(paused=False))
        before = s.save()
        s.command("/api/tick", self.body(delay_ms=80))
        self.assertEqual(s.save(), before)
        s.command("/api/action", self.body(player_id=s.env.current_player, action=0))
        self.assertEqual(s.env.steps, before["environment"]["steps"] + 1)

    def test_invalid_requests_are_atomic(self):
        s = self.session
        before = s.save()
        for invalid in (None, "human", {}, [], ["human"] * 2, ["human"] * 4,
                        ["human", "typo", "random"], ["human", None, "random"],
                        ["human", ["random"], "random"]):
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                self.switch(invalid)
            self.assertEqual(s.save(), before)
        with self.assertRaises(ValueError):
            s.command("/api/controllers", self.body(controllers=["human"] * 3, reset=True))
        self.assertEqual(s.save(), before)

    def test_racing_action_and_takeover_only_one_commits(self):
        s = self.session
        controllers = ["original"] * 3
        takeover = self.body(controllers=controllers)
        action = self.body(player_id=s.env.current_player, action=0)
        before = s.save()
        def call(item):
            try:
                s.command(*item)
                return True
            except Conflict:
                return False
        with ThreadPoolExecutor(max_workers=2) as pool:
            results = list(pool.map(call, [("/api/controllers", takeover), ("/api/action", action)]))
        self.assertEqual(sum(results), 1)
        self.assertEqual(s.revision, before["revision"] + 1)
        self.assertEqual(s.env.steps, before["environment"]["steps"] + int(results[1]))
        self.assertEqual(s.controllers, controllers if results[0] else before["controllers"])

    def test_history_save_load_and_future_ai_sequence(self):
        s = self.session
        self.switch(["original", "heuristic", "random"])
        s.agents[0].rng.random()
        self.switch(["human", "external", "original"])
        s.act(s.env.current_player, 0)
        self.switch(["original", "heuristic", "random"])
        saved = json.loads(json.dumps(s.save()))
        restored = Session(["human"] * 2, seed=0, territories=2)
        restored.load(saved)
        self.assertEqual(restored.controller_history, s.controller_history)
        self.assertEqual([r["step"] for r in s.controller_history], [0, 1, 1, 2])
        for _ in range(30):
            if s.env.done:
                break
            p = s.env.current_player
            a = s.agents[p].act(s.env.observe())
            b = restored.agents[p].act(restored.env.observe())
            self.assertEqual(a, b)
            self.assertEqual(s.act(p, a), restored.act(p, b))
        self.assertEqual(s.env.snapshot(), restored.env.snapshot())
        self.assertEqual([a.rng.getstate() for a in s.agents], [a.rng.getstate() for a in restored.agents])

    def test_old_save_migrates_without_changing_rng_or_actions(self):
        s = self.session
        old = s.save()
        del old["controller_history"]
        s.load(old)
        self.assertEqual(s.controller_history, [{"step": old["initial"]["steps"], "controllers": old["controllers"]}])
        for key in ("environment", "initial", "history", "agent_rng", "controllers"):
            self.assertEqual(s.save()[key], old[key])

    def test_malformed_history_does_not_replace_game(self):
        s = self.session
        s.act(s.env.current_player, 0)
        before = s.save()
        row = {"step": 0, "controllers": s.controllers[:]}
        invalids = [None, [], {}, [None], [{"step": 0}],
                    [{**row, "step": True}], [{**row, "step": 1}],
                    [row, {**row, "step": 3}], [row, {**row, "step": 2}, {**row, "step": 1}],
                    [row, {"step": 1, "controllers": ["human"] * 2}],
                    [row, {"step": 1, "controllers": ["random"] * 3}],
                    [row, {**row, "extra": 1}]]
        for invalid in invalids:
            bad = copy.deepcopy(before)
            bad["controller_history"] = invalid
            with self.subTest(invalid=invalid), self.assertRaises(ValueError):
                s.load(bad)
            self.assertEqual(s.save(), before)

    def test_preview_and_finished_do_not_start_or_restart(self):
        for phase, limit in (("title", 100), ("preview", 100), ("playing", 1)):
            s = Session(["human"] * 2, seed=7, territories=2, max_steps=limit, phase=phase)
            if phase == "playing":
                s.act(s.env.current_player, 0)
                self.assertTrue(s.env.done)
            self.session = s
            before = s.save()
            self.switch(["original", "human"])
            s.command("/api/tick", self.body(delay_ms=80))
            self.assertEqual(s.phase, phase)
            self.assertEqual(s.env.snapshot(), before["environment"])


if __name__ == "__main__":
    unittest.main()
