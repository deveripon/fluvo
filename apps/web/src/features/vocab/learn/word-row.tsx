"use client";

import { LiveEmoji } from "@/components/media/live-emoji";
import { Pill } from "@/components/shared/pill";
import type { Tone } from "@plusmcq/contracts";
import { useFormat } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { speakableWord, type WordRef } from "@/lib/vocab";
import { isHardWord, levelOf, useVocab } from "@/stores/vocab-store";
import { cn } from "@/lib/utils";
import { learnCopy } from "./copy";
import { LevelBars } from "./level-bars";
import { useSpeak } from "./listen-button";
import type { ItemStatus } from "./stats";

/** Level and hard flag of one word, read from the store (zero until the store hydrates). */
export function useWordLevel(id: string) {
  const card = useVocab((s) => s.cards[id]);
  const level = levelOf(card);
  const hard = isHardWord({ cards: card ? { [id]: card } : {}, log: {} }, id);
  return { level, hard };
}

export function useLevelLabel(level: number, hard: boolean) {
  const c = useCopy(learnCopy);
  const { num } = useFormat();
  if (level === 0) return c.levelNew;
  return fill(hard ? c.levelHard : c.level, { n: num(level) });
}

/**
 * One word in a list, as in the PLUS-MCQ topic rows: the 3D picture (tap to hear the word), the
 * English word or its three verb forms, the Bangla meaning and the 5-step memory bar. Tapping the
 * rest of the row opens the word sheet.
 */
export function WordRow({ word, onOpen, showDay, status }: { word: WordRef; onOpen: (w: WordRef) => void; showDay?: boolean; status?: ItemStatus }) {
  const c = useCopy(learnCopy);
  const fmt = useFormat();
  const say = useSpeak();
  const { level, hard } = useWordLevel(word.id);
  const label = useLevelLabel(level, hard);
  const title = word.forms ?? word.en;
  return (
    <li className="flex items-center">
      <LiveEmoji name={word.emoji} size={40} label={fill(c.listen, { w: title })} onPress={() => say(speakableWord(word))} className="ml-3 size-11" reaction="nod" />
      <button type="button" onClick={() => onOpen(word)} className="flex min-w-0 flex-1 items-center gap-3 py-3 pr-4 pl-3 text-left transition-colors hover:bg-muted/50 active:bg-muted" aria-label={fill(c.open, { w: title })}>
        <span className="min-w-0 flex-1">
          <span className={cn("block truncate font-medium", word.forms ? "text-[15px]" : "text-[15.5px]")}>{title}</span>
          <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
            {word.bn}
            {showDay && <span className="num"> · {fill(c.dayShort, { n: fmt.num(word.dayNo) })}</span>}
          </span>
        </span>
        {status && <StatusPill status={status} />}
        <LevelBars level={level} hard={hard} label={label} />
      </button>
    </li>
  );
}

const STATUS_LOOK: Record<ItemStatus, { tone: Tone; key: "statusLearned" | "statusHard" | "statusMastered" | "statusNew" | "statusSkipped" }> = {
  learned: { tone: "brand", key: "statusLearned" },
  hard: { tone: "coral", key: "statusHard" },
  mastered: { tone: "marigold", key: "statusMastered" },
  new: { tone: "lagoon", key: "statusNew" },
  skipped: { tone: "neutral", key: "statusSkipped" },
};

/** A word's or sentence's status on its day page: learned, hard, mastered, new or skipped. */
export function StatusPill({ status, className }: { status: ItemStatus; className?: string }) {
  const c = useCopy(learnCopy);
  const look = STATUS_LOOK[status];
  return (
    <Pill tone={look.tone} className={cn("h-5 px-2 text-[11px]", className)}>
      {c[look.key]}
    </Pill>
  );
}

/** The inset list the rows sit in. */
export function RowList({ children, className }: { children: React.ReactNode; className?: string }) {
  return <ul className={cn("overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t", className)}>{children}</ul>;
}
