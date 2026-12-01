"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect } from "react";
import { Check, X } from "lucide-react";
import { FocusFrame } from "@/components/app/focus-frame";
import { Button } from "@/components/ui/button";
import { AnswerBubble, type BubbleState } from "@/components/brand/answer-bubble";
import { LiveEmoji } from "@/components/media/live-emoji";
import { ListenButton } from "@/features/vocab/learn/listen-button";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import type { Outcome, Question } from "./questions";
import { drillCopy } from "./copy";

export interface Resolved {
  outcome: Outcome;
  /** A hint was used before getting it right. */
  assisted: boolean;
}

/** What every question kind receives from the player. */
export interface KindProps<Q extends Question> {
  q: Q;
  top: React.ReactNode;
  closeHref: string;
  resolved?: Resolved;
  onResolve: (r: Resolved) => void;
  onContinue: () => void;
  isLast: boolean;
}

/**
 * The PLUS-MCQ player frame around one question: top bar, the card that slides in, and the bottom
 * action bar that turns into the correct or incorrect panel with the explanation.
 */
export function DrillScreen({ q, top, closeHref, resolved, onContinue, isLast, actions, onEnter, children }: Omit<KindProps<Question>, "onResolve"> & { actions: React.ReactNode; onEnter?: () => void; children: React.ReactNode }) {
  const c = useCopy(drillCopy);
  const reduce = useReducedMotion();

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Enter" || e.target instanceof HTMLButtonElement || e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (resolved) onContinue();
      else onEnter?.();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [resolved, onContinue, onEnter]);

  return (
    <FocusFrame
      closeHref={closeHref}
      closeLabel={c.close}
      top={top}
      className={resolved ? "pb-[62dvh] sm:pb-[48dvh]" : undefined}
      bottom={
        <AnimatePresence mode="wait" initial={false}>
          {resolved ? (
            <FeedbackPanel key="after" q={q} resolved={resolved} isLast={isLast} onContinue={onContinue} />
          ) : (
            <motion.div key="before" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {actions}
            </motion.div>
          )}
        </AnimatePresence>
      }
    >
      <motion.div key={q.key} initial={reduce ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
        {children}
      </motion.div>
    </FocusFrame>
  );
}

/** The card the question sits on, with its one picture reacting to the answer. */
export function QuestionCard({ ask, emoji, label, react, reaction, onPicture, children, className }: { ask: string; emoji?: string; label?: string; react?: string | number; reaction?: "pop" | "wiggle" | "nod"; onPicture?: () => void; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-3xl bg-paper p-4 ring-1 ring-paper-line sm:p-6", className)}>
      <p className="text-[13.5px] font-semibold text-muted-foreground">{ask}</p>
      {emoji && (
        <div className="mt-3 flex justify-center">
          <LiveEmoji name={emoji} size={96} label={label} react={react} reaction={reaction} onPress={onPicture} priority />
        </div>
      )}
      {children}
    </section>
  );
}

/** The picture's reaction: pop when right, nod when nearly, wiggle when wrong or on a miss. */
export function reactionOf(resolved: Resolved | undefined, misses: number): { react?: string; reaction: "pop" | "wiggle" | "nod" } {
  if (resolved) return { react: `done-${resolved.outcome}`, reaction: resolved.outcome === "correct" ? "pop" : resolved.outcome === "almost" ? "nod" : "wiggle" };
  return misses > 0 ? { react: `miss-${misses}`, reaction: "wiggle" } : { reaction: "pop" };
}

/** Bottom bar before answering: optional tools on the left, the main action on the right. */
export function ActionBar({ tools, children }: { tools?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      {tools && <div className="flex shrink-0 items-center gap-1">{tools}</div>}
      <div className="flex min-w-0 flex-1 justify-end gap-2">{children}</div>
    </div>
  );
}

export function CheckButton({ disabled, onClick }: { disabled?: boolean; onClick: () => void }) {
  const c = useCopy(drillCopy);
  return (
    <Button size="xl" className="min-w-36 flex-1 sm:flex-none" disabled={disabled} onClick={onClick}>
      {c.check}
    </Button>
  );
}

