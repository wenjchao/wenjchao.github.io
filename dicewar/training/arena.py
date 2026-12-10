"""A single learner's decision timeline over the unchanged multiplayer engine.

An arena step includes the learner's action and all ensuing opponent decisions
up to the learner's next decision, elimination, or the formal game limit.
Opponent observations are always public ``DiceWarsEnv.observe`` dictionaries.
"""

from copy import deepcopy
from dataclasses import asdict

from dicewars import DiceWarsEnv, HeuristicAgent, OriginalAgent, RandomAgent


BUILTIN_OPPONENTS = {
    "original": OriginalAgent,
    "heuristic": HeuristicAgent,
    "random": RandomAgent,
}


def opponent_metadata(agent):
    """Public experiment identity only; never expose an opponent's private RNG.

    Exact built-in types are recognized so a custom subclass with different
    behavior cannot silently be saved/restored as the original built-in policy.
    """
    for kind, agent_class in BUILTIN_OPPONENTS.items():
        if type(agent) is agent_class:
            return {"kind": kind}
    from .model import NeuralAgent

    if isinstance(agent, NeuralAgent):
        return {"kind": "neural", "version": getattr(agent, "version", None)}
    return {"kind": "custom"}


def _tuples(value):
    """Accept primitive list/tuple representations of Python RNG state."""
    return tuple(_tuples(item) for item in value) if isinstance(value, (list, tuple)) else value


