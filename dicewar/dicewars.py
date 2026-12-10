#!/usr/bin/env python3
"""Local Dice Wars: one file, Python 3.9+, no third-party dependencies.

Play:       python3 dicewars.py
Self-play:  python3 dicewars.py --headless --games 100 --seed 42
Tests:      python3 dicewars.py --self-test

Design and maintenance: docs/SPEC.md, ARCHITECTURE.md, PARAMETERS.md, AI.md,
API.md. Export the live HTTP contract with --export-openapi docs/openapi.json.
Use --config examples/default.json and --print-config for explicit settings.

Training (turn-based, fully observable, NOT simultaneous-move):
    from dicewars import DiceWarsEnv, HeuristicAgent
    env = DiceWarsEnv(players=4, seed=42)
    agents = [HeuristicAgent(seed=i) for i in range(4)]
    while not env.done:
        p = env.current_player
        obs = env.observe(p)
        result = env.step(agents[p].act(obs), player_id=p)

Action 0 ends the turn. Attack id = 1 + source * territory_count + target.
Territory/player ids are zero-based. observe(p) includes a fixed-size action
mask, territory features, adjacency, turn order and reserves; no RNG state.
step returns observation, per-player rewards, terminated, truncated and info.
Rewards: +1 for the final winner, -1 for every loser, otherwise 0. These are
not zero-sum for >2 players. A time-limit truncation has no winner or reward.
An agent's action may leave the SAME player to move again. Out-of-turn masks
are all zero. Never call step for an eliminated or out-of-turn player.

snapshot()/from_snapshot() include RNG state for exact continuation. clone()
supports search. They are privileged tools: do not expose snapshots to a
policy unless you intentionally want it to see future random outcomes.

Local HTTP API, same-origin, 127.0.0.1 only:
    GET  /api/state                 view + current observation
    GET  /api/observation?player=0   policy observation for a seat
    POST /api/action                {player_id, action, revision, game_id}
    POST /api/tick                  advance one built-in bot decision
    POST /api/control              {paused: bool, revision, game_id}
    POST /api/new                  {controllers: [...], seed: 42, revision, game_id}
    GET  /api/save                  complete session/replay JSON
    POST /api/load                 {session: saved JSON, revision, game_id}
    GET  /api/config                effective game, policy and display settings
    POST /api/config                {heuristic?, presentation?, revision, game_id}
    GET  /api/openapi.json          versioned, machine-readable HTTP contract
    POST /api/start                 {revision, game_id}: accept a board preview
Use a seat set to "external" for a separate AI process. /api/observation
also returns game_id/revision; echo them in actions to reject stale requests.
All mutations require these two fields. The server serializes
commands. No background bot thread: the UI calls tick; external/headless
clients can call tick themselves. Pausing only stops built-in bots.
The UI starts on a title screen. POST new defaults to a board preview;
POST start enters playing, or pass preview:false to POST new. External
clients must check the observation envelope's phase before sending actions.

Independent implementation inspired by the rules of GameDesign's Dice Wars:
https://www.gamedesign.jp/games/dicewars/
Original JavaScript, artwork and sound files are not bundled. OriginalAgent
follows the reference policy; original maps follow its growth rules with
fixed-N/connectivity checks. Initial allocation and raster art are not exact ports.
"""

import argparse
import copy
import heapq
import json
import math
import random
import secrets
import sys
import threading
import time
import uuid
import webbrowser
from dataclasses import asdict, dataclass, fields
from collections import Counter, deque
from functools import lru_cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse


VERSION = 1  # Environment snapshot format; additive defaults preserve v1 saves.
APP_VERSION = "0.3.1"
API_VERSION = "1.4.0"
COLORS = ["#b37ffe", "#b3ff01", "#009302", "#ff7ffe",
          "#ff7f01", "#b3fffe", "#ffff01", "#ff5858"]
CONTROLLERS = ("human", "original", "heuristic", "random", "external")
BOT_CONTROLLERS = ("original", "heuristic", "random")
MAP_STYLES = ("original", "classic", "island")
HEX_DIRS = ((1, 0), (1, -1), (0, -1), (-1, 0), (-1, 1), (0, 1))


def integer(value, name, low, high):
    if type(value) is not int or not low <= value <= high:
        raise ValueError("%s must be an integer in [%s, %s]" % (name, low, high))
    return value


def hex_distance(a, b):
    q, r = a[0] - b[0], a[1] - b[1]
    return max(abs(q), abs(r), abs(q + r))


def make_island_board(count, rng):
    """Connected hex island partitioned by randomized multi-source growth.

    Every claimed cell has a previously claimed parent of the same territory,
    so every territory, and the entire territory graph, stays connected.
    """
    land = set()
    for r in range(-11, 12):
        for q in range(-17, 18):
            radius = ((q + r / 2) / 13.5) ** 2 + (r / 10.5) ** 2
            if radius < 0.82 + rng.random() * 0.27:
                land.add((q, r))
    reached, queue = {(0, 0)}, deque([(0, 0)])
    while queue:
        q, r = queue.popleft()
        for dq, dr in HEX_DIRS:
            cell = (q + dq, r + dr)
            if cell in land and cell not in reached:
                reached.add(cell)
                queue.append(cell)
    land = reached
    ordered = sorted(land)
    seeds = [rng.choice(ordered)]
    while len(seeds) < count:
        candidates = [c for c in ordered if c not in seeds]
        seeds.append(max(candidates, key=lambda c: min(hex_distance(c, s)
                                                     for s in seeds) + rng.random() * 0.8))
    assignment, heap = {}, []
    for tid, cell in enumerate(seeds):
        heapq.heappush(heap, (0, tid, cell))
    while heap:
        distance, tid, cell = heapq.heappop(heap)
        if cell in assignment:
            continue
        assignment[cell] = tid
        for dq, dr in HEX_DIRS:
            nxt = (cell[0] + dq, cell[1] + dr)
            if nxt in land and nxt not in assignment:
                heapq.heappush(heap, (distance + rng.uniform(0.6, 1.4), tid, nxt))
    cells, centers, neighbors = [[] for _ in seeds], [], [set() for _ in seeds]
    for cell in ordered:
        tid = assignment[cell]
        cells[tid].append(list(cell))
        for dq, dr in HEX_DIRS:
            other = assignment.get((cell[0] + dq, cell[1] + dr), tid)
            if other != tid:
                neighbors[tid].add(other)
    for region in cells:
        cq = sum(c[0] for c in region) / len(region)
        cr = sum(c[1] for c in region) / len(region)
        centers.append(min(region, key=lambda c: (c[0] - cq) ** 2 +
                           (c[1] - cr) ** 2 + (c[0] - cq) * (c[1] - cr)))
    return {"cells": cells, "centers": centers,
            "neighbors": [sorted(n) for n in neighbors]}


