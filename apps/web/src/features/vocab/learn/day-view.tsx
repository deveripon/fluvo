"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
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
import { newIdsOfDay, useVocab } from "@/stores/vocab-store";
import { learnCopy } from "./copy";
import { SentenceCard } from "./sentence-card";
import { dayStats } from "./stats";
import { RowList, WordRow } from "./word-row";
import { WordSheet } from "./word-sheet";

type Tab = "words" | "sentences";

/** One day's list, cloned from PLUS-MCQ's chapter page: actions on top, then words by group or the sentences. */
export function DayView({ dayId }: { dayId: string }) {
  const c = useCopy(learnCopy);
  const bi = useBi();
  const fmt = useFormat();
  const { locale } = usePrefs();
  const cards = useVocab((s) => s.cards);
  const [tab, setTab] = useState<Tab>("words");
  const [open, setOpen] = useState<WordRef | undefined>();

  const words = wordsOfDay(dayId);
  const sentences = sentencesOfDay(dayId);
  const st = dayStats(dayId, cards);
  const fresh = newIdsOfDay({ cards, log: {} }, dayId).length;
  const q = `day=${encodeURIComponent(dayId)}`;

  return (
    <>
      <PageHeader back="/learn" backLabel={c.title} title={dayLabel(dayId, locale)} subtitle={<span className="num">{fill(c.daySub, { t: fmt.num(st.total), l: fmt.num(st.learned), m: fmt.num(st.mastered) })}</span>}>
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

      <Segmented
        value={tab}
        onChange={setTab}
        ariaLabel={c.title}
        options={[
          { value: "words", label: <span className="num">{`${c.words} · ${fmt.num(words.length)}`}</span> },
          { value: "sentences", label: <span className="num">{`${c.sentences} · ${fmt.num(sentences.length)}`}</span> },
        ]}
      />

      {tab === "words" ? (
        <>
          {GROUPS.map((g) => {
            const list = words.filter((w) => w.group === g);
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
                    <WordRow key={w.id} word={w} onOpen={setOpen} />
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
            {sentences.map((s) => (
              <SentenceCard key={s.id} sentence={s} />
            ))}
          </ul>
        </Section>
      )}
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