class LearnerArena:
    """One learning seat against agents frozen for the duration of a game.

    ``opponents`` must contain exactly all other seat IDs. Construction can end
    the learner's episode before its first decision; inspect ``done`` before
    sampling. Such an episode has an outcome but no invented action record.
    """

    def __init__(self, game_config, learner_seat, opponents, seed, episode_id=0):
        if not isinstance(game_config, dict):
            raise ValueError("game_config must be a dictionary.")
        if "seed" in game_config:
            raise ValueError("Pass seed separately from game_config.")
        if type(episode_id) is not int or episode_id < 0:
            raise ValueError("episode_id must be a nonnegative integer.")
        self.env = DiceWarsEnv(**game_config, seed=seed)
        self._validate_seats(self.env.players, learner_seat, opponents)
        self.learner_seat = learner_seat
        self.opponents = dict(opponents)
        self.episode_id = episode_id
        self._advance_opponents()

    @staticmethod
    def _validate_seats(players, learner_seat, opponents):
        if type(learner_seat) is not int or not 0 <= learner_seat < players:
            raise ValueError("learner_seat is outside the player range.")
        if not isinstance(opponents, dict):
            raise ValueError("opponents must map all other seat IDs to agents.")
        if (any(type(seat) is not int for seat in opponents)
                or set(opponents) != set(range(players)) - {learner_seat}):
            raise ValueError("opponents must contain exactly all non-learner seats.")
        if any(not callable(getattr(agent, "act", None))
               for agent in opponents.values()):
            raise ValueError("Each opponent must provide act(observation).")

    @property
    def done(self):
        """Whether this learner's result is fixed, including early elimination."""
        return self.env.done or self.learner_seat not in self.env.owners

    @property
    def observation(self):
        """An independent public observation, or None when the learner is done."""
        if self.done:
            return None
        if self.env.current_player != self.learner_seat:
            raise RuntimeError("Arena is not at a learner decision boundary.")
        return self.env.observe(self.learner_seat)

    @property
    def engine_steps(self):
        return self.env.steps

    def _advance_opponents(self):
        while not self.done and self.env.current_player != self.learner_seat:
            seat = self.env.current_player
            action = self.opponents[seat].act(self.env.observe(seat))
            self.env.step(action, player_id=seat)

    def outcome(self):
        """Return metadata after the result is fixed; never fabricate a winner.

        A learner eliminated on the same action as a formal cap is a known loss.
        A still-alive learner with no winner at that cap is ``truncated``.
        """
        if not self.done:
            raise ValueError("The learner's outcome is not fixed yet.")
        if self.env.winner == self.learner_seat:
            label = "win"
        elif self.learner_seat not in self.env.owners or self.env.terminated:
            label = "loss"
        else:
            label = "truncated"
        return {
            "episode_id": self.episode_id,
            "learner_seat": self.learner_seat,
            "seed": self.env.seed,
            "outcome": label,
            "winner": self.env.winner,
            "engine_steps": self.env.steps,
            "terminated": self.env.terminated,
            "truncated": self.env.truncated,
            "opponents": {str(seat): opponent_metadata(agent)
                          for seat, agent in sorted(self.opponents.items())},
        }

    def step(self, action_id):
        """Advance to this learner's next decision and adapt reward to win=1.

        Invalid learner actions are rejected by the engine before any mutation
        or RNG use. Exceptions in an opponent's implementation are programming
        errors and do not roll back an already accepted learner action.
        """
        if self.done:
            raise ValueError("This learner's episode has already finished.")
        if self.env.current_player != self.learner_seat:
            raise RuntimeError("Arena is not at a learner decision boundary.")
        before = self.env.steps
        result = self.env.step(action_id, player_id=self.learner_seat)
        self._advance_opponents()
        outcome = self.outcome() if self.done else None
        return {
            "next_observation": self.observation,
            "reward": float(self.env.winner == self.learner_seat),
            "player_terminal": self.done,
            "episode_terminated": self.env.terminated,
            "episode_truncated": self.env.truncated,
            "engine_steps": self.env.steps - before,
            "info": {"learner_event": result["info"], "outcome": outcome},
            "outcome": outcome,
        }

    def state_dict(self):
        """Copy the environment and supported opponents using basic saved state.

        Checkpointing custom evaluation agents is deliberately unsupported.
        Neural action sampling uses the global CPU Torch RNG, which the trainer
        saves once for the whole collector rather than once per opponent. Each
        built-in opponent instead saves its independent Python Random state.
        """
        opponents = []
        for seat, agent in sorted(self.opponents.items()):
            kind = opponent_metadata(agent)["kind"]
            record = {"seat": seat, "kind": kind}
            if kind == "neural":
                record["architecture"] = deepcopy(agent.model.architecture)
                record["model_state"] = {
                    name: value.detach().cpu().clone()
                    for name, value in agent.model.state_dict().items()
                }
                record["greedy"] = agent.greedy
                if hasattr(agent, "version"):
                    version = agent.version
                    if version is not None and type(version) not in (int, str):
                        raise ValueError("Opponent version must be an int, string, or None.")
                    record["version"] = version
            elif kind in BUILTIN_OPPONENTS:
                record["rng_state"] = agent.rng.getstate()
                if kind == "heuristic":
                    record["heuristic_config"] = asdict(agent.config)
            else:
                raise ValueError("Arena checkpoints require neural or supported built-in opponents.")
            opponents.append(record)
        return {
            "format": "dicewars-learner-arena",
            "version": 2,
            "environment": self.env.snapshot(),
            "learner_seat": self.learner_seat,
            "episode_id": self.episode_id,
            "opponents": opponents,
        }

    @classmethod
    def from_state_dict(cls, state):
        """Restore a decision boundary without advancing play or consuming RNG."""
        import torch
        from .model import GraphPolicy, NeuralAgent

        if (not isinstance(state, dict)
                or state.get("format") != "dicewars-learner-arena"
                or type(state.get("version")) is not int
                or state["version"] not in (1, 2)):
            raise ValueError("Unsupported arena checkpoint.")
        obj = cls.__new__(cls)
        obj.env = DiceWarsEnv.from_snapshot(state["environment"])
        obj.learner_seat = state["learner_seat"]
        obj.episode_id = state["episode_id"]
        if type(obj.episode_id) is not int or obj.episode_id < 0:
            raise ValueError("Invalid episode_id in arena checkpoint.")
        records = state["opponents"]
        if not isinstance(records, list):
            raise ValueError("Arena opponents must be a list of saved agents.")
        obj.opponents = {}
        # GraphPolicy initialization ordinarily draws random weights. Loading a
        # saved model must not perturb the collector's next sampling operation.
        with torch.random.fork_rng(devices=[]):
            for record in records:
                if not isinstance(record, dict):
                    raise ValueError("Saved opponent must be a dictionary.")
                seat = record["seat"]
                if type(seat) is not int or seat in obj.opponents:
                    raise ValueError("Invalid or repeated opponent seat.")
                kind = record.get("kind", "neural" if state["version"] == 1 else None)
                if kind == "neural":
                    if type(record["greedy"]) is not bool:
                        raise ValueError("Opponent greedy must be a boolean.")
                    model = GraphPolicy(**record["architecture"])
                    model.load_state_dict(record["model_state"], strict=True)
                    model.eval()
                    agent = NeuralAgent(model, greedy=record["greedy"])
                    if "version" in record:
                        version = record["version"]
                        if version is not None and type(version) not in (int, str):
                            raise ValueError("Invalid opponent version.")
                        agent.version = version
                elif isinstance(kind, str) and kind in BUILTIN_OPPONENTS:
                    # Explicit seed avoids drawing entropy or changing global
                    # Python RNG. The saved independent stream replaces it.
                    agent = (HeuristicAgent(seed=0, config=record["heuristic_config"])
                             if kind == "heuristic" else BUILTIN_OPPONENTS[kind](seed=0))
                    agent.rng.setstate(_tuples(record["rng_state"]))
                else:
                    raise ValueError("Unknown or missing opponent kind in arena checkpoint.")
                obj.opponents[seat] = agent
        cls._validate_seats(obj.env.players, obj.learner_seat, obj.opponents)
        if not obj.done and obj.env.current_player != obj.learner_seat:
            raise ValueError("Saved arena must be at a learner decision boundary.")
        return obj
