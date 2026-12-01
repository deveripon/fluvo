"use client";

import { BadgeCheck, Sparkles } from "lucide-react";
import type { Question } from "@plusmcq/contracts";
import { Pill } from "@/components/shared/pill";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useFormat } from "@/components/providers/prefs-provider";
import { subjectById } from "@/data/subjects";
import { chapterById } from "@/data/syllabus";
import { boardById } from "@/data/exams";
import { schoolById } from "@/data/people";
import { questionCopy } from "./copy";

const DIFF_TONE = { easy: "brand", medium: "marigold", hard: "coral" } as const;

/** Subject, chapter, difficulty, type and source of a question (QST-06). */
export function QuestionMeta({ question, showChapter = true }: { question: Question; showChapter?: boolean }) {
  const c = useCopy(questionCopy);
  const bi = useBi();
  const fmt = useFormat();
  const subject = subjectById.get(question.subjectId);
  const chapter = chapterById.get(question.chapterId);
  const board = question.board ? boardById.get(question.board.board) : undefined;
  const school = question.school ? schoolById.get(question.school.schoolId) : undefined;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {showChapter && subject && (
        <span className="mr-1 min-w-0 truncate text-[13px] text-muted-foreground">
          {bi(subject.name)}
          {chapter && <> · {fmt.num(chapter.number)}. {bi(chapter.name)}</>}
        </span>
      )}
      <Pill tone={DIFF_TONE[question.difficulty]}>{c[question.difficulty]}</Pill>
      <Pill>{c[question.tag]}</Pill>
      {board && question.board && <Pill tone="lagoon">{fill(c.board, { board: bi(board.name), year: fmt.num(question.board.year, { useGrouping: false }) })}</Pill>}
      {school && question.school && (
        <Pill tone="rose">
          {bi(school.name).split(" ")[0]} {fmt.num(question.school.year, { useGrouping: false })}
        </Pill>
      )}
      {question.source === "ai" ? (
        <Pill tone="neutral">
          <Sparkles aria-hidden />
          {c.aiLabel}
        </Pill>
      ) : (
        question.verified && <BadgeCheck className="size-4 text-primary" aria-label={c.verified} />
      )}
    </div>
  );
}
