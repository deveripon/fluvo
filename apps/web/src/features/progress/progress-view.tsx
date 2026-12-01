"use client";

import { useWeakHref } from "@/features/today/use-weak-href";
import { useState } from "react";
import { toast } from "sonner";
import { Send } from "lucide-react";
import type { Chapter, QuestionTag, Subject, Topic, TopicMastery } from "@plusmcq/contracts";
import type { ChapterProgress } from "@/services";
import { Button } from "@/components/ui/button";
import { ChipRow } from "@/components/shared/segmented";
import { ProgressRing } from "@/components/shared/progress-ring";
import { Section } from "@/components/shared/section";
import { ForwardLink } from "@/components/shared/nav-link";
import { MasteryDot } from "@/components/shared/mastery";
import { BookCover } from "@/components/media/book-cover";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { MONTHLY_REPORT, HOURLY } from "@/data/progress";
import { chapterById } from "@/data/syllabus";
import { questionCopy } from "@/features/question/copy";
import { progressCopy } from "./copy";
import { BarList, Heatmap, HourHistogram } from "./charts";
import { useLiveProgress } from "./use-live-progress";
import { EmptyState } from "@/components/shared/empty-state";

export interface ProgressData {
  subjects: Subject[];
  subjectStats: { subjectId: string; answered: number; correct: number; coverage: number }[];
  chapterStats: Record<string, ChapterProgress[]>;
  chapters: Chapter[];
  weak: Topic[];
  strong: Topic[];
  mastery: Record<string, TopicMastery>;
  types: { tag: QuestionTag; accuracy: number; answered: number }[];
  activity: { date: string; questions: number; minutes: number }[];
}

