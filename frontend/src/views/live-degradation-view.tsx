"use client";

import { useMemo, useState } from "react";
import type { components } from "@/lib/api/generated/openapi";
import { getLiveLeaderboard } from "@/lib/api/endpoints";
import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";
import { Table, Td, Th } from "@/components/ui/table";

const strategies = ["balanced", "quality", "cost_aware", "latency_aware", "rag"];
type RankingBasis = "window_avg" | "latest";

type LeaderboardResponse = components["schemas"]["LeaderboardResponse"];

export function LiveDegradationView() {
  const [sortStrategy, setSortStrategy] = useState("balanced");
  const [windowHours, setWindowHours] = useState(24);
  const [minSamples, setMinSamples] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [rankingBasis, setRankingBasis] = useState<RankingBasis>("window_avg");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<LeaderboardResponse | null>(null);

  const onSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = await getLiveLeaderboard({
        page: 1,
        page_size: pageSize,
        sort_strategy: sortStrategy,
        window_hours: windowHours,
        min_samples: minSamples,
        ranking_basis: rankingBasis,
      });
      setResult(data);
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Unable to fetch live leaderboard.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

   const rows = useMemo(() => result?.items ?? [], [result]);
   const degradedCount = useMemo(
    () =>
      rows.filter((item) => {
        const direction = typeof item.trend?.direction === "string" ? item.trend.direction : "flat";
        const delta = typeof item.trend?.delta_score === "number" ? item.trend.delta_score : 0;
        return direction === "down" || delta < -0.01;
      }).length,
    [rows],
  );


  return (
    <div className="space-y-5">
      <Card
        title="Live Degradation"
        subtitle="Windowed live leaderboard view using GET /leaderboard/live with typed query params."
      >
        <form className="grid gap-4" onSubmit={onSubmit}>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <label className="grid gap-1">
              <span className="text-sm font-medium">Sort Strategy</span>
              <select
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
                value={sortStrategy}
                onChange={(event) => setSortStrategy(event.target.value)}
              >
                {strategies.map((item) => (
                  <option value={item} key={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1">
              <span className="text-sm font-medium">Window Hours</span>
              <input
                type="number"
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
                value={windowHours}
                min={1}
                onChange={(event) => setWindowHours(Number(event.target.value))}
              />
            </label>
            <label className="grid gap-1">
              <span className="text-sm font-medium">Min Samples</span>
              <input
                type="number"
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
                value={minSamples}
                min={1}
                onChange={(event) => setMinSamples(Number(event.target.value))}
              />
            </label>
            <label className="grid gap-1">
              <span className="text-sm font-medium">Page Size</span>
              <input
                type="number"
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
                value={pageSize}
                min={1}
                max={100}
                onChange={(event) => setPageSize(Number(event.target.value))}
              />
            </label>
            <label className="grid gap-1">
              <span className="text-sm font-medium">Ranking Basis</span>
              <select
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
                value={rankingBasis}
                onChange={(event) => setRankingBasis(event.target.value as RankingBasis)}
              >
                <option value="window_avg">window_avg</option>
                <option value="latest">latest</option>
              </select>
            </label>
          </div>

          <button type="submit" disabled={loading} className="w-fit rounded-lg bg-[var(--ink)] px-4 py-2 font-semibold text-white disabled:opacity-50">
            {loading ? "Loading..." : "Load Live Leaderboard"}
          </button>
          {error && <p className="rounded-lg bg-[var(--risk)]/10 p-2 text-sm text-[var(--risk)]">{error}</p>}
        </form>
      </Card>

            {result && (
        <Card title="Trend Table" subtitle="Models with downtrend or sharp negative delta are highlighted as degradation risk.">
          <div className="mb-4 flex flex-wrap gap-2">
            <StatusPill label={`Total ${result.total_items}`} />
            <StatusPill tone={degradedCount > 0 ? "risk" : "quality"} label={`Degraded ${degradedCount}`} />
          </div>

          <Table>
            <thead>
              <tr>
                <Th>Model</Th>
                <Th>Score</Th>
                <Th>Latest</Th>
                <Th>Samples</Th>
                <Th>Trend</Th>
                <Th>Delta</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((entry) => {
                const direction = typeof entry.trend?.direction === "string" ? entry.trend.direction : "flat";
                const delta = typeof entry.trend?.delta_score === "number" ? entry.trend.delta_score : 0;
                const degraded = direction === "down" || delta < -0.01;
                return (
                  <tr key={entry.model} className={degraded ? "bg-[var(--risk)]/8" : undefined}>
                    <Td className="font-semibold">{entry.model}</Td>
                    <Td className="text-[var(--quality)]">{entry.evaluation.score.toFixed(4)}</Td>
                    <Td>{(entry.latest_score ?? entry.evaluation.score).toFixed(4)}</Td>
                    <Td>{entry.sample_count ?? 0}</Td>
                    <Td>{direction}</Td>
                    <Td className={delta < 0 ? "text-[var(--risk)]" : "text-[var(--quality)]"}>{delta.toFixed(4)}</Td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Card>
      )}
    </div>
  );
}
