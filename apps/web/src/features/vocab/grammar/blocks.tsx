"use client";

/*
 * What and why: sentence rules drawn as coloured blocks, like Subject + Verb + Object, with the same
 * colours on the example sentence below and a small game that builds the sentence block by block.
 * Ripon (3 Dec 2026) asked for grammar-book rules in Bangla that stay very easy and engaging, so
 * each rule is one row of blocks, and learning it is tapping them in order.
 */

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { useSpeak } from "@/features/vocab/learn/listen-button";
import { useCopy } from "@/i18n/use-copy";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import type { Block, BlockKind, SentenceForm } from "@/lib/grammar";
import { grammarCopy } from "./copy";

/** One colour per kind of block, the same on every screen. */
export const BLOCK_LOOK: Record<BlockKind, string> = {
  subject: "bg-lagoon-soft text-lagoon-ink",
  helper: "bg-brand-soft text-brand-ink",
  not: "bg-coral-soft text-coral-ink",
  verb: "bg-marigold-soft text-marigold-ink",
  object: "bg-rose-soft text-rose-ink",
  extra: "bg-muted text-foreground",
  // The word a chapter is about (an article, a preposition), outlined so it stands out.
  key: "bg-card text-foreground ring-2 ring-primary/60",
};

const endOf = (form: SentenceForm | "none") => (form === "question" ? "?" : form === "none" ? "" : ".");

/** The rule as a row of named blocks: Subject + Verb + Object, each with its Bangla name. */
export function Formula({ blocks, className }: { blocks: readonly Block[]; className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-1.5 gap-y-2", className)}>
      {blocks.map((b, i) => (
        <span key={i} className="contents">
          {i > 0 && (
            <span aria-hidden className="text-[15px] font-semibold text-muted-foreground">
              +
            </span>
          )}
          <span className={cn("inline-flex flex-col rounded-xl px-2.5 py-1.5 leading-tight", BLOCK_LOOK[b[0]])}>
            <span className="text-[14px] font-semibold" lang="en">
              {b[1]}
            </span>
            {b[2] && (
              <span className="mt-0.5 text-[11.5px] opacity-85" lang="bn">
                {b[2]}
              </span>
            )}
          </span>
          {i < blocks.length - 1 && <span className="sr-only"> plus </span>}
        </span>
      ))}
    </p>
  );
}

/** The example sentence, each part in its block's colour. */
export function BlockSentence({ blocks, form, lang = "en", className }: { blocks: readonly Block[]; form: SentenceForm | "none"; lang?: "en" | "bn"; className?: string }) {
  const end = lang === "bn" && form !== "none" ? (form === "question" ? "?" : "।") : endOf(form);
  return (
    <p className={cn("flex flex-wrap items-baseline gap-1.5 text-[18px] leading-snug font-medium", lang === "en" && "font-paper", className)} lang={lang}>
      {blocks.map((b, i) => (
        <span key={i} className={cn("rounded-lg px-1.5 py-0.5", BLOCK_LOOK[b[0]])}>
          {b[3]}
          {i === blocks.length - 1 && end}
        </span>
      ))}
    </p>
  );
}

