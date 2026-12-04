import type { ReactNode } from "react";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-baseline gap-2">
      <span className="font-display text-2xl leading-none tracking-tight text-coffee">
        Asara
      </span>
      {!compact && (
        <span className="text-[0.6rem] font-bold uppercase tracking-[0.32em] text-mocha">
          Kopi
        </span>
      )}
    </span>
  );
}

export function StatusBadge({
  label,
  tone = "neutral",
}: {
  label: string;
  tone?: string;
}) {
  const tones: Record<string, string> = {
    amber: "bg-amber-100/70 text-amber-900 border-amber-200",
    blue: "bg-sky-100/70 text-sky-900 border-sky-200",
    green: "bg-emerald-100/70 text-emerald-900 border-emerald-200",
    red: "bg-red-100/70 text-red-900 border-red-200",
    neutral: "bg-sand/60 text-coffee border-line",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-[0.68rem] font-semibold tracking-wide ${tones[tone] ?? tones.neutral}`}
    >
      {label}
    </span>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
  children,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: "left" | "center";
  children?: ReactNode;
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h2 className="text-balance text-3xl leading-tight text-ink sm:text-4xl">{title}</h2>
      {description && (
        <p className="mt-4 text-pretty text-[0.95rem] leading-relaxed text-mocha">{description}</p>
      )}
      {children}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-14 text-center">
      <span className="text-3xl">☕</span>
      <h3 className="font-display text-xl text-ink">{title}</h3>
      <p className="max-w-sm text-sm leading-relaxed text-mocha">{description}</p>
      {action}
    </div>
  );
}
