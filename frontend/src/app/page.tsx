import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-6">
      <section className="glass p-7">
        <p className="text-sm uppercase tracking-[0.2em] text-[var(--ink-muted)]">Evaluation Console</p>
        <h1 className="mt-3 text-3xl font-semibold">Model Decisions, Backed by Metrics</h1>
        <p className="mt-3 max-w-3xl text-[var(--ink-muted)]">
         Benchmark models across quality, latency, and cost constraints, inspect confidence-gated recommendations, and monitor live drift through a typed OpenAPI control plane.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[
          ["Run Task", "/run-task", "Single model execution with metrics and token economics."],
          ["Compare", "/compare", "Side-by-side model comparisons with winner and trade-off cues."],
          ["Recommendation", "/recommendation", "Decision support with confidence and failure analysis."],
          ["Live Degradation", "/live-degradation", "Time-window trend checks and degradation indicators."],
          ["Experiments", "/experiments", "Batch input runs with aggregated winners."],
          ["Models", "/models", "Add, delete and list available models for evaluation."],
        ].map(([label, href, desc]) => (
          <Link href={href} key={href} className="glass block p-5 transition hover:-translate-y-0.5">
            <h2 className="text-xl font-semibold">{label}</h2>
            <p className="mt-2 text-sm text-[var(--ink-muted)]">{desc}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
