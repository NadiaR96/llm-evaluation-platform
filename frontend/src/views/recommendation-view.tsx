"use client";

import { useMemo, useState } from "react";
import type { components } from "@/lib/api/generated/openapi";
import { getRecommendation } from "@/lib/api/endpoints";
import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";
import { Table, Td, Th } from "@/components/ui/table";

const strategies = ["balanced", "quality", "cost_aware", "latency_aware", "rag"];
type SourceType = "all" | "live" | "experiment";

type RecommendationResponse = components["schemas"]["RecommendationResponse"];

function confidenceTone(value: number): "quality" | "risk" {
  return value >= 0.6 ? "quality" : "risk";
}

export function RecommendationView() {
  const [useCase, setUseCase] = useState("summarisation");
  const [strategy, setStrategy] = useState("balanced");
  const [source, setSource] = useState<SourceType>("all");
  const [topN, setTopN] = useState(3);
  const [minSamples, setMinSamples] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RecommendationResponse | null>(null);

  const onSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = await getRecommendation({
        use_case: useCase,
        strategy,
        source,
        top_n: topN,
        min_samples: minSamples,
      });
      setResult(data);
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Unable to fetch recommendation.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const alternatives = useMemo(() => result?.alternatives ?? [], [result]);

  return (
    <div className="space-y-5">
      <Card
        title="Recommendation"
        subtitle="Trust and validity view using GET /recommend typed from the OpenAPI contract."
      >
        <form className="grid gap-4" onSubmit={onSubmit}>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <label className="grid gap-1 md:col-span-2">
              <span className="text-sm font-medium">Use Case</span>
              <input
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
                value={useCase}
                onChange={(event) => setUseCase(event.target.value)}
                required
              />
            </label>
            <label className="grid gap-1">
              <span className="text-sm font-medium">Strategy</span>
              <select
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
                value={strategy}
                onChange={(event) => setStrategy(event.target.value)}
              >
                {strategies.map((item) => (
                  <option value={item} key={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1">
              <span className="text-sm font-medium">Source</span>
              <select
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
                value={source}
                onChange={(event) => setSource(event.target.value as SourceType)}
              >
                <option value="all">all</option>
                <option value="live">live</option>
                <option value="experiment">experiment</option>
              </select>
            </label>
            <label className="grid gap-1">
              <span className="text-sm font-medium">Top N</span>
              <input
                type="number"
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
                value={topN}
                min={1}
                max={20}
                onChange={(event) => setTopN(Number(event.target.value))}
              />
            </label>
          </div>

          <label className="grid max-w-xs gap-1">
            <span className="text-sm font-medium">Minimum Samples</span>
            <input
              type="number"
              className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
              value={minSamples}
              min={1}
              onChange={(event) => setMinSamples(Number(event.target.value))}
            />
          </label>

          <button
            type="submit"
            disabled={loading || !useCase.trim()}
            className="w-fit rounded-lg bg-[var(--ink)] px-4 py-2 font-semibold text-white disabled:opacity-50"
          >
            {loading ? "Loading..." : "Get Recommendation"}
          </button>
          {error && <p className="rounded-lg bg-[var(--risk)]/10 p-2 text-sm text-[var(--risk)]">{error}</p>}
        </form>
      </Card>

      {result && (
        <>
          <Card title="Decision Summary">
            <div className="flex flex-wrap gap-2">
              <StatusPill label={`Best ${result.best_model}`} tone="quality" />
              <StatusPill label={`Score ${result.best_score.toFixed(4)}`} tone="quality" />
              <StatusPill label={`Gate ${result.gate_status}`} tone={result.recommendation_available ? "quality" : "risk"} />
              <StatusPill
                label={`Reliability ${result.evaluation.reliability.label} (${result.evaluation.reliability.score.toFixed(2)})`}
                tone={confidenceTone(result.evaluation.reliability.score)}
              />
              <StatusPill label={`Validity ${result.validity_status}`} tone={result.is_valid ? "quality" : "risk"} />
            </div>
            <p className="mt-3 text-sm text-[var(--ink-muted)]">{result.justification}</p>
          </Card>

          <Card title="Alternatives" subtitle="Sorted by backend score output.">
            <Table>
              <thead>
                <tr>
                  <Th>Model</Th>
                  <Th>Score</Th>
                  <Th>Delta</Th>
                  <Th>Latency</Th>
                  <Th>Cost</Th>
                  <Th>Confidence</Th>
                </tr>
              </thead>
              <tbody>
                {alternatives.map((item) => (
                  <tr key={item.model}>
                    <Td className="font-semibold">{item.model}</Td>
                    <Td className="text-[var(--quality)]">{item.score.toFixed(4)}</Td>
                    <Td>{item.score_delta_from_best.toFixed(4)}</Td>
                    <Td className="text-[var(--speed)]">{item.avg_latency.toFixed(3)}s</Td>
                    <Td className="text-[var(--cost)]">${item.avg_cost.toFixed(6)}</Td>
                    <Td>{item.confidence.toFixed(2)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>

          <Card title="Failure Analysis">
            <div className="flex flex-wrap gap-2">
              {result.evaluation.failure_analysis.modes.length === 0 && <StatusPill label="No failure modes reported" />}
              {result.evaluation.failure_analysis.modes.map((mode) => (
                <StatusPill key={mode} label={mode} tone="risk" />
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
