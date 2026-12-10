#!/usr/bin/env python3
"""Example controller integration and trajectory collection, NOT model training."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from dicewars import DiceWarsEnv, HeuristicAgent, HeuristicConfig, RandomAgent


def run(seed=42):
    env = DiceWarsEnv(players=4, territories=30, seed=seed)
    agents = [HeuristicAgent(10), RandomAgent(11),
              HeuristicAgent(12, HeuristicConfig(attack_threshold=0.8)), RandomAgent(13)]
    trajectories = [[] for _ in agents]
    while not env.done:
        player = env.current_player
        observation = env.observe(player)
        action = int(agents[player].act(observation))
        result = env.step(action, player_id=player)
        trajectories[player].append({"observation": observation, "action": action,
                                     "event": result["info"]})
        # The same player may act again. Do not increment player yourself.
    # Assign final outcomes to every player's trajectory, including those
    # eliminated before the last decision. Choose your own return estimator.
    print({"seed": seed, "winner": env.winner, "truncated": env.truncated,
           "decisions_per_player": [len(t) for t in trajectories],
           "final_rewards": result["rewards"]})
    return trajectories


if __name__ == "__main__":
    run()
