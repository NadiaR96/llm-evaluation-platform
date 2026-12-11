from backend.scoring.base import BaseScorer, weighted_utility


class BalancedScorer(BaseScorer):
    def compute(self, metrics: dict) -> float:
        return weighted_utility(
            metrics,
            w_quality=0.45,
            w_grounding=0.25,
            w_latency=0.20,
            w_cost=0.10,
        )