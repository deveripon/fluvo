"use client";

import { useEffect, useMemo, useState } from "react";
import type { CorrectionItem, Question } from "@plusmcq/contracts";
import { useProgress } from "@/stores/progress-store";
import { useReviewQueue } from "@/stores/review-queue";
import { questionsByIds } from "@/features/question/actions";

/**
 * QST-07, WRL-06, TCH-03, TUT-05 → RVW-02: what students and teachers sent from this browser,
 * merged into the staff queues. With the backend these arrive through the API; the queue rules are
 * the same: teacher corrections first, then by number of reports.
 */
export type CorrectionRow = Omit<CorrectionItem, "reason"> & {
  key: string;
  reason: CorrectionItem["reason"] | "other";
  question?: Question;
  source: "students" | "teacher" | "here";
  teacher?: string;
  org?: string;
  correctionId?: string;
  choice?: number | null;
};

export function useLocalQueues(server: (CorrectionItem & { question?: Question })[]) {
  const reports = useProgress((s) => s.reports);
  const helpful = useProgress((s) => s.helpful);
  const teacher = useReviewQueue((s) => s.corrections);
  const flags = useReviewQueue((s) => s.tutorFlags);
  const [extra, setExtra] = useState<Map<string, Question>>(new Map());

  const downIds = useMemo(() => Object.entries(helpful).filter(([, v]) => v === "down").map(([id]) => id), [helpful]);
  const known = useMemo(() => new Set([...server.map((x) => x.questionId), ...extra.keys()]), [server, extra]);
  const missing = useMemo(() => [...new Set([...reports.map((r) => r.questionId), ...teacher.map((t) => t.questionId), ...downIds])].filter((id) => !known.has(id)), [reports, teacher, downIds, known]);

  useEffect(() => {
    if (!missing.length) return;
    void questionsByIds(missing).then((qs) => setExtra((m) => new Map([...m, ...qs.map((q) => [q.id, q] as const)])));
  }, [missing]);

  const questionOf = (id: string) => server.find((x) => x.questionId === id)?.question ?? extra.get(id);

  const rows: CorrectionRow[] = useMemo(() => {
    const out: CorrectionRow[] = [];
    for (const t of teacher.filter((x) => x.status === "open"))
      out.push({ key: t.id, questionId: t.questionId, reason: "other", reports: 1, firstAt: t.at, sample: t.note, question: questionOf(t.questionId), source: "teacher", teacher: t.teacher, org: t.orgName, correctionId: t.id });
    const serverRows = server.map((x) => ({ ...x, key: `srv-${x.questionId}`, source: "students" as const }));
    const byQ = new Map<string, CorrectionRow>(serverRows.map((r) => [r.questionId, r]));
    for (const r of reports) {
      const hit = byQ.get(r.questionId);
      if (hit) {
        hit.reports += 1;
        hit.source = "here";
        hit.choice = r.choice;
        if (r.note) hit.sample = r.note;
      } else {
        const row: CorrectionRow = { key: `here-${r.questionId}`, questionId: r.questionId, reason: r.reason, reports: 1, firstAt: r.at, sample: r.note ?? "", question: questionOf(r.questionId), source: "here", choice: r.choice };
        byQ.set(r.questionId, row);
      }
    }
    // Teacher corrections jump the queue; then the most-reported first (RVW-02).
    return [...out, ...[...byQ.values()].sort((a, b) => b.reports - a.reports)];
    // eslint-disable-next-line react-hooks/exhaustive-deps -- questionOf reads server and extra, both listed
  }, [teacher, reports, server, extra]);

  const votes = downIds.map((id) => ({ questionId: id, question: questionOf(id) }));
  return { rows, flags, votes };
}
