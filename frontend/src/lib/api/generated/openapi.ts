export interface components {
  schemas: {
    RunRequest: {
      input: string;
      model?: string;
      strategy?: string;
      retrieval?: "rag" | "none";
      use_case?: string | null;
      reference?: string | string[] | null;
    };
    CompareRequest: {
      input: string;
      models: string[];
      strategy?: string;
      retrieval?: "rag" | "none";
      use_case?: string | null;
      reference?: string | string[] | null;
    };
    ExperimentRequest: {
      name: string;
      inputs: string[];
      models: string[];
      strategy?: string;
      runs_per_input?: number;
      use_case?: string | null;
    };
    RunResult: {
      output: string;
      model: string;
      retrieval: string;
      latency: number;
      cost: number;
      context_used: boolean;
      rag_context: Record<string, unknown>;
      prompt_tokens?: number;
      output_tokens?: number;
      total_tokens?: number;
      cost_per_1k_tokens?: number;
    };
    EvaluationResult: {
      metrics: Record<string, unknown>;
      score: number;
      strategy: string;
    };
    ComparisonResult: {
      winner?: string | null;
      ranking: string[];
      score_breakdown: Record<string, number>;
      strategy: string;
      tied_winners?: string[];
      selection_reason?: string | null;
    };
    ExecutionResponse: {
      run?: components["schemas"]["RunResult"] | null;
      runs?: Record<string, components["schemas"]["RunResult"]> | null;
      evaluations?: Record<string, components["schemas"]["EvaluationResult"]> | null;
      comparison?: components["schemas"]["ComparisonResult"] | null;
    };
    RecommendationResponse: {
      best_model: string;
      best_score: number;
      recommendation_available: boolean;
      no_recommendation_reason?: string | null;
      gate_status: string;
      gate_threshold: number;
      gate_triggers: string[];
      validity_status: string;
      is_valid: boolean;
      validity_reasons: string[];
      confidence_reasons: string[];
      alternatives: Array<{
        model: string;
        score: number;
        sample_count: number;
        avg_latency: number;
        avg_cost: number;
        score_stddev: number;
        score_delta_from_best: number;
        confidence: number;
        p95_latency: number;
        consistency_above_threshold: number;
        avg_total_tokens: number;
        avg_cost_per_1k_tokens: number;
        avg_quality_per_1k_tokens: number;
      }>;
      justification: string;
      evaluation: {
        system_health: string;
        evaluation_status: string;
        decision: {
          state: string;
          selected_model?: string | null;
          reason?: string | null;
        };
        reliability: { score: number; label: string };
        metrics: {
          score_margin: number;
          score_variance: number;
          sample_count: number;
          p95_latency_s?: number | null;
          consistency_above_threshold?: number | null;
        };
        failure_analysis: {
          modes: string[];
          primary_cause?: string | null;
        };
        alternatives: Array<{
          model: string;
          score: number;
          delta_from_best: number;
          avg_latency_s: number;
          avg_cost_usd: number;
          confidence: number;
        }>;
        score_vector: {
          quality_score: number;
          latency_s: number;
          cost_usd: number;
          variance: number;
          sample_size: number;
        };
        strategy: string;
        use_case: string;
        use_case_matched: boolean;
      };
    };
    LeaderboardResponse: {
      mode: string;
      sort_strategy: string;
      page: number;
      page_size: number;
      total_items: number;
      has_more: boolean;
      next_page?: number | null;
      items: Array<{
        model: string;
        run: components["schemas"]["RunResult"];
        evaluation: components["schemas"]["EvaluationResult"];
        scores_by_strategy: Record<string, number>;
        ranks_by_strategy: Record<string, number>;
        narrative: string;
        trend?: {
          direction?: string;
          delta_score?: number;
          current_avg_score?: number;
          previous_avg_score?: number;
        } | null;
        latest_score?: number | null;
        sample_count?: number;
      }>;
      strategy_rankings: Record<string, components["schemas"]["ComparisonResult"]>;
    };
  };
}

export interface paths {
  "/health": {
    get: {
      responses: {
        200: {
          content: {
            "application/json": {
              status: string;
            };
          };
        };
      };
    };
  };
  "/run-task": {
    post: {
      requestBody: {
        content: {
          "application/json": components["schemas"]["RunRequest"];
        };
      };
      responses: {
        200: {
          content: {
            "application/json": components["schemas"]["ExecutionResponse"];
          };
        };
      };
    };
  };
  "/compare": {
    post: {
      requestBody: {
        content: {
          "application/json": components["schemas"]["CompareRequest"];
        };
      };
      responses: {
        200: {
          content: {
            "application/json": components["schemas"]["ExecutionResponse"];
          };
        };
      };
    };
  };
  "/recommend": {
    get: {
      parameters: {
        query: {
          use_case: string;
          strategy?: string;
          top_n?: number;
          min_samples?: number;
          source?: "live" | "experiment" | "all";
        };
      };
      responses: {
        200: {
          content: {
            "application/json": components["schemas"]["RecommendationResponse"];
          };
        };
      };
    };
  };
  "/leaderboard/live": {
    get: {
      parameters: {
        query: {
          page?: number;
          page_size?: number;
          sort_strategy?: string;
          window_hours?: number;
          min_samples?: number;
          ranking_basis?: "window_avg" | "latest";
        };
      };
      responses: {
        200: {
          content: {
            "application/json": components["schemas"]["LeaderboardResponse"];
          };
        };
      };
    };
  };
  "/experiments/experiment": {
    post: {
      requestBody: {
        content: {
          "application/json": components["schemas"]["ExperimentRequest"];
        };
      };
      responses: {
        200: {
          content: {
            "application/json": {
              name: string;
              summary?: {
                win_counts?: Record<string, number>;
              };
              comparisons?: Array<{
                input: string;
                comparison?: {
                  winner?: string | null;
                  tied_winners?: string[];
                  strategy?: string;
                };
              }>;
              [key: string]: unknown;
            };
          };
        };
      };
    };
  };
}
