import { cn } from "@/lib/utils";

type CardProps = {
  title?: string;
  subtitle?: string;
  className?: string;
  children: React.ReactNode;
};

export function Card({ title, subtitle, className, children }: CardProps) {
  return (
    <section className={cn("glass p-5", className)}>
      {(title || subtitle) && (
        <header className="mb-4">
          {title && <h2 className="text-xl font-semibold">{title}</h2>}
          {subtitle && <p className="text-sm text-[var(--ink-muted)]">{subtitle}</p>}
        </header>
      )}
      {children}
    </section>
  );
}
