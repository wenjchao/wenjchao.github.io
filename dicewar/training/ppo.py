"""Masked PPO on per-player transitions, with explicit continuation boundaries."""
import math

import torch
from torch.distributions import Categorical

from .encoding import batch_observations


def compute_gae(rewards, values, next_values, terminals, trajectory_ids, gae_lambda=0.99):
    """Gamma is one. Interleaved trajectories are never joined to one another."""
    length = len(rewards)
    if any(len(v) != length for v in (values, next_values, terminals, trajectory_ids)):
        raise ValueError("GAE arrays must have equal length.")
    if not 0 <= gae_lambda <= 1:
        raise ValueError("GAE lambda must lie in [0, 1].")
    advantages = [0.0] * length
    tails = {}
    for index in range(length-1, -1, -1):
        key = trajectory_ids[index]
        continuation = 0.0 if terminals[index] else 1.0
        delta = rewards[index] + continuation * next_values[index] - values[index]
        advantage = delta + gae_lambda * continuation * tails.get(key, 0.0)
        advantages[index] = advantage
        tails[key] = advantage
    returns = [a + v for a, v in zip(advantages, values)]
    return advantages, returns


def prepare_targets(model, records, gae_lambda, chunk_size=128):
    next_values = [0.0] * len(records)
    active = [i for i, row in enumerate(records) if not row["player_terminal"]]
    model.eval()
    with torch.no_grad():
        for start in range(0, len(active), chunk_size):
            indices = active[start:start+chunk_size]
            batch = batch_observations([records[i]["next_observation"] for i in indices])
            values = model(batch)["value"].tolist()
            for index, value in zip(indices, values):
                next_values[index] = value
    advantages, returns = compute_gae(
        [r["reward"] for r in records], [r["old_value"] for r in records], next_values,
        [r["player_terminal"] for r in records],
        [(r["episode_id"], r["learner_seat"]) for r in records], gae_lambda)
    seen = set()
    for index in range(len(records)-1, -1, -1):
        row = records[index]
        key = (row["episode_id"], row["learner_seat"])
        row.update(next_old_value=next_values[index], advantage=advantages[index],
                   value_target=returns[index], rollout_cut=key not in seen and not row["player_terminal"])
        seen.add(key)


def update_policy(model, optimizer, records, config):
    if not records:
        raise ValueError("Cannot update PPO from an empty rollout.")
    prepare_targets(model, records, config["gae_lambda"])
    advantages = torch.tensor([r["advantage"] for r in records], dtype=torch.float32)
    targets = torch.tensor([r["value_target"] for r in records], dtype=torch.float32)
    old_log_probs = torch.tensor([r["old_log_prob"] for r in records], dtype=torch.float32)
    eligible = torch.tensor([len(r["candidate_action_ids"]) > 1 for r in records], dtype=torch.bool)
    if eligible.any():
        valid = advantages[eligible]
        advantages = (advantages - valid.mean()) / valid.std(unbiased=False).clamp_min(1e-8)
    before = [parameter.detach().clone() for parameter in model.parameters()]
    totals = {name: [] for name in ("policy_loss", "value_loss", "entropy", "approx_kl", "clip_fraction", "grad_norm")}
    stopped = False
    updates = 0
    model.train()
    for _ in range(config["epochs"]):
        permutation = torch.randperm(len(records))
        for start in range(0, len(records), config["minibatch_size"]):
            indices = permutation[start:start+config["minibatch_size"]]
            rows = [records[i] for i in indices.tolist()]
            batch = batch_observations([r["observation"] for r in rows])
            # Candidate mapping must remain identical after encoding a stored observation.
            for j, row in enumerate(rows):
                ids = batch["action_ids"][j][batch["action_mask"][j]].tolist()
                if ids != row["candidate_action_ids"]:
                    raise ValueError("Rollout action candidates changed during PPO update.")
                chosen_index = row["action_index"]
                if (type(chosen_index) is not int or not 0 <= chosen_index < len(ids)
                        or ids[chosen_index] != row["action_id"]):
                    raise ValueError("Rollout action index does not identify its recorded action.")
            chosen = torch.tensor([r["action_index"] for r in rows], dtype=torch.long)
            output = model(batch)
            distribution = Categorical(logits=output["logits"])
            new_log_probs = distribution.log_prob(chosen)
            log_ratio = new_log_probs - old_log_probs[indices]
            ratio = log_ratio.exp()
            valid = eligible[indices]
            entropy_rows = distribution.entropy()
            if valid.any():
                approx_kl = ((ratio - 1) - log_ratio)[valid].mean()
                policy_loss = -torch.minimum(ratio * advantages[indices],
                    ratio.clamp(1-config["clip_epsilon"], 1+config["clip_epsilon"]) * advantages[indices])[valid].mean()
                entropy = entropy_rows[valid].mean()
                clip_fraction = ((ratio[valid]-1).abs() > config["clip_epsilon"]).float().mean()
            else:
                # No graph connection: Adam momentum must not move actor heads
                # when this minibatch contains no genuine action choices.
                policy_loss = new_log_probs.new_zeros(())
                entropy = new_log_probs.new_zeros(())
                approx_kl = clip_fraction = new_log_probs.new_tensor(0.0)
            if not torch.isfinite(ratio).all():
                raise FloatingPointError("Nonfinite PPO probability ratio.")
            if approx_kl.item() > config["target_kl"]:
                stopped = True
                break
            value_loss = (output["value"] - targets[indices]).square().mean()
            loss = policy_loss + config["value_coefficient"]*value_loss - config["entropy_coefficient"]*entropy
            if not torch.isfinite(loss):
                raise FloatingPointError("Nonfinite PPO loss.")
            optimizer.zero_grad(set_to_none=True)
            loss.backward()
            grad_norm = torch.nn.utils.clip_grad_norm_(model.parameters(), config["max_grad_norm"], error_if_nonfinite=True)
            optimizer.step()
            updates += 1
            for key, value in (("policy_loss", policy_loss), ("value_loss", value_loss),
                               ("entropy", entropy), ("approx_kl", approx_kl),
                               ("clip_fraction", clip_fraction), ("grad_norm", grad_norm)):
                totals[key].append(float(value.detach()))
        if stopped:
            break
    model.eval()
    metrics = {key: sum(values)/len(values) if values else 0.0 for key, values in totals.items()}
    metrics.update(optimizer_steps=updates, kl_early_stop=stopped, samples=len(records),
                   policy_samples=int(eligible.sum()),
                   reward_sum=sum(r["reward"] for r in records),
                   parameter_max_change=max(float((p.detach()-old).abs().max()) for p, old in zip(model.parameters(), before)))
    if not all(math.isfinite(v) for v in metrics.values()):
        raise FloatingPointError("Nonfinite PPO metrics.")
    return metrics
