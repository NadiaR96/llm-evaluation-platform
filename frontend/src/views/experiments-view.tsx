"use client";

import { useMemo, useState } from "react";
import { runExperiment } from "@/lib/api/endpoints";
import { Card } from "@/components/ui/card";
import { Table, Td, Th } from "@/components/ui/table";

const strategies = ["balanced", "quality", "cost_aware", "latency_aware", "rag"];

type ExperimentResult = {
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

export function ExperimentsView() {
  const [name, setName] = useState("demo-experiment");
  const [modelsText, setModelsText] = useState("small,default,quality");
  const [inputsText, setInputsText] = useState("Summarize RAG in two lines.\nExplain when to use a latency-aware scorer.");
  const [strategy, setStrategy] = useState("balanced");
  const [runsPerInput, setRunsPerInput] = useState(1);
  const [useCase, setUseCase] = useState("summarisation");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExperimentResult | null>(null);

  const models = useMemo(
    () => modelsText.split(",").map((item) => item.trim()).filter(Boolean),
    [modelsText],
  );
  const inputs = useMemo(
    () => inputsText.split("\n").map((item) => item.trim()).filter(Boolean),
    [inputsText],
  );

  const onSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = await runExperiment({
        name,
        models,
        inputs,
        strategy,
        runs_per_input: runsPerInput,
        use_case: useCase || null,
      });
      setResult(data as ExperimentResult);
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Unable to run experiment.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const winCounts = result?.summary?.win_counts ?? {};
  const comparisonRows = result?.comparisons ?? [];

  return (
    <div className="space-y-5">
      <Card
        title="Experiments"
        subtitle="Batch execution view using POST /experiments/experiment typed from the contract."
      >
        <form className="grid gap-4" onSubmit={onSubmit}>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <label className="grid gap-1">
              <span className="text-sm font-medium">Experiment Name</span>
              <input
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
                value={name}
                onChange={(event) => setName(event.target.value)}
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
              <span className="text-sm font-medium">Runs per Input</span>
              <input
                type="number"
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
                min={1}
                value={runsPerInput}
                onChange={(event) => setRunsPerInput(Number(event.target.value))}
              />
            </label>
          </div>

          <label className="grid gap-1">
            <span className="text-sm font-medium">Models (comma separated)</span>
            <input
              className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
              value={modelsText}
              onChange={(event) => setModelsText(event.target.value)}
              required
            />
          </label>

          <label className="grid gap-1">
            <span className="text-sm font-medium">Use Case</span>
            <input
              className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
              value={useCase}
              onChange={(event) => setUseCase(event.target.value)}
            />
          </label>

          <label className="grid gap-1">
            <span className="text-sm font-medium">Inputs (one per line)</span>
            <textarea
              className="min-h-28 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-3"
              value={inputsText}
              onChange={(event) => setInputsText(event.target.value)}
              required
            />
          </label>

          <button
            type="submit"
            disabled={loading || models.length < 1 || inputs.length < 1}
            className="w-fit rounded-lg bg-[var(--ink)] px-4 py-2 font-semibold text-white disabled:opacity-50"
          >
            {loading ? "Running..." : "Run Experiment"}
          </button>
          {error && <p className="rounded-lg bg-[var(--risk)]/10 p-2 text-sm text-[var(--risk)]">{error}</p>}
        </form>
      </Card>

      {result && (
        <>
          <Card title="Win Counts">
            <Table>
              <thead>
                <tr>
                  <Th>Model</Th>
                  <Th>Wins</Th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(winCounts).map(([model, wins]) => (
                  <tr key={model}>
                    <Td className="font-semibold">{model}</Td>
                    <Td>{wins}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>

          <Card title="Per Input Outcome">
            <Table>
              <thead>
                <tr>
                  <Th>Input</Th>
                  <Th>Winner</Th>
                  <Th>Ties</Th>
                  <Th>Strategy</Th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row, index) => (
                  <tr key={`${row.input}-${index}`}>
                    <Td>{row.input}</Td>
                    <Td>{row.comparison?.winner ?? "-"}</Td>
                    <Td>{row.comparison?.tied_winners?.join(", ") ?? "-"}</Td>
                    <Td>{row.comparison?.strategy ?? "-"}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        </>
      )}
    </div>
  );
}