/** A fixed shuffle, the same on the server and the phone, that never starts in the right order. */
function shuffled(blocks: readonly Block[]): number[] {
  const order = blocks.map((_, i) => i);
  let seed = [...blocks.map((b) => b[3]).join(" ")].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
  for (let i = order.length - 1; i > 0; i--) {
    seed = (seed * 1103515245 + 12345) >>> 0;
    const j = seed % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (order.every((x, i) => x === i) && order.length > 1) order.push(order.shift()!);
  return order;
}

/**
 * Build the sentence: the blocks lie shuffled, and the learner taps them in order. The answer line
 * shows an empty slot named after each block still missing (Subject, Verb, ...), so the rule
 * itself is the hint. A wrong block shakes and nothing is lost; the finished sentence is read out.
 */
export function SentenceBuilder({ blocks, form, onDone }: { blocks: readonly Block[]; form: SentenceForm; onDone?: () => void }) {
  const c = useCopy(grammarCopy);
  const say = useSpeak();
  const reduce = useReducedMotion();
  const pool = useMemo(() => shuffled(blocks), [blocks]);
  const [placed, setPlaced] = useState<number[]>([]);
  const [shake, setShake] = useState<{ at: number; n: number } | null>(null);
  const done = placed.length === blocks.length;
  const sentence = blocks.map((b) => b[3]).join(" ") + endOf(form);

  const tap = (i: number) => {
    if (done || placed.includes(i)) return;
    const want = blocks[placed.length];
    // Two blocks with the same words are the same answer, whichever is tapped.
    if (blocks[i][3] !== want[3]) {
      haptic("error");
      setShake({ at: i, n: (shake?.n ?? 0) + 1 });
      return;
    }
    const next = [...placed, i];
    setPlaced(next);
    if (next.length === blocks.length) {
      haptic("success");
      say(sentence);
      onDone?.();
    } else haptic("tap");
  };

  return (
    <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
      <p className="flex min-h-12 flex-wrap items-center gap-1.5" aria-live="polite" aria-label={c.buildAnswer}>
        {blocks.map((b, k) => {
          const at = placed[k];
          return at === undefined ? (
            <span key={k} className="rounded-lg border border-dashed border-input px-2 py-1 text-[12.5px] text-muted-foreground" lang="en">
              {b[1]}
            </span>
          ) : (
            <motion.span key={k} initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={cn("rounded-lg px-2 py-1 font-paper text-[17px] font-medium", BLOCK_LOOK[blocks[at][0]])} lang="en">
              {blocks[at][3]}
              {k === blocks.length - 1 && endOf(form)}
            </motion.span>
          );
        })}
      </p>
      <AnimatePresence mode="wait" initial={false}>
        {done ? (
          <motion.div key="done" initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-center gap-3 rounded-xl bg-brand-soft px-3 py-2.5 text-brand-ink">
            <LiveEmoji name="party-popper" size={36} react={1} reaction="pop" />
            <span className="min-w-0 flex-1 text-[15px] font-semibold">{c.builtIt}</span>
            <button
              type="button"
              onClick={() => {
                haptic("tap");
                setPlaced([]);
              }}
              className="pressable inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-background/70 px-3 text-[14px] font-semibold"
            >
              <RotateCcw className="size-4" aria-hidden />
              {c.buildAgain}
            </button>
          </motion.div>
        ) : (
          <motion.div key="pool" className="mt-4 border-t pt-4">
            <p className="mb-2.5 text-[13px] text-muted-foreground">{c.buildTap}</p>
            <div className="flex flex-wrap gap-2">
              {pool.map((i) =>
                placed.includes(i) ? null : (
                  <motion.button
                    key={`${i}-${shake?.at === i ? shake.n : 0}`}
                    type="button"
                    onClick={() => tap(i)}
                    animate={shake?.at === i && !reduce ? { x: [0, -7, 7, -4, 4, 0] } : undefined}
                    transition={{ duration: 0.35 }}
                    className={cn("pressable min-h-11 rounded-xl px-3 py-2 font-paper text-[16px] font-medium ring-1 ring-black/5", BLOCK_LOOK[blocks[i][0]])}
                    lang="en"
                  >
                    {blocks[i][3]}
                  </motion.button>
                ),
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Fill the blank: the sentence with a gap, its Bangla, and a few words to pick from. A wrong word
 * shakes and nothing is lost; the right one drops into the gap and the reason shows, in Bangla,
 * so every answer teaches the rule once more.
 */
export function ChoiceQuestion({ before, after, options, answer, bn, why, onDone }: { before: string; after: string; options: string[]; answer: string; bn: string; why: string; onDone?: () => void }) {
  const c = useCopy(grammarCopy);
  const say = useSpeak();
  const reduce = useReducedMotion();
  const [picked, setPicked] = useState(false);
  const [shake, setShake] = useState<{ at: string; n: number } | null>(null);
  const none = answer === "—";
  // A full stop or question mark right after the blank sits against it, not a space away.
  const [, glued = "", rest = ""] = after.match(/^([.,!?;:]*)\s*(.*)$/) ?? [];
  const sentence = `${[before, none ? "" : answer].filter(Boolean).join(" ")}${glued} ${rest}`.trim();

  const pick = (o: string) => {
    if (picked) return;
    if (o !== answer) {
      haptic("error");
      setShake({ at: o, n: (shake?.n ?? 0) + 1 });
      return;
    }
    haptic("success");
    setPicked(true);
    say(sentence);
    onDone?.();
  };

  return (
    <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
      <p className="flex flex-wrap items-baseline gap-x-1.5 gap-y-2 font-paper text-[19px] leading-snug font-medium" lang="en" aria-live="polite">
        {before && <span>{before}</span>}
        <span className="inline-flex items-baseline">
          {picked ? (
            <motion.span initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={cn("rounded-lg px-2 py-0.5", none ? "bg-muted text-muted-foreground" : BLOCK_LOOK.key)}>
              {none ? c.nothingHere : answer}
            </motion.span>
          ) : (
            <span className="inline-block min-w-14 rounded-lg border-b-2 border-dashed border-primary/60 px-2 text-center text-muted-foreground" aria-label={c.blank}>
              ?
            </span>
          )}
          {glued}
        </span>
        {rest && <span>{rest}</span>}
      </p>
      <p className="mt-2 text-[15px] text-muted-foreground" lang="bn">
        {bn}
      </p>
      <AnimatePresence mode="wait" initial={false}>
        {picked ? (
          <motion.div key="why" initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-start gap-3 rounded-xl bg-brand-soft px-3 py-2.5 text-brand-ink">
            <LiveEmoji name="party-popper" size={34} react={1} reaction="pop" />
            <span className="min-w-0 flex-1">
              <span className="block text-[15px] font-semibold">{c.rightAnswer}</span>
              <span className="mt-0.5 block text-[14.5px] leading-relaxed">{why}</span>
            </span>
          </motion.div>
        ) : (
          <motion.div key="pick" className="mt-4 border-t pt-4">
            <p className="mb-2.5 text-[13px] text-muted-foreground">{c.chooseTap}</p>
            <div className="flex flex-wrap gap-2">
              {options.map((o) => (
                <motion.button
                  key={`${o}-${shake?.at === o ? shake.n : 0}`}
                  type="button"
                  onClick={() => pick(o)}
                  animate={shake?.at === o && !reduce ? { x: [0, -7, 7, -4, 4, 0] } : undefined}
                  transition={{ duration: 0.35 }}
                  className="pressable min-h-11 min-w-16 rounded-xl bg-muted px-4 py-2 font-paper text-[17px] font-semibold ring-1 ring-black/5"
                  lang="en"
                  aria-label={o === "—" ? c.nothingHere : o}
                >
                  {o === "—" ? c.nothingHere : o}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
