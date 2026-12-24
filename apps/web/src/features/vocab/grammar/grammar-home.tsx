"use client";

/*
 * What and why: the Grammar tab of Learn, the numbered path of chapters from sentence structure
 * to common mistakes, each with a tick once it is finished. Ripon (24 Dec 2026) asked for the
 * learning material and the vocabulary to sit in their own tabs, so this list moved here from
 * the Vocabulary tab.
 */

import { Check, ChevronRight } from "lucide-react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { PageHeader } from "@/components/shared/page-header";
import { ForwardLink } from "@/components/shared/nav-link";
import { useFormat } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useChaptersDone } from "@/lib/chapters-done";
import { cn } from "@/lib/utils";
import { learnCopy } from "@/features/vocab/learn/copy";
import { LearnTabs } from "@/features/vocab/learn/learn-tabs";
import { LEARN_PATH } from "./chapters";
import { grammarCopy } from "./copy";

/** The chapters in order, how many are finished, and a row per chapter. */
export function GrammarHome() {
  const c = useCopy(learnCopy);
  const g = useCopy(grammarCopy);
  const bi = useBi();
  const fmt = useFormat();
  const finished = useChaptersDone();
  const graded = LEARN_PATH.filter((p) => p.chapterId);
  const doneCount = graded.filter((p) => finished.includes(p.chapterId!)).length;
  return (
    <>
      <PageHeader title={c.title} subtitle={c.grammarSub} />
      <LearnTabs at="grammar" className="mb-5" />

      <div className="mb-4 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden>
          <div className="h-full rounded-full bg-primary" style={{ width: `${(doneCount / graded.length) * 100}%` }} />
        </div>
        <span className="num shrink-0 text-[13px] font-semibold text-muted-foreground">{fill(g.chaptersFinished, { n: fmt.num(doneCount), t: fmt.num(graded.length) })}</span>
      </div>

      <ol className="overflow-hidden rounded-3xl bg-card ring-1 ring-border [&>li+li]:border-t" aria-label={g.chaptersTitle}>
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
      <div className="h-8" />
    </>
  );
}
