"use client";

import { motion } from "motion/react";
import { useId } from "react";
import { cn } from "@/lib/utils";
import { haptic } from "@/lib/haptics";

export interface SegmentOption<T extends string> {
  value: T;
  label: React.ReactNode;
}

/** iOS-style segmented control; the thumb glides between options. */
export function Segmented<T extends string>({ options, value, onChange, className, size = "md", ariaLabel }: { options: SegmentOption<T>[]; value: T; onChange: (value: T) => void; className?: string; size?: "sm" | "md"; ariaLabel?: string }) {
  const id = useId();
  return (
    <div role="tablist" aria-label={ariaLabel} className={cn("relative flex rounded-xl bg-muted p-1", className)} data-chrome>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => {
              if (!active) haptic("tap");
              onChange(o.value);
            }}
            className={cn(
              "relative min-w-0 flex-1 rounded-lg font-medium whitespace-nowrap transition-colors",
              size === "sm" ? "h-8 px-2 text-[13px]" : "h-9 px-3 text-sm",
              active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {active && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-lg bg-background shadow-sm ring-1 ring-black/5 dark:bg-card" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Horizontally scrolling filter chips. */
export function ChipRow<T extends string>({ options, value, onChange, className }: { options: SegmentOption<T>[]; value: T; onChange: (value: T) => void; className?: string }) {
  return (
    <div className={cn("no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0", className)} data-chrome>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={cn(
              "pressable h-9 shrink-0 rounded-full px-4 text-sm font-medium whitespace-nowrap ring-1 transition-colors",
              active ? "bg-graphite text-background ring-graphite" : "bg-card text-foreground ring-border hover:bg-muted",
            )}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