def original_map_regions(count, rng, width=28, height=32):
    """One reference-style generation pass, before fixed-N/connectivity checks.

    Cell priorities use the reference's all-index swaps, not Fisher-Yates.
    Tiny regions become sea. Coordinates are offset-grid converted to axial.
    """
    grid = [(x - y // 2, y) for y in range(height) for x in range(width)]
    indexes = {cell: i for i, cell in enumerate(grid)}
    # Reference direction order: upper right, right, lower right, lower left,
    # left, upper left. This also determines the single-cell sea fill owner.
    directions = ((1, -1), (1, 0), (0, 1), (-1, 1), (-1, 0), (0, -1))
    adjacent = [[indexes.get((q+dq, r+dr), -1) for dq, dr in directions] for q, r in grid]
    priority = list(range(len(grid)))
    for i in range(len(grid)):
        j = int(rng.random() * len(grid))
        priority[i], priority[j] = priority[j], priority[i]
    owners = [0] * len(grid)
    candidates = {int(rng.random() * len(grid))}
    for area in range(1, count + 1):
        available = candidates - {i for i, owner in enumerate(owners) if owner}
        if not available:
            break
        cell = min(available, key=priority.__getitem__)
        fringe = set()
        for _ in range(8):
            owners[cell] = area
            fringe.update(n for n in adjacent[cell] if n >= 0)
            available = [n for n in fringe if not owners[n]]
            if not available:
                break
            cell = min(available, key=priority.__getitem__)
        for cell in sorted(fringe):
            if owners[cell]:
                continue
            owners[cell] = area
            candidates.update(n for n in adjacent[cell] if n >= 0)
    for cell, owner in enumerate(owners):
        if owner:
            continue
        neighbors = [n for n in adjacent[cell] if n >= 0]
        if neighbors and all(owners[n] for n in neighbors):
            owners[cell] = owners[neighbors[-1]]
    sizes = Counter(owners)
    for cell, owner in enumerate(owners):
        if sizes[owner] <= 5:
            owners[cell] = 0
    labels = sorted(set(owners) - {0})
    ids = {label: i for i, label in enumerate(labels)}
    cells, centers, neighbors = [], [], [set() for _ in labels]
    for label in labels:
        indices = [i for i, owner in enumerate(owners) if owner == label]
        cells.append([list(grid[i]) for i in indices])
        cx = (min(i % width for i in indices) + max(i % width for i in indices)) // 2
        cy = (min(i // width for i in indices) + max(i // width for i in indices)) // 2
        def cost(i):
            boundary = any(n > 0 and owners[n] != label for n in adjacent[i])
            return abs(i % width - cx) + abs(i // width - cy) + 4 * boundary
        centers.append(list(grid[min(indices, key=cost)]))
        for i in indices:
            for n in adjacent[i]:
                if n >= 0 and owners[n] and owners[n] != label:
                    neighbors[ids[label]].add(ids[owners[n]])
    return {"cells": cells, "centers": centers, "neighbors": [sorted(v) for v in neighbors]}


def make_original_board(count, rng):
    scale = max(1, math.sqrt(count / 31))
    width, height = math.ceil(28 * scale), math.ceil(32 * scale)
    for _ in range(256):
        board = original_map_regions(count, rng, width, height)
        if len(board["cells"]) != count:
            continue
        seen, queue = {0}, [0]
        while queue:
            for n in board["neighbors"][queue.pop()]:
                if n not in seen:
                    seen.add(n); queue.append(n)
        if len(seen) == count:
            return board
    raise ValueError("Could not generate a connected original map; try another seed.")


def make_board(count, rng, style="original"):
    """Dispatch fixed-N board generation without changing legacy algorithms.

    Original removes tiny regions and retries; classic below merges them.
    Island uses the earlier multi-source growth. All return the same schema.
    """
    if style == "island":
        return make_island_board(count, rng)
    if style == "original":
        return make_original_board(count, rng)
    if style != "classic":
        raise ValueError("map_style must be original, classic or island.")
    scale = max(1, math.sqrt(count / 30))
    width, height = math.ceil(28 * scale), math.ceil(32 * scale)
    grid = [(x - y // 2, y) for y in range(height) for x in range(width)]
    all_cells = set(grid)
    shuffled = grid[:]
    rng.shuffle(shuffled)
    rank = {c: i for i, c in enumerate(shuffled)}
    adjacent = {c: [(c[0] + dq, c[1] + dr) for dq, dr in HEX_DIRS
                    if (c[0] + dq, c[1] + dr) in all_cells] for c in grid}
    assignment, candidates, tid = {}, {rng.choice(grid)}, 0
    while tid < count:
        candidates.difference_update(assignment)
        if not candidates:
            raise RuntimeError("Map generator exhausted its connected frontier.")
        start = min(candidates, key=rank.get)
        core, frontier = set(), {start}
        while frontier and len(core) < 8:
            cell = min(frontier, key=rank.get)
            frontier.remove(cell)
            core.add(cell)
            frontier.update(n for n in adjacent[cell] if n not in assignment and n not in core)
        region = core | frontier
        if len(region) < 6 and assignment:
            # Keep both the new cells and the existing owner's region connected.
            attached = min({assignment[n] for c in region for n in adjacent[c]
                            if n in assignment})
            owner = attached
        else:
            owner = tid
            tid += 1
        for cell in region:
            assignment[cell] = owner
            candidates.update(adjacent[cell])
    cells, neighbors, centers = [[] for _ in range(count)], [set() for _ in range(count)], []
    for cell, owner in sorted(assignment.items()):
        cells[owner].append(list(cell))
        for neighbor in adjacent[cell]:
            other = assignment.get(neighbor, owner)
            if other != owner:
                neighbors[owner].add(other)
    for owner, region in enumerate(cells):
        cq = (min(c[0] for c in region) + max(c[0] for c in region)) / 2
        cr = (min(c[1] for c in region) + max(c[1] for c in region)) / 2
        def center_cost(cell):
            boundary = any(assignment.get(n) != owner for n in adjacent[tuple(cell)])
            return abs(cell[0] - cq) + abs(cell[1] - cr) + 4 * boundary
        centers.append(min(region, key=center_cost))
    return {"cells": cells, "centers": centers,
            "neighbors": [sorted(v) for v in neighbors]}


@dataclass(frozen=True)
class HeuristicConfig:
    """All baseline policy tunables. See docs/AI.md for their exact meanings."""
    attack_threshold: float = 0.68
    full_stack_threshold: float = 0.43
    probability_weight: float = 4.0
    friendly_weight: float = 0.15
    exposure_penalty: float = 0.1
    elimination_bonus: float = 0.8
    full_stack_bonus: float = 0.25
    noise: float = 0.2
    exposure_min_dice: int = 3

    def __post_init__(self):
        for field in fields(self):
            value = getattr(self, field.name)
            if field.name == "exposure_min_dice":
                integer(value, field.name, 1, 8)
            elif type(value) not in (int, float) or not math.isfinite(value) or value < 0:
                raise ValueError(field.name + " must be a finite non-negative number.")
        if self.attack_threshold > 1 or self.full_stack_threshold > 1:
            raise ValueError("Probability thresholds must be within [0, 1].")


@dataclass(frozen=True)
class PresentationConfig:
    """Browser-only presentation; never consumes environment RNG."""
    ai_delay_ms: int = 200
    roll_ms: int = 250
    hold_ms: int = 180
    supply_ms: int = 25
    sound: bool = True
    show_ids: bool = False

    def __post_init__(self):
        for name in ("ai_delay_ms", "roll_ms", "hold_ms", "supply_ms"):
            integer(getattr(self, name), name, 0, 5000)
        for name in ("sound", "show_ids"):
            if type(getattr(self, name)) is not bool:
                raise ValueError(name + " must be a boolean.")


class DiceWarsEnv:
    """UI-free multi-agent environment. One decision per step, not one turn."""

    def __init__(self, players=6, territories=30, seed=None, max_turns=2000,
                 max_steps=30000, map_style="original"):
        self.players = integer(players, "players", 2, 8)
        self.n = integer(territories, "territories", players, 64)
        self.max_turns = integer(max_turns, "max_turns", 1, 1000000)
        self.max_steps = integer(max_steps, "max_steps", 1, 10000000)
        if map_style not in MAP_STYLES:
            raise ValueError("map_style must be original, classic or island.")
        self.map_style = map_style
        self.reset(seed)

    def reset(self, seed=None):
        self.seed = secrets.randbits(52) if seed is None else integer(seed, "seed", 0, 2**53 - 1)
        setup_rng = random.Random(self.seed)
        # Policy randomness and board generation never consume the battle RNG.
        self.rng = random.Random(self.seed ^ 0xD1CEBEEF)
        self.board = make_board(self.n, setup_rng, self.map_style)
        self.owners = [i % self.players for i in range(self.n)]
        setup_rng.shuffle(self.owners)
        self.dice = [1] * self.n
        for p in range(self.players):
            owned = [i for i, owner in enumerate(self.owners) if owner == p]
            for _ in range(2 * len(owned)):
                candidates = [i for i in owned if self.dice[i] < 8]
                self.dice[setup_rng.choice(candidates)] += 1
        self.stock = [0] * self.players
        self.destroyed_dice = [0] * self.players
        self.lost_dice = [0] * self.players
        self.gained_dice = [0] * self.players
        self.order = list(range(self.players))
        setup_rng.shuffle(self.order)
        self.cursor = 0
        self.turns = 0
        self.round = 1
        self.steps = 0
        self.winner = None
        self.terminated = self.truncated = False
        self.last_event = None
        self._adjacency = [[int(j in ns) for j in range(self.n)]
                           for ns in self.board["neighbors"]]
        return self.observe()

    @property
    def current_player(self):
        return self.order[self.cursor]

    @property
    def done(self):
        return self.terminated or self.truncated

    @property
    def action_count(self):
        return 1 + self.n * self.n

    def attack_id(self, source, target):
        integer(source, "source", 0, self.n - 1)
        integer(target, "target", 0, self.n - 1)
        return 1 + source * self.n + target

    def decode_action(self, action):
        integer(action, "action", 0, self.action_count - 1)
        return None if action == 0 else divmod(action - 1, self.n)

    def legal_actions(self, player_id=None):
        p = self.current_player if player_id is None else integer(player_id, "player_id", 0, self.players - 1)
        if self.done or p != self.current_player:
            return []
        return [0] + [self.attack_id(i, j) for i in range(self.n)
                      if self.owners[i] == p and self.dice[i] > 1
                      for j in self.board["neighbors"][i] if self.owners[j] != p]

    def largest_cluster(self, player_id, owners=None):
        owners = self.owners if owners is None else owners
        remaining = {i for i, owner in enumerate(owners) if owner == player_id}
        largest = 0
        while remaining:
            queue = [remaining.pop()]
            size = 0
            while queue:
                cell = queue.pop()
                size += 1
                for neighbor in self.board["neighbors"][cell]:
                    if neighbor in remaining:
                        remaining.remove(neighbor)
                        queue.append(neighbor)
            largest = max(largest, size)
        return largest

    def stats(self):
        return [{"id": p, "territories": self.owners.count(p),
                 "dice": sum(d for d, owner in zip(self.dice, self.owners) if owner == p),
                 "cluster": self.largest_cluster(p), "stock": self.stock[p],
                 "destroyed_dice": self.destroyed_dice[p], "gained_dice": self.gained_dice[p], "lost_dice": self.lost_dice[p],
                 "alive": p in self.owners} for p in range(self.players)]

    def observe(self, player_id=None):
        p = self.current_player if player_id is None else integer(player_id, "player_id", 0, self.players - 1)
        legal = self.legal_actions(p)
        mask = [0] * self.action_count
        for action in legal:
            mask[action] = 1
        # Player-relative one-hot owner features, then dice/8. IDs stay absolute
        # in owners/actions; features put the observing player's owner at index 0.
        features = [[float(owner == (p + k) % self.players) for k in range(self.players)] + [d / 8]
                    for owner, d in zip(self.owners, self.dice)]
        return {"player_id": p, "current_player": self.current_player,
                "players": self.players, "territory_count": self.n,
                "owners": self.owners[:], "dice": self.dice[:],
                "destroyed_dice": self.destroyed_dice[:], "gained_dice": self.gained_dice[:], "lost_dice": self.lost_dice[:],
                "stock": self.stock[:], "neighbors": copy.deepcopy(self.board["neighbors"]),
                "adjacency": copy.deepcopy(self._adjacency), "features": features,
                "turn_order": self.order[:], "round": self.round,
                "turns": self.turns, "steps": self.steps,
                "max_turns": self.max_turns, "max_steps": self.max_steps,
                "legal_actions": legal, "action_mask": mask,
                "terminated": self.terminated, "truncated": self.truncated,
                "winner": self.winner}

    def step(self, action, player_id=None):
        if self.done:
            raise ValueError("The episode is finished; call reset().")
        p = self.current_player
        if player_id is not None and integer(player_id, "player_id", 0, self.players - 1) != p:
            raise ValueError("It is not this player's turn.")
        pair = self.decode_action(action)
        if action not in self.legal_actions(p):
            raise ValueError("Illegal action: use observe(player_id)['action_mask'].")
        alive_before = set(self.owners)
        if pair is None:
            reinforcement = self.largest_cluster(p)
            self.stock[p] = min(64, self.stock[p] + reinforcement)
            placed = Counter()
            candidates = [i for i in range(self.n) if self.owners[i] == p and self.dice[i] < 8]
            while self.stock[p] and candidates:
                territory = self.rng.choice(candidates)
                self.dice[territory] += 1
                self.stock[p] -= 1
                placed[territory] += 1
                if self.dice[territory] == 8:
                    candidates.remove(territory)
            self.gained_dice[p] += sum(placed.values())
            event = {"type": "end_turn", "player": p, "reinforcement": reinforcement,
                     "placed": [[tid, number] for tid, number in sorted(placed.items())]}
            self.turns += 1
            for _ in range(self.players):
                self.cursor = (self.cursor + 1) % self.players
                if self.cursor == 0:
                    self.round += 1
                if self.current_player in self.owners:
                    break
        else:
            source, target = pair
            defender = self.owners[target]
            attacking_dice = self.dice[source]
            attack_rolls = [self.rng.randint(1, 6) for _ in range(attacking_dice)]
            defense_rolls = [self.rng.randint(1, 6) for _ in range(self.dice[target])]
            won = sum(attack_rolls) > sum(defense_rolls)
            self.dice[source] = 1
            if won:
                self.owners[target] = p
                self.dice[target] = attacking_dice - 1
                self.destroyed_dice[p] += len(defense_rolls)
                self.lost_dice[defender] += len(defense_rolls)
            else:
                self.destroyed_dice[defender] += attacking_dice - 1
                self.lost_dice[p] += attacking_dice - 1
            event = {"type": "attack", "player": p, "defender": defender,
                     "source": source, "target": target, "attack_rolls": attack_rolls,
                     "defense_rolls": defense_rolls, "won": won}
        self.steps += 1
        event["step"] = self.steps
        event["action"] = action
        event["eliminated"] = sorted(alive_before - set(self.owners))
        if len(set(self.owners)) == 1:
            self.winner = self.owners[0]
            self.terminated = True
        elif self.turns >= self.max_turns or self.steps >= self.max_steps:
            self.truncated = True
        self.last_event = event
        rewards = [float(1 if p == self.winner else -1) if self.terminated else 0.0
                   for p in range(self.players)]
        return {"observation": self.observe(), "rewards": rewards,
                "terminated": self.terminated, "truncated": self.truncated,
                "info": copy.deepcopy(event)}

    def snapshot(self):
        return {"version": VERSION, "config": {"players": self.players,
                "territories": self.n, "max_turns": self.max_turns,
                "max_steps": self.max_steps, "map_style": self.map_style}, "seed": self.seed,
                "board": copy.deepcopy(self.board), "owners": self.owners[:],
                "dice": self.dice[:], "stock": self.stock[:], "order": self.order[:],
                "destroyed_dice": self.destroyed_dice[:], "gained_dice": self.gained_dice[:], "lost_dice": self.lost_dice[:],
                "cursor": self.cursor, "turns": self.turns, "round": self.round,
                "steps": self.steps, "winner": self.winner,
                "terminated": self.terminated, "truncated": self.truncated,
                "last_event": copy.deepcopy(self.last_event), "rng_state": self.rng.getstate()}

    @classmethod
    def from_snapshot(cls, data):
        data = copy.deepcopy(data)
        if data.get("version") != VERSION:
            raise ValueError("Unsupported snapshot version.")
        obj = cls.__new__(cls)
        cfg = data["config"]
        obj.players = integer(cfg["players"], "players", 2, 8)
        obj.n = integer(cfg["territories"], "territories", obj.players, 64)
        obj.max_turns = integer(cfg["max_turns"], "max_turns", 1, 1000000)
        obj.max_steps = integer(cfg["max_steps"], "max_steps", 1, 10000000)
        obj.map_style = cfg.get("map_style", "island")
        if obj.map_style not in MAP_STYLES:
            raise ValueError("Invalid map_style.")
        obj.seed = integer(data["seed"], "seed", 0, 2**53 - 1)
        for key in ("board", "owners", "dice", "stock", "order", "cursor", "turns",
                    "round", "steps", "winner", "terminated", "truncated", "last_event"):
            setattr(obj, key, data[key])
        for key in ("destroyed_dice", "gained_dice", "lost_dice"):
            setattr(obj, key, data.get(key, [0] * obj.players))
        def tuples(value):
            return tuple(tuples(v) for v in value) if isinstance(value, (tuple, list)) else value
        obj.rng = random.Random()
        obj.rng.setstate(tuples(data["rng_state"]))
        obj.validate()
        obj._adjacency = [[int(j in ns) for j in range(obj.n)] for ns in obj.board["neighbors"]]
        return obj

    def clone(self):
        return self.from_snapshot(self.snapshot())

    def validate(self):
        """Validate imported state before replacing a running game."""
        n = self.n
        if len(self.owners) != n or len(self.dice) != n or len(self.stock) != self.players:
            raise ValueError("Invalid state dimensions.")
        for owner in self.owners:
            integer(owner, "owner", 0, self.players - 1)
        for dice in self.dice:
            integer(dice, "dice", 1, 8)
        for stock in self.stock:
            integer(stock, "stock", 0, 64)
        if sorted(self.order) != list(range(self.players)):
            raise ValueError("Invalid turn order.")
        integer(self.cursor, "cursor", 0, self.players - 1)
        integer(self.turns, "turns", 0, self.max_turns)
        integer(self.steps, "steps", 0, self.max_steps)
        for name, limit in (("destroyed_dice", 8 * self.steps), ("lost_dice", 8 * self.steps), ("gained_dice", 64 * self.turns)):
            values = getattr(self, name)
            if not isinstance(values, list) or len(values) != self.players:
                raise ValueError("Invalid " + name + " dimensions.")
            for value in values:
                integer(value, name, 0, limit)
            if sum(values) > limit:
                raise ValueError("Invalid " + name + " total.")
        integer(self.round, "round", 1, self.max_turns + 1)
        if type(self.terminated) is not bool or type(self.truncated) is not bool:
            raise ValueError("Invalid episode flags.")
        if self.terminated and self.truncated:
            raise ValueError("An episode cannot be both terminated and truncated.")
        sole_owner = len(set(self.owners)) == 1
        if self.terminated != sole_owner or self.winner != (self.owners[0] if sole_owner else None):
            raise ValueError("Inconsistent winner.")
        if not self.done and (self.current_player not in self.owners or
                              self.turns >= self.max_turns or self.steps >= self.max_steps):
            raise ValueError("Invalid active turn.")
        if self.truncated and self.turns < self.max_turns and self.steps < self.max_steps:
            raise ValueError("Truncation requires a configured limit.")
        board = self.board
        if any(len(board[k]) != n for k in ("cells", "centers", "neighbors")):
            raise ValueError("Invalid board dimensions.")
        occupancy = {}
        for tid, region in enumerate(board["cells"]):
            if not 1 <= len(region) <= 1500:
                raise ValueError("Invalid region size.")
            for cell in region:
                if len(cell) != 2:
                    raise ValueError("Invalid hex coordinate.")
                q, r = [integer(c, "coordinate", -100, 100) for c in cell]
                if (q, r) in occupancy:
                    raise ValueError("Overlapping hex cells.")
                occupancy[(q, r)] = tid
            if board["centers"][tid] not in region:
                raise ValueError("Center must belong to its territory.")
            remaining = {tuple(c) for c in region}
            queue = [remaining.pop()]
            while queue:
                q, r = queue.pop()
                for dq, dr in HEX_DIRS:
                    nxt = (q + dq, r + dr)
                    if nxt in remaining:
                        remaining.remove(nxt)
                        queue.append(nxt)
            if remaining:
                raise ValueError("Disconnected territory.")
        expected = [set() for _ in range(n)]
        for (q, r), tid in occupancy.items():
            for dq, dr in HEX_DIRS:
                other = occupancy.get((q + dq, r + dr), tid)
                if other != tid:
                    expected[tid].add(other)
        if [sorted(v) for v in expected] != board["neighbors"]:
            raise ValueError("Adjacency does not match board geometry.")
        reached, queue = {0}, [0]
        while queue:
            for neighbor in expected[queue.pop()]:
                if neighbor not in reached:
                    reached.add(neighbor)
                    queue.append(neighbor)
        if len(reached) != n:
            raise ValueError("Disconnected map.")


@lru_cache(maxsize=64, typed=True)
def win_probability(attacker, defender):
    """Exact probability of a strict win, including defender's tie advantage."""
    integer(attacker, "attacker", 1, 8)
    integer(defender, "defender", 1, 8)
    def distribution(n):
        counts = [1]
        for _ in range(n):
            nxt = [0] * (len(counts) + 6)
            for total, count in enumerate(counts):
                for face in range(1, 7):
                    nxt[total + face] += count
            counts = nxt
        return counts
    a, d = distribution(attacker), distribution(defender)
    prefix, running = [], 0
    for number in d:
        prefix.append(running)
        running += number
    wins = sum(number * (prefix[total] if total < len(prefix) else running)
               for total, number in enumerate(a))
    return wins / (6 ** (attacker + defender))


class RandomAgent:
    """Baseline policy. RNG is independent of the environment."""
    def __init__(self, seed=None):
        self.rng = random.Random(seed)

    def act(self, observation):
        legal = observation["legal_actions"]
        if not legal:
            raise ValueError("Agent was called out of turn or after episode end.")
        return self.rng.choice(legal)


class OriginalAgent(RandomAgent):
    """Reference com_thinking decisions, including its rank-swap behavior.

    Uses random() for all draws so a shared uniform stream produces the same
    decisions as JavaScript. Normal Python and browser RNG streams differ.
    """
    def act(self, observation):
        if not observation["legal_actions"]:
            raise ValueError("Agent was called out of turn or after episode end.")
        p, n = observation["player_id"], observation["territory_count"]
        owners, dice = observation["owners"], observation["dice"]
        totals = [0] * 8
        for owner, number in zip(owners, dice):
            totals[owner] += number
        ranks = list(range(8))
        for i in range(7):
            for j in range(i+1, 8):
                if totals[i] < totals[j]:
                    ranks[i], ranks[j] = ranks[j], ranks[i]
        top = -1
        for i in range(8):
            if totals[i] > sum(totals) * 2 / 5:
                top = i
        candidates = []
        for action in sorted(observation["legal_actions"]):
            if action == 0:
                continue
            source, target = divmod(action-1, n)
            enemy = owners[target]
            if top >= 0 and p != top and enemy != top:
                continue
            if dice[target] > dice[source]:
                continue
            if dice[target] == dice[source]:
                roll = self.rng.random()  # Draw even when a rank condition already permits it.
                if ranks[p] != 0 and ranks[enemy] != 0 and roll * 10 <= 1:
                    continue
            candidates.append(action)
        return candidates[int(self.rng.random()*len(candidates))] if candidates else 0


class HeuristicAgent(RandomAgent):
    """A practical baseline, not a trained or optimal agent."""
    def __init__(self, seed=None, config=None):
        super().__init__(seed)
        self.config = config if isinstance(config, HeuristicConfig) else HeuristicConfig(**(config or {}))

    def act(self, observation):
        if not observation["legal_actions"]:
            raise ValueError("Agent was called out of turn or after episode end.")
        n, p = observation["territory_count"], observation["player_id"]
        owners, dice = observation["owners"], observation["dice"]
        counts = Counter(owners)
        best, best_score = 0, -float("inf")
        cfg = self.config
        for action in observation["legal_actions"]:
            if action == 0:
                continue
            source, target = divmod(action - 1, n)
            probability = win_probability(dice[source], dice[target])
            # Eight-die stacks need room to grow. Other attacks need an edge.
            threshold = cfg.full_stack_threshold if dice[source] == 8 else cfg.attack_threshold
            if probability < threshold:
                continue
            friendly = sum(owners[i] == p for i in observation["neighbors"][target])
            exposed = sum(owners[i] != p and i != target and dice[i] >= cfg.exposure_min_dice
                          for i in observation["neighbors"][source])
            score = probability * cfg.probability_weight + friendly * cfg.friendly_weight - exposed * cfg.exposure_penalty
            score += cfg.elimination_bonus if counts[owners[target]] == 1 else 0
            score += (dice[source] == 8) * cfg.full_stack_bonus + self.rng.random() * cfg.noise
            if score > best_score:
                best, best_score = action, score
        return best


def make_agent(controller, seed=None, heuristic=None):
    if controller == "original":
        return OriginalAgent(seed)
    if controller == "random":
        return RandomAgent(seed)
    return HeuristicAgent(seed, heuristic)


class RewardAdapter:
    """Optional training-only rewards without changing game rules.

    reward_fn(previous_observation, action, result) -> one reward per player.
    The wrapped engine always retains its original, sparse outcome rewards.
    All other methods/properties are forwarded to the engine. Construct this
    adapter again after loading an engine snapshot; Python callbacks are not
    serialized. Reward callbacks should be pure and must not mutate arguments.
    """
    def __init__(self, env, reward_fn):
        self.env, self.reward_fn = env, reward_fn

    def __getattr__(self, name):
        return getattr(self.env, name)

    def step(self, action, player_id=None):
        before = self.env.observe()
        result = self.env.step(action, player_id)
        rewards = list(self.reward_fn(before, action, copy.deepcopy(result)))
        if len(rewards) != self.env.players or any(not isinstance(r, (float, int))
                                                   or not math.isfinite(r) for r in rewards):
            raise ValueError("Reward callback must return one finite number per player.")
        result["rewards"] = rewards
        return result


def _tuples(value):
    return tuple(_tuples(v) for v in value) if isinstance(value, (tuple, list)) else value


class Session:
    """Serialize multi-client commands; controllers never mutate the engine."""
    def __init__(self, controllers=None, seed=None, territories=30,
                 max_turns=2000, max_steps=30000, map_style="original",
                 heuristic=None, presentation=None, phase="playing"):
        self.lock = threading.RLock()
        self.revision = 0
        self.max_turns, self.max_steps = max_turns, max_steps
        self.map_style = map_style
        self.heuristic = HeuristicConfig(**(heuristic or {}))
        self.presentation = PresentationConfig(**(presentation or {}))
        if phase not in ("title", "preview", "playing"):
            raise ValueError("Invalid session phase.")
        self.phase = phase
        self.new(controllers or ["human"] + ["heuristic"] * 5, seed, territories)

    def new(self, controllers, seed=None, territories=30, map_style=None):
        if not isinstance(controllers, list) or not 2 <= len(controllers) <= 8:
            raise ValueError("Choose between 2 and 8 players.")
        if any(c not in CONTROLLERS for c in controllers):
            raise ValueError("Unknown player controller.")
        style = self.map_style if map_style is None else map_style
        env = DiceWarsEnv(len(controllers), territories, seed, self.max_turns, self.max_steps, style)
        with self.lock:
            self.env = env
            self.map_style = style
            self.controllers = controllers[:]
            self.agents = [make_agent(c, env.seed + p + 1, self.heuristic)
                           for p, c in enumerate(controllers)]
            self.initial = env.snapshot()
            self.history = []
            self.controller_history = [{"step": 0, "controllers": controllers[:]}]
            self.configuration_history = [{"step": 0, "heuristic": asdict(self.heuristic),
                                           "presentation": asdict(self.presentation)}]
            self.game_id = uuid.uuid4().hex
            self.revision += 1
            self.paused = False
            self.last_tick = 0.0
            self.next_bot_at = 0.0

    def check_revision(self, payload):
        integer(payload.get("revision"), "revision", 0, 2**63 - 1)
        if not isinstance(payload.get("game_id"), str):
            raise ValueError("game_id must be a string.")
        if payload.get("game_id") != self.game_id or payload.get("revision") != self.revision:
            raise Conflict("This view is out of date. Refresh before acting.")

    @staticmethod
    def validate_controllers(controllers, players):
        if (not isinstance(controllers, list) or len(controllers) != players or
                any(not isinstance(c, str) or c not in CONTROLLERS for c in controllers)):
            raise ValueError("Controllers must be a valid list matching the current player count.")

    def replace_controllers(self, controllers):
        """Called under the command lock; transfer seat RNG without taking a turn."""
        self.validate_controllers(controllers, self.env.players)
        if controllers == self.controllers:
            return
        agents = self.agents[:]
        for p, controller in enumerate(controllers):
            if controller != self.controllers[p]:
                agent = make_agent(controller, seed=0, heuristic=self.heuristic)
                agent.rng.setstate(self.agents[p].rng.getstate())
                agents[p] = agent
        self.agents, self.controllers = agents, controllers[:]
        self.controller_history.append({"step": self.env.steps, "controllers": controllers[:]})
        self.revision += 1

    def act(self, player, action):
        result = self.env.step(action, player_id=player)
        event = copy.deepcopy(result["info"])
        event.update(current_player=self.env.current_player, round=self.env.round,
                     turns=self.env.turns, stock=self.env.stock[:], winner=self.env.winner,
                     terminated=self.env.terminated, truncated=self.env.truncated)
        self.history.append(event)
        self.revision += 1
        if event["type"] == "attack":
            duration = self.presentation.roll_ms + self.presentation.hold_ms
        else:
            duration = sum(number for _, number in event["placed"]) * self.presentation.supply_ms
        self.next_bot_at = time.monotonic() + duration / 1000
        return result

    def command(self, path, payload):
        with self.lock:
            if path == "/api/new":
                # Also protect replacement against stale tabs and in-flight bots.
                self.check_revision(payload)
                preview = payload.get("preview", True)
                if type(preview) is not bool:
                    raise ValueError("preview must be a boolean.")
                self.new(payload["controllers"], payload.get("seed"), payload.get("territories", 30), payload.get("map_style"))
                self.phase = "preview" if preview else "playing"
            elif path == "/api/load":
                self.check_revision(payload)
                self.load(payload["session"])
            else:
                self.check_revision(payload)
                if path == "/api/start":
                    if self.phase != "preview":
                        raise ValueError("Only a preview can be started.")
                    self.phase = "playing"
                    self.revision += 1
                elif path == "/api/config":
                    unknown = set(payload) - {"game_id", "revision", "heuristic", "presentation"}
                    if unknown:
                        raise ValueError("Unknown config keys: " + ", ".join(sorted(unknown)))
                    heuristic = HeuristicConfig(**{**asdict(self.heuristic), **payload.get("heuristic", {})})
                    presentation = PresentationConfig(**{**asdict(self.presentation), **payload.get("presentation", {})})
                    self.heuristic, self.presentation = heuristic, presentation
                    for agent in self.agents:
                        if isinstance(agent, HeuristicAgent):
                            agent.config = heuristic
                    self.configuration_history.append({"step": self.env.steps,
                        "heuristic": asdict(heuristic), "presentation": asdict(presentation)})
                    self.revision += 1
                elif path == "/api/controllers":
                    if set(payload) - {"game_id", "revision", "controllers"}:
                        raise ValueError("Unknown controller command keys.")
                    self.replace_controllers(payload["controllers"])
                elif path == "/api/action":
                    if self.phase != "playing":
                        raise ValueError("Start the board preview before sending actions.")
                    p = integer(payload["player_id"], "player_id", 0, self.env.players - 1)
                    if self.controllers[p] not in ("human", "external"):
                        raise ValueError("This seat is controlled by a built-in AI.")
                    self.act(p, payload["action"])
                elif path == "/api/tick":
                    p = self.env.current_player
                    interval = integer(payload.get("delay_ms", 450), "delay_ms", 80, 5000) / 1000
                    if self.phase == "playing" and not self.env.done and not self.paused and self.controllers[p] in BOT_CONTROLLERS:
                        # Two browser tabs cannot accidentally double bot speed.
                        if time.monotonic() - self.last_tick >= interval and time.monotonic() >= self.next_bot_at:
                            self.act(p, self.agents[p].act(self.env.observe(p)))
                            self.last_tick = time.monotonic()
                elif path == "/api/control":
                    if type(payload["paused"]) is not bool:
                        raise ValueError("paused must be a boolean.")
                    self.paused = payload["paused"]
                    self.revision += 1
                else:
                    raise ValueError("Unknown command.")
            return self.view()

    def view(self):
        with self.lock:
            return {"game_id": self.game_id, "revision": self.revision,
                    "phase": self.phase, "config": self.config_view(),
                    "seed": self.env.seed, "controllers": self.controllers[:],
                    "paused": self.paused, "board": copy.deepcopy(self.env.board),
                    "observation": self.env.observe(), "stats": self.env.stats(),
                    "history": copy.deepcopy(self.history[-8:]),
                    "last_event": copy.deepcopy(self.env.last_event)}

    def config_view(self):
        return {"app_version": APP_VERSION, "api_version": API_VERSION,
                "game": {"players": self.env.players, "territories": self.env.n,
                         "seed": self.env.seed, "map_style": self.env.map_style,
                         "max_turns": self.env.max_turns, "max_steps": self.env.max_steps},
                "controllers": self.controllers[:], "heuristic": asdict(self.heuristic),
                "presentation": asdict(self.presentation)}

    def save(self):
        with self.lock:
            return {"format": "dicewars-session", "version": VERSION,
                    "game_id": self.game_id, "revision": self.revision,
                    "phase": self.phase, "heuristic": asdict(self.heuristic),
                    "presentation": asdict(self.presentation),
                    "configuration_history": copy.deepcopy(self.configuration_history),
                    "controller_history": copy.deepcopy(self.controller_history),
                    "controllers": self.controllers[:], "paused": self.paused,
                    "environment": self.env.snapshot(), "initial": copy.deepcopy(self.initial),
                    "history": copy.deepcopy(self.history),
                    "agent_rng": [a.rng.getstate() for a in self.agents]}

    def load(self, data):
        # Build and verify everything before committing, so bad saves are atomic.
        if data.get("format") != "dicewars-session" or data.get("version") != VERSION:
            raise ValueError("Unsupported save format.")
        env = DiceWarsEnv.from_snapshot(data["environment"])
        heuristic = HeuristicConfig(**data.get("heuristic", {}))
        presentation = PresentationConfig(**data.get("presentation", {}))
        phase = data.get("phase", "playing")
        if phase not in ("title", "preview", "playing"):
            raise ValueError("Invalid session phase.")
        if phase != "playing" and env.steps:
            raise ValueError("Title/preview saves must not contain executed actions.")
        settings_history = data.get("configuration_history", [])
        if not isinstance(settings_history, list):
            raise ValueError("configuration_history must be an array.")
        previous_step = -1
        for record in settings_history:
            step = integer(record["step"], "configuration step", 0, env.steps)
            if step < previous_step:
                raise ValueError("Configuration history must be ordered by step.")
            HeuristicConfig(**record["heuristic"])
            PresentationConfig(**record["presentation"])
            previous_step = step
        if settings_history and (settings_history[-1]["heuristic"] != asdict(heuristic) or
                                 settings_history[-1]["presentation"] != asdict(presentation)):
            raise ValueError("Saved configuration does not match its history.")
        initial = DiceWarsEnv.from_snapshot(data["initial"])
        controllers = data["controllers"]
        self.validate_controllers(controllers, env.players)
        controller_history = data.get("controller_history",
                                      [{"step": initial.steps, "controllers": controllers[:]}])
        if not isinstance(controller_history, list) or not controller_history:
            raise ValueError("controller_history must be a nonempty array.")
        previous_step = initial.steps
        for index, record in enumerate(controller_history):
            if not isinstance(record, dict) or set(record) != {"step", "controllers"}:
                raise ValueError("Invalid controller history record.")
            step = integer(record["step"], "controller step", initial.steps, env.steps)
            self.validate_controllers(record["controllers"], env.players)
            if step < previous_step or (index == 0 and step != initial.steps):
                raise ValueError("Controller history must start at initial.steps and stay ordered.")
            previous_step = step
        if controller_history[-1]["controllers"] != controllers:
            raise ValueError("Saved controllers do not match their history.")
        if initial.players != env.players or initial.n != env.n or initial.board != env.board:
            raise ValueError("Save and replay maps disagree.")
        history = data["history"]
        if not isinstance(history, list) or len(history) != env.steps - initial.steps:
            raise ValueError("Invalid replay length.")
        # Verify the action transcript and final RNG state, not just the last board.
        replay = initial.clone()
        for event in history:
            result = replay.step(event["action"], event["player"])
            if any(event.get(k) != v for k, v in result["info"].items()):
                raise ValueError("Replay contains an inconsistent event.")
            expected = {"current_player": replay.current_player, "round": replay.round,
                        "turns": replay.turns, "stock": replay.stock, "winner": replay.winner,
                        "terminated": replay.terminated, "truncated": replay.truncated}
            if any(event.get(k) != v for k, v in expected.items()):
                raise ValueError("Replay metadata is inconsistent.")
        # Legacy session saves have the full action log: recover missing totals
        # through the verified replay instead of resetting mid-game statistics.
        for key in ("destroyed_dice", "gained_dice", "lost_dice"):
            if key not in data["environment"]:
                setattr(env, key, getattr(replay, key)[:])
        if replay.snapshot() != env.snapshot():
            raise ValueError("Replay does not reproduce the saved state.")
        if len(data["agent_rng"]) != env.players:
            raise ValueError("Missing agent RNG states.")
        agents = []
        for c, state in zip(controllers, data["agent_rng"]):
            agent = make_agent(c, heuristic=heuristic)
            agent.rng.setstate(_tuples(state))
            agents.append(agent)
        with self.lock:
            self.env, self.agents = env, agents
            self.max_turns, self.max_steps = env.max_turns, env.max_steps
            self.map_style, self.heuristic, self.presentation = env.map_style, heuristic, presentation
            self.phase = phase
            self.controllers = controllers[:]
            self.initial = initial.snapshot()
            self.history = copy.deepcopy(history)
            self.configuration_history = copy.deepcopy(settings_history)
            self.controller_history = copy.deepcopy(controller_history)
            self.paused = True  # Give the user time to inspect a restored game.
            self.game_id = uuid.uuid4().hex
            self.revision += 1
            self.last_tick = 0.0
            self.next_bot_at = 0.0


class Conflict(ValueError):
    pass


def openapi_document():
    """Executable HTTP contract. Exported file must match this function exactly."""
    def ref(name):
        return {"$ref": "#/components/schemas/" + name}
    def array(item, **extra):
        return {"type": "array", "items": item, **extra}
    def obj(properties, required=None, **extra):
        return {"type": "object", "properties": properties,
                "required": list(properties) if required is None else required, **extra}
    number, boolean, string = {"type": "number"}, {"type": "boolean"}, {"type": "string"}
    natural = {"type": "integer", "minimum": 0}
    player = {"type": "integer", "minimum": 0, "maximum": 7}
    nullable_player = {"type": ["integer", "null"], "minimum": 0, "maximum": 7}
    integers = array(natural)
    config_schemas = {}
    for cls in (HeuristicConfig, PresentationConfig):
        properties = {}
        for key, value in asdict(cls()).items():
            schema = {"type": "boolean" if type(value) is bool else "integer" if type(value) is int else "number", "default": value}
            if type(value) is not bool:
                schema["minimum"] = 0
            if key.endswith("threshold"):
                schema["maximum"] = 1
            if key == "exposure_min_dice":
                schema.update(minimum=1, maximum=8)
            if key.endswith("_ms"):
                schema["maximum"] = 5000
            properties[key] = schema
        config_schemas[cls.__name__] = obj(properties, required=[], additionalProperties=False)
    schemas = {
        **config_schemas,
        "GameConfig": obj({"players": {"type": "integer", "minimum": 2, "maximum": 8},
             "territories": {"type": "integer", "minimum": 2, "maximum": 64},
             "seed": {"type": ["integer", "null"], "minimum": 0, "maximum": 2**53-1},
             "map_style": {"enum": list(MAP_STYLES)},
             "max_turns": {"type": "integer", "minimum": 1, "maximum": 1000000},
             "max_steps": {"type": "integer", "minimum": 1, "maximum": 10000000}}),
        "Controllers": array({"enum": list(CONTROLLERS)}, minItems=2, maxItems=8),
        "Config": obj({"app_version": string, "api_version": string, "game": ref("GameConfig"),
                       "controllers": ref("Controllers"), "heuristic": ref("HeuristicConfig"),
                       "presentation": ref("PresentationConfig")}),
        "Observation": obj({"player_id": player, "current_player": player,
             "players": {"type": "integer", "minimum": 2, "maximum": 8},
             "territory_count": {"type": "integer", "minimum": 2, "maximum": 64},
             "owners": array(player), "dice": array({"type": "integer", "minimum": 1, "maximum": 8}),
             "stock": array({"type": "integer", "minimum": 0, "maximum": 64}),
             "neighbors": array(integers), "adjacency": array(array({"enum": [0, 1]})),
             "features": array(array(number)), "turn_order": array(player),
             "round": {"type": "integer", "minimum": 1}, "turns": natural, "steps": natural,
             "max_turns": natural, "max_steps": natural, "legal_actions": integers,
             "action_mask": array({"enum": [0, 1]}), "terminated": boolean,
             "truncated": boolean, "winner": nullable_player}),
        "Board": obj({"cells": array(array(array({"type": "integer"}, minItems=2, maxItems=2))),
                      "centers": array(array({"type": "integer"}, minItems=2, maxItems=2)),
                      "neighbors": array(integers)}),
        "Event": obj({"type": {"enum": ["attack", "end_turn"]}, "player": player,
                      "step": natural, "action": natural, "eliminated": array(player),
                      "source": natural, "target": natural, "defender": player,
                      "attack_rolls": array({"type": "integer", "minimum": 1, "maximum": 6}),
                      "defense_rolls": array({"type": "integer", "minimum": 1, "maximum": 6}),
                      "won": boolean, "reinforcement": natural,
                      "placed": array(array(natural, minItems=2, maxItems=2))},
                     required=["type", "player", "step", "action", "eliminated"]),
        "HistoryEvent": {"allOf": [ref("Event"), obj({"current_player": player,
                      "round": natural, "turns": natural, "stock": integers,
                      "winner": nullable_player, "terminated": boolean, "truncated": boolean})]},
        "Stat": obj({"id": player, "territories": natural, "dice": natural,
                     "cluster": natural, "stock": natural, "alive": boolean}),
        "State": obj({"game_id": string, "revision": natural,
                      "phase": {"enum": ["title", "preview", "playing"]}, "config": ref("Config"),
                      "seed": natural, "controllers": ref("Controllers"), "paused": boolean,
                      "board": ref("Board"), "observation": ref("Observation"),
                      "stats": array(ref("Stat")), "history": array(ref("HistoryEvent")),
                      "last_event": {"anyOf": [ref("Event"), {"type": "null"}]}}),
        "ObservationEnvelope": obj({"game_id": string, "revision": natural,
                      "phase": {"enum": ["title", "preview", "playing"]}, "controller": {"enum": list(CONTROLLERS)},
                      "observation": ref("Observation")}),
        "Snapshot": obj({"version": {"const": VERSION}, "config": ref("GameConfig"),
                      "seed": natural, "board": ref("Board"), "owners": array(player), "dice": integers,
                      "stock": integers, "order": array(player), "cursor": natural, "turns": natural,
                      "round": natural, "steps": natural, "winner": nullable_player,
                      "terminated": boolean, "truncated": boolean,
                      "last_event": {"anyOf": [ref("Event"), {"type": "null"}]},
                      "rng_state": {"type": "array", "description": "Python random.getstate() converted to JSON; privileged data."}}),
        "SessionSave": obj({"format": {"const": "dicewars-session"}, "version": {"const": VERSION},
                      "game_id": string, "revision": natural, "phase": {"enum": ["title", "preview", "playing"]},
                      "heuristic": ref("HeuristicConfig"), "presentation": ref("PresentationConfig"),
                      "controllers": ref("Controllers"), "paused": boolean,
                      "environment": ref("Snapshot"), "initial": ref("Snapshot"),
                      "history": array(ref("HistoryEvent")), "agent_rng": {"type": "array"}}),
        "Error": obj({"error": string}),
    }
    # Environment snapshots store their seed beside config, not inside config.
    event_properties = schemas["Event"]["properties"]
    common_event = ["type", "player", "step", "action", "eliminated"]
    variants = []
    for kind, extra in (("attack", ["source", "target", "defender", "attack_rolls", "defense_rolls", "won"]),
                        ("end_turn", ["reinforcement", "placed"])):
        props = {key: copy.deepcopy(event_properties[key]) for key in common_event + extra}
        props["type"] = {"const": kind}
        variants.append(obj(props))
    schemas["Event"] = {"oneOf": variants, "discriminator": {"propertyName": "type"}}
    snapshot_config = copy.deepcopy(schemas["GameConfig"])
    snapshot_config["properties"].pop("seed")
    snapshot_config["required"].remove("seed")
    schemas["Snapshot"]["properties"]["config"] = snapshot_config
    # Cumulative totals are public observations; v1 snapshot inputs may omit them.
    for name in ("destroyed_dice", "gained_dice", "lost_dice"):
        for target in ("Observation", "Snapshot"):
            schemas[target]["properties"][name] = array(natural, minItems=2, maxItems=8)
        schemas["Observation"]["required"].append(name)
        schemas["Stat"]["properties"][name] = natural
        schemas["Stat"]["required"].append(name)
    # Old v1 snapshots omit map_style; restoration treats them as island.
    snapshot_config["required"].remove("map_style")
    schemas["SessionSave"]["properties"]["configuration_history"] = array(obj({
        "step": natural, "heuristic": ref("HeuristicConfig"), "presentation": ref("PresentationConfig")}))
    schemas["SessionSave"]["required"].append("configuration_history")
    schemas["SessionSave"]["properties"]["controller_history"] = array(obj({
        "step": natural, "controllers": ref("Controllers")}, additionalProperties=False), minItems=1)
    schemas["SessionSave"]["required"].append("controller_history")
    legacy = copy.deepcopy(schemas["SessionSave"])
    legacy["required"] = ["format", "version", "controllers", "paused", "environment", "initial", "history", "agent_rng"]
    schemas["SessionSaveInput"] = legacy
    revision = {"game_id": string, "revision": natural}
    bodies = {
        "Action": obj({**revision, "player_id": player, "action": natural}),
        "Tick": obj({**revision, "delay_ms": {"type": "integer", "minimum": 80, "maximum": 5000, "default": 450}}, required=list(revision)),
        "Control": obj({**revision, "paused": boolean}),
        "ControllerChange": obj({**revision, "controllers": ref("Controllers")}, additionalProperties=False),
        "Start": obj(revision),
        "New": obj({**revision, "controllers": ref("Controllers"),
                     "seed": {"type": ["integer", "null"], "minimum": 0, "maximum": 2**53-1},
                     "territories": {"type": "integer", "minimum": 2, "maximum": 64, "default": 30},
                     "map_style": {"enum": list(MAP_STYLES)},
                     "preview": {"type": "boolean", "default": True}}, required=[*revision, "controllers"]),
        "Load": obj({**revision, "session": ref("SessionSaveInput")}),
        "ConfigPatch": obj({**revision, "heuristic": ref("HeuristicConfig"),
                             "presentation": ref("PresentationConfig")}, required=list(revision), additionalProperties=False),
    }
    schemas.update(bodies)
    def response(schema, description="Success"):
        return {"description": description, "content": {"application/json": {"schema": ref(schema)}}}
    paths = {}
    for path, schema in (("state", "State"), ("observation", "ObservationEnvelope"),
                         ("config", "Config"), ("save", "SessionSave")):
        paths["/api/" + path] = {"get": {"operationId": "get_" + path,
              "responses": {"200": response(schema), "400": response("Error", "Invalid request")}}}
    paths["/api/observation"]["get"]["parameters"] = [{"name": "player", "in": "query", "required": False,
              "schema": player, "description": "Zero-based player; defaults to current player. Out-of-turn legal actions are empty."}]
    for path, schema in (("action", "Action"), ("tick", "Tick"), ("control", "Control"),
                         ("start", "Start"), ("new", "New"), ("load", "Load"), ("config", "ConfigPatch"),
                         ("controllers", "ControllerChange")):
        paths.setdefault("/api/" + path, {})["post"] = {"operationId": "post_" + path,
              "requestBody": {"required": True, "content": {"application/json": {"schema": ref(schema)}}},
              "responses": {"200": response("State"), "400": response("Error", "Invalid action or request"),
                            "409": response("Error", "Stale game_id or revision; refresh, do not blindly retry")}}
    paths["/api/openapi.json"] = {"get": {"operationId": "get_openapi",
          "responses": {"200": {"description": "This OpenAPI document", "content": {"application/json": {"schema": {"type": "object"}}}}}}}
    return {"openapi": "3.1.0", "info": {"title": "Local Dice Wars API", "version": API_VERSION,
            "description": "Trusted loopback clients; no authentication or CORS. All mutations require game_id/revision. Payload limit 16 MiB."},
            "servers": [{"url": "http://127.0.0.1:{port}", "variables": {"port": {"default": "8765"}}}],
            "paths": paths, "components": {"schemas": schemas}}


def handler_for(session):
    class Handler(BaseHTTPRequestHandler):
        def log_message(self, *args):
            pass

        def respond(self, status, data, content_type="application/json; charset=utf-8", attachment=False):
            body = data.encode("utf-8") if isinstance(data, str) else json.dumps(data, ensure_ascii=False).encode("utf-8")
            self.send_response(status)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'")
            if attachment:
                self.send_header("Content-Disposition", 'attachment; filename="dicewars-save.json"')
            self.end_headers()
            try:
                self.wfile.write(body)
            except (BrokenPipeError, ConnectionResetError):
                pass

        def check_origin(self):
            allowed = {"127.0.0.1:%s" % self.server.server_port,
                       "localhost:%s" % self.server.server_port}
            if self.headers.get("Host") not in allowed:
                raise ValueError("Invalid local Host header.")
            origin = self.headers.get("Origin")
            if origin and origin not in {"http://" + host for host in allowed}:
                raise ValueError("Only same-origin local requests are accepted.")

        def do_GET(self):
            try:
                self.check_origin()
                parsed = urlparse(self.path)
                with session.lock:
                    if parsed.path == "/":
                        self.respond(200, HTML, "text/html; charset=utf-8")
                    elif parsed.path == "/api/state":
                        self.respond(200, session.view())
                    elif parsed.path == "/api/observation":
                        player = int(parse_qs(parsed.query).get("player", [session.env.current_player])[0])
                        self.respond(200, {"game_id": session.game_id, "revision": session.revision,
                                          "phase": session.phase,
                                          "observation": session.env.observe(player),
                                          "controller": session.controllers[player]})
                    elif parsed.path == "/api/config":
                        self.respond(200, session.config_view())
                    elif parsed.path == "/api/openapi.json":
                        self.respond(200, openapi_document())
                    elif parsed.path == "/api/save":
                        self.respond(200, session.save(), attachment=True)
                    elif parsed.path == "/favicon.ico":
                        self.respond(204, "")
                    else:
                        self.respond(404, {"error": "Not found"})
            except (ValueError, KeyError, TypeError, IndexError) as exc:
                self.respond(400, {"error": str(exc)})

        def do_POST(self):
            try:
                self.check_origin()
                if self.headers.get("Content-Type", "").split(";")[0] != "application/json":
                    raise ValueError("Use Content-Type: application/json.")
                length = int(self.headers.get("Content-Length", "0"))
                if not 0 < length <= 16 * 1024 * 1024:
                    raise ValueError("Invalid request size (maximum 16 MiB).")
                payload = json.loads(self.rfile.read(length))
                if not isinstance(payload, dict):
                    raise ValueError("Request must be a JSON object.")
                self.respond(200, session.command(urlparse(self.path).path, payload))
            except Conflict as exc:
                self.respond(409, {"error": str(exc)})
            except (ValueError, KeyError, TypeError, IndexError, AttributeError, RecursionError) as exc:
                self.respond(400, {"error": str(exc)})
    return Handler


# Browser sections: transport, geometry, dice, animation, controls, replay.
HTML = r'''<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>DICEWARS — Local</title>
  <style>
    /* Original reference uses an 840 × 840 white canvas on a #eee page. */
    * { box-sizing: border-box; }
    body { margin: 0; background: #eee; color: #222; font: 14px Arial, sans-serif; }
    button, input, select { font: inherit; }
    button { cursor: pointer; }
    button:disabled { cursor: default; opacity: .4; }
    button:focus-visible, input:focus-visible, select:focus-visible {
      outline: 3px solid #8040b0; outline-offset: 3px;
    }
    #game { position: relative; margin: auto; width: min(100vw, 100vh, 840px); background: white; }
    #board { display: block; width: 100%; aspect-ratio: 1; touch-action: manipulation; }
    .hidden { display: none !important; }
    .game-button {
      position: absolute; min-width: 12%; padding: 1% 1.4%;
      border: 2px solid #776e60; border-radius: 3px;
      background: linear-gradient(#fffceb, #e2d4a6); color: #332811;
      font-size: clamp(12px, 2.3vw, 23px); font-weight: bold;
      text-shadow: 1px 1px white; box-shadow: 1px 2px 0 #c1b795;
    }
    .game-button:hover:not(:disabled) { background: #fff5b2; }
    #start { left: 70%; top: 46%; }
    #yes { left: 57%; top: 80%; }
    #no { left: 76%; top: 80%; }
    #end { right: 3%; top: 80%; min-width: 18%; }
    #again { left: 40%; top: 57%; }
    #watch { left: 57%; top: 57%; }
    #playerChoices {
      position: absolute; left: 10%; right: 10%; top: 75%;
      display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px 10px;
    }
    #playerChoices button { background: none; border: 0; color: #aaa; font-size: clamp(13px, 2.6vw, 29px); }
    #playerChoices button.active { color: #a00; }
    #statistics { width: min(100%, 100vh, 840px); margin: 14px auto; padding: 0 12px; box-sizing: border-box; overflow-x: auto; }
    #statistics table { width: 100%; min-width: 710px; border-collapse: collapse; background: #fff; font-variant-numeric: tabular-nums; }
    #statistics caption { text-align: left; padding: 0 0 8px; font-weight: bold; color: #555; }
    #statistics th, #statistics td { padding: 8px 7px; border-bottom: 1px solid #ddd; text-align: right; }
    #statistics thead th { color: #666; font-size: 12px; font-weight: normal; }
    #statistics th:first-child { text-align: left; white-space: nowrap; }
    #statistics td:last-child { text-align: center; font-size: 12px; }
    #statistics .current-player { background: #fff5d5; }
    #statistics .eliminated { color: #999; }
    .player-color { display: inline-block; width: 12px; height: 12px; margin-right: 7px; border: 1px solid #555; vertical-align: -1px; }
    #statisticsNote { margin: 7px 0 0; color: #777; font-size: 11px; line-height: 1.5; }
    #utility { max-width: 840px; margin: 12px auto 24px; padding: 0 12px; text-align: center; }
    #utility button { background: none; border: 0; color: #666; padding: 6px 9px; }
    #utility button:hover { color: #000; text-decoration: underline; }
    #meta { color: #999; font-size: 11px; margin-top: 8px; }
    #replayTools { display: flex; align-items: center; gap: 8px; margin: 9px auto; max-width: 620px; }
    #replaySlider { flex: 1; min-width: 0; accent-color: #9c63d3; }
    #message { min-height: 18px; color: #824223; font-size: 12px; }
    dialog {
      width: min(660px, 94vw); max-height: 88vh; overflow: auto;
      padding: 24px; border: 1px solid #999; border-radius: 5px;
      color: #222; background: #fff; line-height: 1.6;
    }
    dialog::backdrop { background: #0006; }
    dialog h2 { margin: 0 0 10px; font-size: 23px; }
    dialog h3 { font-size: 15px; margin-bottom: 8px; }
    dialog p, dialog li { font-size: 13px; }
    dialog input, dialog select { padding: 6px; border: 1px solid #aaa; background: white; color: #222; min-width: 0; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 9px 16px; }
    .form-grid label { display: flex; justify-content: space-between; align-items: center; gap: 8px; font-size: 12px; }
    .form-grid input, .form-grid select { width: 110px; }
    .actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 18px; }
    .actions button { background: #eee; border: 1px solid #999; padding: 8px 13px; }
    .actions button.primary { background: #f3e7bf; }
    #seatOwner { max-width: 230px; font-size: 12px; color: #555; }
    #effectiveConfig { font: 11px/1.6 monospace; white-space: pre-wrap; overflow-wrap: anywhere; }
    #battleAccess { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    @media (max-width: 520px) {
      .form-grid { grid-template-columns: 1fr; }
      #utility { font-size: 12px; }
      #statistics { font-size: 12px; padding: 0 6px; }
      #statistics th, #statistics td { padding: 7px 4px; }
      .player-color { width: 9px; height: 9px; margin-right: 4px; }
    }
  </style>
</head>
<body>
  <main id="game">
    <canvas id="board" width="840" height="840" aria-label="Dice Wars 地圖。選擇自己的領土，再選擇相鄰敵地。"></canvas>
    <button id="start" class="game-button hidden">START</button>
    <div id="playerChoices" class="hidden" aria-label="玩家數"></div>
    <button id="yes" class="game-button hidden">YES</button>
    <button id="no" class="game-button hidden">NO</button>
    <button id="end" class="game-button hidden">End turn</button>
    <button id="again" class="game-button hidden">NEW GAME</button>
    <button id="watch" class="game-button hidden">WATCH</button>
    <div id="battleAccess" role="status" aria-live="polite"></div>
  </main>
  <section id="statistics" class="hidden" aria-label="各玩家統計">
    <table aria-describedby="statisticsNote">
      <caption id="statisticsCaption">各玩家統計</caption>
      <thead><tr><th scope="col">玩家</th><th scope="col">領土數</th><th scope="col">骰子數</th><th scope="col">消滅骰子數</th><th scope="col">被消滅骰子數</th><th scope="col">增加骰子數</th><th scope="col">最大連通</th><th scope="col">預備骰</th><th scope="col">狀態</th></tr></thead>
      <tbody id="statisticsBody"></tbody>
    </table>
    <p id="statisticsNote">消滅數計摧毀的敵方骰子；被消滅數計己方戰鬥損失，皆含攻擊與防守。增加數只計實際部署的增援，不含開局骰子。骰子數不含預備骰；最大連通數決定增援數。</p>
  </section>
  <footer id="utility">
    <button id="newGame">新對局</button><button id="settingsButton">設定 / AI</button>
    <button id="pause">暫停 AI</button><button id="sound">音效：開</button>
    <button id="save">存檔</button><button id="load">讀檔</button>
    <button id="replayButton">對局紀錄</button><button id="helpButton">玩法</button>
    <select id="seatOwner" aria-label="此視窗操作的玩家"><option value="all">操作所有人類玩家</option></select>
    <div id="replayTools" class="hidden">
      <button id="backStep">◀</button><input id="replaySlider" type="range" min="0" value="0" aria-label="紀錄步數">
      <button id="nextStep">▶</button><span id="replayCount"></span>
    </div>
    <div id="message" role="status"></div><div id="meta"></div>
  </footer>
  <input type="file" id="loadFile" accept=".json,application/json" hidden>
  <dialog id="settings">
    <h2>對局與 AI 設定</h2>
    <p>遊戲區保留原版配置。訓練參數與額外功能集中在這裡。</p>
    <div class="form-grid">
      <label>玩家數<select id="playerCount"></select></label>
      <label>地圖樣式<select id="mapStyle"><option value="original">原版地圖樣式</option><option value="classic">先前地圖樣式</option><option value="island">島嶼地圖</option></select></label>
      <label>領土數<input id="territoryCount" type="number" min="2" max="64"></label>
      <label>種子<input id="seed" type="number" min="0" placeholder="留空隨機"></label>
    </div>
    <h3>各陣營控制器</h3><div id="controllers" class="form-grid"></div>
    <p>隨時可在人類與 AI 之間換人，保留本局進度與統計。「原版 AI」依原網頁策略選擇攻擊；「策略 AI」使用勝率與加權評分。</p>
    <button id="applyControllers">套用選手到本局</button>
    <p>只套用上方選手。若 AI 已暫停，換人後仍保持暫停，可按「繼續 AI」。</p>
    <h3>節奏與顯示</h3><div id="presentationFields" class="form-grid"></div>
    <details><summary>AI 演算法參數（所有策略 AI 共用）</summary>
      <p>精確擲骰勝率通過門檻後，按勝率、鄰接友軍、出發地暴露、淘汰與滿編獎勵評分。這是啟發式策略，不是原版 AI 或已訓練模型。</p>
      <div id="heuristicFields" class="form-grid"></div>
    </details>
    <details><summary>完整有效設定 / API</summary><pre id="effectiveConfig"></pre>
      <a href="/api/openapi.json" target="_blank">OpenAPI 介面規格</a>
    </details>
    <p>改玩家數、地圖樣式、領土數或種子後，請產生新地圖。AI 權重與顯示參數可直接套用；回合上限由設定檔或命令列設定。</p>
    <p id="settingsMessage" role="status" style="color:#a33"></p>
    <div class="actions"><button id="closeSettings">關閉</button><button id="applySettings">套用 AI / 顯示</button><button id="generateBoard" class="primary">產生新地圖</button></div>
  </dialog>
  <dialog id="help">
    <h2>Dice Wars</h2>
    <ol>
      <li>自己的領土至少有兩顆骰子才能攻擊。先點來源，再點相鄰敵地；再點來源可以取消。</li>
      <li>雙方擲出領土上所有骰子，總和較大者獲勝。平手時防守方獲勝。</li>
      <li>成功：來源留一顆，其餘骰子進入攻下的領土。失敗：來源只剩一顆，防守方不變。</li>
      <li>End turn 結束回合，按最大的連通領土數得到增援。下方彩色骰子旁的數字就是這個數量。</li>
      <li>增援隨機分配，每塊領土最多八顆。剩餘增援存為預備骰，上限六十四顆，下方小數字表示預備骰。</li>
      <li>佔領全部領土獲勝。空白鍵結束回合，Esc 取消選取。</li>
    </ol>
    <p>可在設定中指定多人或 AI。外部 AI 等待本機程式送指令；未輪到的玩家不能操作。關閉前請存檔。</p>
    <p>本版按原版布局與規則獨立繪製。地圖、字體、音效和動畫不是原版資產，也不保證像素完全一致。</p>
    <div class="actions"><button id="closeHelp">關閉</button></div>
  </dialog>
  <script>
    'use strict';
    // 1. Browser state and transport. The Python engine is authoritative.
    const $ = id => document.getElementById(id);
    const COLORS = ['#b37ffe', '#b3ff01', '#009302', '#ff7ffe', '#ff7f01', '#b3fffe', '#ffff01', '#ff5858'];
    const TYPES = {human: '人類', original: '原版 AI', heuristic: '策略 AI', random: '隨機 AI', external: '外部 AI'};
    const DIRECTIONS = [[1,0], [1,-1], [0,-1], [-1,0], [-1,1], [0,1]];
    const EDGE = [1,0,5,4,3,2];
    const canvas = $('board'), ctx = canvas.getContext('2d');
    let live = null, selected = null, hover = null, pending = false;
    let animation = null, replay = null, replayIndex = 0, dirty = true;
    let geometry = null, diceHitboxes = [], titlePlayers = 6, audioContext = null;
    let lastFrame = 0, nextDecision = 0, lastPoll = 0;
    let watchingAfterDefeat = false;
    function message(text) { $('message').textContent = text; $('settingsMessage').textContent = text; }
    function current() { return replay ? replay.observation : live.observation; }
    function humanDefeat() {
      if(!live||replay||live.phase!=='playing'||watchingAfterDefeat) return false;
      const humans=live.controllers.map((c,p)=>c==='human'?p:-1).filter(p=>p>=0),o=current();
      return humans.length>0&&!o.terminated&&!o.truncated&&humans.every(p=>!o.owners.includes(p));
    }
    function canPlay() {
      if (!live || replay || animation || live.phase !== 'playing') return false;
      const o = current(), seat = $('seatOwner').value;
      return !o.terminated && !o.truncated && live.controllers[o.current_player] === 'human' &&
             (seat === 'all' || Number(seat) === o.current_player);
    }
    async function request(path, body) {
      const response = await fetch(path, body ? {
        method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)
      } : {});
      const data = await response.json();
      if (!response.ok) { const error = new Error(data.error); error.status = response.status; throw error; }
      return data;
    }
    function accept(data, animate = true) {
      if (live && data.revision < live.revision) return;
      const old = live, changed = !old || old.game_id !== data.game_id;
      live = data;
      if (old && old.controllers.some((c,p) => c !== data.controllers[p])) {
        selected = hover = null;
        watchingAfterDefeat = false;
      }
      if (changed) {
        selected = hover = null; geometry = animation = replay = null;
        watchingAfterDefeat = false;
        titlePlayers = data.observation.players;
        $('replayTools').classList.add('hidden'); $('replayButton').textContent = '對局紀錄';
        const previousSeat = $('seatOwner').value;
        $('seatOwner').innerHTML = '<option value="all">操作所有人類玩家</option>' +
          data.controllers.map((c,p) => `<option value="${p}">只操作玩家 ${p+1}</option>`).join('');
        if ([...$('seatOwner').options].some(o => o.value === previousSeat)) $('seatOwner').value = previousSeat;
      } else if (animate && !replay && data.observation.steps === old.observation.steps + 1) {
        const event = data.last_event, config = data.config.presentation;
        const placements = event.type === 'end_turn' ? event.placed.flatMap(([id,n]) => Array(n).fill(id)) : [];
        const duration = event.type === 'attack' ? config.roll_ms + config.hold_ms : placements.length * config.supply_ms;
        if (duration > 0) animation = {event, before: old.observation, started: performance.now(), duration, placements, tick: -1};
        selected = null;
        $('battleAccess').textContent = event.type === 'attack' ?
          `${event.attack_rolls.join('+')} 對 ${event.defense_rolls.join('+')}，${event.won ? '攻擊成功' : '防守成功'}` :
          `玩家 ${event.player+1} 獲得 ${event.reinforcement} 顆增援`;
      }
      if (selected !== null && (current().owners[selected] !== current().current_player || !canPlay())) selected = null;
      dirty = true; syncControls();
    }
    async function command(path, body = {}) {
      if (pending || !live) return false;
      pending = true;
      try {
        accept(await request(path, {...body, game_id: live.game_id, revision: live.revision}));
        message(''); nextDecision = Date.now() + live.config.presentation.ai_delay_ms; return true;
      } catch (error) {
        if (error.status === 409) { accept(await request('/api/state'), false); message('局面已更新，請重新操作。'); }
        else message(error.message);
        return false;
      } finally { pending = false; }
    }
    // 2. Board geometry. The reference uses 27 × 18 staggered cell spacing.
    function ensureGeometry() {
      if (geometry) return;
      const board = live.board, occupied = new Map(), coordinates = [];
      board.cells.forEach((cells,id) => cells.forEach(([q,r]) => {
        occupied.set(`${q},${r}`, id); coordinates.push([27*(q+r/2), 18*r]);
      }));
      const xs = coordinates.map(p => p[0]), ys = coordinates.map(p => p[1]);
      const minX = Math.min(...xs)-14, maxX = Math.max(...xs)+14;
      const minY = Math.min(...ys)-12, maxY = Math.max(...ys)+12;
      const original=live.config.game.map_style==='original';
      const gridFactor=Math.max(1,Math.sqrt(live.observation.territory_count/31));
      const gridWidth=Math.ceil(28*gridFactor),gridHeight=Math.ceil(32*gridFactor);
      const scale=original?Math.min(1,770/(27*gridWidth+13.5),576/(18*gridHeight)):
        Math.min(1.15,788/(maxX-minX),555/(maxY-minY));
      const xy=original?([q,r])=>[420+(27*(q+r/2)-gridWidth*13.5+6.75)*scale,50+(18*r+9)*scale]:
        ([q,r])=>[420+(27*(q+r/2)-(minX+maxX)/2)*scale,340+(18*r-(minY+maxY)/2)*scale];
      const offsets = [[0,-12],[13.5,-6],[13.5,6],[0,12],[-13.5,6],[-13.5,-6]];
      const polygons = board.cells.map(() => []), boundaries = board.cells.map(() => []);
      board.cells.forEach((cells,id) => cells.forEach(([q,r]) => {
        const [x,y] = xy([q,r]), vertices = offsets.map(([dx,dy]) => [x+dx*scale,y+dy*scale]);
        polygons[id].push(vertices);
        DIRECTIONS.forEach(([dq,dr],i) => {
          if (occupied.get(`${q+dq},${r+dr}`) !== id) boundaries[id].push([vertices[EDGE[i]],vertices[(EDGE[i]+1)%6]]);
        });
      }));
      const outlines=boundaries.map(segments=>{
        const key=([x,y])=>`${Math.round(x*1e6)},${Math.round(y*1e6)}`;
        const remaining=new Map(segments.map(([a,b])=>[key(a),[a,b]])),loops=[];
        while(remaining.size){
          const [first]=remaining.keys(),points=[];let next=first;
          do {
            const edge=remaining.get(next);if(!edge)break;
            remaining.delete(next);points.push(edge[0]);next=key(edge[1]);
          }while(next!==first);
          loops.push(points);
        }
        return loops;
      });
      geometry = {polygons, boundaries, outlines, centers: board.centers.map(xy), scale};
    }
    function polygon(points, fill, stroke = null, width = 1) {
      ctx.beginPath(); points.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
    }
    function shade(hex, factor) {
      const rgb = [1,3,5].map(i => parseInt(hex.slice(i,i+2),16));
      return '#' + rgb.map(v => Math.min(255,Math.round(v*factor)).toString(16).padStart(2,'0')).join('');
    }
    function text(value, x, y, size = 24, color = '#000', align = 'left', bold = false) {
      ctx.font = `${bold ? 'bold ' : ''}${size}px Impact, 'Arial Narrow', Arial, sans-serif`;
      ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(String(value),x,y);
    }
    // 3. Independently drawn beveled dice; reference palette and stack spacing.
    const DICE_PALETTE=[
      ['#7502e6','#4a0094','#330067','#b544ff','#ffffff'],
      ['#75e602','#4a9400','#1c3700','#aaff39','#000000'],
      ['#027502','#004a00','#001c00','#48ba48','#ffffff'],
      ['#ff2396','#97004c','#3c001e','#ff5bc5','#ffffff'],
      ['#e67f02','#945100','#371e00','#ffb132','#000000'],
      ['#02e6e6','#009494','#003737','#39ffff','#000000'],
      ['#f5f50f','#949400','#373700','#ffff7a','#000000'],
      ['#d50202','#890000','#330000','#ff5858','#ffffff']
    ];
    const MAP_DICE_FACES=[[1,4,2],[4,6,2],[3,5,1],[2,3,1],[5,3,6],[6,2,4],[1,4,2],[5,3,6]];
    const PIPS={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],
      4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],
      6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
    function roundedFace(points,color,round=.16) {
      const toward=(a,b)=>[a[0]+(b[0]-a[0])*round,a[1]+(b[1]-a[1])*round];
      ctx.beginPath();
      const start=toward(points[0],points[points.length-1]);ctx.moveTo(...start);
      points.forEach((point,i)=>{
        ctx.quadraticCurveTo(...point,...toward(point,points[(i+1)%points.length]));
        ctx.lineTo(...toward(points[(i+1)%points.length],point));
      });
      ctx.closePath();ctx.fillStyle=color;ctx.fill();
    }
    function cube(x,y,size,color,face=null) {
      const owner=Math.max(0,COLORS.indexOf(color)), palette=DICE_PALETTE[owner];
      const faces=face===null?MAP_DICE_FACES[owner]:[face,face===1?4:1,face===2?3:2];
      const points=coords=>coords.map(([a,b])=>[x+a*size,y+b*size]);
      roundedFace(points([[0,-.54],[.5,-.23],[.5,.2],[.3,.43],[0,.53],[-.3,.43],[-.5,.2],[-.5,-.23]]),palette[2]);
      roundedFace(points([[-.5,-.23],[0,.12],[0,.52],[-.4,.28],[-.5,.12]]),palette[1]);
      roundedFace(points([[0,-.54],[.5,-.23],[0,.13],[-.5,-.23]]),palette[0],.20);
      ctx.beginPath();ctx.moveTo(x-size*.4,y-size*.25);ctx.lineTo(x,y+size*.08);ctx.lineTo(x+size*.4,y-size*.25);
      ctx.strokeStyle=palette[3];ctx.lineWidth=size*.038;ctx.lineJoin='round';ctx.stroke();
      faces.forEach((number,side)=>{
        ctx.fillStyle=palette[4]==='#ffffff'?(side===1?'#cccccc':side===2?'#999999':'#ffffff'):'#000000';
        for(const [u,v] of PIPS[number]) {
          let px,py,rx,ry,angle=0;
          if(side===0) {
            px=x+(u-v)*size*.14;py=y+(-.23+(u+v)*.105)*size;
            rx=size*(number===1?.17:.065);ry=rx*.72;
          } else {
            const sign=side===1?-1:1;
            px=x+sign*(.25+u*.145)*size;py=y+(.17-u*.1+v*.14)*size;
            rx=size*(number===1?.105:.043);ry=rx*1.5;angle=sign*.55;
          }
          ctx.beginPath();ctx.ellipse(px,py,rx,ry,angle,0,Math.PI*2);ctx.fill();
        }
      });
    }
    function stack(x,y,count,owner,id) {
      const scale=geometry.scale,size=27.88*scale,rise=14*scale;
      const first=Math.min(4,count),second=Math.max(0,count-4),frontX=x-3.75*scale,frontY=y+3*scale;
      for(let i=0;i<second;i++) cube(frontX-20.5*scale,frontY-8*scale-i*rise,size,COLORS[owner]);
      for(let i=0;i<first;i++) cube(frontX,frontY-i*rise,size,COLORS[owner]);
      diceHitboxes.push({id,left:frontX-size/2-(second?20.5*scale:0),right:frontX+size/2,
        top:Math.min(frontY-(first-1)*rise,second?frontY-8*scale-(second-1)*rise:frontY)-size*.54,bottom:frontY+size*.53});
    }
    function drawBoard(observation, highlight = []) {
      ensureGeometry(); diceHitboxes = [];
      geometry.polygons.forEach((cells,id) => {
        const fill = id === selected || highlight.includes(id) ? '#000' : COLORS[observation.owners[id]];
        ctx.beginPath();
        for(const points of geometry.outlines[id]) {
          points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();
        }
        ctx.fillStyle=fill;ctx.fill('evenodd');
      });
      geometry.boundaries.forEach((segments,id) => {
        ctx.beginPath(); for (const [a,b] of segments) { ctx.moveTo(...a); ctx.lineTo(...b); }
        ctx.lineWidth = 4*geometry.scale; ctx.strokeStyle = id === selected || highlight.includes(id) ? '#f00' : '#222244';
        ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
      });
      geometry.centers.map((point,id) => ({point,id})).sort((a,b) => a.point[1]-b.point[1]).forEach(({point:[x,y],id}) => {
        stack(x,y,observation.dice[id],observation.owners[id],id);
        if (live.config.presentation.show_ids) text('#'+(id+1),x,y+35,12,'#000','center',true);
      });
    }
    function clusters(observation, player) {
      const unseen = new Set(observation.owners.map((p,i) => p===player?i:-1).filter(i=>i>=0));
      let largest=0;
      while (unseen.size) {
        const start=unseen.values().next().value, queue=[start]; unseen.delete(start); let size=0;
        while(queue.length) { size++; for(const n of observation.neighbors[queue.pop()]) if(unseen.delete(n)) queue.push(n); }
        largest=Math.max(largest,size);
      }
      return largest;
    }
    function playerStatistics(observation) {
      // Read-only projection of the latest state, or the selected replay step.
      const rows=Array.from({length:observation.players},(_,id)=>({
        id,territories:0,dice:0,cluster:clusters(observation,id),stock:observation.stock[id],alive:false,
        destroyed_dice:observation.destroyed_dice[id],lost_dice:observation.lost_dice[id],gained_dice:observation.gained_dice[id]
      }));
      observation.owners.forEach((player,id)=>{
        rows[player].territories++;rows[player].dice+=observation.dice[id];rows[player].alive=true;
      });
      return rows;
    }
    function renderStatistics(observation) {
      $('statisticsCaption').textContent=replay?`各玩家統計 · 回放第 ${replayIndex} 步`:'各玩家統計';
      const html=playerStatistics(observation).map(row=>{
        const active=row.alive&&!observation.terminated&&!observation.truncated&&
          (replay||live.phase==='playing')&&row.id===observation.current_player;
        const status=!row.alive?'已淘汰':observation.terminated&&row.id===observation.winner?'勝利':
          observation.truncated?'已結束':active?'目前回合':live.phase==='preview'&&!replay?'預覽':'—';
        return `<tr data-player="${row.id}" class="${!row.alive?'eliminated':active?'current-player':''}">`+
          `<th scope="row"><span class="player-color" style="background:${COLORS[row.id]}" aria-hidden="true"></span>玩家 ${row.id+1}</th>`+
          `<td>${row.territories}</td><td>${row.dice}</td><td>${row.destroyed_dice}</td><td>${row.lost_dice}</td><td>${row.gained_dice}</td>`+
          `<td>${row.cluster}</td><td>${row.stock}</td><td>${status}</td></tr>`;
      }).join('');
      if($('statisticsBody').innerHTML!==html) $('statisticsBody').innerHTML=html;
    }
    function playerStrip(observation) {
      const players=observation.turn_order.filter(p=>observation.owners.includes(p));
      const spacing=Math.min(100,760/players.length);
      players.forEach((p,index) => {
        const x=420+(index-(players.length-1)/2)*spacing;
        if(p===observation.current_player && !observation.terminated) {
          polygon([[x-8,738],[x+8,738],[x,749]],'#222');
          ctx.strokeStyle='#222';ctx.lineWidth=2;ctx.strokeRect(x-39,751,80,55);
        }
        cube(x-17,775,33,COLORS[p],1); text(clusters(observation,p),x+9,777,32,'#000','left',true);
        if(observation.stock[p]) text(observation.stock[p],x+7,806,16,'#555');
      });
    }
    function drawTitle() {
      text('DICEWARS',426,159,94,'#74581c','center',true);
      text('DICEWARS',422,153,94,'#e4a11a','center',true);
      text('DICEWARS',418,147,94,'#ffce35','center',true);
      text('LOCAL EDITION',752,210,15,'#aaa','right');
      cube(275,440,138,COLORS[0],5); cube(385,490,138,COLORS[1],3); cube(417,362,138,COLORS[7],6);
      text('Select the number of players.',420,596,24,'#555','center');
    }
    // 4. Presentation animation. Actual dice outcomes were already computed in Python.
    function drawBattle(event, elapsed) {
      const cfg=live.config.presentation,half=cfg.roll_ms/2;
      ctx.fillStyle='rgba(255,255,255,.8)';ctx.fillRect(0,638,840,202);
      [event.attack_rolls,event.defense_rolls].forEach((rolls,side)=>{
        const progress=half?Math.max(0,Math.min(1,(elapsed-side*half)/half)):1;
        if(side===1&&elapsed<half)return;
        const owner=side===0?event.player:event.defender,sign=side===0?1:-1;
        rolls.forEach((face,j)=>{
          const t=Math.max(0,Math.min(1,progress*(1+j*.018))),ease=1-(1-t)*(1-t);
          const targetX=(side===0?650:265)+(j%3-Math.floor(j/3))*38;
          const targetY=side===0?712+(j%3+Math.floor(j/3))*17:743-(j%3+Math.floor(j/3))*17;
          const px=targetX+sign*(1-ease)*145,ground=targetY-sign*(1-ease)*85;
          const bounce=Math.abs(Math.sin(t*Math.PI*2.3))*35*(1-t);
          ctx.fillStyle='rgba(0,0,0,.15)';ctx.beginPath();ctx.ellipse(px,ground+14,24-bounce*.12,9,0,0,Math.PI*2);ctx.fill();
          cube(px,ground-bounce,49.2,COLORS[owner],t>=1?face:1+(j+Math.floor(t*16)+event.step)%6);
        });
        if(progress>=1) text(rolls.reduce((a,b)=>a+b,0),side===0?530:130,678,80,'#000','center');
      });
      const tick=Math.floor(elapsed/Math.max(35,cfg.roll_ms/4));
      if(animation&&elapsed<cfg.roll_ms&&animation.tick!==tick){animation.tick=tick;sound('tick');}
    }
    function drawSupply(observation) {
      const event=animation.event, remaining=Math.max(0,Math.min(64,animation.before.stock[event.player]+event.reinforcement)-Math.max(0,animation.tick));
      for(let i=0;i<remaining;i++) cube(280+(i%16)*18,722+Math.floor(i/16)*15,12,COLORS[event.player],1);
    }
    function sound(kind) {
      if(!live?.config.presentation.sound || !audioContext) return;
      const osc=audioContext.createOscillator(), gain=audioContext.createGain(), now=audioContext.currentTime;
      osc.type='triangle';osc.frequency.value=kind==='win'?620:kind==='fail'?170:330;
      gain.gain.setValueAtTime(.035,now);gain.gain.exponentialRampToValueAtTime(.001,now+.075);
      osc.connect(gain);gain.connect(audioContext.destination);osc.start(now);osc.stop(now+.08);
    }
    function enableAudio() {
      const Audio=window.AudioContext||window.webkitAudioContext;
      if(Audio&&!audioContext) audioContext=new Audio();
      if(audioContext?.state==='suspended') audioContext.resume();
    }
    function draw(now) {
      if(!live) return;
      const ratio=window.devicePixelRatio||1, width=canvas.getBoundingClientRect().width;
      const pixels=Math.round(width*ratio);
      if(canvas.width!==pixels) { canvas.width=canvas.height=pixels; }
      ctx.setTransform(pixels/840,0,0,pixels/840,0,0);ctx.clearRect(0,0,840,840);
      ctx.fillStyle='#fff';ctx.fillRect(0,0,840,840);
      if(live.phase==='title'&&!replay) { drawTitle();return; }
      let observation=current(), highlight=[];
      if(animation&&!replay) {
        const elapsed=now-animation.started, e=animation.event;
        if(elapsed>=animation.duration) { sound(e.type==='attack'?(e.won?'win':'fail'):'tick');animation=null;syncControls(); }
        else if(e.type==='attack') { observation=animation.before;highlight=elapsed<live.config.presentation.roll_ms*.1?[e.source]:[e.source,e.target]; }
        else {
          observation={...animation.before,dice:animation.before.dice.slice()};
          const count=Math.min(animation.placements.length,Math.floor(elapsed/Math.max(1,live.config.presentation.supply_ms)));
          for(const id of animation.placements.slice(0,count)) observation.dice[id]++;
          if(count!==animation.tick) { animation.tick=count;sound('tick'); }
        }
      }
      drawBoard(observation,highlight);
      if(animation?.event.type==='attack') drawBattle(animation.event,now-animation.started);
      else if(live.phase==='preview'&&!replay) text('Play this board?',72,701,31);
      else {
        playerStrip(observation);
        let prompt;
        if(replay) prompt=`REPLAY  ${replayIndex} / ${replay.data.history.length}`;
        else if(animation) {drawSupply(observation);prompt='Supply dice...';}
        else if(observation.terminated) prompt=`PLAYER ${observation.winner+1} WINS!`;
        else if(observation.truncated) prompt='Game limit reached.';
        else if(canPlay()) prompt=selected===null?'Click your area.':'Click neighbor to attack.';
        else if(live.paused&&['original','heuristic','random'].includes(live.controllers[observation.current_player])) prompt='AI paused.';
        else prompt=`PLAYER ${observation.current_player+1}  ·  ${TYPES[live.controllers[observation.current_player]]}`;
        text(prompt,42,696,30);
      }
      if((observation.terminated||observation.truncated||humanDefeat())&&!replay&&!animation) {
        ctx.fillStyle='rgba(0,0,0,.92)';ctx.fillRect(10,272,820,260);
        const humanWinner=observation.terminated&&live.controllers[observation.winner]==='human';
        text(humanWinner?'YOU WIN!':'GAME OVER',420,360,73,'#fff','center',true);
        const ending=humanDefeat()?'Your territories have been conquered.':
          observation.terminated?`PLAYER ${observation.winner+1}`:'Episode truncated; no winner';
        text(ending,420,416,27,'#fff','center');
      }
    }
    function syncControls() {
      if(!live) return;
      const o=current(), title=live.phase==='title'&&!replay, preview=live.phase==='preview'&&!replay;
      renderStatistics(o); // Update on receipt; animation frames never roll totals back.
      const finished=(o.terminated||o.truncated||humanDefeat())&&!replay&&!animation;
      $('statistics').classList.toggle('hidden',title);
      $('start').classList.toggle('hidden',!title);$('playerChoices').classList.toggle('hidden',!title);
      $('yes').classList.toggle('hidden',!preview);$('no').classList.toggle('hidden',!preview);
      $('end').classList.toggle('hidden',!canPlay());$('again').classList.toggle('hidden',!finished);
      $('watch').classList.toggle('hidden',!humanDefeat()||!!animation);
      $('pause').textContent=live.paused?'繼續 AI':'暫停 AI';$('sound').textContent=`音效：${live.config.presentation.sound?'開':'關'}`;
      $('replayButton').disabled=!replay&&!live.history.length;
      $('meta').textContent=`Local Dice Wars ${live.config.app_version} · seed ${live.seed} · turn ${o.turns} · step ${o.steps}`;
      if(title) $('playerChoices').innerHTML=Array.from({length:7},(_,i)=>
        `<button data-player-count="${i+2}" class="${titlePlayers===i+2?'active':''}">${i+2} players</button>`).join('');
    }
    function hit(clientX,clientY) {
      const rect=canvas.getBoundingClientRect(),x=(clientX-rect.left)*840/rect.width,y=(clientY-rect.top)*840/rect.width;
      for(const box of diceHitboxes.slice().reverse()) if(x>=box.left&&x<=box.right&&y>=box.top&&y<=box.bottom) return box.id;
      if(!geometry) return null;
      for(let id=0;id<geometry.polygons.length;id++) for(const points of geometry.polygons[id]) {
        let inside=false;
        for(let i=0,j=points.length-1;i<points.length;j=i++) {
          const [xi,yi]=points[i],[xj,yj]=points[j];
          if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi) inside=!inside;
        }
        if(inside) return id;
      }
      return null;
    }
    canvas.addEventListener('click',event=>{
      enableAudio();if(!canPlay()||pending) return;
      const id=hit(event.clientX,event.clientY),o=current();if(id===null) return;
      if(selected===id) selected=null;
      else if(selected===null&&o.owners[id]===o.current_player&&o.dice[id]>1) { selected=id;sound('tick'); }
      else if(selected!==null&&o.owners[id]!==o.current_player) {
        const action=1+selected*o.territory_count+id;
        if(o.legal_actions.includes(action)) command('/api/action',{player_id:o.current_player,action});
      }
      dirty=true;
    });
    canvas.addEventListener('pointermove',event=>{
      hover=hit(event.clientX,event.clientY);canvas.style.cursor=canPlay()&&hover!==null?'pointer':'default';
    });
    $('playerChoices').addEventListener('click',event=>{
      if(event.target.dataset.playerCount) { titlePlayers=Number(event.target.dataset.playerCount);syncControls(); }
    });
    async function newBoard(controllers=live.controllers,seed=null,territories=live.observation.territory_count,mapStyle=live.config.game.map_style) {
      enableAudio();return command('/api/new',{controllers,seed,territories,map_style:mapStyle,preview:true});
    }
    $('start').onclick=()=>newBoard(Array.from({length:titlePlayers},(_,p)=>live.controllers[p]||(p?'heuristic':'human')),live.seed);
    $('yes').onclick=()=>{enableAudio();command('/api/start');};$('no').onclick=()=>newBoard();
    $('end').onclick=()=>{if(canPlay()){enableAudio();command('/api/action',{player_id:current().current_player,action:0});}};
    $('again').onclick=()=>newBoard();$('pause').onclick=()=>command('/api/control',{paused:!live.paused});
    $('watch').onclick=()=>{watchingAfterDefeat=true;dirty=true;syncControls();};
    $('sound').onclick=()=>{enableAudio();command('/api/config',{presentation:{sound:!live.config.presentation.sound}});};
    $('seatOwner').onchange=()=>{selected=null;dirty=true;syncControls();};
    // 5. Optional controls, deliberately outside the original game area.
    const PRESENTATION_LABELS={ai_delay_ms:'AI 決策間隔 ms',roll_ms:'擲骰 ms',hold_ms:'結果停頓 ms',supply_ms:'每顆增援 ms',sound:'音效',show_ids:'顯示領土編號'};
    const HEURISTIC_LABELS={attack_threshold:'一般勝率門檻',full_stack_threshold:'滿編勝率門檻',probability_weight:'勝率權重',friendly_weight:'友軍鄰地權重',exposure_penalty:'暴露懲罰',elimination_bonus:'淘汰獎勵',full_stack_bonus:'滿編獎勵',noise:'隨機擾動',exposure_min_dice:'威脅最低骰子數'};
    function configFields(container,values,labels,prefix) {
      $(container).innerHTML=Object.entries(values).map(([key,value])=>
        `<label>${labels[key]}<input id="${prefix}-${key}" ${typeof value==='boolean'?`type="checkbox" ${value?'checked':''}`:`type="number" min="0" step="any" value="${value}"`}></label>`).join('');
    }
    function controllerFields() {
      const old=[...$('controllers').querySelectorAll('select')].map(e=>e.value);
      $('controllers').innerHTML=Array.from({length:Number($('playerCount').value)},(_,p)=>
        `<label style="color:${shade(COLORS[p],.65)}">玩家 ${p+1}<select>${Object.entries(TYPES).map(([key,name])=>
          `<option value="${key}" ${(old[p]||live.controllers[p]||(p?'heuristic':'human'))===key?'selected':''}>${name}</option>`).join('')}</select></label>`).join('');
    }
    function showSettings() {
      if(replay) return message('請先退出對局紀錄。');
      $('playerCount').innerHTML=Array.from({length:7},(_,i)=>`<option>${i+2}</option>`).join('');
      $('playerCount').value=live.observation.players;$('territoryCount').value=live.observation.territory_count;$('seed').value='';
      $('controllers').innerHTML='';controllerFields();
      configFields('presentationFields',live.config.presentation,PRESENTATION_LABELS,'ui');
      configFields('heuristicFields',live.config.heuristic,HEURISTIC_LABELS,'ai');
      $('effectiveConfig').textContent=JSON.stringify(live.config,null,2);$('mapStyle').value=live.config.game.map_style;$('settings').showModal();
    }
    function readFields(values,prefix) {
      return Object.fromEntries(Object.entries(values).map(([key,value])=>[key,
        typeof value==='boolean'?$(prefix+'-'+key).checked:Number($(prefix+'-'+key).value)]));
    }
    async function applySettings() {
      return command('/api/config',{heuristic:readFields(live.config.heuristic,'ai'),presentation:readFields(live.config.presentation,'ui')});
    }
    $('applyControllers').onclick=async()=>{
      const controllers=[...$('controllers').querySelectorAll('select')].map(e=>e.value);
      if(controllers.length!==live.observation.players)
        return message('本局換人須維持玩家數。請將玩家數改回本局人數；增加或減少玩家須產生新地圖。');
      if(await command('/api/controllers',{controllers})) {
        $('settings').close();
        message(live.paused?'選手已套用，保留本局進度。AI 目前暫停，按「繼續 AI」即可讓 AI 行動。':'選手已套用，保留本局進度。');
      }
    };
    $('settingsButton').onclick=showSettings;$('newGame').onclick=showSettings;$('playerCount').onchange=controllerFields;
    $('closeSettings').onclick=()=>$('settings').close();$('applySettings').onclick=async()=>{if(await applySettings())$('settings').close();};
    $('generateBoard').onclick=async()=>{
      const seed=$('seed').value===''?null:Number($('seed').value),territories=Number($('territoryCount').value);
      if(seed!==null&&(!Number.isSafeInteger(seed)||seed<0)) return message('種子必須是非負安全整數。');
      const controllers=[...$('controllers').querySelectorAll('select')].map(e=>e.value);
      if(await applySettings()) if(await newBoard(controllers,seed,territories,$('mapStyle').value)) $('settings').close();
    };
    $('helpButton').onclick=()=>$('help').showModal();$('closeHelp').onclick=()=>$('help').close();
    $('save').onclick=()=>{const link=document.createElement('a');link.href='/api/save';link.download='dicewars-save.json';link.click();};
    $('load').onclick=()=>$('loadFile').click();$('loadFile').onchange=async event=>{
      const file=event.target.files[0];if(!file)return;
      try { await command('/api/load',{session:JSON.parse(await file.text())}); } catch(error) {message(error.message);}
      event.target.value='';
    };
    // 6. Replay is a separate view; it never rewinds or mutates the running game.
    function showReplay(index) {
      replayIndex=Math.max(0,Math.min(index,replay.data.history.length));
      const initial=replay.data.initial;
      const observation={...live.observation,owners:initial.owners.slice(),dice:initial.dice.slice(),stock:initial.stock.slice(),
        destroyed_dice:(initial.destroyed_dice||Array(live.observation.players).fill(0)).slice(),
        gained_dice:(initial.gained_dice||Array(live.observation.players).fill(0)).slice(),
        lost_dice:(initial.lost_dice||Array(live.observation.players).fill(0)).slice(),
        current_player:initial.order[initial.cursor],turn_order:initial.order,round:initial.round,turns:initial.turns,steps:initial.steps,
        terminated:initial.terminated,truncated:initial.truncated,winner:initial.winner,legal_actions:[]};
      for(const event of replay.data.history.slice(0,replayIndex)) {
        if(event.type==='attack') {const n=observation.dice[event.source];observation.dice[event.source]=1;
          if(event.won) {observation.owners[event.target]=event.player;observation.dice[event.target]=n-1;
            observation.destroyed_dice[event.player]+=event.defense_rolls.length;
            observation.lost_dice[event.defender]+=event.defense_rolls.length;}
          else {observation.destroyed_dice[event.defender]+=event.attack_rolls.length-1;
            observation.lost_dice[event.player]+=event.attack_rolls.length-1;}}
        else for(const [id,n] of event.placed) {observation.dice[id]+=n;observation.gained_dice[event.player]+=n;}
        Object.assign(observation,{current_player:event.current_player,stock:event.stock.slice(),round:event.round,
          turns:event.turns,steps:event.step,winner:event.winner,terminated:event.terminated,truncated:event.truncated});
      }
      replay.observation=observation;$('replaySlider').value=replayIndex;
      $('replayCount').textContent=`${replayIndex}/${replay.data.history.length}`;dirty=true;syncControls();
    }
    $('replayButton').onclick=async()=>{
      if(pending)return;
      try {
        if(replay){replay=null;$('replayTools').classList.add('hidden');$('replayButton').textContent='對局紀錄';accept(await request('/api/state'),false);return;}
        if(!await command('/api/control',{paused:true}))return;
        const data=await request('/api/save');if(data.game_id!==live.game_id)return message('對局已變更，請重試。');
        animation=null;selected=null;replay={data,observation:null};$('replaySlider').max=data.history.length;
        $('replayTools').classList.remove('hidden');$('replayButton').textContent='返回對局';showReplay(data.history.length);
      }catch(error){message(error.message);}
    };
    $('replaySlider').oninput=event=>showReplay(Number(event.target.value));
    $('backStep').onclick=()=>showReplay(replayIndex-1);$('nextStep').onclick=()=>showReplay(replayIndex+1);
    document.addEventListener('keydown',event=>{
      if(document.querySelector('dialog[open]')||['INPUT','SELECT','BUTTON'].includes(document.activeElement.tagName))return;
      if(event.code==='Space'&&canPlay()){event.preventDefault();$('end').click();}
      if(event.code==='Escape'){selected=null;dirty=true;}
    });
    new ResizeObserver(()=>{dirty=true;}).observe(canvas);
    async function poll() {
      try {
        if(!pending&&!document.querySelector('dialog[open]')) {
          if(!live)accept(await request('/api/state'),false);
          else if(!replay&&!animation&&!humanDefeat()&&live.phase==='playing'&&!live.paused&&!current().terminated&&!current().truncated&&
                  ['original','heuristic','random'].includes(live.controllers[current().current_player])&&Date.now()>=nextDecision)
            await command('/api/tick',{delay_ms:Math.max(80,live.config.presentation.ai_delay_ms)});
          else if(Date.now()-lastPoll>450) {
            const data=await request('/api/state');lastPoll=Date.now();
            if(!replay||data.game_id!==live.game_id)accept(data);
          }
        }
      }catch(error){message('本機連線中斷。請確認 Python 程式仍在執行。');}
      finally{setTimeout(poll,120);}
    }
    function frame(now) {
      if((dirty||animation)&&now-lastFrame>=1000/24){draw(now);dirty=false;lastFrame=now;}
      requestAnimationFrame(frame);
    }
    poll();requestAnimationFrame(frame);
  </script>
</body>
</html>
'''


def run_episode(job):
    """Top-level worker for independent, reproducible parallel self-play."""
    index, config = job
    seed = config["seed"] + index
    controllers = config["controllers"]
    env = DiceWarsEnv(len(controllers), config["territories"], seed,
                      config["max_turns"], config["max_steps"], config.get("map_style", "original"))
    agents = [make_agent(c, seed + p + 1, config.get("heuristic"))
              for p, c in enumerate(controllers)]
    while not env.done:
        p = env.current_player
        env.step(agents[p].act(env.observe(p)), p)
    return {"episode": index, "seed": seed, "winner": env.winner,
            "steps": env.steps, "turns": env.turns, "truncated": env.truncated}


def self_test():
    """Built-in behavioral tests, runnable without pytest or internet."""
    import unittest
    from concurrent.futures import ThreadPoolExecutor
    from urllib.error import HTTPError
    from urllib.request import Request, urlopen

    class RulesTests(unittest.TestCase):
        @classmethod
        def setUpClass(cls):
            cls.template = DiceWarsEnv(3, 12, seed=123).snapshot()

        def setUp(self):
            self.env = DiceWarsEnv.from_snapshot(self.template)

        def attack_setup(self, attack=4, defense=2):
            env = self.env
            p = env.current_player
            source, target = 0, env.board["neighbors"][0][0]
            env.owners = [(p + 1) % env.players] * env.n
            env.owners[source] = p
            env.dice[source], env.dice[target] = attack, defense
            return env.attack_id(source, target), source, target, p

        def test_seeded_maps_connected_and_balanced(self):
            for players, n, seed in [(2, 2, 0), (8, 64, 9), (6, 30, 42), (4, 24, 177)]:
                env = DiceWarsEnv(players, n, seed)
                env.validate()
                counts = [env.owners.count(p) for p in range(players)]
                self.assertLessEqual(max(counts) - min(counts), 1)
                self.assertEqual(sum(env.dice), n * 3)
                self.assertEqual(env.snapshot(), DiceWarsEnv(players, n, seed).snapshot())

        def test_observation_masks_and_isolation(self):
            e = self.env
            observation = e.observe()
            self.assertEqual([i for i, f in enumerate(observation["action_mask"]) if f], e.legal_actions())
            self.assertEqual(sum(e.observe((e.current_player + 1) % e.players)["action_mask"]), 0)
            self.assertNotIn("rng_state", observation)
            observation["dice"][0] = 999
            observation["neighbors"][0].clear()
            observation["destroyed_dice"][0] = 999
            observation["gained_dice"][0] = 999
            self.assertLessEqual(e.dice[0], 8)
            self.assertTrue(e.board["neighbors"][0])
            self.assertEqual(e.destroyed_dice, [0] * e.players)
            self.assertEqual(e.gained_dice, [0] * e.players)

        def test_invalid_actions_are_atomic(self):
            e = self.env
            before = e.snapshot()
            for action in [-1, True, 1.5, e.action_count, e.attack_id(0, 0)]:
                with self.assertRaises(ValueError):
                    e.step(action)
                self.assertEqual(before, e.snapshot())
            with self.assertRaises(ValueError):
                e.step(0, (e.current_player + 1) % e.players)
            self.assertEqual(before, e.snapshot())

        def test_attacker_uses_all_dice_and_moves_all_but_one(self):
            action, source, target, p = self.attack_setup()
            class Rolls:
                def __init__(self):
                    self.values = iter([6, 6, 6, 6, 1, 1])
                def randint(self, a, b):
                    return next(self.values)
            self.env.rng = Rolls()
            result = self.env.step(action, p)
            self.assertTrue(result["info"]["won"])
            self.assertEqual(self.env.dice[source], 1)
            self.assertEqual(self.env.dice[target], 3)
            self.assertEqual(self.env.owners[target], p)
            self.assertEqual(self.env.current_player, p)
            self.assertEqual(self.env.destroyed_dice[p], 2)
            self.assertEqual(sum(self.env.destroyed_dice), 2)
            self.assertEqual(self.env.lost_dice[result['info']['defender']], 2)
            self.assertEqual(self.env.lost_dice[p], 0)
            self.assertEqual(sum(self.env.gained_dice), 0)  # Moving attackers is not reinforcement.

        def test_ties_favor_defender(self):
            action, source, target, p = self.attack_setup(2, 2)
            class Rolls:
                def randint(self, a, b):
                    return 3
            self.env.rng = Rolls()
            result = self.env.step(action, p)
            self.assertFalse(result["info"]["won"])
            self.assertEqual(self.env.dice[source], 1)
            self.assertEqual(self.env.dice[target], 2)
            self.assertNotEqual(self.env.owners[target], p)
            self.assertEqual(self.env.destroyed_dice[self.env.owners[target]], 1)
            self.assertEqual(self.env.destroyed_dice[p], 0)
            self.assertEqual(self.env.lost_dice[p], 1)

        def test_disconnected_land_uses_largest_cluster(self):
            e = self.env
            p = e.current_player
            source = 0
            remote = next(i for i in range(e.n) if i != source and i not in e.board["neighbors"][source])
            e.owners = [(p + 1) % e.players] * e.n
            e.owners[source] = e.owners[remote] = p
            e.dice = [1] * e.n
            self.assertEqual(e.largest_cluster(p), 1)
            before = sum(e.dice)
            result = e.step(0)
            self.assertEqual(result["info"]["reinforcement"], 1)
            self.assertEqual(sum(e.dice), before + 1)
            self.assertEqual(e.gained_dice[p], 1)

        def test_reserve_cap_and_full_territories(self):
            e = self.env
            p = e.current_player
            e.dice = [8] * e.n
            e.stock[p] = 63
            e.step(0)
            self.assertEqual(e.stock[p], 64)
            self.assertEqual(e.dice, [8] * e.n)
            self.assertEqual(e.gained_dice[p], 0)  # Banked dice have not reached the board.
            while e.current_player != p:
                e.step(0)
            territory = e.owners.index(p)
            e.dice[territory] = 6
            e.step(0)
            self.assertEqual(e.gained_dice[p], 2)
            self.assertEqual(e.stock[p], 62)  # Only actual placements count, even with a full reserve.

        def test_skip_eliminated_players(self):
            e = self.env
            p = e.current_player
            survivor = e.order[(e.cursor + 2) % e.players]
            e.owners = [p] * e.n
            e.owners[0] = survivor
            e.step(0)
            self.assertEqual(e.current_player, survivor)

        def test_terminal_rewards_and_no_more_actions(self):
            action, source, target, p = self.attack_setup(8, 1)
            self.env.owners = [p] * self.env.n
            self.env.owners[target] = (p + 1) % self.env.players
            result = self.env.step(action)
            self.assertTrue(result["terminated"])
            self.assertFalse(result["truncated"])
            self.assertEqual(result["rewards"][p], 1)
            self.assertEqual(sum(r == -1 for r in result["rewards"]), 2)
            self.assertEqual(self.env.legal_actions(), [])
            with self.assertRaises(ValueError):
                self.env.step(0)

        def test_truncation_is_not_a_loss(self):
            e = self.env
            e.max_turns = 1
            result = e.step(0)
            self.assertTrue(result["truncated"])
            self.assertFalse(result["terminated"])
            self.assertIsNone(e.winner)
            self.assertEqual(result["rewards"], [0.0] * e.players)
            e.validate()

        def test_json_snapshot_exact_continuation(self):
            e = self.env
            agent = RandomAgent(3)
            for _ in range(7):
                e.step(agent.act(e.observe()))
            restored = DiceWarsEnv.from_snapshot(json.loads(json.dumps(e.snapshot())))
            for _ in range(40):
                if e.done:
                    break
                action = agent.act(e.observe())
                self.assertEqual(e.step(action), restored.step(action))
            self.assertEqual(e.snapshot(), restored.snapshot())

        def test_snapshot_rejects_invalid_board(self):
            snapshot = self.env.snapshot()
            snapshot["board"]["neighbors"][0] = []
            with self.assertRaises(ValueError):
                DiceWarsEnv.from_snapshot(snapshot)

        def test_exact_win_probabilities(self):
            self.assertAlmostEqual(win_probability(1, 1), 15 / 36)
            self.assertEqual(win_probability(8, 1), 1.0)
            self.assertGreater(win_probability(4, 3), 0.7)

        def test_policy_randomness_does_not_change_game_rng(self):
            before = self.env.rng.getstate()
            agent = HeuristicAgent(9)
            for _ in range(50):
                agent.act(self.env.observe())
            self.assertEqual(before, self.env.rng.getstate())

        def test_reward_adapter_changes_rewards_only(self):
            expected = self.env.clone()
            wrapped = RewardAdapter(self.env, lambda before, action, result: [0.25, 0, -0.25])
            result = wrapped.step(0)
            original = expected.step(0)
            self.assertEqual(result["rewards"], [0.25, 0, -0.25])
            self.assertEqual(result["info"], original["info"])
            self.assertEqual(wrapped.snapshot(), expected.snapshot())

        def test_multi_agent_games_terminate_or_truncate(self):
            for seed in range(4):
                result = run_episode((seed, {"controllers": ["heuristic"] * 3,
                    "seed": 9, "territories": 12, "max_turns": 100, "max_steps": 1500}))
                self.assertTrue(result["winner"] is not None or result["truncated"])

    class SessionTests(unittest.TestCase):
        def setUp(self):
            self.s = Session(["external", "external"], seed=8, territories=8)

        def payload(self, **extra):
            return {"game_id": self.s.game_id, "revision": self.s.revision, **extra}

        def test_concurrent_commands_only_one_commits(self):
            payload = self.payload(player_id=self.s.env.current_player, action=0)
            def send(_):
                try:
                    self.s.command("/api/action", payload)
                    return True
                except Conflict:
                    return False
            with ThreadPoolExecutor(max_workers=2) as pool:
                self.assertEqual(sorted(pool.map(send, range(2))), [False, True])
            self.assertEqual(self.s.env.steps, 1)

        def test_save_load_and_replay(self):
            s = self.s
            agent = RandomAgent(11)
            for _ in range(25):
                if s.env.done:
                    break
                s.act(s.env.current_player, agent.act(s.env.observe()))
            saved = json.loads(json.dumps(s.save()))
            original_id = s.game_id
            s.load(saved)
            self.assertEqual(s.env.snapshot(), DiceWarsEnv.from_snapshot(saved["environment"]).snapshot())
            self.assertNotEqual(s.game_id, original_id)
            self.assertTrue(s.paused)
            before = s.env.snapshot()
            broken = copy.deepcopy(saved)
            broken["history"][0]["action"] = s.env.action_count + 1
            with self.assertRaises(ValueError):
                s.load(broken)
            self.assertEqual(before, s.env.snapshot())

        def test_builtin_policy_rng_restored(self):
            s = Session(["heuristic"] * 2, 7, 8)
            for _ in range(10):
                if s.env.done:
                    break
                p = s.env.current_player
                s.act(p, s.agents[p].act(s.env.observe(p)))
            saved = json.loads(json.dumps(s.save()))
            p = s.env.current_player
            if not s.env.done:
                expected = s.agents[p].act(s.env.observe(p))
                s.load(saved)
                self.assertEqual(s.agents[p].act(s.env.observe(p)), expected)

        def test_bot_pause_and_shared_pacing(self):
            from unittest.mock import patch
            s = Session(["heuristic"] * 2, 7, 8)
            def send(path, **body):
                return s.command(path, {"game_id": s.game_id, "revision": s.revision, **body})
            with patch("time.monotonic", return_value=10):
                send("/api/tick", delay_ms=450)
                send("/api/tick", delay_ms=450)
                self.assertEqual(s.env.steps, 1)
                send("/api/control", paused=True)
            with patch("time.monotonic", return_value=20):
                send("/api/tick")
                self.assertEqual(s.env.steps, 1)
                send("/api/control", paused=False)
                send("/api/tick")
                self.assertEqual(s.env.steps, 2)

        def test_loopback_api_and_origin_validation(self):
            server = ThreadingHTTPServer(("127.0.0.1", 0), handler_for(self.s))
            thread = threading.Thread(target=server.serve_forever, daemon=True)
            thread.start()
            base = "http://127.0.0.1:%d" % server.server_port
            try:
                with urlopen(base + "/api/state") as response:
                    view = json.load(response)
                self.assertEqual(view["revision"], self.s.revision)
                payload = self.payload(player_id=self.s.env.current_player, action=0)
                def post(body, origin=None):
                    headers = {"Content-Type": "application/json"}
                    if origin:
                        headers["Origin"] = origin
                    return urlopen(Request(base + "/api/action", json.dumps(body).encode(), headers))
                with post(payload) as response:
                    self.assertEqual(json.load(response)["observation"]["steps"], 1)
                with self.assertRaises(HTTPError) as conflict:
                    post(payload)
                self.assertEqual(conflict.exception.code, 409)
                with self.assertRaises(HTTPError) as denied:
                    post(self.payload(player_id=self.s.env.current_player, action=0), "https://example.com")
                self.assertEqual(denied.exception.code, 400)
            finally:
                server.shutdown()
                server.server_close()
                thread.join(timeout=2)

    suite = unittest.TestSuite([unittest.defaultTestLoader.loadTestsFromTestCase(RulesTests),
                                unittest.defaultTestLoader.loadTestsFromTestCase(SessionTests)])
    return unittest.TextTestRunner(verbosity=2).run(suite).wasSuccessful()


def main():
    parser = argparse.ArgumentParser(description="本地 Dice Wars：遊玩、多玩家 AI、自我對戰。無需安裝第三方套件。")
    parser.add_argument("--players", type=int, default=None, help="玩家數 2–8，預設 6")
    parser.add_argument("--controllers", help="各玩家：human,heuristic,random,external，以逗號分隔")
    parser.add_argument("--territories", type=int, default=30, help="領土數，預設 30，最多 64")
    parser.add_argument("--seed", type=int, default=None, help="固定亂數種子")
    parser.add_argument("--map-style", choices=MAP_STYLES, default="original", help="地圖生成方式")
    parser.add_argument("--config", type=Path, help="載入 JSON 設定；命令列參數優先")
    parser.add_argument("--print-config", action="store_true", help="顯示合併後設定，不開始對局")
    parser.add_argument("--export-openapi", type=Path, help="輸出 OpenAPI 3.1 JSON，不開始對局")
    parser.add_argument("--port", type=int, default=8765, help="本機埠號；0 表示自動選擇")
    parser.add_argument("--no-browser", action="store_true", help="不自動開啟瀏覽器")
    parser.add_argument("--load", type=Path, help="讀取存檔")
    parser.add_argument("--headless", action="store_true", help="不開畫面，執行內建 AI 自我對戰")
    parser.add_argument("--games", type=int, default=10, help="無畫面对戰場數，預設 10")
    parser.add_argument("--workers", type=int, default=1, help="無畫面对戰的平行程序數，預設 1")
    parser.add_argument("--max-turns", type=int, default=2000, help="每局回合上限；超過則截斷，不判輸贏")
    parser.add_argument("--max-steps", type=int, default=30000, help="每局決策數上限")
    parser.add_argument("--output", type=Path, help="將無畫面对戰統計輸出為 JSON")
    parser.add_argument("--self-test", action="store_true", help="執行內建規則、重現性及多人介面測試")
    args = parser.parse_args()
    if args.self_test:
        return 0 if self_test() else 1
    try:
        if args.export_openapi:
            args.export_openapi.write_text(json.dumps(openapi_document(), ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
            print(args.export_openapi.resolve())
            return 0
        settings = json.loads(args.config.read_text(encoding="utf-8")) if args.config else {}
        if not isinstance(settings, dict) or set(settings) - {"game", "controllers", "heuristic", "presentation"}:
            raise ValueError("Config sections must be game, controllers, heuristic, presentation.")
        game_config = settings.get("game", {})
        allowed_game_keys = {"players", "territories", "seed", "map_style", "max_turns", "max_steps"}
        if not isinstance(game_config, dict) or set(game_config) - allowed_game_keys:
            raise ValueError("Unknown game configuration key.")
        provided = {token.split("=")[0] for token in sys.argv[1:] if token.startswith("--")}
        for key, value in game_config.items():
            if "--" + key.replace("_", "-") not in provided:
                setattr(args, key, value)
        if "controllers" in settings and "--controllers" not in provided:
            if not isinstance(settings["controllers"], list):
                raise ValueError("controllers must be an array.")
            args.controllers = ",".join(settings["controllers"])
        heuristic = HeuristicConfig(**settings.get("heuristic", {}))
        presentation = PresentationConfig(**settings.get("presentation", {}))
        controllers = [c.strip() for c in args.controllers.split(",")] if args.controllers else None
        players = args.players if args.players is not None else len(controllers) if controllers else 6
        integer(players, "players", 2, 8)
        integer(args.territories, "territories", players, 64)
        integer(args.max_turns, "max_turns", 1, 1000000)
        integer(args.max_steps, "max_steps", 1, 10000000)
        if args.seed is not None:
            integer(args.seed, "seed", 0, 2**53 - 1)
        if controllers and (len(controllers) != players or any(c not in CONTROLLERS for c in controllers)):
            raise ValueError("controllers must match players and use human, original, heuristic, random or external.")
        if args.map_style not in MAP_STYLES:
            raise ValueError("map_style must be original, classic or island.")
        resolved = {"game": {"players": players, "territories": args.territories, "seed": args.seed,
                    "map_style": args.map_style, "max_turns": args.max_turns, "max_steps": args.max_steps},
                    "controllers": controllers or (["heuristic"] * players if args.headless else ["human"] + ["heuristic"] * (players - 1)),
                    "heuristic": asdict(heuristic), "presentation": asdict(presentation)}
        if args.print_config:
            print(json.dumps(resolved, ensure_ascii=False, indent=2))
            return 0
        if args.headless:
            if args.load:
                raise ValueError("Use --load in interactive mode; headless batches start fresh games.")
            integer(args.games, "games", 1, 1000000)
            integer(args.workers, "workers", 1, 128)
            controllers = controllers or ["heuristic"] * players
            if any(c not in BOT_CONTROLLERS for c in controllers):
                raise ValueError("Headless CLI supports original/heuristic/random. Import DiceWarsEnv for custom policies.")
            seed = args.seed if args.seed is not None else secrets.randbits(48)
            integer(seed + args.games - 1, "last seed", 0, 2**53 - 1)
            config = {"controllers": controllers, "territories": args.territories,
                      "seed": seed, "max_turns": args.max_turns, "max_steps": args.max_steps,
                      "map_style": args.map_style, "heuristic": asdict(heuristic)}
            started = time.monotonic()
            if args.workers == 1:
                results = [run_episode((i, config)) for i in range(args.games)]
            else:
                from concurrent.futures import ProcessPoolExecutor
                with ProcessPoolExecutor(max_workers=args.workers) as pool:
                    results = list(pool.map(run_episode, ((i, config) for i in range(args.games))))
            counts = Counter(r["winner"] for r in results)
            summary = {"app_version": APP_VERSION, "python_version": sys.version.split()[0],
                       "games": args.games, "config": config,
                       "wins": [counts[p] for p in range(players)], "truncated": counts[None],
                       "mean_steps": round(sum(r["steps"] for r in results) / len(results), 1),
                       "seconds": round(time.monotonic() - started, 3), "episodes": results}
            print(json.dumps({k: v for k, v in summary.items() if k != "episodes"}, indent=2))
            if args.output:
                args.output.write_text(json.dumps(summary, ensure_ascii=False, indent=2), encoding="utf-8")
                print("統計已儲存：", args.output.resolve())
            return 0
        if args.output:
            raise ValueError("--output is for --headless statistics. Use the Save button while playing.")
        integer(args.port, "port", 0, 65535)
        controllers = controllers or ["human"] + ["heuristic"] * (players - 1)
        session = Session(controllers, args.seed, args.territories, args.max_turns, args.max_steps,
                          args.map_style, asdict(heuristic), asdict(presentation), phase="title")
        if args.load:
            session.load(json.loads(args.load.read_text(encoding="utf-8")))
        try:
            server = ThreadingHTTPServer(("127.0.0.1", args.port), handler_for(session))
        except OSError as exc:
            import errno
            if args.port != 8765 or exc.errno != errno.EADDRINUSE:
                raise
            server = ThreadingHTTPServer(("127.0.0.1", 0), handler_for(session))
        server.daemon_threads = True
        url = "http://127.0.0.1:%d/" % server.server_port
        print("Dice Wars 已啟動：" + url, flush=True)
        print("完全本地執行。請保留此視窗；按 Ctrl+C 結束。", flush=True)
        if not args.no_browser:
            threading.Timer(0.25, lambda: webbrowser.open(url)).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\n遊戲已關閉。")
        finally:
            server.server_close()
    except (ValueError, KeyError, TypeError, IndexError, OSError) as exc:
        parser.error(str(exc))
    return 0


if __name__ == "__main__":
    sys.exit(main())
