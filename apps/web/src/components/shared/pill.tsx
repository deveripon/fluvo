import type { Tone } from "@plusmcq/contracts";
import { cn } from "@/lib/utils";
import { tone as toneOf } from "@/lib/tone";

/** A small rounded label. Tone carries meaning (status, difficulty), not decoration. */
export function Pill({ children, tone = "neutral", className, solid }: { children: React.ReactNode; tone?: Tone; className?: string; solid?: boolean }) {
  const t = toneOf(tone);
  return <span className={cn("inline-flex h-6 shrink-0 items-center gap-1 rounded-full px-2.5 text-[12px] font-medium whitespace-nowrap [&_svg]:size-3.5", solid ? t.solid : cn(t.soft, t.ink), className)}>{children}</span>;
}
