"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { LiveEmoji } from "@/components/media/live-emoji";
import { ForwardLink } from "@/components/shared/nav-link";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { useFormat, usePrefs } from "@/components/providers/prefs-provider";
import { grammarCopy } from "@/features/vocab/grammar/copy";
import { norm, SearchField, StructureCard } from "@/features/vocab/grammar/parts";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { DAYS, dayLabel, sentencesOfDay } from "@/lib/vocab";
import { SentenceCard } from "./sentence-card";

/** Every day's sentences, newest day first, so today's ten are on top. */
const BY_DAY = [...DAYS].reverse().map((d) => ({ id: d.id, sentences: sentencesOfDay(d.id) }));
const TEXT = new Map(BY_DAY.flatMap((d) => d.sentences.map((x) => [x.id, norm([x.en, x.bn, x.note].join(" | "))] as const)));

/** All the work sentences, searchable, grouped by day, with the two sentence drills on top. */
export function SentencesView() {
  const c = useCopy(grammarCopy);
  const fmt = useFormat();
  const { locale } = usePrefs();
  const [text, setText] = useState("");
  const q = norm(useDeferredValue(text));
  const groups = useMemo(() => BY_DAY.map((d) => ({ ...d, sentences: q ? d.sentences.filter((x) => TEXT.get(x.id)!.includes(q)) : d.sentences })).filter((d) => d.sentences.length), [q]);

  return (
    <>
      <PageHeader back="/learn" backLabel={c.learn} title={c.sentencesTitle} subtitle={c.sentencesSub} />

      <StructureCard className="mb-2.5" />
      <div className="grid grid-cols-2 gap-2.5">
        <DrillTile href="/drill/build?from=sentences" emoji="puzzle-piece" title={c.buildIt} sub={c.buildItSub} />
        <DrillTile href="/drill/speak?from=sentences" emoji="speaking-head" title={c.sayIt} sub={c.sayItSub} />
      </div>

      <div className="sticky top-[calc(var(--safe-top)+3.5rem)] z-10 -mx-4 mt-4 bg-background px-4 py-2 sm:-mx-6 sm:px-6 lg:top-16">
        <SearchField value={text} onChange={setText} placeholder={c.sentencesSearch} label={c.search} />
      </div>

      {groups.length === 0 ? (
        <EmptyState art="thinking-face" title={c.noMatch} body={c.noMatchBody} />
      ) : (
        groups.map((d) => (
          <Section key={d.id} title={<span className="num">{fill(c.dayGroup, { d: dayLabel(d.id, locale), n: fmt.num(d.sentences.length) })}</span>} className="pb-2">
            <ul className="space-y-2.5">
              {d.sentences.map((x) => (
                <SentenceCard key={x.id} sentence={x} />
              ))}
            </ul>
          </Section>
        ))
      )}
      <div className="h-6" />
    </>
  );
}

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
