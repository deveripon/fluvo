"use client";

import Image from "next/image";
import { motion } from "motion/react";
import type { Question, StemSet } from "@plusmcq/contracts";
import { AnswerBubble, type BubbleState } from "@/components/brand/answer-bubble";
import { MathText } from "@/components/shared/math-text";
import { useFormat } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { optionLabel, romanLabel } from "@/lib/format";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { QuestionMeta } from "./question-meta";
import { questionCopy } from "./copy";
import { speakable } from "@/lib/speakable";

export interface QuestionViewProps {
  question: Question;
  /** 1-based number shown on the paper. */
  number: number;
  stemSet?: StemSet;
  /** Position of the first question of the stem set in this paper, for "answer 21 and 22". */
  stemFirstNumber?: number;
  choice: number | null;
  /** Show right and wrong (practice after answering, or review). */
  revealed: boolean;
  onChoose?: (option: number) => void;
  disabled?: boolean;
  /** Display order of options for shuffled exams (INT-01). */
  optionOrder?: number[];
  showMeta?: boolean;
  className?: string;
}

function bubbleState(i: number, choice: number | null, answer: number, revealed: boolean): BubbleState {
  if (!revealed) return choice === i ? "selected" : "idle";
  if (i === answer) return choice === i ? "correct" : "reveal";
  if (i === choice) return "wrong";
  return "muted";
}

/**
 * One MCQ on the "paper": meta strip, shared stem, statements i–iii and four bubbled options.
 * Used by practice, exams, games and review so every question looks the same everywhere.
 * Covers the three NCTB formats: QST-01 single answer, QST-02 multiple completion, QST-03 stem-based.
 */
export function QuestionView({ question, number, stemSet, stemFirstNumber, choice, revealed, onChoose, disabled, optionOrder, showMeta = true, className }: QuestionViewProps) {
  const c = useCopy(questionCopy);
  const fmt = useFormat();
  const order = optionOrder ?? [0, 1, 2, 3];
  const v = question.version;

  return (
    <article className={cn("font-paper", className)} aria-label={fill(c.paperLabel, { n: fmt.num(number) })}>
      {showMeta && (
        <div className="mb-3 font-sans">
          <QuestionMeta question={question} />
        </div>
      )}

      {stemSet && (
        <div className="mb-4 rounded-xl border border-dashed border-paper-line bg-surface-2 p-3.5 text-[15.5px] leading-[1.75]">
          <p className="mb-1.5 font-sans text-[13px] font-medium text-muted-foreground">
            {fill(c.stemLead, { from: fmt.num(stemFirstNumber ?? number), to: fmt.num((stemFirstNumber ?? number) + stemSet.questionIds.length - 1) })}
          </p>
          <MathText text={stemSet.passage} />
        </div>
      )}

      <div className="flex gap-2.5 text-[1.12rem] leading-[1.7]">
        <span className="num shrink-0 font-sans font-semibold text-muted-foreground">{fmt.num(number)}.</span>
        <div className="min-w-0 flex-1">
          <MathText text={question.stem} />
          {question.statements && (
            <>
              <ol className="mt-2 space-y-1">
                {question.statements.map((s, i) => (
                  <li key={i} className="flex gap-2.5">
                    <span className="w-6 shrink-0 text-right font-sans text-muted-foreground italic">{romanLabel(i)}.</span>
                    <MathText text={s} />
                  </li>
                ))}
              </ol>
              <p className="mt-2">{v === "bn" ? "নিচের কোনটি সঠিক?" : "Which one of the following is correct?"}</p>
            </>
          )}
          {question.figure && (
            <div className="relative mt-3 aspect-[16/9] w-full max-w-md overflow-hidden rounded-lg bg-white ring-1 ring-border">
              <Image src={question.figure} alt="" fill className="object-contain p-2" sizes="(max-width: 640px) 100vw, 448px" />
            </div>
          )}
        </div>
      </div>

      <ul className="mt-5 space-y-2" role="radiogroup" aria-label={fill(c.paperLabel, { n: fmt.num(number) })}>
        {order.map((optIndex, pos) => {
          const state = bubbleState(optIndex, choice, question.answer, revealed);
          const opt = question.options[optIndex];
          const interactive = !disabled && !revealed && Boolean(onChoose);
          return (
            <li key={optIndex} role="none">
              <motion.button
                type="button"
                role="radio"
                aria-checked={choice === optIndex}
                aria-label={`${optionLabel(pos, v)}. ${speakable(opt.text, v === "bn")}`}
                disabled={!interactive}
                onClick={() => {
                  if (!interactive) return;
                  haptic("tap");
                  onChoose?.(optIndex);
                }}
                whileTap={interactive ? { scale: 0.985 } : undefined}
                className={cn(
                  "flex w-full items-center gap-3.5 rounded-xl px-3 py-2.5 text-left text-[1.05rem] leading-snug ring-1 transition-colors duration-200",
                  "disabled:cursor-default",
                  state === "idle" && "bg-card ring-border hover:bg-muted/60 hover:ring-foreground/20",
                  state === "selected" && "bg-card ring-graphite/60",
                  state === "correct" && "bg-brand-soft ring-primary/50",
                  state === "reveal" && "bg-brand-soft/60 ring-primary/40",
                  state === "wrong" && "bg-coral-soft ring-coral/50",
                  state === "muted" && "bg-card/60 text-foreground/55 ring-border/60",
                )}
              >
                <AnswerBubble label={optionLabel(pos, v)} state={state} />
                <MathText text={opt.text} className="min-w-0 flex-1" />
              </motion.button>
            </li>
          );
        })}
      </ul>
    </article>
  );
}
