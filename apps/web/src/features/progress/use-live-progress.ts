"use client";

import { useMemo } from "react";
import type { MasteryLevel, QuestionTag, TopicMastery } from "@plusmcq/contracts";
import { masteryOf, useProgress } from "@/stores/progress-store";
import { useAccount } from "@/stores/account-store";
import { chaptersOf, topicById, topicsOf } from "@/data/syllabus";
import { addDays, dayKey } from "@/lib/day";
import { useNow } from "@/hooks/use-clock";
import { weakestTopics } from "@/features/today/insights";
import type { ProgressData } from "./progress-view";

const TAGS: QuestionTag[] = ["conceptual", "formula", "memory", "tricky"];

export interface LiveReport {
  questions: number;
  accuracy: number;
  minutes: number;
  activeDays: number;
  liveExams: number;
  bestChapter?: string;
  weakestChapter?: string;
  hours: number[];
}

/**
 * For a new account the progress screen is built on the phone from the student's own answers
 * (ANL-01…06); the demo student keeps the server's two months of history.
 */
export function useLiveProgress(data: ProgressData, fresh: boolean): { data: ProgressData; report: LiveReport | null } {
  const topicStats = useProgress((s) => s.topicStats);
  const days = useProgress((s) => s.days);
  const attempts = useProgress((s) => s.attempts);
  const counters = useProgress((s) => s.counters);
  const placement = useAccount((s) => s.placement);
  const now = useNow();
  return useMemo(() => {
    if (!fresh) return { data, report: null };
    const today = dayKey(now);
    const mastery: Record<string, TopicMastery> = {};
    for (const [topicId, s] of Object.entries(topicStats)) {
      const t = topicById.get(topicId);
      mastery[topicId] = { topicId, level: masteryOf(s, t ? placement[t.chapterId] : undefined), answered: s.answered, correct: s.correct };
    }
    const subjectStats = data.subjects.map((sub) => {
      const chapters = chaptersOf(sub.id);
      const stats = Object.values(topicStats).filter((s) => s.subjectId === sub.id);
      const touched = new Set(stats.map((s) => s.chapterId));
      return { subjectId: sub.id, answered: stats.reduce((n, s) => n + s.answered, 0), correct: stats.reduce((n, s) => n + s.correct, 0), coverage: chapters.length ? touched.size / chapters.length : 0 };
    });
    const chapterStats = Object.fromEntries(
      data.subjects.map((sub) => [
        sub.id,
        chaptersOf(sub.id).map((ch) => {
          const topics = topicsOf(ch.id);
          const ms = topics.map((t) => mastery[t.id]).filter(Boolean);
          const answered = ms.reduce((n, m) => n + m.answered, 0);
          const correct = ms.reduce((n, m) => n + m.correct, 0);
          const level: MasteryLevel = answered ? masteryOf({ answered, correct }, placement[ch.id]) : (placement[ch.id] ?? "not-started");
          return { chapterId: ch.id, answered, correct, topicsTotal: topics.length, topicsStarted: ms.length, topicsMastered: ms.filter((m) => m.level === "mastered").length, level };
        }),
      ]),
    );
    const weak = weakestTopics(topicStats, today).map((id) => topicById.get(id)!).filter(Boolean);
    const strong = Object.entries(topicStats)
      .filter(([, s]) => s.answered >= 3 && s.correct / s.answered >= 0.8)
      .sort((a, b) => b[1].correct / b[1].answered - a[1].correct / a[1].answered)
      .slice(0, 6)
      .map(([id]) => topicById.get(id)!)
      .filter(Boolean);
    const types = TAGS.map((tag) => {
      const [answered, correct] = Object.values(topicStats).reduce(([a, c], s) => [a + s.tag[tag][0], c + s.tag[tag][1]], [0, 0]);
      return { tag, accuracy: answered ? correct / answered : 0, answered };
    }).filter((t) => t.answered > 0);
    const activity = Array.from({ length: 120 }, (_, i) => {
      const date = addDays(today, i - 119);
      const d = days[date];
      return { date, questions: d?.answered ?? 0, minutes: Math.round(d?.minutes ?? 0) };
    });
    // The month in numbers, and when in the day the student answers.
    const month = activity.slice(-30);
    const monthAnswered = month.reduce((n, d) => n + d.questions, 0);
    const monthCorrect = Object.entries(days).filter(([d]) => d >= addDays(today, -29)).reduce((n, [, v]) => n + v.correct, 0);
    const hours = Array.from({ length: 24 }, () => 0);
    for (const list of Object.values(attempts)) for (const a of list) hours[(new Date(a.at).getUTCHours() + 6) % 24] += 1;
    const chapterList = Object.values(chapterStats).flat().filter((c) => c.answered >= 3);
    const byAcc = [...chapterList].sort((a, b) => b.correct / b.answered - a.correct / a.answered);
    return {
      data: { ...data, mastery, subjectStats, chapterStats, weak, strong, types, activity },
      report: {
        questions: monthAnswered,
        accuracy: monthAnswered ? monthCorrect / monthAnswered : 0,
        minutes: month.reduce((n, d) => n + d.minutes, 0),
        activeDays: month.filter((d) => d.questions > 0).length,
        liveExams: counters.live,
        bestChapter: byAcc[0]?.chapterId,
        weakestChapter: byAcc.length > 1 ? byAcc[byAcc.length - 1].chapterId : undefined,
        hours,
      },
    };
  }, [fresh, data, topicStats, days, attempts, counters, placement, now]);
}
