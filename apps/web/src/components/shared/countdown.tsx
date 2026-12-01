"use client";

import { useEffect } from "react";
import { useSecondClock } from "@/hooks/use-clock";
import { useFormat, usePrefs } from "@/components/providers/prefs-provider";

/** Seconds left until `to`, ticking once a second; null before hydration or without a target. */
export function useRemaining(to: string | number | null, onDone?: () => void) {
  const now = useSecondClock();
  const target = to === null ? null : typeof to === "number" ? to : Date.parse(to);
  const remaining = now === null || target === null ? null : Math.max(0, Math.round((target - now) / 1000));
  const done = remaining === 0;
  useEffect(() => {
    if (done) onDone?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);
  return remaining;
}

export function Countdown({ to, className, onDone }: { to: string | number; className?: string; onDone?: () => void }) {
  const fmt = useFormat();
  const { locale } = usePrefs();
  const remaining = useRemaining(to, onDone);
  if (remaining === null) return <span className={className}>&nbsp;</span>;
  const d = Math.floor(remaining / 86400);
  const h = Math.floor((remaining % 86400) / 3600);
  const hms = h > 0 || d > 0 ? `${fmt.num(h)}:${fmt.clock(remaining % 3600)}` : fmt.clock(remaining);
  const text = d > 0 ? `${fmt.num(d)}${locale === "bn" ? " দিন " : "d "}${hms}` : hms;
  return (
    <span className={className} suppressHydrationWarning>
      {text}
    </span>
  );
}
