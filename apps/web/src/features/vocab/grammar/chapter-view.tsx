"use client";

/*
 * What and why: one grammar chapter, one rule per screen with Mitu's story, then practice, then a
 * tick on Learn. Ripon (3 Dec 2026) asked for every grammar topic as its own detailed, story-led,
 * interactive chapter that never overwhelms, so the chapter shows one step at a time.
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
import { markChapterDone } from "@/lib/chapters-done";
import { sentenceOf } from "@/lib/grammar";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { BlockSentence, ChoiceQuestion, Formula, SentenceBuilder } from "./blocks";
import { LEARN_PATH, chapterById, type Chapter, type ChapterStep, type StepExample } from "./chapters";
import { grammarCopy } from "./copy";

/** The line of the story that opens a step, as a small story card. */
function Scene({ scene }: { scene: NonNullable<ChapterStep["scene"]> }) {
  const c = useCopy(grammarCopy);
  return (
    <div className="mb-4 flex items-start gap-2 rounded-2xl bg-marigold-soft px-4 py-3 text-marigold-ink">
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-semibold opacity-80">{c.storyLabel}</p>
        <p className="mt-0.5 font-paper text-[16.5px] leading-snug font-medium" lang="en">
          {scene.en}
        </p>
        <p className="mt-1 text-[14.5px] leading-relaxed opacity-90" lang="bn">
          {scene.bn}
        </p>
      </div>
      <ListenButton text={scene.en} label={fill(c.listen, { w: scene.en })} className="-mt-1 -mr-2 shrink-0" />
    </div>
  );
}

function Example({ ex }: { ex: StepExample }) {
  const c = useCopy(grammarCopy);
  const bi = useBi();
  const english = (ex.lang ?? "en") === "en";
  const text = sentenceOf(ex.blocks, ex.form === "none" ? "positive" : ex.form);
  return (
    <>
      {ex.label && <p className="mb-2 text-[12.5px] font-semibold text-muted-foreground">{bi(ex.label)}</p>}
      <div className="flex items-start gap-2">
        <BlockSentence blocks={ex.blocks} form={ex.form} lang={ex.lang} className="min-w-0 flex-1" />
        {english && <ListenButton text={ex.form === "none" ? text.slice(0, -1) : text} label={fill(c.listen, { w: text })} className="-mt-1 -mr-2 shrink-0" />}
      </div>
      {ex.bn && (
        <p className="mt-2 text-[15px] text-muted-foreground" lang="bn">
          {ex.bn}
        </p>
      )}
    </>
  );
}

