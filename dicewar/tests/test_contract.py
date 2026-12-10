"""Contract and configuration regression tests; Python standard library only.

The small validator covers the JSON Schema keywords used by our contract;
it is not advertised as a general OpenAPI/JSON Schema validator.
"""
import copy
import json
import math
import subprocess
import sys
import tempfile
import threading
import unittest
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from http.server import ThreadingHTTPServer

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from dicewars import (DiceWarsEnv, Session, HeuristicAgent, HeuristicConfig,
                      PresentationConfig, openapi_document, handler_for, win_probability)


def validate(value, schema, document, path="$"):
    if "$ref" in schema:
        schema = document["components"]["schemas"][schema["$ref"].rsplit("/", 1)[1]]
    if "allOf" in schema:
        for part in schema["allOf"]:
            validate(value, part, document, path)
    if "oneOf" in schema:
        matches = 0
        for part in schema["oneOf"]:
            try:
                validate(value, part, document, path)
                matches += 1
            except AssertionError:
                pass
        assert matches == 1, path + " must match exactly one variant"
    if "anyOf" in schema:
        for part in schema["anyOf"]:
            try:
                validate(value, part, document, path)
                break
            except AssertionError:
                pass
        else:
            raise AssertionError(path + " matches no anyOf branch")
    if "const" in schema:
        assert value == schema["const"], path + " const"
    if "enum" in schema:
        assert value in schema["enum"], path + " enum"
    kind = schema.get("type")
    kinds = kind if isinstance(kind, list) else [kind] if kind else []
    predicates = {"null": lambda v: v is None, "boolean": lambda v: type(v) is bool,
        "integer": lambda v: type(v) is int, "number": lambda v: type(v) in (int, float) and math.isfinite(v),
        "string": lambda v: isinstance(v, str), "array": lambda v: isinstance(v, list),
        "object": lambda v: isinstance(v, dict)}
    if kinds:
        assert any(predicates[t](value) for t in kinds), path + " type " + str(kinds)
    if isinstance(value, dict):
        for key in schema.get("required", []):
            assert key in value, path + " missing " + key
        properties = schema.get("properties", {})
        if schema.get("additionalProperties") is False:
            assert not set(value) - set(properties), path + " unknown properties"
        for key, child in properties.items():
            if key in value:
                validate(value[key], child, document, path + "." + key)
    if isinstance(value, list):
        assert len(value) >= schema.get("minItems", 0), path + " too short"
        assert len(value) <= schema.get("maxItems", float("inf")), path + " too long"
        if "items" in schema:
            for i, child in enumerate(value):
                validate(child, schema["items"], document, path + "[" + str(i) + "]")
    if type(value) in (int, float):
        assert value >= schema.get("minimum", -float("inf")), path + " minimum"
        assert value <= schema.get("maximum", float("inf")), path + " maximum"


