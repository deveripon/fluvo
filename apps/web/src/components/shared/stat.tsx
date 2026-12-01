import { cn } from "@/lib/utils";

/** A number with its label underneath. The number is the point; the label explains it. */
export function Stat({ value, label, className, tone }: { value: React.ReactNode; label: React.ReactNode; className?: string; tone?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className={cn("num display-tight text-2xl leading-none font-semibold", tone)}>{value}</p>
      <p className="mt-1.5 text-[13px] leading-tight text-muted-foreground">{label}</p>
    </div>
  );
}
