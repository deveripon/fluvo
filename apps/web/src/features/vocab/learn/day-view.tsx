"use client";

import { ShareButton } from "@/features/vocab/share/share-button";
import { useState } from "react";
import { Deferred } from "@/components/shared/deferred";
import { Check, ChevronRight, Minus } from "lucide-react";
import { Emoji3D } from "@/components/media/emoji-3d";
import { LiveEmoji } from "@/components/media/live-emoji";
import { PageHeader } from "@/components/shared/page-header";
import { ForwardLink } from "@/components/shared/nav-link";
import { Section } from "@/components/shared/section";
import { Segmented } from "@/components/shared/segmented";
import { useFormat, usePrefs } from "@/components/providers/prefs-provider";
import { Button } from "@/components/ui/button";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { GROUPS, GROUP_EMOJI, GROUP_LABEL, dayLabel, sentencesOfDay, wordsOfDay, type WordRef } from "@/lib/vocab";
import { newIdsOfDay, newSentenceIdsOfDay, useVocab } from "@/stores/vocab-store";
import { useDhakaDay } from "@/hooks/use-clock";
import { DayLessons } from "@/features/vocab/today/lesson-cards";
import { cn } from "@/lib/utils";
import { learnCopy } from "./copy";
import { SentenceCard } from "./sentence-card";
import { dayProgress, dayStats, itemStatus, statusCounts, STATUS_ORDER, type ItemStatus } from "./stats";
import { DayCompleteBanner } from "./day-trophy";
import { RowList, WordRow } from "./word-row";
import { WordSheet } from "./word-sheet";

type Tab = "words" | "sentences";
type Filter = "all" | ItemStatus;

const STATUS_KEY = { learned: "statusLearned", hard: "statusHard", mastered: "statusMastered", new: "statusNew", skipped: "statusSkipped" } as const;

/**
 * One day's page, cloned from PLUS-MCQ's chapter page: actions on top, what was done that day
 * (sessions, cards, grammar answers, lessons), then its words by group or its sentences, each
 * with its status and a filter by status (Ripon, 2 Dec 2026: earlier days stay, with what was
 * learned or skipped).
 */
export function DayView({ dayId }: { dayId: string }) {
  const c = useCopy(learnCopy);
  const bi = useBi();
  const fmt = useFormat();
  const { locale } = usePrefs();
  const cards = useVocab((s) => s.cards);
  const [tab, setTab] = useState<Tab>("words");
  const [open, setOpen] = useState<WordRef | undefined>();
  const [filter, setFilter] = useState<Filter>("all");
  const today = useDhakaDay();

  const words = wordsOfDay(dayId);
  const sentences = sentencesOfDay(dayId);
  const st = dayStats(dayId, cards);
  // Sentences count too, as on the calendar: a skipped sentence can be learned from here later.
  const fresh = newIdsOfDay({ cards, log: {} }, dayId).length + newSentenceIdsOfDay({ cards, log: {} }, dayId).length;
  const done = dayProgress(dayId, cards);
  const q = `day=${encodeURIComponent(dayId)}`;
  // Statuses need the phone's date (new on the day itself, skipped after it), so they wait for it.
  const statusOf = (id: string) => (today ? itemStatus(cards[id], dayId, today) : undefined);
  const ids = tab === "words" ? words.map((w) => w.id) : sentences.map((x) => x.id);
  const counts = today ? statusCounts(ids, cards, dayId, today) : null;
  const keep = (id: string) => filter === "all" || statusOf(id) === filter;

  return (
    <>
      <PageHeader back="/learn" backLabel={c.title} title={dayLabel(dayId, locale)} actions={<ShareButton what={{ kind: "day", dayId }} />} subtitle={<span className="num">{fill(c.daySub, { t: fmt.num(st.total), l: fmt.num(st.learned), m: fmt.num(st.mastered) })}</span>}>
        <div className="mt-5 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
          {fresh > 0 ? (
            <Button asChild size="xl" className="col-span-2">
              <ForwardLink href={`/study/new?${q}`}>
                <span className="num">{fill(c.learnNew, { n: fmt.num(fresh) })}</span>
              </ForwardLink>
            </Button>
          ) : (
            <Button size="xl" className="col-span-2" disabled>
              {c.noNew}
            </Button>
          )}
          <Button asChild size="xl" variant="outline">
            <ForwardLink href={`/study/day?${q}`}>{c.practiseAll}</ForwardLink>
          </Button>
          <Button asChild size="xl" variant="soft">
            <ForwardLink href={`/drill/mix?from=day&${q}`}>{c.quizDay}</ForwardLink>
          </Button>
        </div>
      </PageHeader>

      {done.complete && <DayCompleteBanner dayId={dayId} items={done.total} />}

      {today && dayId <= today && <ThatDay dayId={dayId} isToday={dayId === today} />}
      <Deferred minHeight={1600}>
        {today && dayId <= today && <DayLessons date={dayId} title={dayId === today ? undefined : c.dayLessonsTitle} description={c.dayLessonsSub} more={false} />}

        <Segmented
          value={tab}
          onChange={(t) => {
            setTab(t);
            setFilter("all");
          }}
          ariaLabel={c.title}
          options={[
            { value: "words", label: <span className="num">{`${c.words} · ${fmt.num(words.length)}`}</span> },
            { value: "sentences", label: <span className="num">{`${c.sentences} · ${fmt.num(sentences.length)}`}</span> },
          ]}
        />

        {counts && (
          <div role="group" aria-label={c.statusFilter} className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
            {(["all", ...STATUS_ORDER] as Filter[])
              .filter((f) => f === "all" || counts[f] > 0)
              .map((f) => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={filter === f}
                  onClick={() => setFilter(f)}
                  className={cn("pressable flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13.5px] font-medium ring-1 transition-colors", filter === f ? "bg-accent text-accent-foreground ring-transparent" : "bg-card text-muted-foreground ring-border hover:bg-muted")}
                >
                  {f === "all" ? c.statusAll : c[STATUS_KEY[f]]}
                  <span className="num text-[12px] opacity-75">{fmt.num(f === "all" ? ids.length : counts[f])}</span>
                </button>
              ))}
          </div>
        )}

        {tab === "words" ? (
          <>
            {words.filter((w) => keep(w.id)).length === 0 && <p className="px-1 py-8 text-center text-[14px] text-muted-foreground">{c.noneInStatus}</p>}
            {GROUPS.map((g) => {
              const list = words.filter((w) => w.group === g && keep(w.id));
              if (!list.length) return null;
              return (
                <Section
                  key={g}
                  title={
                    <span className="flex items-center gap-2.5">
                      <Emoji3D name={GROUP_EMOJI[g]} size={28} />
                      <span>{bi(GROUP_LABEL[g])}</span>
                      <span className="num text-sm font-normal text-muted-foreground">{fmt.num(list.length)}</span>
                    </span>
                  }
                >
                  <RowList>
                    {list.map((w) => (
                      <WordRow key={w.id} word={w} onOpen={setOpen} status={statusOf(w.id)} />
                    ))}
                  </RowList>
                </Section>
              );
            })}
            <p className="px-1 pb-6 text-[12.5px] text-muted-foreground">{c.legend}</p>
            <WordSheet word={open} open={Boolean(open)} onOpenChange={(o) => !o && setOpen(undefined)} />
          </>
        ) : (
          <Section description={c.sentencesNote} className="pb-8">
            <div className="mb-3 grid grid-cols-2 gap-2.5">
              <DrillTile href={`/drill/build?from=sentences&${q}`} emoji="puzzle-piece" title={c.buildIt} sub={c.buildItSub} />
              <DrillTile href={`/drill/speak?from=sentences&${q}`} emoji="speaking-head" title={c.sayIt} sub={c.sayItSub} />
            </div>
            <ul className="space-y-2.5">
              {sentences
                .filter((x) => keep(x.id))
                .map((x) => (
                  <SentenceCard key={x.id} sentence={x} status={statusOf(x.id)} />
                ))}
            </ul>
          </Section>
        )}
      </Deferred>
    </>
  );
}

