#!/usr/bin/env python3
"""Control one external seat. Run --help; no third-party dependencies."""
import argparse
import json
import sys
import time
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from dicewars import HeuristicAgent


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--url", default="http://127.0.0.1:8765")
    parser.add_argument("--player", type=int, default=0, help="Zero-based external seat")
    parser.add_argument("--drive-bots", action="store_true", help="Also advance built-in bots when no browser is open")
    parser.add_argument("--once", action="store_true", help="Send at most one action, useful for integration tests")
    args = parser.parse_args()
    agent, previous_game = HeuristicAgent(seed=100 + args.player), None

    def request(path, body=None):
        req = Request(args.url.rstrip("/") + path,
                      data=None if body is None else json.dumps(body).encode(),
                      headers={} if body is None else {"Content-Type": "application/json"})
        with urlopen(req, timeout=10) as response:
            return json.load(response)

    while True:
        try:
            envelope = request("/api/observation?player=" + str(args.player))
            observation = envelope["observation"]
            if envelope["game_id"] != previous_game:
                agent = HeuristicAgent(seed=100 + args.player)
                previous_game = envelope["game_id"]
            if observation["terminated"] or observation["truncated"]:
                print("Finished; winner:", observation["winner"])
                return
            common = {"game_id": envelope["game_id"], "revision": envelope["revision"]}
            if envelope["phase"] == "playing" and envelope["controller"] == "external" and observation["legal_actions"]:
                action = int(agent.act(observation))
                state = request("/api/action", {**common, "player_id": args.player, "action": action})
                print("step", state["observation"]["steps"], "action", action, flush=True)
                if args.once:
                    return
            elif envelope["phase"] == "playing" and args.drive_bots:
                request("/api/tick", {**common, "delay_ms": 80})
            elif args.once:
                print("No action: not playing, not an external seat, or not this seat's turn.")
                return
            time.sleep(0.1)
        except HTTPError as error:
            if error.code == 409:
                continue  # Refresh and recompute; never resend an old action.
            raise SystemExit(error.read().decode())
        except KeyboardInterrupt:
            return


if __name__ == "__main__":
    main()
