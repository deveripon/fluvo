"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import type { Question } from "@plusmcq/contracts";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { MathText } from "@/components/shared/math-text";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/i18n/use-copy";
import { useProgress } from "@/stores/progress-store";
import { QuestionView } from "@/features/question/question-view";
import { QuestionMeta } from "@/features/question/question-meta";
import { questionCopy } from "@/features/question/copy";

/** Read one question with its answer and explanation, without starting a practice set. */
export function QuestionSheet({ question, open, onOpenChange }: { question?: Question; open: boolean; onOpenChange: (o: boolean) => void }) {
  const qc = useCopy(questionCopy);
  const saved = useProgress((s) => (question ? Boolean(s.bookmarks[question.id]) : false));
  const toggle = useProgress((s) => s.toggleBookmark);
  if (!question) return null;
  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={onOpenChange}
      title={<QuestionMeta question={question} />}
      className="md:max-w-2xl"
      footer={
        <Button variant={saved ? "soft" : "outline"} size="xl" className="w-full" onClick={() => toggle(question.id)}>
          {saved ? <BookmarkCheck /> : <Bookmark />}
          {saved ? qc.saved : qc.save}
        </Button>
      }
    >
      <div className="rounded-2xl bg-paper p-4 ring-1 ring-paper-line">
        <QuestionView question={question} number={1} choice={null} revealed showMeta={false} />
      </div>
      <p className="mt-4 mb-1 text-[13px] font-semibold text-muted-foreground">{qc.explanation}</p>
      <MathText text={question.explanation} as="div" className="font-paper text-[15.5px] leading-relaxed" />
    </ResponsiveSheet>
  );
}
