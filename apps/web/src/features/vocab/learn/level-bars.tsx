import { cn } from "@/lib/utils";

const STEPS = [1, 2, 3, 4, 5];

/** Five small bars filled up to the word's memory level (0 = new). Coral when the word is hard. */
export function LevelBars({ level, hard, label, className }: { level: number; hard?: boolean; label: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-end gap-[3px]", className)} role="img" aria-label={label}>
      {STEPS.map((step) => (
        <span key={step} className={cn("w-[5px] rounded-full", step <= level ? (hard ? "bg-coral" : "bg-primary") : "bg-muted")} style={{ height: 6 + step * 2 }} />
      ))}
    </span>
  );
}
