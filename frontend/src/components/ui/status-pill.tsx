import { cn } from "@/lib/utils";

type Tone = "quality" | "speed" | "cost" | "risk" | "neutral";

const toneClasses: Record<Tone, string> = {
  quality: "bg-[var(--quality)] text-white",
  speed: "bg-[var(--speed)] text-white",
  cost: "bg-[var(--cost)] text-white",
  risk: "bg-[var(--risk)] text-white",
  neutral: "bg-[var(--surface-soft)] text-[var(--ink)]",
};

type StatusPillProps = {
  label: string;
  tone?: Tone;
  className?: string;
};

export function StatusPill({ label, tone = "neutral", className }: StatusPillProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold tracking-wide",
        toneClasses[tone],
        className,
      )}
    >
      {label}
    </span>
  );
}
