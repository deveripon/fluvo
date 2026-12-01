"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import type { Bilingual, Question } from "@plusmcq/contracts";
import { FocusFrame } from "@/components/app/focus-frame";
import { Button } from "@/components/ui/button";
import { Emoji3D } from "@/components/media/emoji-3d";
import { ProgressRing } from "@/components/shared/progress-ring";
import { Stat } from "@/components/shared/stat";
import { MathText } from "@/components/shared/math-text";
import { BackLink } from "@/components/shared/nav-link";
import { useFormat } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { optionLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import { QuestionView } from "@/features/question/question-view";
import { practiceCopy } from "./copy";

export function PracticeSummary({ title, results, xp, backHref, onRetryWrong, onMore }: { title: Bilingual; results: { question: Question; choice: number | null; ms: number }[]; xp: number; backHref: string; onRetryWrong: () => void; onMore: () => void }) {
  const c = useCopy(practiceCopy);
  const bi = useBi();
  const fmt = useFormat();
  const [open, setOpen] = useState<string | null>(null);
  const correct = results.filter((r) => r.choice === r.question.answer).length;
  const ratio = results.length ? correct / results.length : 0;
  const seconds = Math.round(results.reduce((s, r) => s + r.ms, 0) / 1000);
  const art = ratio >= 0.8 ? "trophy" : ratio >= 0.5 ? "flexed-biceps" : "seedling";
  const headline = ratio >= 0.8 ? c.doneGreat : ratio >= 0.5 ? c.doneGood : c.doneKeep;

  return (
    <FocusFrame
      closeHref={backHref}
      closeLabel={c.close}
      top={<span className="truncate text-sm font-medium text-muted-foreground">{bi(title)}</span>}
      bottom={
        <div className="flex gap-2">
          {correct < results.length ? (
            <Button size="xl" variant="secondary" className="flex-1" onClick={onRetryWrong}>
              {c.retryWrong}
            </Button>
          ) : (
            <Button size="xl" variant="secondary" className="flex-1" asChild>
              <BackLink href={backHref}>{c.backTo}</BackLink>
            </Button>
          )}
          <Button size="xl" className="flex-1" onClick={onMore}>
            {c.moreQuestions}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col items-center pt-6 text-center">
        <motion.div initial={{ scale: 0.4, rotate: -12, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 16 }}>
          <Emoji3D name={art} size={104} priority />
        </motion.div>
        <h1 className="display-tight mt-3 text-[1.9rem] font-semibold">{c.doneTitle}</h1>
        <p className="text-muted-foreground">{headline}</p>
      </div>

      <div className="mt-7 flex items-center justify-center gap-7 sm:gap-10">
        <ProgressRing value={ratio} size={96} stroke={9} barClassName={ratio >= 0.5 ? "stroke-primary" : "stroke-coral"}>
          <span className="num display-tight text-2xl font-semibold">{fmt.pct(ratio)}</span>
        </ProgressRing>
        <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-left">
          <Stat value={`${fmt.num(correct)}/${fmt.num(results.length)}`} label={c.accuracy} />
          <Stat value={`+${fmt.num(xp)}`} label={c.xpEarned} tone="text-marigold-ink" />
          <Stat value={fmt.duration(seconds)} label={c.time} className="col-span-2" />
        </div>
      </div>

      <h2 className="mt-10 mb-3 text-[1.05rem] font-semibold">{c.reviewAnswers}</h2>
      <ul className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
        {results.map((r, i) => {
          const ok = r.choice === r.question.answer;
          const isOpen = open === r.question.id;
          return (
            <li key={r.question.id}>
              <button type="button" onClick={() => setOpen(isOpen ? null : r.question.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-muted/50" aria-expanded={isOpen}>
                <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-[13px] font-bold", ok ? "bg-brand-soft text-brand-ink" : "bg-coral-soft text-coral-ink")}>{ok ? <Check className="size-3.5" strokeWidth={3} /> : <X className="size-3.5" strokeWidth={3} />}</span>
                <MathText text={r.question.stem} className="line-clamp-1 min-w-0 flex-1 font-paper text-[15px]" />
                <span className="num text-[13px] text-muted-foreground">{r.choice === null ? "—" : optionLabel(r.choice, r.question.version)}</span>
                <ChevronDown className={cn("size-4 text-muted-foreground transition-transform", isOpen && "rotate-180")} />
              </button>
              {isOpen && (
                <div className="border-t bg-paper px-4 py-4">
                  <QuestionView question={r.question} number={i + 1} choice={r.choice} revealed showMeta={false} />
                  <MathText text={r.question.explanation} as="div" className="mt-3 font-paper text-[15px] leading-relaxed text-muted-foreground" />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </FocusFrame>
  );
}