class ContractTests(unittest.TestCase):
    def setUp(self):
        self.session = Session(["external", "external"], seed=42, territories=8)
        self.document = openapi_document()

    def body(self, **extra):
        return {"game_id": self.session.game_id, "revision": self.session.revision, **extra}

    def test_export_has_no_drift(self):
        self.assertEqual(json.loads((ROOT / "docs/openapi.json").read_text()), self.document)

    def test_every_schema_reference_resolves(self):
        names = self.document["components"]["schemas"]
        def visit(node):
            if isinstance(node, dict):
                if "$ref" in node:
                    self.assertIn(node["$ref"].rsplit("/", 1)[1], names)
                for value in node.values():
                    visit(value)
            elif isinstance(node, list):
                for value in node:
                    visit(value)
        visit(self.document)

    def test_real_responses_match_schemas(self):
        s = self.session
        for _ in range(12):
            samples = {"State": s.view(), "SessionSave": s.save(), "Config": s.config_view(),
                       "Observation": s.env.observe(), "Snapshot": s.env.snapshot()}
            for name, data in samples.items():
                validate(json.loads(json.dumps(data)), {"$ref": "#/components/schemas/" + name}, self.document)
            if s.env.done:
                break
            p = s.env.current_player
            action = HeuristicAgent(10).act(s.env.observe(p))
            s.command("/api/action", self.body(player_id=p, action=action))

    def test_title_preview_start_gate(self):
        s = self.session
        s.command("/api/new", self.body(controllers=["external"] * 2, seed=9, territories=8))
        self.assertEqual(s.phase, "preview")
        before = s.env.snapshot()
        with self.assertRaises(ValueError):
            s.command("/api/action", self.body(player_id=s.env.current_player, action=0))
        self.assertEqual(s.env.snapshot(), before)
        s.command("/api/start", self.body())
        self.assertEqual(s.phase, "playing")
        self.assertEqual(s.env.snapshot(), before)
        s.command("/api/action", self.body(player_id=s.env.current_player, action=0))
        self.assertEqual(s.env.steps, 1)

    def test_config_patch_is_validated_and_persisted(self):
        s = self.session
        before = s.save()
        with self.assertRaises(ValueError):
            s.command("/api/config", self.body(heuristic={"attack_threshold": 0.9}, presentation={"roll_ms": -1}))
        self.assertEqual(s.save(), before)
        states = [a.rng.getstate() for a in s.agents]
        s.command("/api/config", self.body(heuristic={"noise": 0, "attack_threshold": 0.9}, presentation={"sound": False}))
        self.assertEqual([a.rng.getstate() for a in s.agents], states)
        saved = json.loads(json.dumps(s.save()))
        s.load(saved)
        self.assertEqual(s.heuristic.attack_threshold, 0.9)
        self.assertEqual(s.heuristic.noise, 0)
        self.assertFalse(s.presentation.sound)
        self.assertEqual(s.configuration_history[-1]["step"], 0)

    def test_legacy_v1_save_loads(self):
        s = Session(["heuristic"] * 2, 12, 8, map_style="island")
        for _ in range(5):
            p = s.env.current_player
            s.act(p, s.agents[p].act(s.env.observe(p)))
        saved = json.loads(json.dumps(s.save()))
        for key in ("phase", "heuristic", "presentation", "configuration_history"):
            saved.pop(key)
        for key in ("initial", "environment"):
            saved[key]["config"].pop("map_style")
            saved[key].pop("destroyed_dice")
            saved[key].pop("gained_dice")
            saved[key].pop("lost_dice")
        self.session.load(saved)
        self.assertEqual(self.session.env.map_style, "island")
        self.assertEqual(self.session.env.snapshot(), s.env.snapshot())

    def test_dice_totals_conservation_and_reset(self):
        e = DiceWarsEnv(players=4, territories=24, seed=42)
        start = sum(e.dice)
        initial_dice = [row['dice'] for row in e.stats()]
        agent = HeuristicAgent(21)
        for _ in range(200):
            if e.done:
                break
            e.step(agent.act(e.observe()))
            self.assertEqual(sum(e.dice), start + sum(e.gained_dice) - sum(e.destroyed_dice))
            self.assertEqual(sum(s['destroyed_dice'] for s in e.stats()), sum(e.destroyed_dice))
            self.assertEqual(sum(e.destroyed_dice), sum(e.lost_dice))
            for row in e.stats():
                p = row['id']
                self.assertEqual(row['dice'], initial_dice[p] + e.gained_dice[p] - e.lost_dice[p])
            e.validate()
        self.assertGreater(sum(e.destroyed_dice), 0)
        self.assertGreater(sum(e.gained_dice), 0)
        restored = DiceWarsEnv.from_snapshot(json.loads(json.dumps(e.snapshot())))
        self.assertEqual(restored.stats(), e.stats())
        restored.reset(seed=42)
        self.assertEqual(restored.destroyed_dice, [0] * 4)
        self.assertEqual(restored.gained_dice, [0] * 4)
        self.assertEqual(restored.lost_dice, [0] * 4)

    def test_invalid_or_forged_dice_totals_are_rejected(self):
        s = self.session
        s.act(s.env.current_player, 0)
        before = s.save()
        for field in ('destroyed_dice', 'gained_dice', 'lost_dice'):
            for values in ([], [False, 0], [-1, 0], [1.5, 0], [10**9, 0]):
                malformed = copy.deepcopy(before['environment'])
                malformed[field] = values
                with self.assertRaises(ValueError):
                    DiceWarsEnv.from_snapshot(malformed)
            forged = copy.deepcopy(before)
            forged['environment'][field][0] += 1
            with self.assertRaises(ValueError):
                s.load(forged)
            self.assertEqual(s.save(), before)

    def test_legacy_bare_snapshot_starts_new_counters(self):
        e = self.session.env
        e.step(0)
        saved = e.snapshot()
        saved.pop('destroyed_dice'); saved.pop('gained_dice'); saved.pop('lost_dice')
        restored = DiceWarsEnv.from_snapshot(saved)
        self.assertEqual(restored.destroyed_dice, [0] * e.players)
        self.assertEqual(restored.gained_dice, [0] * e.players)
        self.assertEqual(restored.dice, e.dice)
        self.assertEqual(restored.rng.getstate(), e.rng.getstate())

    def test_malformed_saved_config_history_is_rejected_atomically(self):
        before = self.session.save()
        malformed = copy.deepcopy(before)
        malformed["configuration_history"] = "not a list"
        with self.assertRaises(ValueError):
            self.session.load(malformed)
        self.assertEqual(self.session.save(), before)

    def test_event_contract_requires_type_specific_fields(self):
        with self.assertRaises(AssertionError):
            validate({"type": "attack", "player": 0, "action": 1, "step": 1, "eliminated": []},
                     {"$ref": "#/components/schemas/Event"}, self.document)

    def test_revision_rejects_boolean_and_string(self):
        before = self.session.save()
        for revision in (True, str(self.session.revision)):
            with self.assertRaises(ValueError):
                self.session.command("/api/control", {"game_id": self.session.game_id,
                                                       "revision": revision, "paused": True})
            self.assertEqual(self.session.save(), before)

    def test_policy_parameters_change_decision(self):
        observation = {"territory_count": 4, "player_id": 0, "owners": [0,1,2,2],
                       "dice": [4,3,1,1], "neighbors": [[1,2],[0],[0,3],[2]], "legal_actions": [0,2,3]}
        cautious = HeuristicAgent(1, {"noise": 0, "attack_threshold": 1})
        self.assertEqual(cautious.act(observation), 0)
        baseline = HeuristicAgent(1, {"noise": 0, "elimination_bonus": 0})
        hunter = HeuristicAgent(1, {"noise": 0, "elimination_bonus": 100})
        self.assertEqual(baseline.act(observation), 3)
        self.assertEqual(hunter.act(observation), 2)

    def test_parameter_edge_validation(self):
        for config in ({"noise": -1}, {"noise": float("nan")}, {"attack_threshold": True},
                       {"attack_threshold": 1.1}, {"exposure_min_dice": 9}):
            with self.assertRaises(ValueError):
                HeuristicConfig(**config)
        with self.assertRaises(TypeError):
            HeuristicConfig(typo=1)
        for bad in (0, 9, True, 1.0):
            with self.assertRaises(ValueError):
                win_probability(bad, 1)

    def test_cli_config_precedence(self):
        output = subprocess.check_output([sys.executable, str(ROOT / "dicewars.py"),
            "--config", str(ROOT / "examples/cautious.json"), "--seed", "99", "--print-config"], text=True)
        config = json.loads(output)
        self.assertEqual(config["game"]["seed"], 99)
        self.assertEqual(config["game"]["players"], 4)
        self.assertEqual(config["heuristic"]["attack_threshold"], 0.8)
        self.assertEqual(config["heuristic"]["exposure_min_dice"], 3)

    def test_documented_http_endpoints(self):
        server = ThreadingHTTPServer(("127.0.0.1", 0), handler_for(self.session))
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        base = "http://127.0.0.1:%d" % server.server_port
        def get(path):
            with urlopen(base + path, timeout=5) as response:
                return json.load(response)
        def post(path, payload):
            with urlopen(Request(base + path, json.dumps(payload).encode(),
                         {"Content-Type": "application/json"}), timeout=5) as response:
                return json.load(response)
        try:
            for path in ("/api/state", "/api/observation", "/api/config", "/api/save"):
                schema = self.document["paths"][path]["get"]["responses"]["200"]["content"]["application/json"]["schema"]
                validate(get(path), schema, self.document)
            self.assertEqual(get("/api/openapi.json"), self.document)
            post("/api/new", self.body(controllers=["external"] * 2, territories=8, seed=10))
            post("/api/start", self.body())
            for path, extra in (("/api/config", {"presentation": {"sound": False}}),
                                ("/api/controllers", {"controllers": ["human", "external"]}),
                                ("/api/control", {"paused": True}), ("/api/tick", {}),
                                ("/api/action", {"player_id": self.session.env.current_player, "action": 0})):
                validate(post(path, self.body(**extra)), {"$ref": "#/components/schemas/State"}, self.document)
            saved = get("/api/save")
            post("/api/load", self.body(session=saved))
            with self.assertRaises(HTTPError) as conflict:
                post("/api/control", {"game_id": "old", "revision": 0, "paused": True})
            self.assertEqual(conflict.exception.code, 409)
        finally:
            server.shutdown(); server.server_close(); thread.join(timeout=2)

    def test_external_example_controls_real_http_seat(self):
        server = ThreadingHTTPServer(("127.0.0.1", 0), handler_for(self.session))
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            output = subprocess.check_output([sys.executable, str(ROOT / "examples/external_agent.py"),
                "--url", "http://127.0.0.1:%d" % server.server_port,
                "--player", str(self.session.env.current_player), "--once"], text=True, timeout=10)
            self.assertIn("step 1 action", output)
            self.assertEqual(self.session.env.steps, 1)
            # A running external client must yield the seat after human takeover.
            self.session.command("/api/controllers", self.body(controllers=["human"] * 2))
            before = self.session.save()
            output = subprocess.check_output([sys.executable, str(ROOT / "examples/external_agent.py"),
                "--url", "http://127.0.0.1:%d" % server.server_port,
                "--player", str(self.session.env.current_player), "--once"], text=True, timeout=10)
            self.assertIn("No action:", output)
            self.assertEqual(self.session.save(), before)
        finally:
            server.shutdown(); server.server_close(); thread.join(timeout=2)


if __name__ == "__main__":
    unittest.main()
