"use client";

/**
 * What: marks a word or sentence as learned from where it is read, without a study feed.
 * Why: Ripon (2 Dec 2026) opened skipped words on their day page, learned them there and found
 * them still "skipped": only a graded study card counted. He asked that opening or tapping any
 * word or sentence, of any day, turn it learned. Marking counts as a Good review, so the item
 * gets its card, its next review date and its day's progress, and the last item of a day earns
 * the day's trophy.
 */
import { useCallback } from "react";
import { toast } from "sonner";
import { Emoji3D } from "@/components/media/emoji-3d";
import { useCopy } from "@/i18n/use-copy";
import { haptic } from "@/lib/haptics";
import { useVocab } from "@/stores/vocab-store";
import { learnCopy } from "./copy";
import { dayProgress } from "./stats";

/** Good, the grade a word gets when it was recalled without trouble. */
const KNEW_IT = 3;

/**
 * Returns a function that marks one item of a day as learned. A tap on the button says so; a
 * mark made by opening or revealing the item stays quiet, since its status changes in view.
 * Either way, the last item of a day brings the trophy.
 */
export function useMarkLearned() {
  const c = useCopy(learnCopy);
  const grade = useVocab((s) => s.grade);
  return useCallback((id: string, dayId: string, { quiet = false }: { quiet?: boolean } = {}) => {
    if (useVocab.getState().cards[id]) return;
    const wasDone = dayProgress(dayId, useVocab.getState().cards).complete;
    grade(id, KNEW_IT);
    if (!wasDone && dayProgress(dayId, useVocab.getState().cards).complete) {
      haptic("success");
      toast.success(c.dayCompleteToast, { icon: <Emoji3D name="trophy" size={22} /> });
    } else if (!quiet) {
      haptic("success");
      toast.success(c.markedLearned);
    }
  }, [c.dayCompleteToast, c.markedLearned, grade]);
}
