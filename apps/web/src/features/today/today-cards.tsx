"use client";

import { ArrowRight, Check, Radio } from "lucide-react";
import type { Bilingual, Chapter, LiveExam, Subject, Topic } from "@plusmcq/contracts";
import { BookCover } from "@/components/media/book-cover";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Meter } from "@/components/shared/progress-ring";
import { ForwardLink } from "@/components/shared/nav-link";
import { Countdown } from "@/components/shared/countdown";
import { MathText } from "@/components/shared/math-text";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { dueToday, useProgress } from "@/stores/progress-store";
import { useAccount } from "@/stores/account-store";
import { useSessions } from "@/stores/session-store";
import { useEntitlements } from "@/lib/entitlements";
import { dayKey } from "@/lib/day";
import { buildCoach, buildPlan, chapterLevels } from "./insights";
import { chapterById } from "@/data/syllabus";
import { subjectById } from "@/data/subjects";
import type { Assignment } from "@plusmcq/contracts";
import { useMemo } from "react";
import { cn } from "@/lib/utils";
import { LEAGUE_TIERS } from "@/data/game";
import { todayCopy } from "./copy";
import { useNow } from "@/hooks/use-clock";

/** SYL-06: one tap back into the last unfinished set at the exact question, or the next chapter when there is none. */
export function ContinueCard({ subject, chapter, topic, answered, of }: { subject: Subject; chapter: Chapter; topic: Topic; answered: number; of: number }) {
  const c = useCopy(todayCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const open = useSessions((s) =>
    Object.values(s.sessions)
      .filter((x) => x.kind === "practice" && !x.submittedAt && x.href && Object.keys(x.answers).length > 0 && Object.keys(x.answers).length < x.questionIds.length)
      .sort((a, b) => (b.lastAt ?? b.startedAt) - (a.lastAt ?? a.startedAt))[0],
  );
  const openChapter = open?.chapterId ? chapterById.get(open.chapterId) : undefined;
  const openSubject = openChapter ? subjectById.get(openChapter.subjectId) : undefined;
  if (open && open.href) {
    const shown = openSubject ?? subject;
    return (
      <ForwardLink href={open.href} className="pressable flex items-center gap-4 rounded-3xl bg-card p-4 ring-1 ring-border hover:ring-foreground/20">
        <BookCover subject={shown} alt={bi(shown.name)} className="w-[62px]" sizes="62px" priority />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-muted-foreground">{c.continue}</p>
          <p className="mt-0.5 truncate text-[1.05rem] font-semibold">{open.title ? bi(open.title) : bi(shown.name)}</p>
          <p className="truncate text-sm text-muted-foreground">{fill(c.continueAt, { i: fmt.num(Math.min(open.index + 1, open.questionIds.length)), n: fmt.num(open.questionIds.length) })}</p>
          <div className="mt-2.5 flex items-center gap-3">
            <Meter value={Object.keys(open.answers).length / open.questionIds.length} className="h-1.5 flex-1" barClassName={cn("bg-primary")} />
            <span className="num text-[12px] text-muted-foreground">{fill(c.continueProgress, { done: fmt.num(Object.keys(open.answers).length), total: fmt.num(open.questionIds.length) })}</span>
          </div>
        </div>
        <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground" aria-hidden>
          <ArrowRight className="size-5" />
        </span>
      </ForwardLink>
    );
  }
  return (
    <ForwardLink href={`/practice/chapter/${chapter.id}`} className="pressable flex items-center gap-4 rounded-3xl bg-card p-4 ring-1 ring-border hover:ring-foreground/20">
      <BookCover subject={subject} alt={bi(subject.name)} className="w-[62px]" sizes="62px" priority />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] text-muted-foreground">{c.continue}</p>
        <p className="mt-0.5 truncate text-[1.05rem] font-semibold">
          {bi(subject.name)} · {fmt.num(chapter.number)}. {bi(chapter.name)}
        </p>
        <p className="truncate text-sm text-muted-foreground">{bi(topic.name)}</p>
        <div className="mt-2.5 flex items-center gap-3">
          <Meter value={answered / of} className="h-1.5 flex-1" barClassName={cn("bg-primary")} />
          <span className="num text-[12px] text-muted-foreground">{fill(c.continueProgress, { done: fmt.num(answered), total: fmt.num(of) })}</span>
        </div>
      </div>
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground" aria-hidden>
        <ArrowRight className="size-5" />
      </span>
    </ForwardLink>
  );
}

