import type { MasteryLevel } from "@plusmcq/contracts";
import { cn } from "@/lib/utils";

export const MASTERY_STEPS: MasteryLevel[] = ["attempted", "familiar", "proficient", "mastered"];
export const MASTERY_LABEL: Record<MasteryLevel, { bn: string; en: string }> = {
  "not-started": { bn: "শুরু হয়নি", en: "Not started" },
  attempted: { bn: "চেষ্টা করেছ", en: "Attempted" },
  familiar: { bn: "পরিচিত", en: "Familiar" },
  proficient: { bn: "দক্ষ", en: "Proficient" },
  mastered: { bn: "আয়ত্ত", en: "Mastered" },
};

const FILL: Record<MasteryLevel, string> = {
  "not-started": "bg-muted",
  attempted: "bg-marigold",
  familiar: "bg-lagoon",
  proficient: "bg-primary/70",
  mastered: "bg-primary",
};

/** Four steps from attempted to mastered (ADR-009). Filled up to the current level. */
export function MasteryMeter({ level, className, label }: { level: MasteryLevel; className?: string; label?: string }) {
  const reached = level === "not-started" ? 0 : MASTERY_STEPS.indexOf(level) + 1;
  return (
    <span className={cn("inline-flex gap-[3px]", className)} role="img" aria-label={label}>
      {MASTERY_STEPS.map((step, i) => (
        <span key={step} className={cn("h-1.5 w-3.5 rounded-full", i < reached ? FILL[level] : "bg-muted")} />
      ))}
    </span>
  );
}

/** A small round marker for a mastery level, used on topic rows. */
export function MasteryDot({ level, className }: { level: MasteryLevel; className?: string }) {
  return (
    <span
      className={cn(
        "inline-block size-3 shrink-0 rounded-full",
        level === "not-started" ? "border-[1.5px] border-foreground/25" : FILL[level],
        level === "mastered" && "ring-2 ring-primary/25",
        className,
      )}
      aria-hidden
    />
  );
}
