"use client";

import { useEffect } from "react";

/**
 * Once the first screen is up and the phone is idle, loads the code of every other screen, so the
 * first tap on each one does not wait for its code to be read (Ripon, 2 Dec 2026: every
 * navigation within 100 ms). The files come from the offline cache; nothing is drawn.
 */
const SCREENS = [
  () => import("@/features/vocab/learn/learn-view"),
  () => import("@/features/vocab/learn/day-view"),
  () => import("@/features/vocab/practice/practice-view"),
  () => import("@/features/vocab/talk/talk-view"),
  () => import("@/features/vocab/me/me-view"),
  () => import("@/features/vocab/words/words-view"),
  () => import("@/features/vocab/study/study-player"),
  () => import("@/features/vocab/drill/drill-player"),
  () => import("@/features/vocab/grammar/quiz-player"),
  () => import("@/features/vocab/grammar/tenses-view"),
  () => import("@/features/vocab/grammar/verbs-view"),
  () => import("@/features/vocab/grammar/idioms-view"),
  () => import("@/features/vocab/grammar/phrases-view"),
  () => import("@/features/vocab/grammar/mistakes-view"),
  () => import("@/features/vocab/learn/sentences-view"),
];

export function RouteWarmup() {
  useEffect(() => {
    let cancelled = false;
    // One screen per idle slot, so warming up never competes with a tap.
    const next = (i: number) => {
      if (cancelled || i >= SCREENS.length) return;
      const go = () => void SCREENS[i]().catch(() => undefined).finally(() => next(i + 1));
      if ("requestIdleCallback" in window) window.requestIdleCallback(go, { timeout: 2000 });
      else setTimeout(go, 200);
    };
    const start = setTimeout(() => next(0), 1500);
    return () => {
      cancelled = true;
      clearTimeout(start);
    };
  }, []);
  return null;
}
