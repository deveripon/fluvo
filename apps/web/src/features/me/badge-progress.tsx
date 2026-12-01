"use client";

import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { toast } from "sonner";
import type { BadgeDef } from "@plusmcq/contracts";
import { useProgress } from "@/stores/progress-store";
import { useAccount } from "@/stores/account-store";
import { chaptersOf } from "@/data/syllabus";
import { BADGES } from "@/data/game";
import { chapterLevels } from "@/features/today/insights";
import { useBi } from "@/i18n/use-copy";

export interface BadgeProgress {
  value: number;
  target: number;
  earnedAt?: string;
}

/**
 * BDG-01…08: badge progress counted from the student's own answers, streaks, sets, boss fights,
 * live exams and battles. Event badges (the warm-up) are read from the earned list.
 */
export function useBadgeValues(defs: BadgeDef[] = BADGES): Record<string, BadgeProgress> {
  const counters = useProgress((s) => s.counters);
  const longest = useProgress((s) => s.longestStreak);
  const best = useProgress((s) => s.bestScores);
  const bosses = useProgress((s) => s.bossBeaten);
  const topicStats = useProgress((s) => s.topicStats);
  const earned = useProgress((s) => s.earned);
  const placement = useAccount((s) => s.placement);
  return useMemo(() => {
    const levels = chapterLevels(topicStats, placement);
    const mastered = (ch: string) => bosses.includes(ch) || levels[ch] === "mastered";
    const chemistry = chaptersOf("c910-chemistry");
    const acc = counters.answered >= 300 ? Math.round((counters.correct / counters.answered) * 100) : 0;
    const values: Record<string, [number, number]> = {
      "first-win": [earned["first-win"] ? 1 : 0, 1],
      "first-step": [counters.answered, 50],
      "sharp-mind": [counters.correct, 250],
      "warrior-7": [longest, 7],
      "speed-master": [counters.speedSets > 0 ? 18 : Math.min(17, best.speed ?? 0), 18],
      "concept-king": [acc, 95],
      "q-1000": [counters.answered, 1000],
      "q-10000": [counters.answered, 10000],
      "chapter-motion": [mastered("c910-physics-ch2") ? 1 : 0, 1],
      "chapter-force": [mastered("c910-physics-ch3") ? 1 : 0, 1],
      "subject-chemistry": [chemistry.filter((c) => mastered(c.id)).length, chemistry.length],
      "live-regular": [counters.live, 4],
      "battle-10": [counters.battlesWon, 10],
    };
    return Object.fromEntries(
      defs.map((b) => {
        const [value, target] = values[b.id] ?? [0, b.target];
        return [b.id, { value, target, earnedAt: value >= target ? (earned[b.id] ?? new Date(0).toISOString()) : undefined }];
      }),
    );
  }, [defs, counters, longest, best, bosses, topicStats, earned, placement]);
}

/** Awards a badge the moment its count is reached, with a toast, wherever the student is in the app. */
export function BadgeWatcher() {
  const role = useAccount((s) => s.role);
  const values = useBadgeValues();
  const earned = useProgress((s) => s.earned);
  const earn = useProgress((s) => s.earnBadge);
  const bi = useBi();
  const ready = useRef(false);
  // Nothing is written before this phone's saved progress has loaded, or it would be overwritten.
  const hydrated = useSyncExternalStore(
    (cb) => useProgress.persist.onFinishHydration(cb),
    () => useProgress.persist.hasHydrated(),
    () => false,
  );
  useEffect(() => {
    if (role !== "student" || !hydrated) return;
    // The first pass after loading only records what was already reached; toasts are for new ones.
    const fresh = Object.entries(values).filter(([id, v]) => v.value >= v.target && !earned[id]);
    // Many at once means another account's history was just loaded, not a new achievement.
    const announce = ready.current && fresh.length <= 2;
    for (const [id] of fresh) {
      const ok = earn(id, announce ? 25 : 0, announce ? `Badge: ${id}` : undefined);
      const def = BADGES.find((b) => b.id === id);
      if (ok && announce && def) toast.success(`${bi({ bn: "নতুন ব্যাজ", en: "New badge" })}: ${bi(def.name)}`);
    }
    ready.current = true;
  }, [values, earned, earn, role, bi, hydrated]);
  return null;
}
