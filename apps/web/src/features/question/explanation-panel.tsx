"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState, useTransition } from "react";
import { AlertTriangle, BookOpenText, Loader2, MessagesSquare, Repeat2, ThumbsDown, ThumbsUp, Wand2 } from "lucide-react";
import { Formula } from "@/components/shared/math-text";
import { useBi } from "@/i18n/use-copy";
import { simplerExplanation } from "./actions";
import type { Question } from "@plusmcq/contracts";
import { MathText } from "@/components/shared/math-text";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { optionLabel } from "@/lib/format";
import { useProgress } from "@/stores/progress-store";
import { cn } from "@/lib/utils";
import { conceptById } from "@/data/concepts";
import { questionCopy } from "./copy";
import { ConceptSheet } from "./concept-sheet";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { TutorChat } from "@/features/tutor/tutor-chat";
import { tutorCopy } from "@/features/tutor/copy";
import { useMyControls } from "@/stores/parent-controls";
import { wrongNoteFor } from "@/lib/wrong-note";

/**
 * What a student sees after answering: the written explanation (WRL-02), the trap (WRL-03),
 * why their option was wrong (AIX-03), a simpler version (AIX-02), the concept card (WRL-01),
 * a similar question (WRL-04), Ask AI (TUT-01) and a helpful vote (WRL-06).
 */
