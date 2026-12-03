"use client";

import { Deferred } from "@/components/shared/deferred";
import { Check, ChevronRight, Search } from "lucide-react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { PageHeader } from "@/components/shared/page-header";
import { ForwardLink } from "@/components/shared/nav-link";
import { Section } from "@/components/shared/section";
import { Stat } from "@/components/shared/stat";
import { Meter } from "@/components/shared/progress-ring";
import { Pill } from "@/components/shared/pill";
import { useFormat, usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { DAYS, SENTENCES, WORDS, dayLabel, latestDay, sentencesOfDay } from "@/lib/vocab";
import { useChaptersDone } from "@/lib/chapters-done";
import { cn } from "@/lib/utils";
import { useVocab } from "@/stores/vocab-store";
import { useDhakaDay } from "@/hooks/use-clock";
import { grammarCopy } from "@/features/vocab/grammar/copy";
import { LEARN_PATH } from "@/features/vocab/grammar/chapters";
import { learnCopy } from "./copy";
import { DayBook } from "./day-book";
import { CalendarButton } from "./day-calendar";
import { SentenceCard } from "./sentence-card";
import { allStats, dayProgress, dayStats } from "./stats";
import { DayTrophyBadge } from "./day-trophy";

/** Today's sentences shown on Learn before the link to all of them. */
const TODAY_SENTENCES = 3;

/** Newest first; the list never loses a day. */
const NEWEST_FIRST = DAYS.map((d, i) => ({ day: d, no: i + 1 })).reverse();

/**
 * The Learn tab, cloned from PLUS-MCQ's subject shelf: the learning material (sentences, tenses,
 * irregular verbs, idioms, work phrases, common mistakes), today's sentences, and every day as a
 * small book with its first word's 3D picture on the cover and its progress under it.
 */
export function LearnView() {
  const c = useCopy(learnCopy);
  const g = useCopy(grammarCopy);
  const fmt = useFormat();
  const { locale } = usePrefs();
  const cards = useVocab((s) => s.cards);
  const bi = useBi();
  const finished = useChaptersDone();
  const lessons = useVocab((s) => s.lessons);
  const today = useDhakaDay();
  const all = allStats(cards);
  const latest = latestDay();
  const todays = latest ? sentencesOfDay(latest.id) : [];

  return (
    <>
      <PageHeader title={c.title} subtitle={c.subtitle} />

      <ForwardLink href="/words" className="flex h-12 items-center gap-2.5 rounded-2xl bg-card px-4 text-muted-foreground ring-1 ring-border transition-colors hover:ring-foreground/20 active:bg-muted/50">
        <Search className="size-5" aria-hidden />
        <span className="truncate text-[16px]">{c.searchHint}</span>
      </ForwardLink>

      <div className="mt-5 grid grid-cols-4 gap-3 border-y py-4">
        <Stat value={fmt.num(WORDS.length)} label={c.words} />
        <Stat value={fmt.num(SENTENCES.length)} label={c.sentences} />
        <ForwardLink href="/words?f=learned" className="pressable -m-1 rounded-xl p-1 hover:bg-muted/60" aria-label={`${c.learned}: ${fmt.num(all.learned)}`}>
          <Stat value={fmt.num(all.learned)} label={<span className="underline decoration-dotted underline-offset-2">{c.learned}</span>} />
        </ForwardLink>
        <ForwardLink href="/words?f=mastered" className="pressable -m-1 rounded-xl p-1 hover:bg-muted/60" aria-label={`${c.mastered}: ${fmt.num(all.mastered)}`}>
          <Stat value={fmt.num(all.mastered)} label={<span className="underline decoration-dotted underline-offset-2">{c.mastered}</span>} tone={all.mastered ? "text-primary" : undefined} />
        </ForwardLink>
      </div>

      {/* Your days come first: the day's words are the daily habit (Ripon, 4 Dec 2026). */}
      <Section id="days" title={c.days} description={c.daysPick} className="scroll-mt-20 pt-5" action={<CalendarButton />}>
        <ul className="space-y-2.5">
          {NEWEST_FIRST.map(({ day, no }, i) => {
            const st = dayStats(day.id, cards);
            const daySentences = sentencesOfDay(day.id);
            const sentencesLearned = daySentences.filter((x) => cards[x.id]).length;
            const done = dayProgress(day.id, cards).complete;
            return (
              <li key={day.id}>
                <ForwardLink href={`/learn/${day.id}`} className="pressable group flex items-center gap-4 rounded-2xl bg-card p-3 pr-2 ring-1 ring-border hover:ring-foreground/20">
                  <DayBook no={no} emoji={day.words[0]?.emoji ?? "open-book"} number={fmt.num(no)} className="transition-transform duration-300 group-hover:-translate-y-0.5" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="num truncate text-[15.5px] font-semibold">{dayLabel(day.id, locale)}</span>
                      {i === 0 && <Pill tone="brand">{c.newest}</Pill>}
                      {done && <Pill tone="marigold">{c.dayCompleteShort}</Pill>}
                    </span>
                    <span className="num mt-0.5 block truncate text-[13px] text-muted-foreground">
                      {today && day.id < today ? fill(c.dayCountsPast, { l: fmt.num(st.learned), s: fmt.num(st.fresh) }) : fill(c.dayCounts, { n: fmt.num(st.fresh), l: fmt.num(st.learned) })}
                    </span>
                    <span className="num block truncate text-[13px] text-muted-foreground">
                      {fill(c.daySentencesLearned, { l: fmt.num(sentencesLearned), n: fmt.num(daySentences.length) })} · {fill(c.dayLessons, { n: fmt.num(lessons[day.id]?.length ?? 0) })}
                    </span>
                    <span className="mt-2 flex items-center gap-2">
                      <Meter value={st.total ? st.learned / st.total : 0} className="h-1 flex-1" label={fill(c.dayProgress, { p: fmt.pct(st.total ? st.learned / st.total : 0) })} />
                      <span className="num text-[11px] text-muted-foreground">{fmt.pct(st.total ? st.learned / st.total : 0)}</span>
                    </span>
                  </span>
                  {done && <DayTrophyBadge size={30} />}
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground/60" aria-hidden />
                </ForwardLink>
              </li>
            );
          })}
        </ul>
      </Section>

      <Deferred minHeight={900}>
        <Section title={g.chaptersTitle} description={g.chaptersSub} className="pt-5">
          <ol className="overflow-hidden rounded-3xl bg-card ring-1 ring-border [&>li+li]:border-t">
            {LEARN_PATH.map((p, i) => {
              const done = Boolean(p.chapterId && finished.includes(p.chapterId));
              return (
                <li key={p.href}>
                  <ForwardLink href={p.href} className="pressable flex min-h-[72px] items-center gap-3 px-4 py-3 hover:bg-muted/40">
                    <span className={cn("grid size-12 shrink-0 place-items-center rounded-2xl", p.look)}>
                      <LiveEmoji name={p.emoji} size={32} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="num block text-[12px] font-semibold text-muted-foreground">{fill(g.chapterN, { n: fmt.num(i + 1) })}</span>
                      <span className="block truncate text-[15.5px] leading-snug font-semibold">{bi(p.title)}</span>
                      <span className="block truncate text-[13px] text-muted-foreground">{bi(p.sub)}</span>
                    </span>
                    {done ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-soft px-2.5 py-1 text-[12px] font-semibold text-brand-ink">
                        <Check className="size-3.5" aria-hidden />
                        {g.chapterDone}
                      </span>
                    ) : (
                      <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
                    )}
                  </ForwardLink>
                </li>
              );
            })}
          </ol>
        </Section>

        {todays.length > 0 && (
          <Section title={g.todaySentences} href="/learn/sentences" linkLabel={g.allSentences}>
            <ul className="space-y-2.5">
              {todays.slice(0, TODAY_SENTENCES).map((x) => (
                <SentenceCard key={x.id} sentence={x} />
              ))}
            </ul>
          </Section>
        )}

      </Deferred>
    </>
  );
}
