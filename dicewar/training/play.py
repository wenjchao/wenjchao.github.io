"""Connect a saved policy to one explicitly selected external seat locally."""

import argparse
import json
from pathlib import Path
import time
from urllib.error import HTTPError, URLError
from urllib.parse import urlparse
from urllib.request import Request, urlopen

import torch

from dicewars import integer
from training.evaluate import load_agent


class LocalGameClient:
    def __init__(self, url, timeout=10):
        parsed = urlparse(url)
        if (parsed.scheme != "http" or parsed.hostname not in ("127.0.0.1", "localhost")
                or parsed.username or parsed.password or parsed.query or parsed.fragment
                or parsed.path not in ("", "/")):
            raise ValueError("url must be the game's local http://127.0.0.1:PORT or http://localhost:PORT origin")
        if parsed.port is None or not 1 <= parsed.port <= 65535:
            raise ValueError("url must include the game's listening port")
        self.url = url.rstrip("/")
        self.timeout = timeout

    def request(self, path, body=None):
        request = Request(self.url + path,
                          data=None if body is None else json.dumps(body).encode("utf-8"),
                          headers={} if body is None else {"Content-Type": "application/json"})
        with urlopen(request, timeout=self.timeout) as response:
            return json.load(response)


def decision_cycle(client, agent, player=0, drive_bots=False, game_id=None):
    """Read a fresh seat envelope and perform at most one versioned operation.

    A 409 is returned as 'conflict', never handled by resending the old action.
    A caller must invoke a new cycle to read the controller and infer again.
    """
    integer(player, "player", 0, 7)
    message = client.request("/api/observation?player=" + str(player))
    identity = message["game_id"]
    result = {"game_id": identity, "revision": message["revision"]}
    if game_id is not None and identity != game_id:
        return {**result, "status": "game_changed"}
    if message["controller"] != "external":
        return {**result, "status": "not_external", "controller": message["controller"]}
    observation = message["observation"]
    if observation["terminated"] or observation["truncated"]:
        return {**result, "status": "finished", "winner": observation["winner"],
                "truncated": observation["truncated"]}
    if message["phase"] != "playing":
        return {**result, "status": "not_playing", "phase": message["phase"]}
    common = {"game_id": identity, "revision": message["revision"]}
    try:
        if observation["legal_actions"]:
            with torch.inference_mode():
                action = agent.act(observation)
            if type(action) is not int or action not in observation["legal_actions"]:
                raise ValueError("The model returned an invalid action")
            state = client.request("/api/action", {**common, "player_id": player, "action": action})
            return {**result, "status": "acted", "action": action,
                    "revision": state["revision"], "steps": state["observation"]["steps"]}
        if drive_bots:
            state = client.request("/api/tick", {**common, "delay_ms": 80})
            return {**result, "status": "ticked", "revision": state["revision"],
                    "steps": state["observation"]["steps"]}
        return {**result, "status": "waiting"}
    except HTTPError as error:
        if error.code == 409:
            error.close()
            return {**result, "status": "conflict"}
        raise


def run_client(client, agent, player=0, once=False, drive_bots=False,
               poll_interval=0.1, emit=print):
    """Stay with this game and seat; stop on handoff, replacement or completion."""
    game_id = None
    while True:
        result = decision_cycle(client, agent, player, drive_bots, game_id)
        if game_id is None:
            game_id = result["game_id"]
        status = result["status"]
        if status in ("not_external", "game_changed", "finished"):
            if emit is not None:
                emit(json.dumps(result, ensure_ascii=False))
            return result
        if status == "acted" and emit is not None:
            emit(json.dumps(result, ensure_ascii=False))
        if once and status != "conflict":
            if status != "acted" and emit is not None:
                emit(json.dumps(result, ensure_ascii=False))
            return result
        # Bounded polling also prevents a busy loop during revision conflicts.
        time.sleep(poll_interval)


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("checkpoint", type=Path)
    parser.add_argument("--url", default="http://127.0.0.1:8765")
    parser.add_argument("--player", type=int, default=0, help="Fixed zero-based external seat; never automatically changed")
    parser.add_argument("--once", action="store_true", help="One decision/tick cycle; refresh and recompute after a conflict")
    parser.add_argument("--drive-bots", action="store_true", help="Advance built-in bots without a browser; respects their pause state")
    parser.add_argument("--greedy", action="store_true")
    parser.add_argument("--seed", type=int, default=2026, help="Model sampling seed; does not change the live game seed")
    parser.add_argument("--threads", type=int, default=1, help="Torch CPU operator threads")
    args = parser.parse_args(argv)
    try:
        integer(args.player, "player", 0, 7)
        integer(args.seed, "seed", 0, 2**63 - 1)
        integer(args.threads, "threads", 1, 64)
        client = LocalGameClient(args.url)
        torch.set_num_threads(args.threads)
        agent, checkpoint = load_agent(args.checkpoint, greedy=args.greedy)
        torch.manual_seed(args.seed)
        print("Loaded model update %s; controlling external player %s only." %
              (checkpoint["update"], args.player), flush=True)
        run_client(client, agent, player=args.player, once=args.once, drive_bots=args.drive_bots)
    except HTTPError as error:
        body = error.read().decode("utf-8", errors="replace")
        error.close()
        parser.exit(1, "Game request failed (%s): %s\n" % (error.code, body))
    except (ValueError, OSError, URLError, KeyError, TypeError, RuntimeError) as error:
        parser.exit(1, "Player failed: %s\n" % error)
    except KeyboardInterrupt:
        return


if __name__ == "__main__":
    main()
