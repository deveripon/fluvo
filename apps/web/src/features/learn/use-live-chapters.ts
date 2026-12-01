"use client";

import { useMemo } from "react";
import type { MasteryLevel } from "@plusmcq/contracts";
import type { ChapterProgress } from "@/services";
import { masteryOf, useProgress } from "@/stores/progress-store";
import { useAccount } from "@/stores/account-store";
import { chaptersOf, topicsOf } from "@/data/syllabus";

/**
 * Chapter and subject progress counted on the phone, used where the server has nothing yet:
 * a new account's answers live on the phone until the backend syncs them (SYL-02, SYL-03).
 */
export function useLiveChapters(subjectId: string, server: ChapterProgress[]): ChapterProgress[] {
  const topicStats = useProgress((s) => s.topicStats);
  const placement = useAccount((s) => s.placement);
  return useMemo(() => {
    if (server.some((p) => p.answered > 0)) return server;
    return chaptersOf(subjectId).map((ch) => {
      const topics = topicsOf(ch.id);
      const stats = topics.map((t) => topicStats[t.id]).filter(Boolean);
      const answered = stats.reduce((n, s) => n + s.answered, 0);
      const correct = stats.reduce((n, s) => n + s.correct, 0);
      const level: MasteryLevel = answered ? masteryOf({ answered, correct }, placement[ch.id]) : (placement[ch.id] ?? "not-started");
      return { chapterId: ch.id, answered, correct, topicsTotal: topics.length, topicsStarted: stats.length, topicsMastered: stats.filter((s) => masteryOf(s) === "mastered").length, level };
    });
  }, [subjectId, server, topicStats, placement]);
}

export function useLiveCoverage(subjectIds: string[], server: Record<string, { coverage: number; answered: number }>) {
  const topicStats = useProgress((s) => s.topicStats);
  return useMemo(() => {
    const out = { ...server };
    for (const id of subjectIds) {
      if ((server[id]?.answered ?? 0) > 0) continue;
      const stats = Object.values(topicStats).filter((s) => s.subjectId === id);
      const chapters = chaptersOf(id).length;
      if (!stats.length) continue;
      out[id] = { answered: stats.reduce((n, s) => n + s.answered, 0), coverage: chapters ? new Set(stats.map((s) => s.chapterId)).size / chapters : 0 };
    }
    return out;
  }, [subjectIds, server, topicStats]);
}
