import type { components } from "@/lib/api/generated/openapi";
import { apiClient, assertApiData } from "@/lib/api/client";

type RunPayload = components["schemas"]["RunRequest"];
type ComparePayload = components["schemas"]["CompareRequest"];
type ExperimentPayload = components["schemas"]["ExperimentRequest"];

type RecommendationQuery = {
  use_case: string;
  strategy: string;
  top_n: number;
  min_samples: number;
  source: "live" | "experiment" | "all";
};

type LiveQuery = {
  page: number;
  page_size: number;
  sort_strategy: string;
  window_hours: number;
  min_samples: number;
  ranking_basis: "window_avg" | "latest";
};

export async function runTask(payload: RunPayload) {
  const { data, error } = await apiClient.POST("/run-task", { body: payload });
  return assertApiData(data, error, "Run task request failed.");
}

export async function compareModels(payload: ComparePayload) {
  const { data, error } = await apiClient.POST("/compare", { body: payload });
  return assertApiData(data, error, "Compare request failed.");
}

export async function getRecommendation(query: RecommendationQuery) {
  const { data, error } = await apiClient.GET("/recommend", { params: { query } });
  return assertApiData(data, error, "Recommendation request failed.");
}

export async function getLiveLeaderboard(query: LiveQuery) {
  const { data, error } = await apiClient.GET("/leaderboard/live", { params: { query } });
  return assertApiData(data, error, "Live leaderboard request failed.");
}

export async function runExperiment(payload: ExperimentPayload) {
  const { data, error } = await apiClient.POST("/experiments/experiment", { body: payload });
  return assertApiData(data, error, "Experiment request failed.");
}
