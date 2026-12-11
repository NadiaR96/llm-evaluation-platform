import unittest
from backend.scoring.quality import QualityScorer
from backend.scoring.cost_aware import CostAwareScorer
from backend.scoring.balanced import BalancedScorer
from backend.scoring.rag_aware import RAGScorer
from backend.scoring.latency_aware import LatencyAwareScorer


class TestScoringStrategies(unittest.TestCase):
    def setUp(self):
        self.quality_scorer = QualityScorer()
        self.cost_aware_scorer = CostAwareScorer()
        self.balanced_scorer = BalancedScorer()
        self.rag_scorer = RAGScorer()
        self.latency_aware_scorer = LatencyAwareScorer()

    def test_quality_scorer_basic(self):
        metrics = {
            "quality_norm": 0.85,
            "hallucination": 0.1,
        }
        score = self.quality_scorer.compute(metrics)
        expected = (0.65 * 0.85) + (0.35 * 0.9)
        self.assertAlmostEqual(score, expected, places=5)

    def test_quality_scorer_missing_keys(self):
        metrics = {"quality_norm": 0.7}
        score = self.quality_scorer.compute(metrics)
        expected = (0.65 * 0.7) + (0.35 * 1.0)
        self.assertAlmostEqual(score, expected, places=5)

    def test_cost_aware_scorer_basic(self):
        metrics = {
            "quality_norm": 0.85,
            "hallucination": 0.1,
            "cost_norm": 0.2,
            "latency_norm": 0.3,
        }
        score = self.cost_aware_scorer.compute(metrics)
        expected = (0.35 * 0.85) + (0.20 * 0.9) + (0.10 * 0.7) + (0.35 * 0.8)
        self.assertAlmostEqual(score, expected, places=5)

    def test_balanced_scorer_basic(self):
        metrics = {
            "quality_norm": 0.85,
            "hallucination": 0.1,
            "cost_norm": 0.2,
            "latency_norm": 0.3,
        }
        score = self.balanced_scorer.compute(metrics)
        expected = (0.45 * 0.85) + (0.25 * 0.9) + (0.20 * 0.7) + (0.10 * 0.8)
        self.assertAlmostEqual(score, expected, places=5)

    def test_rag_scorer_basic(self):
        metrics = {
            "quality_norm": 0.85,
            "hallucination": 0.1,
            "cost_norm": 0.2,
            "latency_norm": 0.3,
            "context_used": 1.0,
        }
        score = self.rag_scorer.compute(metrics)
        expected = (0.35 * 0.85) + (0.35 * 0.9) + (0.05 * 0.7) + (0.05 * 0.8) + (0.20 * 1.0)
        self.assertAlmostEqual(score, expected, places=5)

    def test_latency_aware_scorer_basic(self):
        metrics = {
            "quality_norm": 0.85,
            "hallucination": 0.1,
            "cost_norm": 0.2,
            "latency_norm": 0.3,
        }
        score = self.latency_aware_scorer.compute(metrics)
        expected = (0.30 * 0.85) + (0.15 * 0.9) + (0.50 * 0.7) + (0.05 * 0.8)
        self.assertAlmostEqual(score, expected, places=5)

    def test_latency_aware_prioritizes_faster_model(self):
        slower = {
            "quality_norm": 0.88,
            "hallucination": 0.1,
            "cost_norm": 0.2,
            "latency_norm": 0.8,
        }
        faster = {
            "quality_norm": 0.84,
            "hallucination": 0.1,
            "cost_norm": 0.2,
            "latency_norm": 0.2,
        }

        self.assertGreater(
            self.latency_aware_scorer.compute(faster),
            self.latency_aware_scorer.compute(slower),
        )

    def test_all_scorers_with_zero_metrics(self):
        metrics = {}
        # With zero quality/cost/latency/hallucination, grounding/speed/efficiency utilities apply
        self.assertAlmostEqual(self.quality_scorer.compute(metrics), 0.35, places=5)
        self.assertAlmostEqual(self.cost_aware_scorer.compute(metrics), 0.65, places=5)
        self.assertAlmostEqual(self.balanced_scorer.compute(metrics), 0.55, places=5)
        self.assertAlmostEqual(self.rag_scorer.compute(metrics), 0.45, places=5)
        self.assertAlmostEqual(self.latency_aware_scorer.compute(metrics), 0.70, places=5)

    def test_all_scorers_with_perfect_metrics(self):
        metrics = {
            "quality_norm": 1.0,
            "hallucination": 0.0,
            "cost_norm": 0.0,
            "latency_norm": 0.0,
            "context_used": 1.0,
        }
        self.assertAlmostEqual(self.quality_scorer.compute(metrics), 1.0, places=5)
        self.assertAlmostEqual(self.cost_aware_scorer.compute(metrics), 1.0, places=5)
        self.assertAlmostEqual(self.balanced_scorer.compute(metrics), 1.0, places=5)
        self.assertAlmostEqual(self.rag_scorer.compute(metrics), 1.0, places=5)
        self.assertAlmostEqual(self.latency_aware_scorer.compute(metrics), 1.0, places=5)

    def test_scorers_with_negative_values(self):
        metrics = {
            "quality_norm": -0.1,
            "hallucination": 0.5,
            "cost_norm": 1.0,
            "latency_norm": 1.0,
            "context_used": -0.1,
        }
        for scorer in (
            self.quality_scorer,
            self.cost_aware_scorer,
            self.balanced_scorer,
            self.rag_scorer,
            self.latency_aware_scorer,
        ):
            self.assertIsInstance(scorer.compute(metrics), float)

    def test_empty_output_penalized(self):
        metrics = {
            "quality_norm": 0.9,
            "hallucination": 0.0,
            "cost_norm": 0.0,
            "latency_norm": 0.0,
            "context_used": 1.0,
            "output_token_count": 0,
        }

        # Perfect utility (1.0) minus empty-output penalty (0.4) = 0.6
        self.assertAlmostEqual(self.quality_scorer.compute(metrics), 0.6, places=5)
        self.assertAlmostEqual(self.balanced_scorer.compute(metrics), 0.6, places=5)
        self.assertAlmostEqual(self.cost_aware_scorer.compute(metrics), 0.6, places=5)
        self.assertAlmostEqual(self.rag_scorer.compute(metrics), 0.6, places=5)
        self.assertAlmostEqual(self.latency_aware_scorer.compute(metrics), 0.6, places=5)

    def test_short_output_penalized_less_than_empty(self):
        empty = {
            "quality_norm": 0.8,
            "hallucination": 0.0,
            "output_token_count": 0,
        }
        short = {
            "quality_norm": 0.8,
            "hallucination": 0.0,
            "output_token_count": 3,
        }

        self.assertLess(self.quality_scorer.compute(empty), self.quality_scorer.compute(short))
        self.assertLess(self.balanced_scorer.compute(empty), self.balanced_scorer.compute(short))


if __name__ == "__main__":
    unittest.main()
