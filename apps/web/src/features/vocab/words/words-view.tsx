"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { ChipRow } from "@/components/shared/segmented";
import { useFormat } from "@/components/providers/prefs-provider";
import { Button } from "@/components/ui/button";
import { ForwardLink } from "@/components/shared/nav-link";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { SENTENCES, WORDS, type SentenceRef, type WordRef } from "@/lib/vocab";
import { isDueWord, isHardWord, isMastered, useVocab } from "@/stores/vocab-store";
import { SentenceCard } from "@/features/vocab/learn/sentence-card";
import { RowList, WordRow } from "@/features/vocab/learn/word-row";
import { WordSheet } from "@/features/vocab/learn/word-sheet";
import { wordsCopy } from "./copy";

import { FILTERS, type Filter } from "./filters";
const PAGE = 60;

/** Newest day first, so today's list is on top. */
const ALL_WORDS = [...WORDS].reverse();
const ALL_SENTENCES = [...SENTENCES].reverse();

const norm = (s: string) => s.toLowerCase().replace(/[–—-]/g, " ").replace(/\s+/g, " ").trim();
const WORD_TEXT = new Map(ALL_WORDS.map((w) => [w.id, norm([w.en, w.bn, w.forms ?? ""].join(" | "))]));
const SENTENCE_TEXT = new Map(ALL_SENTENCES.map((s) => [s.id, norm([s.en, s.bn, s.note].join(" | "))]));

const EMPTY: Partial<Record<Filter, { art: string; title: "emptyDue" | "emptyHard" | "emptyNew" | "emptyMastered" | "emptyLearned"; body: "emptyDueBody" | "emptyHardBody" | "emptyNewBody" | "emptyMasteredBody" | "emptyLearnedBody" }>> = {
  learned: { art: "seedling", title: "emptyLearned", body: "emptyLearnedBody" },
  due: { art: "check-mark-button", title: "emptyDue", body: "emptyDueBody" },
  hard: { art: "flexed-biceps", title: "emptyHard", body: "emptyHardBody" },
  new: { art: "party-popper", title: "emptyNew", body: "emptyNewBody" },
  mastered: { art: "seedling", title: "emptyMastered", body: "emptyMasteredBody" },
};

/**
 * Search every word and sentence, cloned from PLUS-MCQ's search screen, with status filters.
 * Learned is everything graded at least once, so it is where finished cards are found again.
 */