/** One rule: the story line, the rule in a sentence, its blocks, examples to hear, and a table. */
function StepCard({ step }: { step: ChapterStep }) {
  const bi = useBi();
  const inline = step.rule && step.examples?.length === 1 && !step.examples[0].label;
  const listed = step.examples && !inline ? step.examples : [];
  return (
    <>
      {step.scene && <Scene scene={step.scene} />}
      <div className="flex items-start gap-4">
        <LiveEmoji name={step.emoji} size={56} priority />
        <div className="min-w-0">
          <h2 className="text-[1.2rem] leading-snug font-semibold">{bi(step.title)}</h2>
          <p className="mt-1.5 text-[16px] leading-relaxed whitespace-pre-line text-muted-foreground">{bi(step.text)}</p>
        </div>
      </div>
      {step.rule && (
        <div className="mt-5 rounded-2xl bg-card p-4 ring-1 ring-border">
          <Formula blocks={step.rule} />
          {inline && step.examples && (
            <>
              <ArrowDown className="my-3 size-4 text-muted-foreground" aria-hidden />
              <Example ex={step.examples[0]} />
            </>
          )}
        </div>
      )}
      {listed.length > 0 && (
        <ul className="mt-3 space-y-2.5">
          {listed.map((ex, i) => (
            <li key={i} className="rounded-2xl bg-card p-4 ring-1 ring-border">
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
                <dt className="font-paper text-[16px] font-medium" lang="en">
                  {a}
                </dt>
                <dd className="text-right text-[15px] text-muted-foreground" lang={/^[\x00-\x7F]+$/.test(b) ? "en" : "bn"}>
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

/** The closing step: the practice items in turn, then the tick and the way on. */
function Practice({ chapter }: { chapter: Chapter }) {
  const c = useCopy(grammarCopy);
  const bi = useBi();
  const fmt = useFormat();
  const [at, setAt] = useState(0);
  const [solved, setSolved] = useState(0);
  const items = chapter.practice;
  const all = solved >= items.length;
  const item = items[Math.min(at, items.length - 1)];
  const here = LEARN_PATH.findIndex((p) => p.chapterId === chapter.id);
  const next = LEARN_PATH[here + 1];
  const solve = () => {
    const n = Math.max(solved, at + 1);
    setSolved(n);
    if (n >= items.length) markChapterDone(chapter.id);
  };
  return (
    <>
      <div className="flex items-start gap-4">
        <LiveEmoji name={all ? "trophy" : "flexed-biceps"} size={56} react={solved} reaction="pop" priority />
        <div className="min-w-0">
          <h2 className="text-[1.2rem] leading-snug font-semibold">{all ? bi(chapter.done) : c.practiceStep}</h2>
          {!all && <p className="mt-1.5 text-[16px] text-muted-foreground">{fill(c.practiceCount, { n: fmt.num(items.length) })}</p>}
        </div>
      </div>
      {all ? (
        next && (
          <ForwardLink href={next.href} className={cn("pressable mt-5 flex items-center gap-3 rounded-2xl p-4", next.look)}>
            <LiveEmoji name={next.emoji} size={44} />
            <span className="min-w-0 flex-1 text-[1.02rem] font-semibold">{fill(c.nextChapter, { t: bi(next.title) })}</span>
            <ChevronRight className="size-5 shrink-0" aria-hidden />
          </ForwardLink>
        )
      ) : (
        <div className="mt-5">
          <p className="num mb-2 text-[13px] font-semibold text-muted-foreground">
            {fmt.num(at + 1)}/{fmt.num(items.length)}
          </p>
          {item.kind === "build" ? (
            <>
              <p className="mb-2 text-[16px]" lang="bn">
                {item.bn}
              </p>
              <SentenceBuilder key={at} blocks={item.blocks} form={item.form} onDone={solve} />
            </>
          ) : (
            <ChoiceQuestion key={at} before={item.before} after={item.after} options={item.options} answer={item.answer} bn={item.bn} why={bi(item.why)} onDone={solve} />
          )}
          {solved > at && at < items.length - 1 && (
            <Button size="xl" className="mt-3 w-full" onClick={() => setAt(at + 1)}>
              {c.nextStep}
            </Button>
          )}
        </div>
      )}
    </>
  );
}

/** A chapter: its story, progress, the step in view, and Back and Next under the thumb. */
export function ChapterView({ id }: { id: string }) {
  const c = useCopy(grammarCopy);
  const bi = useBi();
  const fmt = useFormat();
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const chapter = chapterById(id);
  if (!chapter) return null;
  const total = chapter.steps.length + 1;
  const last = step === total - 1;
  const go = (to: number) => {
    haptic("tap");
    setStep(to);
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };
  return (
    <>
      <PageHeader back="/learn" backLabel={c.learn} title={bi(chapter.title)} subtitle={bi(chapter.sub)} />
      <div className="mb-5">
        <p className="num mb-2 text-[13px] font-semibold text-muted-foreground">{fill(c.stepOf, { n: fmt.num(step + 1), t: fmt.num(total) })}</p>
        <div className="flex gap-1" aria-hidden>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={cn("h-1.5 flex-1 rounded-full transition-colors", i <= step ? "bg-primary" : "bg-muted")} />
          ))}
        </div>
      </div>
      {step === 0 && <p className="mb-4 text-[15.5px] leading-relaxed">{bi(chapter.story)}</p>}
      <AnimatePresence mode="wait" initial={false}>
        <motion.section key={step} initial={reduce ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? undefined : { opacity: 0, x: -24 }} transition={{ duration: 0.22 }}>
          {last ? <Practice chapter={chapter} /> : <StepCard step={chapter.steps[step]} />}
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
