from backend.scoring.base import BaseScorer, weighted_utility


class CostAwareScorer(BaseScorer):
    def compute(self, metrics: dict) -> float:
        return weighted_utility(
            metrics,
            w_quality=0.35,
            w_grounding=0.20,
            w_latency=0.10,
            w_cost=0.35,
        )
