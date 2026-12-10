"""A shared graph encoder with directional attack, end-turn and value heads."""

from numbers import Integral

import torch
from torch import nn

from .encoding import CONTEXT_FEATURES, NODE_FEATURES, batch_observations


def _mlp(input_size, hidden_size, output_size):
    return nn.Sequential(
        nn.Linear(input_size, hidden_size), nn.ReLU(), nn.Linear(hidden_size, output_size)
    )


def _pool(nodes, mask):
    return (nodes * mask.unsqueeze(-1)).sum(dim=1) / mask.sum(dim=1, keepdim=True).clamp_min(1)


class MessageLayer(nn.Module):
    """Send messages only along real edges, then update all nodes in parallel."""

    def __init__(self, hidden_size):
        super().__init__()
        self.message = _mlp(2 * hidden_size, hidden_size, hidden_size)
        self.update = _mlp(4 * hidden_size, hidden_size, hidden_size)
        self.norm = nn.LayerNorm(hidden_size)

    def forward(self, nodes, context, edges, mask):
        size, count, width = nodes.shape
        flat = nodes.reshape(size * count, width)
        aggregate = torch.zeros_like(flat)
        if edges.numel():
            destination = edges[:, 0] * count + edges[:, 1]
            source = edges[:, 0] * count + edges[:, 2]
            messages = self.message(torch.cat([flat[destination], flat[source]], dim=-1))
            aggregate = aggregate.index_add(0, destination, messages)
        graph = _pool(nodes, mask).unsqueeze(1).expand(-1, count, -1)
        public_context = context.unsqueeze(1).expand(-1, count, -1)
        change = self.update(torch.cat([
            nodes, aggregate.reshape(size, count, width), graph, public_context
        ], dim=-1))
        return self.norm(nodes + change) * mask.unsqueeze(-1)


class GraphPolicy(nn.Module):
    """Score every legal candidate without seeing its numeric action ID.

    ``forward`` returns logits with negative infinity at candidate padding and
    an unconstrained scalar value. Terminal inputs have all-masked logits; only
    their value may be used. Hidden edge tensors scale with actual edges rather
    than every possible territory pair. The adjacency matrix itself is dense.
    """

    def __init__(self, hidden_size=128, layers=4):
        super().__init__()
        for name, value in (("hidden_size", hidden_size), ("layers", layers)):
            if isinstance(value, bool) or not isinstance(value, Integral) or value < 1:
                raise ValueError(f"{name} must be a positive integer")
        hidden_size, layers = int(hidden_size), int(layers)
        self.architecture = {"hidden_size": hidden_size, "layers": layers}
        self.node_encoder = _mlp(NODE_FEATURES, hidden_size, hidden_size)
        self.context_encoder = _mlp(CONTEXT_FEATURES, hidden_size, hidden_size)
        self.message_layers = nn.ModuleList([MessageLayer(hidden_size) for _ in range(layers)])
        self.attack_head = _mlp(4 * hidden_size, hidden_size, 1)
        self.end_head = _mlp(2 * hidden_size, hidden_size, 1)
        self.value_head = _mlp(2 * hidden_size, hidden_size, 1)

    def forward(self, batch):
        mask = batch["node_mask"]
        nodes = self.node_encoder(batch["nodes"]) * mask.unsqueeze(-1)
        context = self.context_encoder(batch["context"])
        valid_edges = (batch["adjacency"] != 0) & mask.unsqueeze(1) & mask.unsqueeze(2)
        edges = valid_edges.nonzero(as_tuple=False)
        for layer in self.message_layers:
            nodes = layer(nodes, context, edges, mask)
        graph = _pool(nodes, mask)
        shared = torch.cat([graph, context], dim=-1)
        pairs = batch["pairs"]
        size, candidates, _ = pairs.shape
        rows = torch.arange(size, device=nodes.device).unsqueeze(1)
        source = nodes[rows, pairs[:, :, 0].clamp_min(0)]
        target = nodes[rows, pairs[:, :, 1].clamp_min(0)]
        attack_logits = self.attack_head(torch.cat([
            source, target, shared.unsqueeze(1).expand(-1, candidates, -1)
        ], dim=-1)).squeeze(-1)
        end_logits = self.end_head(shared)
        logits = torch.where(pairs[:, :, 0] < 0, end_logits, attack_logits)
        logits = logits.masked_fill(~batch["action_mask"], -torch.inf)
        return {"logits": logits, "value": self.value_head(shared).squeeze(-1)}


class NeuralAgent:
    """Adapt the network to DiceWarsEnv's ``act(observation) -> int`` API.

    Stochastic sampling uses Torch's global RNG, which is included in training
    checkpoints. No environment RNG or private snapshot is read by this class.
    """

    def __init__(self, model, greedy=False):
        self.model = model
        self.greedy = bool(greedy)

    @torch.no_grad()
    def sample(self, observation):
        device = next(self.model.parameters()).device
        batch = batch_observations([observation], device=device)
        if not bool(batch["action_mask"].any()):
            raise ValueError("Cannot choose an action without legal candidates")
        output = self.model(batch)
        distribution = torch.distributions.Categorical(logits=output["logits"][0])
        index = output["logits"][0].argmax() if self.greedy else distribution.sample()
        return {
            "action_id": int(batch["action_ids"][0, index].item()),
            "action_index": int(index.item()),
            "log_prob": float(distribution.log_prob(index).item()),
            "value": float(output["value"][0].item()),
        }

    def act(self, observation):
        return self.sample(observation)["action_id"]
