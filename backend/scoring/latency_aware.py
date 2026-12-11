from backend.scoring.base import BaseScorer, weighted_utility


class LatencyAwareScorer(BaseScorer):
    def compute(self, metrics: dict) -> float:
        return weighted_utility(
            metrics,
            w_quality=0.30,
            w_grounding=0.15,
            w_latency=0.50,
            w_cost=0.05,
        )
