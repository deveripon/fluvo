"use client";

import { motion, useReducedMotion } from "motion/react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";

export type BubbleState = "idle" | "selected" | "correct" | "wrong" | "reveal" | "muted";

/**
 * The OMR bubble: the one thing every Bangladeshi examinee has filled in thousands of times.
 * Choosing an option shades it in with a pencil scribble before the answer is checked.
 */
export function AnswerBubble({ label, state, size = "md", className }: { label: string; state: BubbleState; size?: "sm" | "md" | "lg"; className?: string }) {
  const reduce = useReducedMotion();
  const filled = state === "selected" || state === "correct" || state === "wrong";
  const dim = size === "sm" ? 22 : size === "lg" ? 40 : 34;
  // Sized in pixels so the tick or cross sits exactly in the middle of the bubble.
  const mark = Math.max(12, Math.round(dim * 0.5));
  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center rounded-full border-[1.5px] font-semibold transition-colors duration-200",
        size === "sm" ? "text-[11px]" : size === "lg" ? "text-base" : "text-[15px]",
        state === "idle" && "border-foreground/35 text-foreground/80",
        state === "muted" && "border-foreground/15 text-foreground/35",
        state === "selected" && "border-graphite text-background",
        state === "correct" && "border-primary text-primary-foreground",
        state === "wrong" && "border-coral text-white",
        state === "reveal" && "border-primary border-2 text-primary",
        className,
      )}
      style={{ width: dim, height: dim }}
      aria-hidden
    >
      {filled && (
        <svg viewBox="0 0 40 40" className="absolute inset-0 size-full overflow-visible">
          <defs>
            <clipPath id={`bubble-clip-${size}`}>
              <circle cx="20" cy="20" r="19.5" />
            </clipPath>
          </defs>
          <g clipPath={`url(#bubble-clip-${size})`}>
            {/* Pencil shading: a back-and-forth zigzag that strokes in, then a solid fill settles under it. */}
            <motion.path
              d="M4 10 L36 6 L3 16 L38 12 L2 22 L38 18 L2 28 L38 25 L4 34 L37 31 L8 38 L34 37"
              fill="none"
              strokeWidth="7"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={cn(state === "correct" ? "stroke-primary" : state === "wrong" ? "stroke-coral" : "stroke-graphite")}
              initial={reduce ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.32, ease: [0.45, 0, 0.2, 1] }}
            />
            <motion.circle
              cx="20"
              cy="20"
              r="20"
              className={cn(state === "correct" ? "fill-primary" : state === "wrong" ? "fill-coral" : "fill-graphite")}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.24, duration: 0.18 }}
            />
          </g>
        </svg>
      )}
      {state === "correct" ? (
        <Check className="relative" strokeWidth={3} style={{ width: mark, height: mark }} />
      ) : state === "wrong" ? (
        <X className="relative" strokeWidth={3} style={{ width: mark, height: mark }} />
      ) : (
        <span className="relative">{label}</span>
      )}
    </span>
  );
}