/** A drill entry for the day's sentences, styled like PLUS-MCQ's question-type tiles. */
function DrillTile({ href, emoji, title, sub }: { href: string; emoji: string; title: string; sub: string }) {
  return (
    <ForwardLink href={href} className="pressable flex items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-border hover:ring-foreground/20">
      <LiveEmoji name={emoji} size={36} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{title}</span>
        <span className="block truncate text-[12.5px] text-muted-foreground">{sub}</span>
      </span>
      <ChevronRight className="size-4 shrink-0 text-muted-foreground/60" aria-hidden />
    </ForwardLink>
  );
}

/**
 * What was done on the day: the morning and evening sessions, cards graded, new items learned and
 * grammar answers, from the day log. A session not done shows as missed once the day is over.
 */
function ThatDay({ dayId, isToday }: { dayId: string; isToday: boolean }) {
  const c = useCopy(learnCopy);
  const fmt = useFormat();
  const L = useVocab((s) => s.log[dayId]);
  const sessions = [
    { key: "m", label: c.morningSession, done: Boolean(L?.m) },
    { key: "e", label: c.eveningSession, done: Boolean(L?.e) },
  ];
  const stats = [
    { key: "c", label: c.dayCards, value: L?.c ?? 0 },
    { key: "n", label: c.dayNewLearned, value: L?.n ?? 0 },
    { key: "g", label: c.dayGrammar, value: L?.g ?? 0 },
  ];
  return (
    <Section title={isToday ? c.thatDayToday : c.thatDay}>
      <div className="rounded-3xl bg-card p-4 ring-1 ring-border">
        <dl className="grid grid-cols-3 gap-2 text-center">
          {stats.map((x) => (
            <div key={x.key}>
              <dd className="num text-[1.4rem] leading-tight font-semibold">{fmt.num(x.value)}</dd>
              <dt className="text-[12.5px] text-muted-foreground">{x.label}</dt>
            </div>
          ))}
        </dl>
        <ul className="mt-4 grid grid-cols-2 gap-2 border-t pt-4">
          {sessions.map((x) => (
            <li key={x.key} className={cn("flex items-center gap-2 rounded-2xl px-3 py-2.5 text-[13.5px] ring-1", x.done ? "bg-brand-soft text-brand-ink ring-transparent" : "bg-card text-muted-foreground ring-border")}>
              <span className={cn("grid size-6 shrink-0 place-items-center rounded-full", x.done ? "bg-primary text-primary-foreground" : "bg-muted")}>
                {x.done ? <Check className="size-3.5" strokeWidth={3} aria-hidden /> : <Minus className="size-3.5" aria-hidden />}
              </span>
              <span className="min-w-0">
                <span className="block truncate font-medium">{x.label}</span>
                <span className="block text-[12px] opacity-80">{x.done ? c.sessionDone : isToday ? c.sessionOpen : c.sessionMissed}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
