"use client";

import { PlayCircle } from "lucide-react";
import type { ConceptCard } from "@plusmcq/contracts";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Formula, MathText } from "@/components/shared/math-text";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { questionCopy } from "./copy";

/** The idea behind the question, in one card (WRL-01), with an optional short video (WRL-05). */
export function ConceptSheet({ concept, open, onOpenChange }: { concept?: ConceptCard; open: boolean; onOpenChange: (open: boolean) => void }) {
  const c = useCopy(questionCopy);
  const bi = useBi();
  const { prefs, fmt } = usePrefs();
  if (!concept) return null;
  return (
    <ResponsiveSheet open={open} onOpenChange={onOpenChange} title={bi(concept.title)} description={c.concept}>
      <div className="space-y-4">
        <MathText text={bi(concept.body)} className="font-paper text-[1.02rem] leading-[1.75]" as="div" />
        {concept.formula && (
          <div className="rounded-xl bg-surface-2 px-3 py-2 ring-1 ring-border">
            <Formula tex={concept.formula} />
          </div>
        )}
        {concept.videoMinutes && (
          <div className="flex items-center gap-3 rounded-xl bg-graphite p-3 text-background">
            <span className="grid size-12 place-items-center rounded-lg bg-background/10">
              <PlayCircle className="size-7" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{fill(c.video, { n: fmt.num(concept.videoMinutes) })}</span>
              <span className="block text-[12px] opacity-70">{prefs.dataSaver ? c.videoSoon : bi(concept.title)}</span>
            </span>
            <span className="rounded-lg bg-background px-3 py-1.5 text-sm font-semibold text-foreground">{c.watch}</span>
          </div>
        )}
      </div>
    </ResponsiveSheet>
  );
}
