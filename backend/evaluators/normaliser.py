class Normaliser:
    def normalise(self, metrics: dict) -> dict:
        flat = {}

        for k, v in metrics.items():
            # dict metrics (ROUGE, error dicts, etc.)
            if isinstance(v, dict):
                numeric_vals = [float(x) for x in v.values() if isinstance(x, (int, float))]
                flat[k] = (sum(numeric_vals) / len(numeric_vals)) if numeric_vals else 0.0

            # tensors
            elif hasattr(v, "item"):
                flat[k] = float(v.item())

            # floats / ints
            elif isinstance(v, (int, float)):
                flat[k] = float(v)

            else:
                flat[k] = 0.0

        cost = flat.get("cost", 0.0)
        latency = flat.get("latency", 0.0)

        flat["cost_norm"] = min(cost / 0.05, 1.0)
        flat["latency_norm"] = min(latency / 20.0, 1.0)

        # Combine available semantic & lexical quality signals
        bert = flat.get("bert_score", 0.0)
        faith = flat.get("faithfulness", 0.0)
        rouge = flat.get("rouge", 0.0)
        bleu = flat.get("bleu", 0.0)

        weighted_signals = [
            (0.40, bert),
            (0.25, faith),
            (0.20, rouge),
            (0.15, bleu),
        ]
        active_weight = sum(w for w, val in weighted_signals if val > 0.0)
        if active_weight > 0.0:
            flat["quality_norm"] = sum(w * val for w, val in weighted_signals if val > 0.0) / active_weight
        else:
            flat["quality_norm"] = 0.0

        total_token_count = max(
            float(flat.get("total_token_count", flat.get("output_token_count", 0.0)) or 0.0),
            0.0,
        )
        tokens_in_k = max(total_token_count / 1000.0, 0.001)
        flat["cost_per_1k_tokens"] = float(flat.get("cost", 0.0) or 0.0) / tokens_in_k
        flat["quality_per_1k_tokens"] = float(flat.get("quality_norm", 0.0) or 0.0) / tokens_in_k

        return flat
