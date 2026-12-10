"""Offline reference fixtures captured from the official JavaScript, not our policy."""
import hashlib
import json
import random
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from dicewars import OriginalAgent, Session, DiceWarsEnv, original_map_regions, run_episode


class Tape:
    def __init__(self, values):
        self.values, self.count = values, 0

    def random(self):
        value = self.values[self.count]
        self.count += 1
        return value


class OriginalTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.reference = json.loads((ROOT / 'tests/original_reference_cases.json').read_text())

    def test_policy_and_rng_draws_match_official_js(self):
        for case in self.reference['ai_cases']:
            agent = OriginalAgent()
            agent.rng = Tape(case['draws'])
            observation = {key: case[key] for key in ('owners', 'dice', 'neighbors', 'legal_actions')}
            observation.update(player_id=case['player'], territory_count=len(case['owners']))
            self.assertEqual(agent.act(observation), case['expected'])
            self.assertEqual(agent.rng.count, case['draw_count'])

    def test_raw_regions_and_centers_match_official_js(self):
        for case in self.reference['maps']:
            board = original_map_regions(31, random.Random(case['seed']))
            content = {key: board[key] for key in ('cells', 'centers')}
            digest = hashlib.sha256(json.dumps(content, sort_keys=True, separators=(',', ':')).encode()).hexdigest()
            self.assertEqual(digest, case['sha256'])
            self.assertEqual(len(board['cells']), case['territories'])

    def test_fixed_size_original_maps_are_valid(self):
        for n in (2, 12, 30, 31, 48, 64):
            for seed in range(10):
                env = DiceWarsEnv(min(n, 8), n, seed, map_style='original')
                env.validate()
                self.assertEqual(len(env.board['cells']), n)

    def test_original_controller_ticks_and_resumes(self):
        s = Session(['original'] * 4, 71, 16)
        before = s.env.steps
        s.command('/api/tick', {'game_id': s.game_id, 'revision': s.revision, 'delay_ms': 80})
        self.assertEqual(s.env.steps, before + 1)
        clone = Session(['human'] * 2, 0, 2)
        clone.load(json.loads(json.dumps(s.save())))
        self.assertTrue(all(isinstance(agent, OriginalAgent) for agent in clone.agents))
        for _ in range(30):
            if s.env.done:
                break
            p = s.env.current_player
            action = s.agents[p].act(s.env.observe(p))
            self.assertEqual(action, clone.agents[p].act(clone.env.observe(p)))
            s.act(p, action); clone.act(p, action)
            self.assertEqual(s.env.snapshot(), clone.env.snapshot())

    def test_new_map_style_is_atomic_and_keeps_old_maps(self):
        s = Session(['human'] * 2, 0, 8, map_style='classic')
        old = s.save()
        with self.assertRaises(ValueError):
            s.command('/api/new', {'game_id': s.game_id, 'revision': s.revision,
                'controllers': ['original'] * 2, 'map_style': 'unknown'})
        self.assertEqual(s.save(), old)
        s.command('/api/new', {'game_id': s.game_id, 'revision': s.revision,
            'controllers': ['original'] * 2, 'map_style': 'original', 'territories': 12, 'seed': 0})
        self.assertEqual(s.env.map_style, 'original')
        s.load(old)
        self.assertEqual(s.env.board, old['environment']['board'])
        self.assertEqual(s.env.map_style, 'classic')

    def test_lost_dice_recovered_from_021_save(self):
        s = Session(['original'] * 4, 71, 16)
        for _ in range(35):
            if s.env.done:
                break
            p = s.env.current_player
            s.act(p, s.agents[p].act(s.env.observe(p)))
        expected = s.env.snapshot()
        old = s.save()
        old['environment'].pop('lost_dice'); old['initial'].pop('lost_dice')
        s.load(old)
        self.assertEqual(s.env.snapshot(), expected)
        self.assertGreater(sum(s.env.lost_dice), 0)

    def test_headless_accepts_original(self):
        config = {'controllers': ['original', 'heuristic', 'random'], 'territories': 12,
                  'max_turns': 300, 'max_steps': 1500, 'map_style': 'original', 'seed': 21}
        result = run_episode((0, config))
        self.assertTrue(result['winner'] is not None or result['truncated'])


if __name__ == '__main__':
    unittest.main()
