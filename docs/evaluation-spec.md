# LLM Evaluation System — Specification

## 1. Purpose

This document defines the formal evaluation, scoring, and recommendation contract used by the LLM Evaluation Platform.

It specifies:
- how model outputs are evaluated
- how bounded composite scores are computed
- how rankings and confidence-gated recommendations are generated
- system invariants that must always hold

---

## 2. Evaluation Unit (Core Data Model)

Each evaluation run consists of:

- `input`: prompt or task
- `output`: model-generated response
- `reference`: optional ground truth
- `context`: retrieved documents (if RAG enabled)
- `metrics`: structured raw and normalised evaluation vector

---

## 3. Evaluation Contract

For every model output, the system MUST:

- compute lexical similarity metrics (`BLEU`, `ROUGE`)
- compute semantic similarity (`BERTScore` or fallback overlap)
- compute quality signals (`hallucination`, `faithfulness`, `diversity` where applicable)
- normalise all signals onto bounded `0.0` to `1.0` utility scales (`quality_norm`, `latency_norm`, `cost_norm`)

If a metric is unavailable:
- fallback rules MUST be applied
- missing metrics MUST NOT break scoring

---

## 4. Scoring Function

Each model is assigned a bounded composite score between `0.0` and `1.0` using a convex weighted utility function across quality, grounding (`1 - hallucination`), speed (`1 - latency_norm`), cost efficiency (`1 - cost_norm`), and retrieval context usage, minus an output-length penalty for empty or trivial responses:

`score = clamp(w_quality * quality_norm + w_grounding * (1 - hallucination) + w_latency * (1 - latency_norm) + w_cost * (1 - cost_norm) + w_rag * context_used - length_penalty, 0.0, 1.0)`

Supported strategies:

| Strategy | Quality | Grounding | Speed | Cost Efficiency | RAG Context |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `balanced` | 0.45 | 0.25 | 0.20 | 0.10 | 0.00 |
| `quality` | 0.65 | 0.35 | 0.00 | 0.00 | 0.00 |
| `cost_aware` | 0.35 | 0.20 | 0.10 | 0.35 | 0.00 |
| `latency_aware` | 0.30 | 0.15 | 0.50 | 0.05 | 0.00 |
| `rag` | 0.35 | 0.35 | 0.05 | 0.05 | 0.20 |

---

## 5. Ranking Rules

Models are ranked by descending score.

Tie-breaking rules:
1. lower latency
2. lower cost
3. alphabetical model identifier

Minimum requirements:
- models below minimum sample threshold MUST be excluded from live/recommendation rankings

---

## 6. Recommendation System

The recommendation engine MUST:

- select the highest-ranked valid model per strategy
- enforce minimum sample thresholds, margin checks, and variance guardrails
- explicitly abstain (`ABSTAIN` or `CONSTRAINED`) when decision reliability falls below threshold
- return ranked alternatives with confidence and failure-mode metadata

---

## 7. Failure Modes

The system explicitly accounts for:

- `INSUFFICIENT_DATA` / low sample reliability
- `HIGH_VARIANCE` / metric instability
- `LOW_SEPARATION` / narrow margin between top candidates
- `LOW_QUALITY` / `ALL_MODELS_WEAK`
- `COST_DOMINATED` / `LATENCY_DOMINATED` trade-off skew
- `USE_CASE_MISMATCH` and `SCORE_SCALE_DRIFT` between runs

---

## 8. System Invariants

The following MUST always hold:

- evaluation is deterministic given fixed inputs and outputs
- scoring strategy weights are decoupled from raw metric computation
- ranking is derived strictly from scored outputs
- recommendation decisions and abstentions are derived strictly from evaluated rankings and reliability gates
