"use client";

import { cn } from "@/lib/utils";
import { optionLabel } from "@/lib/format";
import { useFormat } from "@/components/providers/prefs-provider";

export interface OmrRow {
  id: string;
  choice: number | null;
  flagged?: boolean;
  /** After submission: which option was right. */
  answer?: number;
}

/**
 * The answer-sheet view (MTS-04): numbered rows of four small bubbles, like the printed OMR.
 * Tapping a row number jumps to that question.
 */
export function OmrGrid({ rows, current, version, onJump, className }: { rows: OmrRow[]; current?: number; version: "bn" | "en"; onJump?: (index: number) => void; className?: string }) {
  const fmt = useFormat();
  return (
    <div className={cn("grid grid-cols-1 gap-x-6 gap-y-1 sm:grid-cols-2", className)} role="list">
      {rows.map((row, i) => (
        <button
          key={row.id}
          type="button"
          role="listitem"
          onClick={() => onJump?.(i)}
          className={cn(
            "flex items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-muted",
            current === i && "bg-brand-soft",
          )}
          aria-label={`${fmt.num(i + 1)}`}
        >
          <span className={cn("num w-6 text-right text-sm text-muted-foreground", row.flagged && "text-marigold-ink font-semibold")}>{fmt.num(i + 1)}</span>
          <span className="flex gap-1.5">
            {[0, 1, 2, 3].map((o) => {
              const chosen = row.choice === o;
              const isAnswer = row.answer === o;
              return (
                <span
                  key={o}
                  className={cn(
                    "grid size-6 place-items-center rounded-full border text-[10px] font-semibold",
                    !chosen && !isAnswer && "border-foreground/25 text-foreground/50",
                    chosen && row.answer === undefined && "border-graphite bg-graphite text-background",
                    chosen && row.answer !== undefined && isAnswer && "border-primary bg-primary text-primary-foreground",
                    chosen && row.answer !== undefined && !isAnswer && "border-coral bg-coral text-white",
                    !chosen && isAnswer && "border-2 border-primary text-primary",
                  )}
                >
                  {optionLabel(o, version)}
                </span>
              );
            })}
          </span>
          {row.flagged && <span className="ml-auto size-1.5 rounded-full bg-marigold" aria-hidden />}
        </button>
      ))}
    </div>
  );
}