/** ANL-01…06 on one screen. */
export function ProgressView({ data: server, fresh = false }: { data: ProgressData; fresh?: boolean }) {
  const weakHref = useWeakHref();
  const { data, report } = useLiveProgress(server, fresh);
  const c = useCopy(progressCopy);
  const qc = useCopy(questionCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const withData = data.subjects.filter((s) => (data.subjectStats.find((x) => x.subjectId === s.id)?.answered ?? 0) > 0);
  const [subject, setSubject] = useState(withData[0]?.id ?? "");
  const stat = (id: string) => data.subjectStats.find((x) => x.subjectId === id)!;
  const week = data.activity.slice(-7);
  const r = report
    ? { ...MONTHLY_REPORT, questions: report.questions, accuracy: report.accuracy, accuracyChange: 0, minutes: report.minutes, activeDays: report.activeDays, liveExams: report.liveExams, nationalRankChange: 0, bestChapter: report.bestChapter ?? "", weakestChapter: report.weakestChapter ?? "" }
    : MONTHLY_REPORT;
  const hourly = report ? report.hours : HOURLY;

  if (fresh && withData.length === 0) {
    return (
      <EmptyState
        art="bar-chart"
        title={c.emptyTitle}
        body={c.emptyBody}
        action={
          <Button asChild size="xl">
            <ForwardLink href="/practice/daily">{c.emptyCta}</ForwardLink>
          </Button>
        }
      />
    );
  }

  return (
    <div className="lg:grid lg:grid-cols-2 lg:gap-x-10">
      <Section title={c.bySubject}>
        <BarList items={withData.map((s) => ({ id: s.id, label: bi(s.name), value: stat(s.id).correct / stat(s.id).answered, sub: `${fmt.num(stat(s.id).answered)} ${c.questions}` }))} />
      </Section>

      <Section title={c.coverage}>
        <ul className="grid grid-cols-3 gap-4">
          {withData.slice(0, 6).map((s) => (
            <li key={s.id} className="flex flex-col items-center text-center">
              <ProgressRing value={stat(s.id).coverage} size={72} stroke={7}>
                <BookCover subject={s} alt="" className="w-7" sizes="28px" />
              </ProgressRing>
              <span className="num mt-1.5 text-[13px] font-semibold">{fmt.pct(stat(s.id).coverage)}</span>
              <span className="line-clamp-1 text-[12px] text-muted-foreground">{bi(s.name)}</span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={c.byChapter} className="lg:col-span-2">
        <ChipRow value={subject} onChange={setSubject} options={withData.map((s) => ({ value: s.id, label: bi(s.name) }))} />
        <div className="mt-4">
          <BarList
            items={(data.chapterStats[subject] ?? [])
              .filter((ch) => ch.answered > 0)
              .map((ch) => {
                const chapter = chapterById.get(ch.chapterId)!;
                return { id: ch.chapterId, label: `${fmt.num(chapter.number)}. ${bi(chapter.name)}`, value: ch.correct / ch.answered };
              })}
          />
        </div>
      </Section>

      <Section title={c.weak} description={c.weakSub}>
        <ul className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
          {data.weak.map((t) => {
            const m = data.mastery[t.id];
            return (
              <li key={t.id} className="flex items-center gap-3 px-4 py-3">
                <MasteryDot level={m?.level ?? "attempted"} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium">{bi(t.name)}</span>
                  <span className="block truncate text-[12.5px] text-muted-foreground">{bi(chapterById.get(t.chapterId)?.name)}</span>
                </span>
                {m && <span className="num text-sm font-semibold text-coral">{fmt.pct(m.correct / m.answered)}</span>}
              </li>
            );
          })}
        </ul>
        <Button asChild size="xl" className="mt-3 w-full">
          <ForwardLink href={weakHref}>{c.practiseWeak}</ForwardLink>
        </Button>
      </Section>

      <Section title={c.strong}>
        <ul className="flex flex-wrap gap-2">
          {data.strong.map((t) => (
            <li key={t.id} className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1.5 text-[14px] text-brand-ink">
              <MasteryDot level="mastered" className="size-2.5" />
              {bi(t.name)}
            </li>
          ))}
        </ul>
        <h3 className="mt-7 mb-3 text-[1.08rem] font-semibold">{c.byType}</h3>
        <BarList items={data.types.map((t) => ({ id: t.tag, label: qc[t.tag], value: t.accuracy, sub: `${fmt.num(t.answered)} ${c.questions}` }))} />
      </Section>

      <Section title={c.activity} description={c.activitySub} className="lg:col-span-2">
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <Heatmap days={data.activity} labels={{ less: c.less, more: c.more }} />
          <div className="mt-5 grid gap-6 border-t pt-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-[13px] font-medium text-muted-foreground">{c.thisWeek}</p>
              <p className="num display-tight text-3xl font-semibold">
                {fmt.num(week.reduce((s, d) => s + d.minutes, 0))} <span className="text-base font-normal text-muted-foreground">{c.minutes}</span>
              </p>
              <p className="num text-sm text-muted-foreground">
                {fmt.num(week.reduce((s, d) => s + d.questions, 0))} {c.questions}
              </p>
            </div>
            <div>
              <p className="mb-2 text-[13px] font-medium text-muted-foreground">{c.whenYouStudy}</p>
              <HourHistogram hours={hourly} />
            </div>
          </div>
        </div>
      </Section>

      <Section title={c.report} className="lg:col-span-2">
        <article className="rounded-3xl bg-paper p-5 ring-1 ring-paper-line sm:p-6">
          <div className="flex items-baseline justify-between gap-3 border-b border-dashed border-paper-line pb-3">
            <h3 className="font-paper text-[1.3rem] font-semibold">{fill(c.reportOf, { m: bi(r.month) })}</h3>
            <Button size="lg" variant="outline" className="rounded-xl" onClick={() => toast.success(c.sent)}>
              <Send />
              {c.sendParent}
            </Button>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
            {[
              [c.reportQuestions, fmt.num(r.questions), null],
              [c.reportAccuracy, fmt.pct(r.accuracy), report ? null : fill(c.upBy, { n: fmt.pct(r.accuracyChange) })],
              [c.reportTime, fmt.duration(r.minutes * 60), null],
              [c.reportDays, fmt.num(r.activeDays), null],
              [c.reportLive, fmt.num(r.liveExams), null],
              ...(report ? [] : [[c.reportRank, "", fill(c.places, { n: fmt.num(r.nationalRankChange) })]]),
            ].map(([k, v, sub]) => (
              <div key={k as string}>
                <dt className="text-[12.5px] text-muted-foreground">{k}</dt>
                {v && <dd className="num display-tight text-2xl font-semibold">{v}</dd>}
                {sub && <dd className="num text-[13px] font-medium text-primary">{sub}</dd>}
              </div>
            ))}
          </dl>
          <div className="mt-5 grid gap-3 border-t border-dashed border-paper-line pt-4 sm:grid-cols-2">
            <p className="text-[14.5px]">
              <span className="text-muted-foreground">{c.best}: </span>
              <span className="font-semibold text-primary">{bi(chapterById.get(r.bestChapter)?.name)}</span>
            </p>
            <p className="text-[14.5px]">
              <span className="text-muted-foreground">{c.needs}: </span>
              <span className="font-semibold text-coral">{bi(chapterById.get(r.weakestChapter)?.name)}</span>
            </p>
          </div>
        </article>
      </Section>
    </div>
  );
}
