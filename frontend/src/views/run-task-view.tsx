"use client";

import { useState } from "react";
import type { components } from "@/lib/api/generated/openapi";
import { runTask } from "@/lib/api/endpoints";
import { Card } from "@/components/ui/card";
import { StatusPill } from "@/components/ui/status-pill";

type ExecutionResponse = components["schemas"]["ExecutionResponse"];

const strategies = ["balanced", "quality", "cost_aware", "latency_aware", "rag"];

export function RunTaskView() {
  const [prompt, setPrompt] = useState("Explain retrieval augmented generation in two sentences.");
  const [model, setModel] = useState("small");
  const [strategy, setStrategy] = useState("balanced");
  const [retrieval, setRetrieval] = useState<"rag" | "none">("rag");
  const [useCase, setUseCase] = useState("summarisation");
  const [referenceMode, setReferenceMode] = useState<"single" | "multi">("single");
  const [referenceText, setReferenceText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ExecutionResponse | null>(null);

  const onSubmit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const references = referenceText
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean);

    let referenceValue: string | string[] | null = null;
    if (references.length > 0) {
      referenceValue = referenceMode === "single" ? references[0] : references;
    }

    try {
      const data = await runTask({
        input: prompt,
        model,
        strategy,
        retrieval,
        use_case: useCase || null,
        reference: referenceValue,
      });
      setResult(data);
    } catch (requestError) {
      const message = requestError instanceof Error ? requestError.message : "Unable to run task.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const score = result?.evaluations?.single?.score;
  const run = result?.run;

  return (
    <div className="space-y-5">
      <Card
        title="Run Task"
        subtitle="Single-model execution view using POST /run-task with OpenAPI-typed payloads."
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

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <label className="grid gap-1">
              <span className="text-sm font-medium">Model</span>
              <input
                className="rounded-lg border border-[var(--line)] bg-[var(--surface)] p-2"
                value={model}
                onChange={(event) => setModel(event.target.value)}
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

          <div className="grid gap-2 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-medium">Reference Mode</span>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  checked={referenceMode === "single"}
                  onChange={() => setReferenceMode("single")}
                />
                Single
              </label>
              <label className="inline-flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  checked={referenceMode === "multi"}
                  onChange={() => setReferenceMode("multi")}
                />
                Multi-line
              </label>
            </div>
            <textarea
              className="min-h-24 rounded-lg border border-[var(--line)] bg-[var(--surface)] p-3"
              value={referenceText}
              onChange={(event) => setReferenceText(event.target.value)}
              placeholder={referenceMode === "single" ? "Optional reference text" : "One reference per line"}
            />
          </div>

          <button
            type="submit"
            disabled={loading || !prompt.trim() || !model.trim()}
            className="w-fit rounded-lg bg-[var(--ink)] px-4 py-2 font-semibold text-white disabled:opacity-50"
          >
            {loading ? "Running..." : "Run Task"}
          </button>
          {error && <p className="rounded-lg bg-[var(--risk)]/10 p-2 text-sm text-[var(--risk)]">{error}</p>}
        </form>
      </Card>

      {result && (
        <Card title="Result" subtitle="Output and computed metrics from the execution response.">
          <div className="mb-4 flex flex-wrap gap-2">
            <StatusPill label={`Model: ${run?.model ?? "-"}`} />
            {typeof score === "number" && <StatusPill tone="quality" label={`Score ${score.toFixed(4)}`} />}
            {typeof run?.latency === "number" && <StatusPill tone="speed" label={`Latency ${run.latency.toFixed(3)}s`} />}
            {typeof run?.cost === "number" && <StatusPill tone="cost" label={`Cost $${run.cost.toFixed(6)}`} />}
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <pre className="max-h-96 overflow-auto rounded-lg bg-[var(--surface-soft)] p-3 text-xs whitespace-pre-wrap">
              {run?.output ?? "No output returned."}
            </pre>
            <pre className="max-h-96 overflow-auto rounded-lg bg-[var(--surface-soft)] p-3 text-xs">
              {JSON.stringify(result.evaluations?.single?.metrics ?? {}, null, 2)}
            </pre>
          </div>
        </Card>
      )}
    </div>
  );
}
