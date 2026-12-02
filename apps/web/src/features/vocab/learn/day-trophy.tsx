"use client";

/**
 * What: the trophy a finished day earns, as a small badge for lists and the calendar, and as a
 * banner on the day's own page.
 * Why: Ripon (2 Dec 2026) wants a day whose words and sentences are all learned to look special,
 * so a learner wants to finish every day. The banner bursts once per day on this device and the
 * trophy answers a tap, as every picture in the app does (CLAUDE.md); both stay still under
 * reduced motion.
 */
import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Emoji3D } from "@/components/media/emoji-3d";
import { LiveEmoji } from "@/components/media/live-emoji";
import { useFormat } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { learnCopy } from "./copy";

/** The small trophy beside a finished day in a list or on the calendar. */
export function DayTrophyBadge({ size = 26, className }: { size?: number; className?: string }) {
  const c = useCopy(learnCopy);
  return <Emoji3D name="trophy" size={size} label={c.dayCompleteShort} className={cn("shrink-0 drop-shadow-sm", className)} />;
}

const SEEN_KEY = "fluvoc-trophy-seen";
/** Eight sparkles fly out from the trophy, evenly round it. */
const SPARKS = Array.from({ length: 8 }, (_, i) => (i / 8) * Math.PI * 2);

function seenDays(): string[] {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) || "[]");
  } catch {
    return [];
  }
}

function markSeen(dayId: string) {
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify([...seenDays().filter((d) => d !== dayId), dayId].slice(-400)));
  } catch {
    // Without storage the burst simply plays on each visit.
  }
}

/** The banner at the top of a finished day's page. */
export function DayCompleteBanner({ dayId, items }: { dayId: string; items: number }) {
  const c = useCopy(learnCopy);
  const fmt = useFormat();
  const reduce = useReducedMotion();
  // Read once: the banner only appears after the saved progress has loaded in the browser.
  const [burst] = useState(() => typeof window !== "undefined" && !seenDays().includes(dayId));

  useEffect(() => {
    if (!burst) return;
    markSeen(dayId);
    if (!reduce) haptic("success");
  }, [burst, dayId, reduce]);

  return (
    <section aria-label={c.dayComplete} className="relative mt-4 overflow-hidden rounded-2xl bg-marigold-soft p-4 ring-1 ring-marigold/30">
      <div className="flex items-center gap-4">
        <div className="relative grid size-16 shrink-0 place-items-center">
          {burst &&
            !reduce &&
            SPARKS.map((a, i) => (
              <motion.span
                key={i}
                aria-hidden
                className="pointer-events-none absolute"
                initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }}
                animate={{ x: Math.cos(a) * 46, y: Math.sin(a) * 46, opacity: 0, scale: 1 }}
                transition={{ duration: 1.1, ease: "easeOut", delay: 0.15 }}
              >
                <Emoji3D name="sparkles" size={18} />
              </motion.span>
            ))}
          <motion.span initial={reduce ? false : { scale: 0.3, rotate: -14, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 14 }}>
            <LiveEmoji name="trophy" size={60} label={c.dayComplete} reaction="wiggle" onPress={() => haptic("tap")} priority />
          </motion.span>
        </div>
        <div className="min-w-0">
          <p className="text-[16px] leading-tight font-semibold text-marigold-ink">{c.dayComplete}</p>
          <p className="num mt-1 text-[13.5px] leading-snug text-marigold-ink/85">{fill(c.dayCompleteSub, { n: fmt.num(items) })}</p>
        </div>
      </div>
    </section>
  );
}
