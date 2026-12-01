import { cn } from "@/lib/utils";

/** A dashboard figure: label above, number, and one line of context. */
export function Kpi({ label, value, sub, tone, className, children }: { label: React.ReactNode; value: React.ReactNode; sub?: React.ReactNode; tone?: "good" | "warn" | "bad"; className?: string; children?: React.ReactNode }) {
  return (
    <div className={cn("rounded-2xl bg-card p-4 ring-1 ring-border", className)}>
      <p className="text-[13px] text-muted-foreground">{label}</p>
      <p className="num display-tight mt-1 text-[1.9rem] leading-none font-semibold">{value}</p>
      {sub && <p className={cn("num mt-1.5 text-[12.5px]", tone === "good" ? "text-primary" : tone === "warn" ? "text-marigold-ink" : tone === "bad" ? "text-coral" : "text-muted-foreground")}>{sub}</p>}
      {children}
    </div>
  );
}