export function ToolButton({ onClick, label, icon, disabled }: { onClick: () => void; label: string; icon: React.ReactNode; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex h-12 flex-col items-center justify-center rounded-xl px-2.5 text-[11px] font-medium text-foreground/70 hover:bg-muted disabled:opacity-35 sm:flex-row sm:gap-1.5 sm:px-3 sm:text-[13px] [&_svg]:size-5 sm:[&_svg]:size-[18px]"
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

/** Four options as OMR answer bubbles, A–D. */
export function BubbleChoices({ choices, answer, selected, revealed, onSelect, lang }: { choices: string[]; answer: number; selected: number | null; revealed: boolean; onSelect: (i: number) => void; lang?: "bn" | "en" }) {
  return (
    <ul className="mt-5 space-y-2" role="radiogroup">
      {choices.map((text, i) => {
        const state: BubbleState = !revealed ? (selected === i ? "selected" : "idle") : i === answer ? (selected === i ? "correct" : "reveal") : i === selected ? "wrong" : "muted";
        return (
          <li key={i} role="none">
            <motion.button
              type="button"
              role="radio"
              aria-checked={selected === i}
              disabled={revealed}
              onClick={() => {
                haptic("tap");
                onSelect(i);
              }}
              whileTap={revealed ? undefined : { scale: 0.985 }}
              lang={lang}
              className={cn(
                "flex min-h-14 w-full items-center gap-3.5 rounded-xl px-3 py-2.5 text-left text-[1.08rem] leading-snug ring-1 transition-colors duration-200 disabled:cursor-default",
                state === "idle" && "bg-card ring-border hover:bg-muted/60 hover:ring-foreground/20",
                state === "selected" && "bg-card ring-2 ring-graphite/60",
                state === "correct" && "bg-brand-soft ring-primary/50",
                state === "reveal" && "bg-brand-soft/60 ring-primary/40",
                state === "wrong" && "bg-coral-soft ring-coral/50",
                state === "muted" && "bg-card/60 text-foreground/55 ring-border/60",
              )}
            >
              <AnswerBubble label={"ABCD"[i]} state={state} />
              <span className="min-w-0 flex-1">{text}</span>
            </motion.button>
          </li>
        );
      })}
    </ul>
  );
}

/** Number and letter keys pick an option on a keyboard. */
export function useChoiceKeys(enabled: boolean, count: number, onSelect: (i: number) => void) {
  useEffect(() => {
    if (!enabled) return;
    const KEYS: Record<string, number> = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.metaKey || e.ctrlKey) return;
      const i = KEYS[e.key.toLowerCase()];
      if (i !== undefined && i < count) {
        haptic("tap");
        onSelect(i);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled, count, onSelect]);
}

function FeedbackPanel({ q, resolved, isLast, onContinue }: { q: Question; resolved: Resolved; isLast: boolean; onContinue: () => void }) {
  const c = useCopy(drillCopy);
  const reduce = useReducedMotion();
  const ok = resolved.outcome === "correct";
  const almost = resolved.outcome === "almost";
  const x = q.explain;
  const title = ok ? (resolved.assisted ? c.correctHint : c.correct) : almost ? c.almost : c.wrong;
  return (
    <motion.div initial={reduce ? false : { y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 420, damping: 34 }} role="status" aria-live="polite">
      <div className="flex items-center gap-2.5">
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", ok ? "bg-brand-soft text-brand-ink" : almost ? "bg-marigold-soft text-marigold-ink" : "bg-coral-soft text-coral-ink")} aria-hidden>
          {ok || almost ? <Check className="size-5" strokeWidth={3} /> : <X className="size-5" strokeWidth={3} />}
        </span>
        <div className="min-w-0">
          <p className={cn("text-[1.05rem] leading-tight font-semibold", ok ? "text-brand-ink" : almost ? "text-marigold-ink" : "text-coral-ink")}>{title}</p>
          {!ok && <p className="text-[13.5px] text-muted-foreground">{almost ? fill(c.almostSub, { a: q.answerText }) : fill(c.answerIs, { a: q.answerText })}</p>}
        </div>
      </div>

      <div className="mt-3 max-h-[42dvh] overflow-y-auto rounded-2xl bg-card p-3.5 ring-1 ring-border">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-[1.1rem] leading-snug font-semibold">{x.en}</p>
            {x.forms && <p className="text-[13px] text-muted-foreground">{x.forms}</p>}
            <p className="mt-0.5 text-[15px] text-foreground/85" lang="bn">
              <span className="sr-only">{c.meaning}: </span>
              {x.bn}
            </p>
          </div>
          <ListenButton text={x.say} label={c.listen} />
        </div>
        {x.example && (
          <div className="mt-3 flex items-start gap-2 border-t border-border/70 pt-3">
            <div className="min-w-0 flex-1">
              <p className="text-[12px] font-semibold text-muted-foreground">{c.example}</p>
              <p className="font-paper text-[15px] leading-relaxed">{x.example}</p>
              {x.exampleBn && (
                <p className="text-[14px] leading-relaxed text-muted-foreground" lang="bn">
                  {x.exampleBn}
                </p>
              )}
            </div>
            <ListenButton text={x.example} label={c.listenExample} />
          </div>
        )}
        {x.note && (
          <div className="mt-3 border-t border-border/70 pt-3">
            <p className="text-[12px] font-semibold text-muted-foreground">{c.pattern}</p>
            <p className="text-[14.5px]">{x.note}</p>
          </div>
        )}
      </div>

      <Button size="xl" className={cn("mt-3 w-full", !ok && !almost && "bg-graphite text-background hover:bg-graphite/90")} onClick={onContinue} autoFocus>
        {isLast ? c.finish : c.continue}
      </Button>
    </motion.div>
  );
}
