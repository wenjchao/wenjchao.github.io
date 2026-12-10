"""Evaluation accounting and live HTTP ownership/race regressions."""

from contextlib import contextmanager
import copy
from http.server import ThreadingHTTPServer
import io
import json
from pathlib import Path
import tempfile
import threading
import unittest
from unittest.mock import patch

import torch

from dicewars import DiceWarsEnv, Session, handler_for
from training import CHECKPOINT_VERSION, ENCODER_VERSION
from training.config import validate_config
from training.evaluate import evaluate_checkpoint, load_agent, main as evaluate_main, write_report
from training.model import GraphPolicy
from training.play import LocalGameClient, decision_cycle, run_client


@contextmanager
def local_server(phase="playing", controllers=None):
    session = Session(controllers or ["external", "external", "external"],
                      seed=42, territories=9, map_style="island", phase=phase,
                      max_steps=20, max_turns=20)
    commands = []
    handler = handler_for(session)

    class RecordingHandler(handler):
        def do_POST(self):
            commands.append(self.path)
            super().do_POST()

    server = ThreadingHTTPServer(("127.0.0.1", 0), RecordingHandler)
    server.daemon_threads = True
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    client = LocalGameClient("http://127.0.0.1:%s" % server.server_port)
    try:
        yield session, client, commands
    finally:
        server.shutdown()
        server.server_close()
        thread.join(timeout=2)


def change_controllers(session, controllers):
    return session.command("/api/controllers", {
        "game_id": session.game_id, "revision": session.revision,
        "controllers": controllers,
    })


class EvaluationTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.old_threads = torch.get_num_threads()
        torch.set_num_threads(1)
        cls.directory = tempfile.TemporaryDirectory()
        cls.path = Path(cls.directory.name) / "synthetic.pt"
        cls.config = validate_config({
            "game": {"players": 3, "territories": 9, "map_style": "island",
                     "max_steps": 1, "max_turns": 20},
            "model": {"hidden_size": 8, "layers": 1},
        })
        with torch.random.fork_rng(devices=[]):
            torch.manual_seed(17)
            model = GraphPolicy(**cls.config["model"])
            cls.weights = copy.deepcopy(model.state_dict())
        torch.save({"format": "dicewars-training", "version": CHECKPOINT_VERSION,
                    "encoder_version": ENCODER_VERSION, "config": cls.config,
                    "model": cls.weights, "update": 7}, cls.path)

    @classmethod
    def tearDownClass(cls):
        cls.directory.cleanup()
        torch.set_num_threads(cls.old_threads)

    def test_load_agent_restores_weights_and_selects_legal_actions(self):
        agent, payload = load_agent(self.path)
        self.assertEqual(payload["update"], 7)
        self.assertFalse(agent.model.training)
        for key, expected in self.weights.items():
            self.assertTrue(torch.equal(agent.model.state_dict()[key], expected))
        env = DiceWarsEnv(players=3, territories=9, map_style="island", seed=22)
        observation = env.observe()
        self.assertIn(agent.act(observation), observation["legal_actions"])

    def test_full_denominator_seat_rotation_and_reproducibility(self):
        torch.manual_seed(900)
        before = torch.get_rng_state().clone()
        report = evaluate_checkpoint(self.path, games=6, seed=12345,
                                     torch_seed=987, opponent="original")
        self.assertTrue(torch.equal(before, torch.get_rng_state()))
        self.assertEqual(report, evaluate_checkpoint(self.path, games=6, seed=12345,
                                                      torch_seed=987, opponent="original"))
        self.assertEqual(report["summary"], {
            "games": 6, "wins": 0, "losses": 0, "truncated": 6, "win_rate": 0.0})
        self.assertEqual([row["learner_seat"] for row in report["games"]], [0, 1, 2, 0, 1, 2])
        self.assertEqual([row["games"] for row in report["by_seat"]], [2, 2, 2])
        self.assertEqual([row["seed"] for row in report["games"]], list(range(12345, 12351)))
        self.assertEqual([row["policy_seed"] for row in report["games"]], list(range(987, 993)))
        self.assertEqual(report["model_update"], 7)
        self.assertEqual(report["model_config"], self.config["model"])
        self.assertTrue(all(row["steps"] == 1 and row["winner"] is None for row in report["games"]))
        json.dumps(report, allow_nan=False)

    def test_evaluation_finishes_global_game_after_learner_elimination(self):
        # Begin with learner seat 0 already eliminated, but both opponents alive.
        # This is deliberately not a LearnerArena: the remaining game must run.
        created = []

        def environment_factory(**kwargs):
            env = DiceWarsEnv(**kwargs)
            env.owners = [1 if i % 2 else 2 for i in range(env.n)]
            env.dice = [1] * env.n
            env.order = [1, 2, 0]
            env.cursor = 0
            env.validate()
            created.append(env)
            return env

        with patch("training.evaluate.DiceWarsEnv", side_effect=environment_factory):
            report = evaluate_checkpoint(self.path, games=1, max_steps=6, opponent="random")
        self.assertTrue(created[0].done)
        self.assertGreater(created[0].steps, 0)
        self.assertEqual(report["games"][0]["steps"], created[0].steps)
        self.assertNotEqual(report["games"][0]["outcome"], "win")

    def test_invalid_options_rejected_before_checkpoint_loading(self):
        for kwargs in ({"games": 0}, {"seed": -1}, {"torch_seed": -1},
                       {"threads": 0}, {"opponent": "learned"},
                       {"players": 1}, {"territories": 65}, {"max_steps": 0}):
            with self.subTest(kwargs=kwargs), patch("training.evaluate.load_agent") as loader:
                with self.assertRaises(ValueError):
                    evaluate_checkpoint(self.path, **kwargs)
                loader.assert_not_called()

    def test_invalid_combined_override_never_generates_board(self):
        with patch("training.evaluate.DiceWarsEnv") as environment:
            with self.assertRaises(ValueError):
                evaluate_checkpoint(self.path, players=8, territories=4)
            environment.assert_not_called()

    def test_report_creation_is_exclusive_and_cli_checks_before_evaluation(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "report.json"
            write_report({"original": True}, path)
            with self.assertRaises(FileExistsError):
                write_report({"replacement": True}, path)
            with patch("training.evaluate.evaluate_checkpoint") as evaluation, \
                    patch("sys.stderr", new_callable=io.StringIO):
                with self.assertRaises(SystemExit) as error:
                    evaluate_main([str(self.path), "--output", str(path)])
                self.assertEqual(error.exception.code, 1)
                evaluation.assert_not_called()
            self.assertEqual(json.loads(path.read_text()), {"original": True})

    def test_live_neural_agent_posts_one_legal_action(self):
        agent, _ = load_agent(self.path, greedy=True)
        with local_server() as (session, client, commands):
            seat = session.env.current_player
            result = run_client(client, agent, player=seat, once=True, emit=None)
            self.assertEqual(result["status"], "acted")
            self.assertEqual(session.env.steps, 1)
            self.assertEqual(commands, ["/api/action"])

    def test_live_human_takeover_stops_actions_and_bot_ticks(self):
        agent, _ = load_agent(self.path)
        with local_server() as (session, client, commands):
            seat = session.env.current_player
            controllers = session.controllers[:]
            controllers[seat] = "human"
            change_controllers(session, controllers)
            before = session.env.snapshot()
            with patch.object(agent, "act", wraps=agent.act) as act:
                result = run_client(client, agent, player=seat, drive_bots=True, emit=None)
                act.assert_not_called()
            self.assertEqual(result["status"], "not_external")
            self.assertEqual(session.env.snapshot(), before)
            self.assertEqual(commands, [])

    def test_takeover_between_observation_and_submission_is_not_retried(self):
        agent, _ = load_agent(self.path)
        with local_server() as (session, client, commands):
            seat = session.env.current_player
            infer = agent.act

            def infer_then_handoff(observation):
                action = infer(observation)
                controllers = session.controllers[:]
                controllers[seat] = "human"
                change_controllers(session, controllers)
                return action

            with patch.object(agent, "act", side_effect=infer_then_handoff) as act:
                result = run_client(client, agent, player=seat, once=True,
                                    drive_bots=True, poll_interval=0, emit=None)
                self.assertEqual(act.call_count, 1)
            self.assertEqual(result["status"], "not_external")
            self.assertEqual(session.env.steps, 0)
            # One stale POST was refused with 409; no action or tick after the
            # client learned that the seat had become human-controlled.
            self.assertEqual(commands, ["/api/action"])

    def test_conflict_refreshes_and_recomputes_instead_of_resending_action(self):
        agent, _ = load_agent(self.path)
        with local_server() as (session, client, commands):
            seat = session.env.current_player
            infer = agent.act
            calls = []

            def infer_then_change_revision(observation):
                action = infer(observation)
                calls.append(observation["steps"])
                if len(calls) == 1:
                    session.command("/api/control", {"game_id": session.game_id,
                                    "revision": session.revision, "paused": True})
                return action

            with patch.object(agent, "act", side_effect=infer_then_change_revision):
                result = run_client(client, agent, player=seat, once=True,
                                    poll_interval=0, emit=None)
            self.assertEqual(result["status"], "acted")
            self.assertEqual(calls, [0, 0])
            self.assertEqual(session.env.steps, 1)
            self.assertEqual(commands, ["/api/action", "/api/action"])

    def test_preview_waits_and_game_replacement_stops_without_mutations(self):
        agent, _ = load_agent(self.path)
        with local_server(phase="preview") as (session, client, commands):
            seat = session.env.current_player
            result = decision_cycle(client, agent, player=seat, drive_bots=True)
            self.assertEqual(result["status"], "not_playing")
            old_id = session.game_id
            session.new(session.controllers, seed=43, territories=9)
            result = decision_cycle(client, agent, player=seat, drive_bots=True,
                                    game_id=old_id)
            self.assertEqual(result["status"], "game_changed")
            self.assertEqual(session.env.steps, 0)
            self.assertEqual(commands, [])

    def test_client_rejects_nonlocal_or_nonorigin_urls(self):
        for url in ("https://127.0.0.1:8765", "http://example.com:8765",
                    "http://127.0.0.1:8765/path", "http://localhost",
                    "http://x:y@localhost:8765", "http://localhost:8765?x=1"):
            with self.subTest(url=url), self.assertRaises(ValueError):
                LocalGameClient(url)


if __name__ == "__main__":
    unittest.main()
