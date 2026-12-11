from backend.scoring.base import BaseScorer, weighted_utility


class QualityScorer(BaseScorer):
    def compute(self, metrics: dict) -> float:
        return weighted_utility(
            metrics,
            w_quality=0.65,
            w_grounding=0.35,
            w_latency=0.0,
            w_cost=0.0,
        )
