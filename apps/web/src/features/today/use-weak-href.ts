"use client";

import { useMemo } from "react";
import { useProgress } from "@/stores/progress-store";
import { dayKey } from "@/lib/day";
import { useNow } from "@/hooks/use-clock";
import { weakestTopics } from "./insights";

/** The weak-topics set link, carrying the student's three weakest topics this week (PRC-06). */
export function useWeakHref() {
  const topicStats = useProgress((s) => s.topicStats);
  const now = useNow();
  return useMemo(() => {
    const ids = weakestTopics(topicStats, dayKey(now));
    return ids.length ? `/practice/weak?topics=${ids.join(",")}` : "/practice/weak";
  }, [topicStats, now]);
}