export function WordsView({ initialFilter = "all" }: { initialFilter?: Filter }) {
  const c = useCopy(wordsCopy);
  const fmt = useFormat();
  const cards = useVocab((s) => s.cards);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState<Filter>(initialFilter);
  const [open, setOpen] = useState<WordRef | undefined>();
  const query = norm(useDeferredValue(text));
  const key = `${query}|${filter}`;
  const [limit, setLimit] = useState({ key, n: PAGE });
  const shown = limit.key === key ? limit.n : PAGE;

  /** Items matching the text, then the count each chip would show. */
  const { words, sentences, counts } = useMemo(() => {
    const st = { cards, log: {} };
    const w = query ? ALL_WORDS.filter((x) => WORD_TEXT.get(x.id)!.includes(query)) : ALL_WORDS;
    const s = query ? ALL_SENTENCES.filter((x) => SENTENCE_TEXT.get(x.id)!.includes(query)) : ALL_SENTENCES;
    const test: Record<Filter, (id: string) => boolean> = {
      all: () => true,
      words: () => true,
      sentences: () => true,
      due: (id) => isDueWord(st, id),
      hard: (id) => isHardWord(st, id),
      new: (id) => !cards[id],
      learned: (id) => Boolean(cards[id]),
      mastered: (id) => isMastered(st, id),
    };
    const counts = {} as Record<Filter, number>;
    for (const f of FILTERS) {
      counts[f] = f === "words" ? w.length : f === "sentences" ? s.length : w.filter((x) => test[f](x.id)).length + s.filter((x) => test[f](x.id)).length;
    }
    const pick = test[filter];
    return {
      words: filter === "sentences" ? [] : w.filter((x) => pick(x.id)),
      sentences: filter === "words" ? [] : s.filter((x) => pick(x.id)),
      counts,
    };
  }, [cards, query, filter]);

  const total = words.length + sentences.length;
  const empty = EMPTY[filter];
  const label: Record<Filter, string> = { all: c.all, words: c.words, sentences: c.sentences, learned: c.learned, due: c.due, hard: c.hard, new: c.fresh, mastered: c.mastered };

  return (
    <>
      <PageHeader back="/learn" backLabel={c.back} title={c.title} className="pb-3" />
      <div className="sticky top-[calc(var(--safe-top)+3.5rem)] z-10 -mx-4 bg-background px-4 pt-1 pb-3 sm:-mx-6 sm:px-6 lg:top-16">
        <label className="flex h-12 items-center gap-2.5 rounded-2xl bg-card px-4 ring-1 ring-border focus-within:ring-2 focus-within:ring-primary/50">
          <Search className="size-5 text-muted-foreground" aria-hidden />
          <input autoFocus value={text} onChange={(e) => setText(e.target.value)} placeholder={c.placeholder} className="h-full min-w-0 flex-1 bg-transparent text-[16px] outline-none placeholder:text-muted-foreground" type="search" enterKeyHint="search" aria-label={c.title} autoCapitalize="none" autoCorrect="off" spellCheck={false} />
          {text && (
            <button type="button" onClick={() => setText("")} className="grid size-7 place-items-center rounded-full bg-muted" aria-label={c.clear}>
              <X className="size-4" />
            </button>
          )}
        </label>
        <ChipRow
          className="mt-3"
          value={filter}
          onChange={setFilter}
          options={FILTERS.map((f) => ({
            value: f,
            label: (
              <span className="num">
                {label[f]} <span className="opacity-60">{fmt.num(counts[f])}</span>
              </span>
            ),
          }))}
        />
      </div>

      {total === 0 ? (
        query || !empty ? <EmptyState art="thinking-face" title={c.none} body={c.noneBody} /> : <EmptyState art={empty.art} title={c[empty.title]} body={c[empty.body]} />
      ) : (
        <>
          <div className="mb-1 flex items-center justify-between gap-3 px-1">
            <p className="num text-sm text-muted-foreground" aria-live="polite">
              {fill(c.results, { n: fmt.num(total) })}
            </p>
            {filter === "learned" && (
              <Button asChild variant="soft" size="sm" className="rounded-full">
                <ForwardLink href="/study/quick">{c.practiseLearned}</ForwardLink>
              </Button>
            )}
          </div>
          {words.length > 0 && (
            <Section title={<span className="num">{`${c.words} · ${fmt.num(words.length)}`}</span>} className="pt-2">
              <RowList>
                {words.slice(0, shown).map((w) => (
                  <WordRow key={w.id} word={w} onOpen={setOpen} showDay />
                ))}
              </RowList>
              <More left={words.length - shown} onMore={() => setLimit({ key, n: shown + PAGE })} label={c.showMore} />
            </Section>
          )}
          {sentences.length > 0 && (
            <Section title={<span className="num">{`${c.sentences} · ${fmt.num(sentences.length)}`}</span>} className="pb-8">
              <ul className="space-y-2.5">
                {sentences.slice(0, shown).map((s: SentenceRef) => (
                  <SentenceCard key={s.id} sentence={s} showDay />
                ))}
              </ul>
              <More left={sentences.length - shown} onMore={() => setLimit({ key, n: shown + PAGE })} label={c.showMore} />
            </Section>
          )}
        </>
      )}
      <WordSheet word={open} open={Boolean(open)} onOpenChange={(o) => !o && setOpen(undefined)} />
    </>
  );
}

function More({ left, onMore, label }: { left: number; onMore: () => void; label: string }) {
  const fmt = useFormat();
  if (left <= 0) return null;
  return (
    <Button variant="outline" size="xl" className="mt-3 w-full" onClick={onMore}>
      <span className="num">{fill(label, { n: fmt.num(Math.min(left, PAGE)) })}</span>
    </Button>
  );
}
