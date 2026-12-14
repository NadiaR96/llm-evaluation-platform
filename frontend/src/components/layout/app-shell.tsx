"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", label: "Overview" },
  { href: "/run-task", label: "Run Task" },
  { href: "/compare", label: "Compare" },
  { href: "/recommendation", label: "Recommendation" },
  { href: "/live-degradation", label: "Live Degradation" },
  { href: "/experiments", label: "Experiments" },
  { href: "/models", label: "Models" },
];

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: Readonly<AppShellProps>) {
  const pathname = usePathname();

  return (
    <div className="mx-auto grid min-h-screen w-full max-w-[1500px] grid-cols-1 gap-4 p-4 lg:grid-cols-[270px_1fr]">
      <aside className="glass sticky top-4 h-fit p-5 lg:max-h-[calc(100vh-2rem)] lg:overflow-auto">
        <p className="text-xs uppercase tracking-[0.3em] text-[var(--ink-muted)]">LLM Evaluation</p>
        <h1 className="mt-2 text-2xl font-semibold leading-tight">Control Room</h1>
        <p className="mt-2 text-sm text-[var(--ink-muted)]">Contract-driven endpoint views built from backend OpenAPI definitions.</p>

        <nav className="mt-5 space-y-2">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "block rounded-lg px-3 py-2 text-sm font-medium transition",
                  active
                    ? "bg-[var(--ink)] !text-white"
                    : "bg-[var(--surface)] text-[var(--ink)] hover:bg-[var(--surface-soft)]",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-6 grid gap-2 text-xs text-[var(--ink-muted)]">
          <p><span className="font-semibold text-[var(--quality)]">Quality</span> reflects metric score strength.</p>
          <p><span className="font-semibold text-[var(--speed)]">Speed</span> indicates latency impact.</p>
          <p><span className="font-semibold text-[var(--cost)]">Cost</span> tracks spend pressure.</p>
          <p><span className="font-semibold text-[var(--risk)]">Risk</span> surfaces weak confidence states.</p>
        </div>
      </aside>

      <main className="py-1">{children}</main>
    </div>
  );
}