export function ExplanationPanel({ question, choice, onSimilar, className, optionOrder }: { question: Question; choice: number | null; onSimilar?: () => void; className?: string; optionOrder?: number[] }) {
  const c = useCopy(questionCopy);
  const tc = useCopy(tutorCopy);
  const vote = useProgress((s) => s.vote);
  const voted = useProgress((s) => s.helpful[question.id]);
  const bi = useBi();
  const [simple, setSimple] = useState(false);
  const [making, startMaking] = useTransition();
  const cached = useProgress((s) => s.simpler[question.id]);
  const cacheSimpler = useProgress((s) => s.cacheSimpler);
  const [conceptOpen, setConceptOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  // PAR-07: a parent can switch the AI tutor off.
  const tutorAllowed = useMyControls()?.aiTutor !== false;
  const correct = choice === question.answer;
  const v = question.version;
  const concept = question.conceptCardId ? conceptById.get(question.conceptCardId) : undefined;
  // Labels follow the order the student saw the options in (QST-01).
  const label = (i: number) => optionLabel(optionOrder ? optionOrder.indexOf(i) : i, v);
  // AIX-03: the content team's note where there is one, otherwise one worked out from the question.
  const wrongNote = choice !== null && !correct ? (wrongNoteFor(question, choice) ?? undefined) : undefined;
  const otherNotes = question.options.map((o, i) => ({ i, note: o.note })).filter((o) => o.note && o.i !== question.answer && o.i !== choice);
  const simplerText = question.simpler ?? cached;

  return (
    <div className={cn("space-y-3", className)}>
      <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="text-[13px] font-semibold text-muted-foreground">{c.explanation}</p>
          <p className="text-[13px] font-medium text-primary">{fill(c.answerIs, { label: label(question.answer) })}</p>
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={simple ? "s" : "e"} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }}>
            {simple && <p className="mb-1 text-[12px] font-semibold text-lagoon-ink">{c.simplerTitle}</p>}
            <MathText text={simple && simplerText ? simplerText : question.explanation} as="div" className="font-paper text-[1.02rem] leading-[1.8]" />
          </motion.div>
        </AnimatePresence>

        {question.trap && (
          <div className="mt-3 flex gap-2.5 rounded-xl bg-marigold-soft p-3 text-[14.5px] leading-relaxed text-marigold-ink">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />
            <div>
              <p className="font-semibold">{c.trap}</p>
              <MathText text={question.trap} />
            </div>
          </div>
        )}

        {/* AIX-03: why the chosen option was wrong, straight away. */}
        {wrongNote && choice !== null && (
          <div className="mt-3 rounded-xl bg-coral-soft p-3 text-[14.5px] leading-relaxed text-coral-ink">
            <p className="font-semibold">{fill(c.whyWrongTitle, { label: label(choice) })}</p>
            <MathText text={wrongNote} />
          </div>
        )}

        {/* WRL-02: why each other option is wrong, where the content team wrote it. */}
        {otherNotes.length > 0 && (
          <details className="mt-3 rounded-xl bg-surface-2 p-3 text-[14.5px] ring-1 ring-border">
            <summary className="cursor-pointer font-semibold">{c.othersWrong}</summary>
            <ul className="mt-2 space-y-1.5">
              {otherNotes
                .sort((a, b) => label(a.i).localeCompare(label(b.i)))
                .map((o) => (
                  <li key={o.i} className="flex gap-2">
                    <span className="font-semibold">({label(o.i)})</span>
                    <MathText text={o.note!} />
                  </li>
                ))}
            </ul>
          </details>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          <ActionChip
            active={simple}
            onClick={() => {
              if (simplerText) return setSimple((s) => !s);
              startMaking(async () => {
                const text = await simplerExplanation(question.id);
                if (text) {
                  cacheSimpler(question.id, text);
                  setSimple(true);
                }
              });
            }}
            icon={making ? <Loader2 className="animate-spin" /> : <Wand2 />}
          >
            {making ? c.simplerMaking : c.simpler}
          </ActionChip>
          {concept && (
            <ActionChip onClick={() => setConceptOpen(true)} icon={<BookOpenText />}>
              {c.concept}
            </ActionChip>
          )}
          {onSimilar && (
            <ActionChip onClick={onSimilar} icon={<Repeat2 />}>
              {c.similar}
            </ActionChip>
          )}
          {tutorAllowed && (
            <ActionChip onClick={() => setAiOpen(true)} icon={<MessagesSquare />}>
              {c.askAi}
            </ActionChip>
          )}
        </div>
      </div>

      {/* WRL-01: a wrong answer shows the concept right away. */}
      {!correct && choice !== null && concept && (
        <div className="rounded-2xl bg-lagoon-soft p-4 text-lagoon-ink">
          <div className="flex items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 text-[13px] font-semibold">
              <BookOpenText className="size-4" aria-hidden />
              {c.conceptNow}
            </p>
            <button type="button" onClick={() => setConceptOpen(true)} className="text-[13px] font-semibold underline-offset-2 hover:underline">
              {c.conceptMore}
            </button>
          </div>
          <p className="mt-1.5 font-semibold">{bi(concept.title)}</p>
          <MathText text={bi(concept.body)} as="div" className="mt-1 line-clamp-4 font-paper text-[15px] leading-relaxed" />
          {concept.formula && (
            <div className="mt-2 rounded-lg bg-background/60 px-3 py-1.5">
              <Formula tex={concept.formula} />
            </div>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-3 px-1 text-[13px] text-muted-foreground">
        <span>{voted ? c.thanks : c.helpful}</span>
        <span className="flex gap-1">
          <button type="button" aria-pressed={voted === "up"} aria-label="👍" onClick={() => vote(question.id, "up")} className={cn("grid size-9 place-items-center rounded-lg hover:bg-muted", voted === "up" && "bg-brand-soft text-primary")}>
            <ThumbsUp className="size-4" />
          </button>
          <button type="button" aria-pressed={voted === "down"} aria-label="👎" onClick={() => vote(question.id, "down")} className={cn("grid size-9 place-items-center rounded-lg hover:bg-muted", voted === "down" && "bg-coral-soft text-coral")}>
            <ThumbsDown className="size-4" />
          </button>
        </span>
      </div>

      <ConceptSheet concept={concept} open={conceptOpen} onOpenChange={setConceptOpen} />
      <ResponsiveSheet open={aiOpen} onOpenChange={setAiOpen} title={tc.title} description={tc.aboutQuestion} className="md:max-w-xl">
        <TutorChat question={question} compact initial={[{ id: "q0", role: "student", text: fill(tc.startWhy, { label: optionLabel(question.answer, v) }), at: new Date().toISOString() }, { id: "q1", role: "tutor", text: v === "bn" ? `চলো দেখি। প্রথমে বলো, প্রশ্নটা কোন ধারণা যাচাই করছে বলে তোমার মনে হয়?` : `Let's see. First, which idea do you think this question is testing?`, at: new Date().toISOString(), grounding: [{ kind: "question", id: question.id }] }]} />
      </ResponsiveSheet>
    </div>
  );
}

function ActionChip({ children, onClick, icon, active }: { children: React.ReactNode; onClick: () => void; icon: React.ReactNode; active?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn("pressable inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13.5px] font-medium ring-1 [&_svg]:size-4", active ? "bg-lagoon-soft text-lagoon-ink ring-lagoon/40" : "bg-background ring-border hover:bg-muted")}
    >
      {icon}
      {children}
    </button>
  );
}
