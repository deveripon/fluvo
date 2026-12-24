"use client";

import { Deferred } from "@/components/shared/deferred";
import { useState } from "react";
import { ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shared/page-header";
import { ForwardLink } from "@/components/shared/nav-link";
import { Section } from "@/components/shared/section";
import { Stat } from "@/components/shared/stat";
import { Meter } from "@/components/shared/progress-ring";
import { Pill } from "@/components/shared/pill";
import { useFormat, usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { DAYS, SENTENCES, WORDS, dayLabel, latestDay, sentencesOfDay } from "@/lib/vocab";
import { useVocab } from "@/stores/vocab-store";
import { useDhakaDay } from "@/hooks/use-clock";
import { grammarCopy } from "@/features/vocab/grammar/copy";
import { learnCopy } from "./copy";
import { DayBook } from "./day-book";
import { CalendarButton } from "./day-calendar";
import { SentenceCard } from "./sentence-card";
import { allStats, dayProgress, dayStats } from "./stats";
import { DayTrophyBadge } from "./day-trophy";
import { LearnTabs } from "./learn-tabs";

/** Today's sentences shown on Learn before the link to all of them. */
const TODAY_SENTENCES = 3;
/** Days shown before "Show more": a week at a time keeps the list short on a phone. */
const DAYS_PER_PAGE = 7;

/** Newest first; the list never loses a day. */
const NEWEST_FIRST = DAYS.map((d, i) => ({ day: d, no: i + 1 })).reverse();

/**
 * The Vocabulary tab of Learn: search, totals, every day as a small book with its first word's
 * 3D picture on the cover and its progress under it (a week at a time), and today's sentences.
 * The grammar chapters live in the Grammar tab beside it (Ripon, 24 Dec 2026).
 */
export function LearnView() {
  const c = useCopy(learnCopy);
  const g = useCopy(grammarCopy);
  const fmt = useFormat();
  const { locale } = usePrefs();
  const cards = useVocab((s) => s.cards);
  const lessons = useVocab((s) => s.lessons);
  const today = useDhakaDay();
  const all = allStats(cards);
  const latest = latestDay();
  const todays = latest ? sentencesOfDay(latest.id) : [];
  // A week of days at a time; the calendar still reaches any day (Ripon, 24 Dec 2026).
  const [shown, setShown] = useState(DAYS_PER_PAGE);

  return (
    <>
      <PageHeader title={c.title} subtitle={c.subtitle} />
      <LearnTabs at="words" className="mb-4" />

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
          {NEWEST_FIRST.slice(0, shown).map(({ day, no }, i) => {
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
        {shown < NEWEST_FIRST.length && (
          <Button size="xl" variant="outline" className="mt-3 w-full" onClick={() => setShown((n) => n + DAYS_PER_PAGE)}>
            {fill(c.moreDays, { n: fmt.num(NEWEST_FIRST.length - shown) })}
          </Button>
        )}
      </Section>

      <Deferred minHeight={600}>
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
