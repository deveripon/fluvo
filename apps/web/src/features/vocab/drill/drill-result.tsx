"use client";

import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "motion/react";
import { Check, ChevronRight } from "lucide-react";
import { FocusFrame } from "@/components/app/focus-frame";
import { Button } from "@/components/ui/button";
import { LiveEmoji } from "@/components/media/live-emoji";
import { ProgressRing } from "@/components/shared/progress-ring";
import { Stat } from "@/components/shared/stat";
import { BackLink, ForwardLink } from "@/components/shared/nav-link";
import { ListenButton } from "@/features/vocab/learn/listen-button";
import { practiceCopy } from "@/features/vocab/practice/copy";
import { ShareButton } from "@/features/vocab/share/share-button";
import { useFormat } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics";
import type { DrillKind } from "./kinds";
import type { Question } from "./questions";
import type { Resolved } from "./drill-screen";
import { drillCopy } from "./copy";

/** The end of a round, in PLUS-MCQ's result style: picture, score ring, stats, words to review. */
export function DrillResult({ kind, questions, results, bestCombo, seconds, closeHref, onAgain }: { kind: DrillKind; questions: Question[]; results: (Resolved | undefined)[]; bestCombo: number; seconds: number; closeHref: string; onAgain: () => void }) {
  const c = useCopy(drillCopy);
  const pc = useCopy(practiceCopy);
  const fmt = useFormat();
  const reduce = useReducedMotion();
  const right = results.filter((r) => r && r.outcome !== "wrong").length;
  const ratio = questions.length ? right / questions.length : 0;
  const art = ratio >= 0.8 ? "trophy" : ratio >= 0.5 ? "flexed-biceps" : "seedling";
  const headline = ratio >= 0.8 ? c.doneGreat : ratio >= 0.5 ? c.doneGood : c.doneKeep;

  // One count per finished round; the ref keeps a re-render (or strict mode's second run) from adding another.
  const counted = useRef(false);
  useEffect(() => {
    if (counted.current) return;
    counted.current = true;
    track({ event: "practice_done", props: { kind, questions: questions.length, right, seconds: Math.round(seconds) } });
  }, [kind, questions.length, right, seconds]);

  // Anything not right on the first try, once per item.
  const review = [...new Map(questions.map((q, i) => [q, results[i]] as const).filter(([, r]) => !r || r.outcome !== "correct" || r.assisted).map(([q, r]) => [q.itemId, { q, wrong: !r || r.outcome === "wrong" }])).values()];

  return (
    <FocusFrame
      closeHref={closeHref}
      closeLabel={c.close}
      top={<span className="truncate text-sm font-medium text-muted-foreground">{c.doneTitle}</span>}
      bottom={
        <div className="flex gap-2">
          <Button size="xl" variant="secondary" className="flex-1" asChild>
            <BackLink href={closeHref}>{c.back}</BackLink>
          </Button>
          <Button size="xl" className="flex-1" onClick={onAgain}>
            {c.playAgain}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col items-center pt-6 text-center">
        <motion.div initial={reduce ? false : { scale: 0.4, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}>
          <LiveEmoji name={art} size={104} priority />
        </motion.div>
        <h1 className="display-tight mt-3 text-[1.9rem] font-semibold">{c.doneTitle}</h1>
        <p className="text-muted-foreground">{headline}</p>
      </div>

      <div className="mt-7 flex items-center justify-center gap-7 sm:gap-10">
        <ProgressRing value={ratio} size={96} stroke={9} barClassName={ratio >= 0.5 ? "stroke-primary" : "stroke-coral"}>
          <span className="num display-tight text-2xl font-semibold">{fmt.pct(ratio)}</span>
        </ProgressRing>
        <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-left">
          <Stat value={`${fmt.num(right)}/${fmt.num(questions.length)}`} label={c.accuracy} />
          <Stat value={fmt.num(bestCombo)} label={c.bestCombo} tone="text-marigold-ink" />
          <Stat value={fmt.duration(seconds)} label={c.time} className="col-span-2" />
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <ShareButton what={{ kind: "result", result: { title: pc[`${kind}Name`], headline, right, total: questions.length, bestCombo, seconds } }} look="button" />
      </div>

      <div className="mt-10 mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[1.05rem] font-semibold">{c.toReview}</h2>
        {review.length > 0 && (
          <ForwardLink href="/study/hard" className="inline-flex items-center gap-0.5 text-[14px] font-medium text-primary">
            {c.seeHard}
            <ChevronRight className="size-4" aria-hidden />
          </ForwardLink>
        )}
      </div>
      {review.length === 0 ? (
        <p className="flex items-center gap-2 rounded-2xl bg-brand-soft px-4 py-3 text-[15px] text-brand-ink">
          <Check className="size-4" strokeWidth={3} aria-hidden />
          {c.allClean}
        </p>
      ) : (
        <ul className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
          {review.map(({ q, wrong }) => (
            <li key={q.itemId} className="flex items-center gap-3 px-4 py-2.5">
              <span className={cn("size-2.5 shrink-0 rounded-full", wrong ? "bg-coral" : "bg-marigold")} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{q.explain.en}</p>
                <p className="truncate text-[13.5px] text-muted-foreground" lang="bn">
                  {q.explain.bn}
                </p>
              </div>
              <ListenButton text={q.explain.say} label={c.listen} />
            </li>
          ))}
        </ul>
      )}
    </FocusFrame>
  );
}