/** STK-01: ten shared questions a day with bonus XP. */
export function DailyChallengeCard({ bonusXp, takenBy, closesAt }: { bonusXp: number; takenBy: number; closesAt: string }) {
  const c = useCopy(todayCopy);
  const { fmt } = usePrefs();
  const now = useNow();
  const done = useProgress((s) => s.dailyDone.includes(dayKey(now)));
  return (
    <div className="relative overflow-hidden rounded-3xl bg-graphite p-5 text-background">
      <Emoji3D name="bullseye" size={88} className="absolute -top-2 -right-2 opacity-95" />
      <p className="text-[13px] opacity-70">{c.daily}</p>
      <p className="mt-1 max-w-[16rem] pr-16 text-[1.1rem] leading-snug font-semibold sm:pr-12">{fill(c.dailyBody, { xp: fmt.num(bonusXp) })}</p>
      <p className="num mt-2 text-[13px] opacity-70">
        {fill(c.dailyTaken, { n: fmt.num(takenBy) })} · <Countdown to={closesAt} />
      </p>
      {done ? (
        <p className="mt-4 text-sm font-medium text-marigold">{c.dailyDone}</p>
      ) : (
        <Button asChild size="xl" variant="marigold" className="mt-4">
          <ForwardLink href="/practice/daily">{c.dailyStart}</ForwardLink>
        </Button>
      )}
    </div>
  );
}

/** REV-02 entry point: how many cards the scheduler says are due today. */
export function ReviewCard() {
  const c = useCopy(todayCopy);
  const { fmt } = usePrefs();
  const now = useNow();
  const cards = useProgress((s) => s.cards);
  const count = useMemo(() => dueToday(cards, now).length, [cards, now]);
  if (count === 0) return null;
  return (
    <ForwardLink href="/review/today" className="pressable flex items-center gap-4 rounded-3xl bg-lagoon-soft p-4 text-lagoon-ink">
      <Emoji3D name="card-index-dividers" size={52} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{c.review}</p>
        <p className="text-sm opacity-90">{fill(c.reviewBody, { n: fmt.num(count) })}</p>
      </div>
      <ArrowRight className="size-5 shrink-0" aria-hidden />
    </ForwardLink>
  );
}

/** LIV-01 / LIV-03: the weekly national test when its lobby is open. */
export function LiveBanner({ exam, title }: { exam: LiveExam; title: string }) {
  const c = useCopy(todayCopy);
  const { fmt } = usePrefs();
  return (
    <ForwardLink href={`/live/${exam.id}`} className="pressable flex items-center gap-3.5 rounded-3xl bg-coral-soft p-4 text-coral-ink ring-1 ring-coral/25">
      <span className="relative grid size-11 shrink-0 place-items-center rounded-2xl bg-coral text-white">
        <Radio className="size-5" aria-hidden />
        <span className="absolute -top-0.5 -right-0.5 size-3 animate-ping rounded-full bg-coral/60" aria-hidden />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium">{c.liveSoon}</p>
        <p className="truncate font-semibold">{title}</p>
        <p className="num text-[13px] opacity-90">
          <Countdown to={exam.startsAt} /> · {fill(c.liveWaiting, { n: fmt.num(Math.round(exam.registered * 0.66)) })}
        </p>
      </div>
      <ArrowRight className="size-5 shrink-0" aria-hidden />
    </ForwardLink>
  );
}

