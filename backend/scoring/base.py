from abc import ABC, abstractmethod


def output_length_penalty(metrics: dict) -> float:
    if "output_token_count" not in metrics:
        return 0.0

    token_count = float(metrics.get("output_token_count", 0.0) or 0.0)

    if token_count <= 0.0:
        return 0.4
    if token_count < 5.0:
        return 0.2
    return 0.0


def weighted_utility(
    metrics: dict,
    *,
    w_quality: float,
    w_grounding: float,
    w_latency: float,
    w_cost: float,
    w_rag: float = 0.0,
) -> float:
    quality = float(metrics.get("quality_norm", 0.0) or 0.0)
    halluc = min(max(float(metrics.get("hallucination", 0.0) or 0.0), 0.0), 1.0)
    latency = min(max(float(metrics.get("latency_norm", 0.0) or 0.0), 0.0), 1.0)
    cost = min(max(float(metrics.get("cost_norm", 0.0) or 0.0), 0.0), 1.0)
    context_used = float(metrics.get("context_used", 0.0) or 0.0)

    grounding = 1.0 - halluc
    speed = 1.0 - latency
    efficiency = 1.0 - cost

    raw = (
        (w_quality * quality)
        + (w_grounding * grounding)
        + (w_latency * speed)
        + (w_cost * efficiency)
        + (w_rag * context_used)
    )
    return raw - output_length_penalty(metrics)


class BaseScorer(ABC):
    @abstractmethod
    def compute(self, metrics: dict) -> float:
        pass
