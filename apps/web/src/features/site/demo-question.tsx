"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { RotateCcw } from "lucide-react";
import type { Question } from "@plusmcq/contracts";
import { MathText } from "@/components/shared/math-text";
import { Button } from "@/components/ui/button";
import { TabLink } from "@/components/shared/nav-link";
import { useCopy } from "@/i18n/use-copy";
import { QuestionView } from "@/features/question/question-view";
import { questionCopy } from "@/features/question/copy";
import { siteCopy } from "./copy";

/** The landing page's live demo: answer a real board question and see the explanation. */
export function DemoQuestion({ question }: { question: Question }) {
  const c = useCopy(siteCopy);
  const qc = useCopy(questionCopy);
  const [choice, setChoice] = useState<number | null>(null);
  return (
    <div className="relative">
      <div className="absolute -top-3 left-6 z-10 rounded-full bg-marigold px-3 py-1 text-[12.5px] font-semibold text-[#3d2600]">{choice === null ? c.tryItNote : choice === question.answer ? qc.correct : qc.wrong}</div>
      <div className="rounded-[2rem] bg-paper p-5 shadow-[0_30px_60px_-30px_rgba(14,28,23,.35)] ring-1 ring-paper-line sm:p-7">
        <QuestionView question={question} number={1} choice={choice} revealed={choice !== null} onChoose={setChoice} />
        <AnimatePresence>
          {choice !== null && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} className="overflow-hidden">
              <div className="mt-4 border-t border-dashed border-paper-line pt-4">
                <p className="text-[13px] font-semibold text-muted-foreground">{qc.explanation}</p>
                <MathText text={question.explanation} as="div" className="mt-1 font-paper text-[15px] leading-relaxed" />
                <div className="mt-4 flex gap-2">
                  <Button asChild size="lg" className="h-10 rounded-xl px-4">
                    <TabLink href="/login">{c.heroCta}</TabLink>
                  </Button>
                  <Button size="lg" variant="ghost" className="h-10 rounded-xl" onClick={() => setChoice(null)} aria-label="reset">
                    <RotateCcw />
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
