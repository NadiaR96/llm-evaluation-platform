
# Architecture Overview

## 🏗️ System Design

The platform is built as a modular pipeline for LLM evaluation and comparison.

```mermaid
flowchart TD
  UI[Next.js + TypeScript Control Room]
  API[FastAPI OpenAPI Layer]
  Input[Input Task]

  subgraph Orchestration
    O[Orchestrator]
    RReg[Dynamic Model Registry]
    M[Model Execution & RAG]
  end

  subgraph Evaluation
    E[Metrics Engine & Normaliser]
    S[Bounded Scoring Strategies]
  end

  subgraph Output
    L[Leaderboards & Drift Monitor]
    R[Recommendation Engine]
  end

  UI --> API --> Input --> O
  O --> RReg
  O --> M --> E --> S --> L --> R
```

## 🧩 Core Components
**Control Room UI (`frontend/`)**
- Next.js App Router + TypeScript interface
- Contract-driven API client generated from FastAPI OpenAPI definitions
- Dedicated views for single runs, multi-model comparison, recommendations, live drift, batch experiments, and dynamic model management

**Orchestrator & Model Registry (`backend/orchestrator/`, `backend/models/`)**
- Resolves registered Hugging Face model IDs and per-token pricing dynamically via GET / POST / DELETE /models
- Coordinates optional RAG retrieval and prompt assembly
- Executes multi-model runs and records wall-clock latency, token counts, and cost telemetry

**Evaluation Layer (`backend/metrics/`, `backend/evaluators/`)**
- Computes lexical similarity (BLEU, ROUGE) and semantic similarity (BERTScore)
- Estimates groundedness (faithfulness, hallucination, diversity)
- Normalises raw metrics onto comparable [0, 1] utility dimensions (quality_norm, latency_norm, cost_norm)

- **Scoring System (`backend/scoring/`)**
- Applies bounded [0, 1] multi-objective utility strategies (balanced, quality, cost_aware, latency_aware, rag)

**Recommendation Engine (`backend/recommender/`)**
- Produces best-model selections, ranked alternatives, and reliability scores
- Enforces confidence and sample-volume abstention gates with explicit failure-mode diagnostics

## 📊 Data Flow
 1. Task and constraints submitted via Control Room UI or FastAPI endpoint
 2. Orchestrator resolves dynamic model configurations and executes models
 3. Metrics engine computes raw signals and normalises utility dimensions
 4. Selected strategy computes bounded [0, 1] composite scores
 5. Comparator, leaderboard, and recommendation engine produce ranked decisions and telemetry logs

## ⚖️ Design Principles
- modularity over monoliths
- explicit trade-offs over hidden logic
- reproducibility over ad-hoc evaluation
- contract-driven boundaries over tight coupling
