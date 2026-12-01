"use client";

import { LayoutGroup, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Lightbulb, Volume2 } from "lucide-react";
import { useSpeak } from "@/features/vocab/learn/listen-button";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { ActionBar, CheckButton, DrillScreen, QuestionCard, ToolButton, reactionOf, type KindProps } from "../drill-screen";
import { sameOrder, type ChipsQuestion as Q } from "../questions";
import { drillCopy } from "../copy";

/**
 * build: the Bangla meaning, then tap the shuffled words in order. translate: the same, with two
 * extra words that do not belong. Tap a placed word to send it back.
 */
export function ChipsQuestion(props: KindProps<Q>) {
  const { q, resolved, onResolve } = props;
  const c = useCopy(drillCopy);
  const say = useSpeak();
  const reduce = useReducedMotion();
  const [placed, setPlaced] = useState<string[]>([]);
  const [hinted, setHinted] = useState(false);
  const textOf = (id: string) => q.chips.find((x) => x.id === id)?.text ?? "";
  const built = placed.map(textOf);

  const check = () => {
    if (resolved || placed.length === 0) return;
    onResolve({ outcome: sameOrder(built, q.target) ? "correct" : "wrong", assisted: hinted });
  };

  /** Keeps the correct start of the answer and adds the next right word. */
  const hint = () => {
    let keep = 0;
    while (keep < placed.length && built[keep] === q.target[keep]) keep++;
    if (keep >= q.target.length) return;
    const kept = placed.slice(0, keep);
    const next = q.chips.find((x) => !kept.includes(x.id) && x.text === q.target[keep]);
    if (!next) return;
    haptic("tap");
    setHinted(true);
    setPlaced([...kept, next.id]);
  };

  const toggle = (id: string) => {
    if (resolved) return;
    haptic("tap");
    setPlaced((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  };

  const { react, reaction } = reactionOf(resolved, 0);
  const ok = resolved?.outcome === "correct";
  const spring = reduce ? { duration: 0 } : { type: "spring" as const, stiffness: 520, damping: 34 };

  return (
    <DrillScreen
      {...props}
      onEnter={check}
      actions={
        <ActionBar
          tools={
            <>
              <ToolButton onClick={hint} label={c.hint} icon={<Lightbulb />} />
              {q.kind === "build" && <ToolButton onClick={() => say(q.say)} label={c.listen} icon={<Volume2 />} />}
            </>
          }
        >
          <CheckButton disabled={q.kind === "build" ? placed.length < q.target.length : placed.length === 0} onClick={check} />
        </ActionBar>
      }
    >
      <QuestionCard ask={q.kind === "build" ? c.askBuild : c.askTranslate} emoji={q.emoji} react={react} reaction={reaction}>
        <p className="mt-3 text-center text-[1.3rem] leading-snug font-semibold" lang="bn">
          {q.prompt}
        </p>
        <LayoutGroup id={q.key}>
          <div
            className={cn(
              "mt-5 flex min-h-[7.5rem] flex-wrap content-start gap-2 rounded-2xl border-2 border-dashed p-3 transition-colors",
              !resolved && "border-paper-line",
              resolved && (ok ? "border-primary/50 bg-brand-soft/50" : "border-coral/50 bg-coral-soft/50"),
            )}
            aria-label={c.yourAnswer}
          >
            {placed.length === 0 && <p className="self-center text-[14px] text-muted-foreground">{c.tapWords}</p>}
            {placed.map((id) => (
              <motion.button key={id} layoutId={id} transition={spring} type="button" onClick={() => toggle(id)} disabled={Boolean(resolved)} aria-label={fill(c.removeWord, { w: textOf(id) })} className="h-11 rounded-xl bg-card px-3.5 text-[1.05rem] font-medium shadow-[0_2px_0_var(--color-border)] ring-1 ring-border">
                {textOf(id)}
              </motion.button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {q.chips.map((chip) =>
              placed.includes(chip.id) ? (
                <span key={chip.id} className="h-11 rounded-xl bg-muted px-3.5 text-[1.05rem] text-transparent select-none" aria-hidden>
                  {chip.text}
                </span>
              ) : (
                <motion.button key={chip.id} layoutId={chip.id} transition={spring} type="button" onClick={() => toggle(chip.id)} disabled={Boolean(resolved)} aria-label={fill(c.addWord, { w: chip.text })} className="h-11 rounded-xl bg-card px-3.5 text-[1.05rem] font-medium shadow-[0_2px_0_var(--color-border)] ring-1 ring-border hover:bg-muted/60 disabled:opacity-50">
                  {chip.text}
                </motion.button>
              ),
            )}
          </div>
        </LayoutGroup>
      </QuestionCard>
    </DrillScreen>
  );
}
