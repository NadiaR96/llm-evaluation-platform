"use client";

import { useMemo, useState } from "react";
import type { components } from "@/lib/api/generated/openapi";
import { compareModels } from "@/lib/api/endpoints";
import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";
import { Table, Td, Th } from "@/components/ui/table";

const strategies = ["balanced", "quality", "cost_aware", "latency_aware", "rag"];

type ExecutionResponse = components["schemas"]["ExecutionResponse"];

export function CompareView() {
  const [prompt, setPrompt] = useState("Explain retrieval augmented generation in one paragraph.");
  const [modelsText, setModelsText] = useState("small,default,quality");
  const [strategy, setStrategy] = useState("balanced");
  const [retrieval, setRetrieval] = useState<"rag" | "none">("rag");
  const [useCase, setUseCase] = useState("summarisation");
  const [reference, setReference] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExecutionResponse | null>(null);

  const models = useMemo(
    () => modelsText.split(",").map((item) => item.trim()).filter(Boolean),
    [modelsText],
  );

  const onSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = await compareModels({
        input: prompt,
        models,
        strategy,
        retrieval,
        use_case: useCase || null,
        reference: reference || null,
      });
      setResult(data);
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Unable to compare models.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const rows = Object.entries(result?.runs ?? {}).map(([model, run]) => {
    const evaluation = result?.evaluations?.[model];
    return {
      model,
      score: evaluation?.score ?? 0,
      latency: run.latency,
      cost: run.cost,
      output: run.output,
    };
  });

  return (
    <div className="space-y-5">
      <Card
        title="Compare Models"
        subtitle="Endpoint-aligned view using POST /compare with typed request and response contracts."
      >
        <form className="grid gap-4" onSubmit={onSubmit}>
          <label className="grid gap-1">
            <span className="text-sm font-medium">Prompt</span>
            <textarea
              className="min-h-28 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-3"
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              required
            />
          </label>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            <label className="grid gap-1 md:col-span-2">
              <span className="text-sm font-medium">Models (comma separated)</span>
              <input
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
                value={modelsText}
                onChange={(event) => setModelsText(event.target.value)}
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
              <span className="text-sm font-medium">Retrieval</span>
              <select
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
                value={retrieval}
                onChange={(event) => setRetrieval(event.target.value as "rag" | "none")}
              >
                <option value="rag">rag</option>
                <option value="none">none</option>
              </select>
            </label>
            <label className="grid gap-1">
              <span className="text-sm font-medium">Use Case</span>
              <input
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
                value={useCase}
                onChange={(event) => setUseCase(event.target.value)}
              />
            </label>
          </div>

          <label className="grid gap-1">
            <span className="text-sm font-medium">Reference (optional)</span>
            <textarea
              className="min-h-20 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-3"
              value={reference}
              onChange={(event) => setReference(event.target.value)}
            />
          </label>

          <button
            type="submit"
            disabled={loading || !prompt.trim() || models.length < 1}
            className="w-fit rounded-lg bg-[var(--ink)] px-4 py-2 font-semibold text-white disabled:opacity-50"
          >
            {loading ? "Comparing..." : "Run Compare"}
          </button>
          {error && <p className="rounded-lg bg-[var(--risk)]/10 p-2 text-sm text-[var(--risk)]">{error}</p>}
        </form>
      </Card>

      {result && (
        <Card title="Comparison Result" subtitle="Color coding highlights the strongest trade-off dimensions.">
          <div className="mb-4 flex flex-wrap gap-2">
            <StatusPill label={`Strategy ${result.comparison?.strategy ?? strategy}`} />
            {result.comparison?.winner && <StatusPill tone="quality" label={`Winner ${result.comparison.winner}`} />}
            {(result.comparison?.tied_winners?.length ?? 0) > 0 && (
              <StatusPill tone="risk" label={`Tie ${result.comparison?.tied_winners?.join(", ")}`} />
            )}
          </div>

          <Table>
            <thead>
              <tr>
                <Th>Model</Th>
                <Th>Score</Th>
                <Th>Latency</Th>
                <Th>Cost</Th>
                <Th>Output</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const isWinner = row.model === result.comparison?.winner;
                return (
                  <tr key={row.model} className={isWinner ? "bg-[var(--quality)]/10" : undefined}>
                    <Td>
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{row.model}</span>
                        {isWinner && <StatusPill tone="quality" label="WINNER" />}
                      </div>
                    </Td>
                    <Td className="text-[var(--quality)]">{row.score.toFixed(4)}</Td>
                    <Td className="text-[var(--speed)]">{row.latency.toFixed(3)}s</Td>
                    <Td className="text-[var(--cost)]">${row.cost.toFixed(6)}</Td>
                    <Td>
                      <p className="line-clamp-3 max-w-xl">{row.output}</p>
                    </Td>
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
