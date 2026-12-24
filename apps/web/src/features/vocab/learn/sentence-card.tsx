"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Eye } from "lucide-react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { Pill } from "@/components/shared/pill";
import { useFormat } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import type { SentenceRef } from "@/lib/vocab";
import { cn } from "@/lib/utils";
import { learnCopy } from "./copy";
import { ListenButton, useSpeak } from "./listen-button";
import { StatusPill, useLevelLabel, useWordLevel } from "./word-row";
import type { ItemStatus } from "./stats";
import { LevelBars } from "./level-bars";
import { ShareButton } from "@/features/vocab/share/share-button";
import { Button } from "@/components/ui/button";
import { useVocab } from "@/stores/vocab-store";
import { useMarkLearned } from "./mark-learned";

/**
 * One sentence to learn: its picture (tap to hear it), the English line, the Bangla meaning
 * behind a tap so the person guesses first, and the grammar pattern it teaches. It can be heard
 * or shared as a picture card like every other lesson (Ripon, 2 Dec 2026).
 */
export function SentenceCard({ sentence, showDay, status }: { sentence: SentenceRef; showDay?: boolean; status?: ItemStatus }) {
  const c = useCopy(learnCopy);
  const fmt = useFormat();
  const say = useSpeak();
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(false);
  const { level, hard } = useWordLevel(sentence.id);
  const levelLabel = useLevelLabel(level, hard);
  const learned = useVocab((s) => Boolean(s.cards[sentence.id]));
  const markLearned = useMarkLearned();

  return (
    <li className="rounded-2xl bg-card p-4 ring-1 ring-border">
      <div className="flex items-start gap-3">
        <LiveEmoji name={sentence.emoji} size={44} label={fill(c.listen, { w: sentence.en })} onPress={() => say(sentence.en)} react={shown ? 1 : 0} reaction="nod" className="-mt-0.5" />
        <div className="min-w-0 flex-1">
          <p className="font-paper text-[17px] leading-snug font-medium">{sentence.en}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Pill tone="lagoon" className="h-auto min-h-6 max-w-full shrink rounded-xl py-0.5 text-left break-words whitespace-normal">
              {sentence.note}
            </Pill>
            {showDay && <span className="num text-[12px] text-muted-foreground">{fill(c.dayShort, { n: fmt.num(sentence.dayNo) })}</span>}
            {status && <StatusPill status={status} />}
          </div>
        </div>
        <span className="-mt-1.5 -mr-2 flex shrink-0 items-center">
          <ListenButton text={sentence.en} label={fill(c.listen, { w: sentence.en })} />
          <ShareButton what={{ kind: "sentence", sentence }} look="quiet" />
        </span>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <button
          type="button"
          onClick={() => {
            haptic("tap");
            setShown((v) => !v);
            // Reading its meaning counts the sentence as learned (Ripon, 2 Dec 2026).
            markLearned(sentence.id, sentence.dayId, { quiet: true });
          }}
          aria-expanded={shown}
          className={cn("min-h-11 min-w-0 flex-1 rounded-xl px-3 py-2 text-left transition-colors", shown ? "bg-muted/60" : "bg-muted text-muted-foreground hover:bg-accent")}
        >
          <AnimatePresence mode="wait" initial={false}>
            {shown ? (
              <motion.span key="bn" initial={reduce ? false : { opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0 }} className="block text-[15px] leading-relaxed text-foreground">
                {sentence.bn}
              </motion.span>
            ) : (
              <motion.span key="hint" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={reduce ? undefined : { opacity: 0 }} className="flex items-center gap-2 text-[14px] font-medium">
                <Eye className="size-4" aria-hidden />
                {c.showBn}
              </motion.span>
            )}
          </AnimatePresence>
          {shown && <span className="sr-only">{c.hideBn}</span>}
        </button>
        {learned ? (
          <LevelBars level={level} hard={hard} label={levelLabel} />
        ) : (
          <Button size="sm" variant="soft" className="h-11 shrink-0 rounded-xl" aria-label={fill(c.markLearnedOf, { w: sentence.en })} onClick={() => markLearned(sentence.id, sentence.dayId)}>
            {c.markLearned}
          </Button>
        )}
      </div>
    </li>
  );
}
