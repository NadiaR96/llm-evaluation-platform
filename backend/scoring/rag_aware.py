from backend.scoring.base import BaseScorer, weighted_utility


class RAGScorer(BaseScorer):
    def compute(self, metrics: dict) -> float:
        return weighted_utility(
            metrics,
            w_quality=0.35,
            w_grounding=0.35,
            w_latency=0.05,
            w_cost=0.05,
            w_rag=0.20,
        )
