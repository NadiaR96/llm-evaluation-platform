# LLM Evaluation Platform

[![CI Pipeline](https://github.com/NadiaR96/llm-evaluation-platform/actions/workflows/ci.yml/badge.svg)](https://github.com/NadiaR96/llm-evaluation-platform/actions/workflows/ci.yml)
[![Deploy & Smoke Test](https://github.com/NadiaR96/llm-evaluation-platform/actions/workflows/cd.yml/badge.svg)](https://github.com/NadiaR96/llm-evaluation-platform/actions/workflows/cd.yml)
[![Live Control Room](https://img.shields.io/badge/Live_Demo-Vercel_and_HF_Spaces-brightgreen)](https://llm-evaluation-platform-kappa.vercel.app)

> **Live Control Room:** **[llm-evaluation-platform-kappa.vercel.app](https://llm-evaluation-platform-kappa.vercel.app)**  
> **Live OpenAPI Docs:** **[nadiar-96-llm-evaluation-platform.hf.space/docs](https://nadiar-96-llm-evaluation-platform.hf.space/docs)**  
> *(Note: Hosted on Hugging Face Spaces free tier — if idle, the backend may take ~30 seconds to wake up on the first request.)*

A constraint-aware evaluation control plane that benchmarks, compares, and ranks LLM outputs across quality, latency, and token cost.
It provides a reproducible multi-model evaluation pipeline with configurable scoring strategies, confidence-gated model recommendations, and a typed Next.js + TypeScript Control Room powered by FastAPI and OpenAPI.

---

## ⚡ 10-Second Summary

A production evaluation system that:
- runs multiple LLMs on identical inputs with optional RAG context
- evaluates outputs using structured lexical, semantic, and groundedness metrics
- applies bounded [0, 1] trade-off-aware scoring strategies
- ranks models, surfaces confidence-gated recommendations (or explicit abstentions), and monitors live drift
- supports dynamic model registration (GET/POST/DELETE /models) and reproducible batch experimentation

## 🧠 Why this exists

LLM outputs are:
- non-deterministic
- difficult to compare objectively
- sensitive to cost/latency trade-offs

This system formalises evaluation into a **repeatable, confidence-gated decision pipeline**.

---

## 🏗️ System Overview

The platform is composed of several layers that interact to provide a comprehensive evaluation and recommendation system for LLM outputs.

The layers include:
- Orchestration Layer: Manages multi-model execution and input distribution.
- Evaluation Layer: Computes structured metrics for model outputs.
- Scoring Layer: Applies trade-off-aware scoring strategies.
- Decision Layer: Generates ranked outputs and confidence-gated recommendations.

## 🖼️ Screenshots

![Control Room Screenshot](docs/control-room.png)
![Compare winner Screenshot](docs/compare-winner.png)
![Recommendation Screenshot](docs/recommend-screenshot.png)

## 🏗️ System Mental Model

The system follows a strict evaluation-to-decision pipeline:

```mermaid
flowchart TD

A[Task Input]
B[Multi-Model Orchestration]
C[LLM Execution Layer]
D[Evaluation Engine]
E[Scoring Strategy Layer]
F[Ranking System]
G[Recommendation Engine]

A --> B --> C --> D --> E --> F --> G
```

## 🧩 Core Architecture

### 1. Orchestration Layer
Executes multiple models against a shared input and optional retrieval context, resolving Hugging Face model IDs and per-token pricing dynamically via the /models registry.

### 2. Evaluation Layer
Computes structured metrics:
- BLEU / ROUGE
- BERTScore
- hallucination, faithfulness and diversity signals
- wall-clock latency and token economics

### 3. Scoring Layer (Trade-off-Aware)
Applies bounded [0, 1] multi-objective utility strategies:
- balanced
- quality
- cost-aware
- latency-aware
- rag

### 4. Decision Layer (Key Abstraction)
Transforms scored outputs into:

- ranked model outputs comparison with winner and tie detection
- confidence-weighted recommendations with explicit abstention gates and failure-mode diagnostics (`LOW_SEPARATION`, `HIGH_VARIANCE`, `INSUFFICIENT_DATA`)
- sliding-window live drift monitoring

## ⚖️ Engineering Trade-offs

**Determinism vs Flexibility**  
Evaluation is structured and contract-driven, while underlying generative metrics remain probabilistic.

**Accuracy vs Cost**  
Higher evaluation fidelity (such as BERTScore) increases compute overhead compared to lightweight lexical signals.

**Interpretability vs Optimality**  
Explicit weighted utility scoring and confidence gates prioritise auditability and safe abstention over opaque black-box routing.

## 📊 What this demonstrates
- multi-model orchestration systems
- evaluation pipeline design
- bounded scoring + ranking architecture
- contract-driven OpenAPI + Next.js control plane design
- experiment reproducibility & live drift monitoring

  
## 🚀 Key Capabilities
- Multi-model execution and side-by-side comparison pipeline (POST /compare)
- Dynamic model registry CRUD (GET, POST, DELETE /models) with JSON persistence and protected defaults
- Strategy-based bounded [0, 1] scoring engine
- Confidence-gated recommendation system with failure-mode analysis (GET /recommend)
- Sliding-window live degradation tracking (GET /leaderboard/live)
- Batch experiment execution and replayability (POST /experiments/experiment)
- Typed Next.js + TypeScript Control Room generated from FastAPI OpenAPI schemas
- Docker + GitHub Actions CI/CD test suite (107+ unit tests)
  
## 📌 Deep Dive

This system is intentionally decomposed into three independent documentation layers:

- **[Case Study](docs/case-study.md)** — Problem framing, trade-offs, and design decisions
- **[Architecture](docs/architecture.md)** — System structure, data flow, and runtime boundaries
- **[Evaluation Spec](docs/evaluation-spec.md)** — Metric definitions, scoring weights, and trade-off logic

## 🖥️ Quick Start

1. Clone the repository:
```bash
git clone https://github.com/NadiaR96/llm-evaluation-platform.git
cd llm-evaluation-platform
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Start the FastAPI server:
```bash
uvicorn backend.main:app --host 0.0.0.0 --port 8001 --reload
```

4. Access the Next.js Control Room:
```bash
cd frontend
npm install
npm run dev
```

5. Open your browser and navigate to `http://localhost:3000` to interact with the platform.