/** AIC-01: the weekly note written from the student's own numbers. */
export function CoachCard() {
  const c = useCopy(todayCopy);
  const bi = useBi();
  const now = useNow();
  const days = useProgress((s) => s.days);
  const topicStats = useProgress((s) => s.topicStats);
  const mistakes = useProgress((s) => s.mistakes);
  const target = useProgress((s) => s.todayTarget);
  const { headline, body, actions } = useMemo(
    () => buildCoach({ today: dayKey(now), days, topicStats, openMistakes: Object.values(mistakes).filter((m) => !m.resolved).length, target }),
    [now, days, topicStats, mistakes, target],
  );
  return (
    <section className="rounded-3xl bg-paper p-5 ring-1 ring-paper-line">
      <div className="mb-3 flex items-center gap-2.5">
        <LogoMark className="size-8" />
        <div className="leading-tight">
          <p className="text-sm font-semibold">{c.coach}</p>
          <p className="text-[12px] text-muted-foreground">{c.coachFrom}</p>
        </div>
      </div>
      <p className="font-paper text-[1.1rem] leading-snug font-semibold">{bi(headline)}</p>
      <MathText text={bi(body)} as="p" className="mt-2 font-paper text-[15px] leading-relaxed text-foreground/80" />
      <div className="mt-4 flex flex-wrap gap-2">
        {actions.map((a, i) => (
          <Button key={a.href} asChild size="lg" variant={i === 0 ? "default" : "outline"} className="h-10 rounded-xl px-4">
            <ForwardLink href={a.href}>{bi(a.label)}</ForwardLink>
          </Button>
        ))}
      </div>
    </section>
  );
}

const QUICK: { href: string; art: string; title: keyof typeof todayCopy; sub: keyof typeof todayCopy }[] = [
  { href: "/practice/quick", art: "high-voltage", title: "quickPractice", sub: "quickPracticeSub" },
  { href: "/review/mistakes", art: "notebook", title: "mistakes", sub: "mistakesSub" },
  { href: "/practice/custom", art: "puzzle-piece", title: "custom", sub: "customSub" },
  { href: "/exam/new", art: "stopwatch", title: "modelTest", sub: "modelTestSub" },
  { href: "/tutor", art: "robot", title: "askAi", sub: "askAiSub" },
  { href: "/ask/photo", art: "camera-with-flash", title: "photo", sub: "photoSub" },
];

export function QuickActions() {
  const c = useCopy(todayCopy);
  const { fmt } = usePrefs();
  const mistakes = useProgress((s) => Object.values(s.mistakes).filter((m) => !m.resolved).length);
  return (
    <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
      {QUICK.map((q) => (
        <li key={q.href}>
          <ForwardLink href={q.href} className="pressable flex h-full items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-border hover:ring-foreground/20">
            <Emoji3D name={q.art} size={36} />
            <span className="min-w-0">
              <span className="block truncate text-[14.5px] font-semibold">{c[q.title]}</span>
              <span className="block truncate text-[12.5px] text-muted-foreground">{fill(c[q.sub], { n: fmt.num(mistakes) })}</span>
            </span>
          </ForwardLink>
        </li>
      ))}
    </ul>
  );
}

