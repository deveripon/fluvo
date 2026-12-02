"use client";

/**
 * What: marks a word or sentence as learned from where it is read, without a study feed.
 * Why: Ripon (2 Dec 2026) opened a skipped word on its day page, learned it there and found it
 * still "skipped": only a graded study card counted. Marking it counts as a Good review, so the
 * word gets its card, its next review date and its day's progress, and learning the last item
 * of a day earns the day's trophy.
 */
import { toast } from "sonner";
import { Emoji3D } from "@/components/media/emoji-3d";
import { useCopy } from "@/i18n/use-copy";
import { haptic } from "@/lib/haptics";
import { useVocab } from "@/stores/vocab-store";
import { learnCopy } from "./copy";
import { dayProgress } from "./stats";

/** Good, the grade a word gets when it was recalled without trouble. */
const KNEW_IT = 3;

/** Returns a function that marks one item of a day as learned and says so. */
export function useMarkLearned() {
  const c = useCopy(learnCopy);
  const grade = useVocab((s) => s.grade);
  return (id: string, dayId: string) => {
    if (useVocab.getState().cards[id]) return;
    const wasDone = dayProgress(dayId, useVocab.getState().cards).complete;
    grade(id, KNEW_IT);
    haptic("success");
    if (!wasDone && dayProgress(dayId, useVocab.getState().cards).complete) toast.success(c.dayCompleteToast, { icon: <Emoji3D name="trophy" size={22} /> });
    else toast.success(c.markedLearned);
  };
}
