import { cn } from "@/lib/utils";

/** A circular progress ring. Value is 0–1. */
export function ProgressRing({ value, size = 56, stroke = 6, className, trackClassName, barClassName, children }: { value: number; size?: number; stroke?: number; className?: string; trackClassName?: string; barClassName?: string; children?: React.ReactNode }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  return (
    <span className={cn("relative inline-grid shrink-0 place-items-center", className)} style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90" aria-hidden>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className={cn("stroke-muted", trackClassName)} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - v)}
          className={cn("stroke-primary transition-[stroke-dashoffset] duration-700 ease-out", barClassName)}
        />
      </svg>
      {children && <span className="absolute inset-0 grid place-items-center">{children}</span>}
    </span>
  );
}

/** A thin horizontal meter. */
export function Meter({ value, className, barClassName, label }: { value: number; className?: string; barClassName?: string; label?: string }) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <span {...(label ? { role: "meter", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(v * 100), "aria-label": label } : { "aria-hidden": true })} className={cn("block h-1.5 w-full overflow-hidden rounded-full bg-muted", className)}>
      <span className={cn("block h-full rounded-full bg-primary transition-[width] duration-700 ease-out", barClassName)} style={{ width: `${v * 100}%` }} />
    </span>
  );
}
