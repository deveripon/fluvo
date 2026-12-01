"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { FocusFrame, SegmentProgress } from "@/components/app/focus-frame";
import { Button } from "@/components/ui/button";
import { LiveEmoji } from "@/components/media/live-emoji";
import { ForwardLink } from "@/components/shared/nav-link";
import { useFormat } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { SENTENCES, WORDS } from "@/lib/vocab";
import { useVocab } from "@/stores/vocab-store";
import type { DrillKind } from "./kinds";
import { buildRound, ratingFor, seeded, type Question } from "./questions";
import { itemsFor, parseSource } from "./source";
import type { KindProps, Resolved } from "./drill-screen";
import { ChoiceQuestion } from "./kinds/choice-question";
import { TypeQuestion } from "./kinds/type-question";
import { ChipsQuestion } from "./kinds/chips-question";
import { SpeakQuestion } from "./kinds/speak-question";
import { DrillResult } from "./drill-result";
import { drillCopy } from "./copy";

const CLOSE_HREF = "/practice";
const POOL = { words: WORDS, sentences: SENTENCES };
const newSeed = () => Math.floor(Math.random() * 2 ** 31);

/**
 * A ten-question drill in the PLUS-MCQ player: one question at a time, Check, then the panel with
 * the explanation and Continue. Every answer grades its word or sentence in the memory model.
 */
export function DrillPlayer({ kind, dayId, source }: { kind: DrillKind; dayId?: string; source?: string }) {
  const c = useCopy(drillCopy);
  const fmt = useFormat();
  const grade = useVocab((s) => s.grade);
  // Questions are built only once this phone's saved progress has loaded.
  const hydrated = useSyncExternalStore(
    (cb) => useVocab.persist.onFinishHydration(cb),
    () => useVocab.persist.hasHydrated(),
    () => false,
  );
  const from = parseSource(source);
  const [seed, setSeed] = useState(newSeed);
  const questions = useMemo<Question[] | null>(() => {
    if (!hydrated) return null;
    return buildRound({ items: itemsFor(from, dayId, useVocab.getState()), kind, pool: POOL, rng: seeded(seed) });
  }, [hydrated, from, dayId, kind, seed]);

  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<(Resolved | undefined)[]>([]);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [done, setDone] = useState(false);
  const startedAt = useRef(0);
  const [seconds, setSeconds] = useState(0);

  const q = questions?.[index];
  // The round clock starts when its questions are ready.
  useEffect(() => {
    startedAt.current = Date.now();
  }, [questions]);

  const onResolve = useCallback(
    (r: Resolved) => {
      if (!q || results[index]) return;
      grade(q.itemId, ratingFor(r.outcome, r.assisted));
      haptic(r.outcome === "correct" ? "success" : r.outcome === "almost" ? "warn" : "error");
      setResults((list) => {
        const next = [...list];
        next[index] = r;
        return next;
      });
      if (r.outcome === "wrong") setCombo(0);
      else {
        const n = combo + 1;
        setCombo(n);
        setBestCombo((b) => Math.max(b, n));
      }
    },
    [q, results, index, grade, combo],
  );

  const onContinue = useCallback(() => {
    if (!questions) return;
    if (index < questions.length - 1) {
      setIndex(index + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setSeconds(Math.round((Date.now() - startedAt.current) / 1000));
      setDone(true);
      window.scrollTo({ top: 0 });
    }
  }, [questions, index]);

  const again = () => {
    setSeed(newSeed());
    setIndex(0);
    setResults([]);
    setCombo(0);
    setBestCombo(0);
    setDone(false);
    window.scrollTo({ top: 0 });
  };

  if (!questions) {
    return (
      <FocusFrame closeHref={CLOSE_HREF} closeLabel={c.close}>
        <p className="py-24 text-center text-muted-foreground" role="status">
          {c.loading}
        </p>
      </FocusFrame>
    );
  }

  if (!q) {
    return (
      <FocusFrame closeHref={CLOSE_HREF} closeLabel={c.close}>
        <div className="mx-auto max-w-sm py-16 text-center">
          <LiveEmoji name={from === "due" ? "check-mark-button" : "seedling"} size={88} className="mx-auto" />
          <p className="mt-4 text-xl font-semibold">{from === "due" ? c.emptyDue : from === "hard" ? c.emptyHard : c.emptyTitle}</p>
          <p className="mt-2 text-muted-foreground">{c.emptyBody}</p>
          <Button asChild size="xl" className="mt-6 w-full">
            <ForwardLink href={`/drill/${kind}?from=day`}>{c.practiseDay}</ForwardLink>
          </Button>
        </div>
      </FocusFrame>
    );
  }

  if (done) return <DrillResult questions={questions} results={results} bestCombo={bestCombo} seconds={seconds} closeHref={CLOSE_HREF} onAgain={again} />;

  const progress = questions.map((_, i) => (results[i] ? (results[i]!.outcome === "wrong" ? ("wrong" as const) : ("correct" as const)) : ("pending" as const)));
  const top = (
    <>
      <SegmentProgress items={progress} current={index} />
      <span className="num shrink-0 text-sm font-semibold text-muted-foreground">{fill(c.counter, { i: fmt.num(index + 1), n: fmt.num(questions.length) })}</span>
      <span className={cn("flex shrink-0 items-center gap-0.5 rounded-full py-0.5 pr-2 pl-1 text-sm font-bold transition-colors", combo > 0 ? "bg-marigold-soft text-marigold-ink" : "text-muted-foreground/60")} aria-label={fill(c.combo, { n: fmt.num(combo) })}>
        <LiveEmoji name="fire" size={22} react={combo > 0 ? combo : undefined} className={cn(combo === 0 && "opacity-40 grayscale")} />
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={combo} className="num" initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 8, opacity: 0 }}>
            {fmt.num(combo)}
          </motion.span>
        </AnimatePresence>
      </span>
    </>
  );

  const common: Omit<KindProps<Question>, "q"> = { top, closeHref: CLOSE_HREF, resolved: results[index], onResolve, onContinue, isLast: index === questions.length - 1 };
  switch (q.kind) {
    case "meaning":
    case "blank":
    case "listen":
      return <ChoiceQuestion key={q.key} q={q} {...common} />;
    case "type":
      return <TypeQuestion key={q.key} q={q} {...common} />;
    case "build":
    case "translate":
      return <ChipsQuestion key={q.key} q={q} {...common} />;
    case "speak":
      return <SpeakQuestion key={q.key} q={q} {...common} />;
  }
}
