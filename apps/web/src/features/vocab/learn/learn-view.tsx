"use client";

import { ChevronRight, Search } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { ForwardLink } from "@/components/shared/nav-link";
import { Section } from "@/components/shared/section";
import { Stat } from "@/components/shared/stat";
import { Meter } from "@/components/shared/progress-ring";
import { Pill } from "@/components/shared/pill";
import { useFormat, usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { DAYS, SENTENCES, WORDS, dayLabel, sentencesOfDay } from "@/lib/vocab";
import { useVocab } from "@/stores/vocab-store";
import { learnCopy } from "./copy";
import { DayBook } from "./day-book";
import { allStats, dayStats } from "./stats";

/** Newest first; the list never loses a day. */
const NEWEST_FIRST = DAYS.map((d, i) => ({ day: d, no: i + 1 })).reverse();

/**
 * The Learn tab, cloned from PLUS-MCQ's subject shelf: every day is a small book with its first
 * word's 3D picture on the cover and its progress under it.
 */
export function LearnView() {
  const c = useCopy(learnCopy);
  const fmt = useFormat();
  const { locale } = usePrefs();
  const cards = useVocab((s) => s.cards);
  const all = allStats(cards);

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
        <Stat value={fmt.num(all.learned)} label={c.learned} />
        <Stat value={fmt.num(all.mastered)} label={c.mastered} tone={all.mastered ? "text-primary" : undefined} />
      </div>

      <Section title={c.days} description={c.daysNote} className="pt-5">
        <ul className="space-y-2.5">
          {NEWEST_FIRST.map(({ day, no }, i) => {
            const st = dayStats(day.id, cards);
            const sentences = sentencesOfDay(day.id).length;
            return (
              <li key={day.id}>
                <ForwardLink href={`/learn/${day.id}`} className="pressable group flex items-center gap-4 rounded-2xl bg-card p-3 pr-2 ring-1 ring-border hover:ring-foreground/20">
                  <DayBook no={no} emoji={day.words[0]?.emoji ?? "open-book"} number={fmt.num(no)} className="transition-transform duration-300 group-hover:-translate-y-0.5" />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="num truncate text-[15.5px] font-semibold">{dayLabel(day.id, locale)}</span>
                      {i === 0 && <Pill tone="brand">{c.newest}</Pill>}
                    </span>
                    <span className="num mt-0.5 block truncate text-[13px] text-muted-foreground">{fill(c.dayCounts, { n: fmt.num(st.fresh), l: fmt.num(st.learned) })}</span>
                    <span className="num block truncate text-[13px] text-muted-foreground">{fill(c.daySentences, { n: fmt.num(sentences) })}</span>
                    <span className="mt-2 flex items-center gap-2">
                      <Meter value={st.total ? st.learned / st.total : 0} className="h-1 flex-1" label={fill(c.dayProgress, { p: fmt.pct(st.total ? st.learned / st.total : 0) })} />
                      <span className="num text-[11px] text-muted-foreground">{fmt.pct(st.total ? st.learned / st.total : 0)}</span>
                    </span>
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-muted-foreground/60" aria-hidden />
                </ForwardLink>
              </li>
            );
          })}
        </ul>
      </Section>
    </>
  );
}
