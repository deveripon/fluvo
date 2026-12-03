"use client";

/*
 * What and why: the sentence-structure chapter, one rule per screen with Mitu, then three sentences
 * to build. Ripon (3 Dec 2026) asked for grammar-book rules in Bangla that never overwhelm, so the
 * chapter shows one step at a time with a progress bar, and ends with practice and a celebration.
 */

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { ArrowDown, ChevronRight } from "lucide-react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { ForwardLink } from "@/components/shared/nav-link";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { useFormat } from "@/components/providers/prefs-provider";
import { ListenButton } from "@/features/vocab/learn/listen-button";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { sentenceOf } from "@/lib/grammar";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { BlockSentence, Formula, SentenceBuilder } from "./blocks";
import { grammarCopy } from "./copy";
import { STRUCTURE_PRACTICE, STRUCTURE_STEPS, type StepExample, type StructureStep } from "./structure-steps";

const TOTAL = STRUCTURE_STEPS.length + 1;

/** One rule: Mitu's picture, the rule in a line, its blocks, and examples to hear. */
function StepCard({ step }: { step: StructureStep }) {
  const c = useCopy(grammarCopy);
  const bi = useBi();
  return (
    <>
      <div className="flex items-start gap-4">
        <LiveEmoji name={step.emoji} size={56} priority />
        <div className="min-w-0">
          <h2 className="text-[1.2rem] leading-snug font-semibold">{bi(step.title)}</h2>
          <p className="mt-1.5 text-[16px] leading-relaxed text-muted-foreground">{bi(step.text)}</p>
        </div>
      </div>
      {step.rule && (
        <div className="mt-5 rounded-2xl bg-card p-4 ring-1 ring-border">
          <Formula blocks={step.rule} />
          {step.examples?.length === 1 && !step.examples[0].label && <ArrowDown className="my-3 size-4 text-muted-foreground" aria-hidden />}
          {step.examples?.length === 1 && !step.examples[0].label && <Example ex={step.examples[0]} />}
        </div>
      )}
      {step.examples && (step.examples.length > 1 || step.examples[0].label || !step.rule) && (
        <ul className="mt-3 space-y-2.5">
          {step.examples.map((ex, i) => (
            <li key={i} className="rounded-2xl bg-card p-4 ring-1 ring-border">
              {ex.label && <p className="mb-2 text-[12.5px] font-semibold text-muted-foreground">{c[ex.label]}</p>}
              <Example ex={ex} />
            </li>
          ))}
        </ul>
      )}
      {step.table && (
        <div className="mt-3 overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          <dl className="[&>div+div]:border-t">
            {step.table.map(([a, b]) => (
              <div key={a} className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="text-[15px]" lang="en">
                  {a}
                </dt>
                <dd className="text-[16px] font-semibold" lang={/[a-z]/i.test(b) ? "en" : "bn"}>
                  {b}
                </dd>
              </div>
            ))}
          </dl>
          {step.tableNote && <p className="border-t bg-muted/50 px-4 py-2.5 text-[14px] text-muted-foreground">{bi(step.tableNote)}</p>}
        </div>
      )}
    </>
  );
}

function Example({ ex }: { ex: StepExample }) {
  const c = useCopy(grammarCopy);
  const english = (ex.lang ?? "en") === "en";
  const text = sentenceOf(ex.blocks, ex.form === "none" ? "positive" : ex.form);
  return (
    <>
      <div className="flex items-start gap-2">
        <BlockSentence blocks={ex.blocks} form={ex.form} lang={ex.lang} className="min-w-0 flex-1" />
        {english && <ListenButton text={text} label={fill(c.listen, { w: text })} className="-mt-1 -mr-2 shrink-0" />}
      </div>
      {ex.bn && (
        <p className="mt-2 text-[15px] text-muted-foreground" lang="bn">
          {ex.bn}
        </p>
      )}
    </>
  );
}

/** The closing step: three sentences to build in turn, then the way on to the tenses. */
function Practice() {
  const c = useCopy(grammarCopy);
  const fmt = useFormat();
  const [at, setAt] = useState(0);
  const [built, setBuilt] = useState(0);
  const all = built >= STRUCTURE_PRACTICE.length;
  const item = STRUCTURE_PRACTICE[Math.min(at, STRUCTURE_PRACTICE.length - 1)];
  return (
    <>
      <div className="flex items-start gap-4">
        <LiveEmoji name={all ? "trophy" : "flexed-biceps"} size={56} react={built} reaction="pop" priority />
        <div className="min-w-0">
          <h2 className="text-[1.2rem] leading-snug font-semibold">{all ? c.structureDone : c.practiceStep}</h2>
          {!all && <p className="mt-1.5 text-[16px] text-muted-foreground">{fill(c.practiceStepSub, { n: fmt.num(STRUCTURE_PRACTICE.length) })}</p>}
        </div>
      </div>
      {all ? (
        <ForwardLink href="/learn/tenses/present-simple" className="pressable mt-5 flex items-center gap-3 rounded-2xl bg-marigold-soft p-4 text-marigold-ink">
          <LiveEmoji name="hourglass-not-done" size={44} />
          <span className="min-w-0 flex-1 text-[1.02rem] font-semibold">{c.meetTenses}</span>
          <ChevronRight className="size-5 shrink-0" aria-hidden />
        </ForwardLink>
      ) : (
        <div className="mt-5">
          <p className="mb-2 text-[16px]" lang="bn">
            <span className="num mr-2 text-[13px] font-semibold text-muted-foreground">
              {fmt.num(at + 1)}/{fmt.num(STRUCTURE_PRACTICE.length)}
            </span>
            {item.bn}
          </p>
          <SentenceBuilder key={at} blocks={item.blocks} form={item.form} onDone={() => setBuilt((n) => Math.max(n, at + 1))} />
          {built > at && at < STRUCTURE_PRACTICE.length - 1 && (
            <Button size="xl" className="mt-3 w-full" onClick={() => setAt(at + 1)}>
              {c.nextStep}
            </Button>
          )}
        </div>
      )}
    </>
  );
}

/** The chapter: progress, the step in view, and Back and Next under the thumb. */
export function StructureView() {
  const c = useCopy(grammarCopy);
  const fmt = useFormat();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const go = (to: number) => {
    haptic("tap");
    setStep(to);
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };
  const last = step === TOTAL - 1;
  return (
    <>
      <PageHeader back="/learn" backLabel={c.learn} title={c.structureTitle} subtitle={c.structureSub} />
      <div className="mb-5">
        <p className="num mb-2 text-[13px] font-semibold text-muted-foreground">{fill(c.stepOf, { n: fmt.num(step + 1), t: fmt.num(TOTAL) })}</p>
        <div className="flex gap-1" aria-hidden>
          {Array.from({ length: TOTAL }, (_, i) => (
            <span key={i} className={cn("h-1.5 flex-1 rounded-full transition-colors", i <= step ? "bg-primary" : "bg-muted")} />
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.section key={step} initial={reduce ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -24 }} transition={{ duration: 0.22 }}>
          {last ? <Practice /> : <StepCard step={STRUCTURE_STEPS[step]} />}
        </motion.section>
      </AnimatePresence>
      <div className="mt-6 grid grid-cols-2 gap-2.5 pb-8">
        {step > 0 ? (
          <Button size="xl" variant="outline" onClick={() => go(step - 1)}>
            {c.prevStep}
          </Button>
        ) : (
          <span />
        )}
        {!last && (
          <Button size="xl" onClick={() => go(step + 1)}>
            {c.nextStep}
          </Button>
        )}
      </div>
    </>
  );
}
