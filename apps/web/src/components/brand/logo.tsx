"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const BUBBLE = "M10.5 8.5h11a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-6.2l-4.3 3.6v-3.6h-.5a3 3 0 0 1-3-3v-6a3 3 0 0 1 3-3Z";
const WAVE = "M11 14.5c1.25-2.2 2.5-2.2 3.75 0s2.5 2.2 3.75 0 2.5-2.2 3.75 0";

/**
 * The Fluvoc mark: a speech bubble carrying a sound wave, for speaking fluently.
 * It answers a tap: the bubble springs and the wave is spoken again (redrawn).
 */
export function LogoMark({ className, title = "Fluvoc" }: { className?: string; title?: string }) {
  const reduce = useReducedMotion();
  const [say, setSay] = useState(0);
  return (
    <motion.svg
      viewBox="0 0 32 32"
      className={cn("size-8 cursor-pointer", className)}
      role="img"
      aria-label={title}
      onPointerDown={() => setSay((n) => n + 1)}
      whileTap={reduce ? undefined : { scale: 0.9, rotate: -6 }}
      whileHover={reduce ? undefined : { scale: 1.05 }}
    >
      <circle cx="16" cy="16" r="15" className="fill-primary" />
      <circle cx="16" cy="16" r="15" fill="none" className="stroke-brand-ink/25" strokeWidth="1" />
      <path d={BUBBLE} className="fill-primary-foreground" />
      <motion.path
        key={say}
        d={WAVE}
        fill="none"
        className="stroke-primary"
        strokeWidth="2"
        strokeLinecap="round"
        initial={reduce || say === 0 ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />
    </motion.svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-semibold tracking-tight whitespace-nowrap", className)}>
      <LogoMark className="size-7" />
      <span className="display-tight text-[1.2rem] leading-none">
        Flu<span className="text-primary">voc</span>
      </span>
    </span>
  );
}
