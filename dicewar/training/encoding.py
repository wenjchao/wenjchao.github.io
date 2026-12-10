"""Public-state-only encoding for the neural policy.

The encoder deliberately ignores precomputed engine ``features``, visual data,
statistics, seeds, and random state. Action IDs are a lookup table only; they
never enter the network as numeric features. See SPEC.md for the full contract.
"""

from numbers import Integral


ENCODING_VERSION = 1
NODE_FEATURES = 9
CONTEXT_FEATURES = 28


def _integer(value, name, minimum, maximum):
    if isinstance(value, bool) or not isinstance(value, Integral):
        raise ValueError(f"{name} must be an integer")
    value = int(value)
    if not minimum <= value <= maximum:
        raise ValueError(f"{name} must be in [{minimum}, {maximum}]")
    return value


def encode_observation(observation):
    """Return unpadded primitive lists using only the public input whitelist.

    Owner slot zero is the observing player. Remaining slots follow the cyclic
    turn order, retaining eliminated players so ownership identity never shifts
    during a game. A terminal or nonacting observation has zero candidates;
    it can still be used for value evaluation, but not action sampling.
    """
    players = _integer(observation["players"], "players", 2, 8)
    count = _integer(observation["territory_count"], "territory_count", players, 64)
    player = _integer(observation["player_id"], "player_id", 0, players - 1)
    owners = list(observation["owners"])
    dice = list(observation["dice"])
    stock = list(observation["stock"])
    order = list(observation["turn_order"])
    if len(owners) != count or len(dice) != count:
        raise ValueError("owners and dice must match territory_count")
    if len(stock) != players or len(order) != players:
        raise ValueError("stock and turn_order must match players")
    owners = [_integer(x, "owner", 0, players - 1) for x in owners]
    dice = [_integer(x, "dice", 1, 8) for x in dice]
    stock = [_integer(x, "stock", 0, 64) for x in stock]
    order = [_integer(x, "turn_order entry", 0, players - 1) for x in order]
    if sorted(order) != list(range(players)):
        raise ValueError("turn_order must be a permutation of player IDs")
    offset = order.index(player)
    relative_order = order[offset:] + order[:offset]
    relative_slot = {owner: slot for slot, owner in enumerate(relative_order)}
    nodes = []
    for owner, number in zip(owners, dice):
        row = [0.0] * NODE_FEATURES
        row[relative_slot[owner]] = 1.0
        row[8] = number / 8.0
        nodes.append(row)

    raw_adjacency = observation["adjacency"]
    if len(raw_adjacency) != count or any(len(row) != count for row in raw_adjacency):
        raise ValueError("adjacency must be an N by N matrix")
    adjacency = []
    for row in raw_adjacency:
        if any(x not in (0, 1, False, True) for x in row):
            raise ValueError("adjacency entries must be zero or one")
        adjacency.append([float(x) for x in row])
    if any(adjacency[i][i] != 0 for i in range(count)) or any(
        adjacency[i][j] != adjacency[j][i]
        for i in range(count) for j in range(i)
    ):
        raise ValueError("adjacency must be symmetric without self edges")

    alive = set(owners)
    context = []
    for owner in relative_order:
        context.extend([1.0, float(owner in alive), stock[owner] / 64.0])
    context.extend([0.0] * (3 * (8 - players)))
    max_steps = _integer(observation["max_steps"], "max_steps", 1, 2**63 - 1)
    max_turns = _integer(observation["max_turns"], "max_turns", 1, 2**63 - 1)
    steps = _integer(observation["steps"], "steps", 0, max_steps)
    turns = _integer(observation["turns"], "turns", 0, max_turns)
    context.extend([
        players / 8.0,
        count / 64.0,
        (max_steps - steps) / max_steps,
        (max_turns - turns) / max_turns,
    ])

    action_ids = sorted(
        _integer(x, "action_id", 0, count * count)
        for x in observation["legal_actions"]
    )
    if len(action_ids) != len(set(action_ids)):
        raise ValueError("legal_actions cannot contain duplicates")
    if action_ids and action_ids[0] != 0:
        raise ValueError("legal actions must include end turn (0)")
    pairs = [[-1, -1] if action == 0 else list(divmod(action - 1, count))
             for action in action_ids]
    return {
        "nodes": nodes,
        "adjacency": adjacency,
        "node_mask": [True] * count,
        "context": context,
        "pairs": pairs,
        "action_mask": [True] * len(action_ids),
        "action_ids": action_ids,
    }


def batch_observations(observations, device="cpu"):
    """Pad raw observations into tensors; padding never denotes a legal action.

    PyTorch is imported here so the primitive encoder remains inspectable with
    only Python's standard library. Empty batches are rejected. Empty candidate
    sets receive one masked padding slot, allowing terminal value evaluation.
    """
    import torch

    encoded = [encode_observation(observation) for observation in observations]
    if not encoded:
        raise ValueError("At least one observation is required")
    size = len(encoded)
    max_nodes = max(len(item["nodes"]) for item in encoded)
    max_actions = max(1, max(len(item["action_ids"]) for item in encoded))
    batch = {
        "nodes": torch.zeros((size, max_nodes, NODE_FEATURES), dtype=torch.float32),
        "adjacency": torch.zeros((size, max_nodes, max_nodes), dtype=torch.float32),
        "node_mask": torch.zeros((size, max_nodes), dtype=torch.bool),
        "context": torch.tensor([item["context"] for item in encoded], dtype=torch.float32),
        "pairs": torch.full((size, max_actions, 2), -1, dtype=torch.long),
        "action_mask": torch.zeros((size, max_actions), dtype=torch.bool),
        "action_ids": torch.full((size, max_actions), -1, dtype=torch.long),
    }
    for row, item in enumerate(encoded):
        count = len(item["nodes"])
        candidates = len(item["action_ids"])
        batch["nodes"][row, :count] = torch.tensor(item["nodes"], dtype=torch.float32)
        batch["adjacency"][row, :count, :count] = torch.tensor(
            item["adjacency"], dtype=torch.float32)
        batch["node_mask"][row, :count] = True
        if candidates:
            batch["pairs"][row, :candidates] = torch.tensor(item["pairs"], dtype=torch.long)
            batch["action_ids"][row, :candidates] = torch.tensor(item["action_ids"], dtype=torch.long)
            batch["action_mask"][row, :candidates] = True
    return {key: value.to(device) for key, value in batch.items()}
