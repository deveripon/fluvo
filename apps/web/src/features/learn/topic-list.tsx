"use client";

import { useState } from "react";
import { BookOpenText, ChevronRight } from "lucide-react";
import type { ConceptCard, Topic, TopicMastery } from "@plusmcq/contracts";
import { MasteryDot, MASTERY_LABEL } from "@/components/shared/mastery";
import { ForwardLink } from "@/components/shared/nav-link";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { ConceptSheet } from "@/features/question/concept-sheet";
import { learnCopy } from "./copy";
import { useVersionedHref } from "./use-version";

/** Topics with their mastery step (SYL-03) and the concept card behind each (WRL-01). */
export function TopicList({ topics, mastery, concepts }: { topics: Topic[]; mastery: Record<string, TopicMastery>; concepts: Record<string, ConceptCard> }) {
  const c = useCopy(learnCopy);
  const bi = useBi();
  const { fmt, locale } = usePrefs();
  const vhref = useVersionedHref();
  const [open, setOpen] = useState<ConceptCard | undefined>();
  return (
    <>
      <ul className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
        {topics.map((t) => {
          const m = mastery[t.id];
          const concept = t.conceptCardId ? concepts[t.conceptCardId] : undefined;
          const level = m?.level ?? "not-started";
          return (
            <li key={t.id} className="flex items-center">
              <ForwardLink href={vhref(`/practice/topic/${t.id}`)} className="flex min-w-0 flex-1 items-center gap-3.5 py-3 pr-2 pl-4 hover:bg-muted/50">
                <MasteryDot level={level} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-medium">{bi(t.name)}</span>
                  <span className="num block text-[12.5px] text-muted-foreground">
                    {MASTERY_LABEL[level][locale]}
                    {m && m.answered > 0 && ` · ${fmt.num(m.correct)}/${fmt.num(m.answered)}`}
                  </span>
                </span>
                <ChevronRight className="size-4 text-muted-foreground/60" aria-hidden />
              </ForwardLink>
              {concept && (
                <button type="button" onClick={() => setOpen(concept)} className="mr-2 grid size-10 shrink-0 place-items-center rounded-xl text-lagoon hover:bg-lagoon-soft" aria-label={`${c.conceptCards}: ${bi(concept.title)}`}>
                  <BookOpenText className="size-5" />
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-2 px-1 text-[12.5px] text-muted-foreground">{c.legend}</p>
      <ConceptSheet concept={open} open={Boolean(open)} onOpenChange={(o) => !o && setOpen(undefined)} />
    </>
  );
}