/** LGE-03 snippet. */
export function LeagueSnippet({ tier, rank, promote, endsAt }: { tier: string; rank: number; promote: number; endsAt: string }) {
  const now = useNow();
  const c = useCopy(todayCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const t = LEAGUE_TIERS.find((x) => x.id === tier)!;
  const days = Math.max(0, Math.ceil((Date.parse(endsAt) - now) / 86_400_000));
  return (
    <ForwardLink href="/leaderboard" className="pressable flex items-center gap-3.5 rounded-3xl bg-card p-4 ring-1 ring-border">
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl" style={{ background: `color-mix(in srgb, ${t.color} 18%, transparent)` }}>
        <Emoji3D name="trophy" size={34} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{fill(c.league, { league: bi(t.name), rank: fmt.ordinal(rank) })}</span>
        <span className="block text-[13px] text-muted-foreground" suppressHydrationWarning>
          {fill(c.leagueSub, { n: fmt.num(promote), d: fmt.num(days) })}
        </span>
      </span>
      <ArrowRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
    </ForwardLink>
  );
}

/** PLN-01 countdowns in the side column. */
export function ExamCountdowns({ items }: { items: { id: string; label: Bilingual; date: string }[] }) {
  const now = useNow();
  const c = useCopy(todayCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  return (
    <ForwardLink href="/plan" className="block rounded-3xl bg-card p-4 ring-1 ring-border">
      <p className="mb-3 text-sm font-semibold">{c.exams}</p>
      <ul className="space-y-3">
        {items.map((e) => {
          const days = Math.max(0, Math.round((Date.parse(e.date) - now) / 86_400_000));
          return (
            <li key={e.id} className="flex items-baseline justify-between gap-3">
              <span className="text-[15px]">{bi(e.label)}</span>
              <span className="num text-sm font-semibold text-primary" suppressHydrationWarning>
                {fill(c.daysLeft, { n: fmt.num(days) })}
              </span>
            </li>
          );
        })}
      </ul>
    </ForwardLink>
  );
}

/** BAT-02: homework and tests from the student's batches, soonest first. */
export function HomeworkCard({ items }: { items: (Assignment & { batchName: string; orgName: string })[] }) {
  const c = useCopy(todayCopy);
  const { fmt } = usePrefs();
  const now = useNow();
  const attempts = useProgress((s) => s.attempts);
  const open = items.filter((a) => Date.parse(a.dueAt) > now).sort((a, b) => a.dueAt.localeCompare(b.dueAt));
  if (!open.length) return null;
  return (
    <section className="rounded-3xl bg-card p-4 ring-1 ring-border">
      <p className="mb-2 flex items-center gap-2 text-sm font-semibold">
        <Emoji3D name="memo" size={22} />
        {c.homework}
      </p>
      <ul className="divide-y">
        {open.map((a) => {
          const done = a.questionIds.every((id) => attempts[id]?.some((r) => Date.parse(r.at) > Date.parse(a.dueAt) - 7 * 86_400_000));
          return (
            <li key={a.id} className="flex items-center gap-3 py-2.5">
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{a.title}</span>
                <span className="block truncate text-[12.5px] text-muted-foreground" suppressHydrationWarning>
                  {fill(c.homeworkFrom, { org: a.orgName, batch: a.batchName })} · {fill(c.dueIn, { t: fmt.relative(a.dueAt) })}
                </span>
              </span>
              {done ? (
                <span className="text-[13px] font-medium text-primary">{c.homeworkDone}</span>
              ) : (
                <Button asChild size="lg" className="h-9 rounded-xl px-3.5">
                  <ForwardLink href={`/practice/set?ids=${a.questionIds.join(",")}&title=${encodeURIComponent(a.title)}&back=/today`}>{c.startHw}</ForwardLink>
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** PLN-03: this week's chapters from the student's plan, ticked as they reach Proficient. */
export function ThisWeekCard({ subjectIds, examDate }: { subjectIds: string[]; examDate?: string }) {
  const c = useCopy(todayCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const now = useNow();
  const topicStats = useProgress((s) => s.topicStats);
  const placement = useAccount((s) => s.placement);
  const hours = useAccount((s) => s.studyHours);
  const ticks = useAccount((s) => s.planTicks);
  const levels = useMemo(() => chapterLevels(topicStats, placement), [topicStats, placement]);
  const week = useMemo(() => buildPlan({ today: dayKey(now), examDate, subjectIds, levels, hoursPerDay: hours }).weeks[0], [now, examDate, subjectIds, levels, hours]);
  if (!week || !week.chapters.length) return null;
  return (
    <ForwardLink href="/plan" className="block rounded-3xl bg-card p-4 ring-1 ring-border hover:ring-foreground/20">
      <p className="text-sm font-semibold">{c.thisWeek}</p>
      <p className="text-[12.5px] text-muted-foreground">{c.thisWeekSub}</p>
      <ul className="mt-3 space-y-2">
        {week.chapters.map((ch) => {
          const chapter = chapterById.get(ch.id);
          const done = ["proficient", "mastered"].includes(levels[ch.id] ?? "") || ticks.includes(ch.id);
          return (
            <li key={ch.id} className="flex items-center gap-2.5 text-[14px]">
              <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border-[1.5px]", done ? "border-primary bg-primary text-primary-foreground" : "border-foreground/30")} aria-hidden>
                {done && <Check className="size-3" strokeWidth={3} />}
              </span>
              <span className={cn("min-w-0 flex-1 truncate", done && "text-muted-foreground line-through")}>
                {bi(subjectById.get(ch.subjectId)?.name)} · {fmt.num(chapter?.number ?? 0)}. {bi(chapter?.name)}
              </span>
            </li>
          );
        })}
      </ul>
    </ForwardLink>
  );
}

/** PRV-04: while a deletion request is pending, every visit says when and how to cancel it. */
export function DeletionBanner() {
  const c = useCopy(todayCopy);
  const { fmt } = usePrefs();
  const at = useAccount((s) => s.deletionRequestedAt);
  if (!at) return null;
  const on = new Date(Date.parse(at) + 14 * 86_400_000).toISOString();
  return (
    <ForwardLink href="/me/privacy" className="flex items-center gap-3 rounded-3xl bg-coral-soft p-4 text-coral-ink">
      <Emoji3D name="hourglass-not-done" size={36} />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold" suppressHydrationWarning>{fill(c.deletionTitle, { d: fmt.date(on, { day: "numeric", month: "long" }) })}</span>
        <span className="block text-[13px]">{c.deletionBody}</span>
      </span>
    </ForwardLink>
  );
}

/** REN-01: a reminder 7 days and 1 day before Plus or the free trial runs out. */
export function RenewalBanner() {
  const c = useCopy(todayCopy);
  const { fmt } = usePrefs();
  const now = useNow();
  const plan = useAccount((s) => s.plan);
  const until = useAccount((s) => s.planExpiresAt);
  const trial = useAccount((s) => s.trialEndsAt);
  const { source } = useEntitlements();
  const left = (Date.parse(until) - now) / 86_400_000;
  if (plan === "free" || source === "institution" || left > 7 || left <= 0) return null;
  return (
    <div className="flex items-center gap-3 rounded-3xl bg-marigold-soft p-4 text-marigold-ink">
      <Emoji3D name="hourglass-not-done" size={40} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold" suppressHydrationWarning>
          {fill(trial ? c.trialTitle : c.renewTitle, { t: fmt.relative(until) })}
        </p>
        <p className="text-[13px]">{c.renewBody}</p>
      </div>
      <Button asChild size="lg" variant="marigold" className="rounded-xl">
        <ForwardLink href="/plans">{c.renew}</ForwardLink>
      </Button>
    </div>
  );
}

/** LIV-01, LIV-02: the class's next live test when no lobby is open yet, with one-tap registration. */
export function NextLiveCard({ exam, title }: { exam: LiveExam; title: string }) {
  const c = useCopy(todayCopy);
  const { fmt } = usePrefs();
  const registered = useAccount((s) => s.registeredLive.includes(exam.id));
  const toggle = useAccount((s) => s.toggleLive);
  return (
    <div className="flex items-center gap-3.5 rounded-3xl bg-card p-4 ring-1 ring-border">
      <ForwardLink href={`/live/${exam.id}`} className="flex min-w-0 flex-1 items-center gap-3.5">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-coral-soft text-coral-ink">
          <Radio className="size-5" aria-hidden />
        </span>
        <span className="min-w-0">
          <span className="block text-[13px] text-muted-foreground">{c.liveNext}</span>
          <span className="block truncate font-semibold">{title}</span>
          <span className="num block text-[13px] text-muted-foreground" suppressHydrationWarning>
            {fmt.date(exam.startsAt, { weekday: "long", day: "numeric", month: "short" })} · {fmt.time(exam.startsAt)}
          </span>
        </span>
      </ForwardLink>
      <Button
        size="lg"
        variant={registered ? "secondary" : "default"}
        className="h-9 shrink-0 rounded-xl px-3"
        onClick={() => toggle(exam.id, { title: exam.title, startsAt: exam.startsAt })}
        aria-pressed={registered}
      >
        {registered ? <Check /> : null}
        {registered ? c.liveRegistered : c.liveRegister}
      </Button>
    </div>
  );
}
