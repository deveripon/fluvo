"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import { FocusFrame, SegmentProgress } from "@/components/app/focus-frame";
import { Button } from "@/components/ui/button";
import { LiveEmoji } from "@/components/media/live-emoji";
import { ForwardLink } from "@/components/shared/nav-link";
import { useFormat } from "@/components/providers/prefs-provider";
import { BubbleChoices, QuestionCard, useChoiceKeys } from "@/features/vocab/drill/drill-screen";
import { seeded } from "@/features/vocab/drill/questions";
import { ListenButton, useSpeak } from "@/features/vocab/learn/listen-button";
import { useHydrated } from "@/hooks/use-hydrated";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { IDIOMS, IRREGULAR_VERBS, MISTAKES, TENSES } from "@/lib/grammar";
import { cn } from "@/lib/utils";
import { useVocab } from "@/stores/vocab-store";
import { grammarCopy } from "./copy";
import { makeGrammarSet, type GrammarGame, type GrammarQuestion } from "./quiz";

const CONTENT = { tenses: TENSES, verbs: IRREGULAR_VERBS, idioms: IDIOMS, mistakes: MISTAKES };
const SET = 10;
const CLOSE_HREF = "/practice";

const TITLE: Record<GrammarGame, "whichTense" | "verbsGame" | "idiomsGame" | "mistakesGame"> = {
  tense: "whichTense",
  verbs: "verbsGame",
  idioms: "idiomsGame",
  mistakes: "mistakesGame",
};

/**
 * An endless grammar game (Ripon, 1 Dec 2026: practice never finishes): pick one answer, Check,
 * read why, Continue. A new set of ten is added before the last runs out; the top bar keeps the
 * count, the accuracy and the run of right answers, and the records are saved on the phone.
 */
export function GrammarQuizPlayer({ game }: { game: GrammarGame }) {
  const c = useCopy(grammarCopy);
  // Questions are shuffled with a random seed, so they are made in the browser only.
  const hydrated = useHydrated();
  if (!hydrated) return <FocusFrame closeHref={CLOSE_HREF} closeLabel={c.close} top={<span className="text-[15px] font-semibold">{c[TITLE[game]]}</span>}>{null}</FocusFrame>;
  return <Game game={game} />;
}

function Game({ game }: { game: GrammarGame }) {
  const c = useCopy(grammarCopy);
  const fmt = useFormat();
  const recordGrammar = useVocab((s) => s.recordGrammar);
  const recordCombo = useVocab((s) => s.recordCombo);
  const bestCombo = useVocab((s) => s.records.bestCombo);
  const [seed] = useState(() => Math.floor(Math.random() * 2 ** 31));
  const [questions, setQuestions] = useState<GrammarQuestion[]>(() => makeGrammarSet(game, CONTENT, seeded(seed), 0, SET));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [combo, setCombo] = useState(0);

  const q = questions[index];
  const resolved = results[index] !== undefined;
  const answered = results.length;
  const right = results.filter(Boolean).length;

  const check = useCallback(() => {
    if (selected === null || resolved || !q) return;
    const ok = selected === q.answer;
    haptic(ok ? "success" : "error");
    setResults((r) => {
      const next = [...r];
      next[index] = ok;
      return next;
    });
    recordGrammar(ok);
    const n = ok ? combo + 1 : 0;
    setCombo(n);
    if (ok) recordCombo(n);
  }, [selected, resolved, q, index, combo, recordGrammar, recordCombo]);

  const next = useCallback(() => {
    if (!resolved) return;
    if (index >= questions.length - 2) {
      const set = Math.floor(questions.length / SET);
      setQuestions((list) => [...list, ...makeGrammarSet(game, CONTENT, seeded(seed + set), set, SET)]);
    }
    setIndex((i) => i + 1);
    setSelected(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [resolved, index, questions.length, game, seed]);

  useChoiceKeys(!resolved, q?.choices.length ?? 0, setSelected);
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key !== "Enter" || e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement) return;
      if (resolved) next();
      else check();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [resolved, next, check]);

  const setStart = Math.floor(index / SET) * SET;
  const progress = useMemo(
    () => questions.slice(setStart, setStart + SET).map((_, j) => (results[setStart + j] === undefined ? ("pending" as const) : results[setStart + j] ? ("correct" as const) : ("wrong" as const))),
    [questions, results, setStart],
  );

  if (!q) return null;

  const top = (
    <>
      <span className="hidden shrink-0 text-[15px] font-semibold sm:inline">{c[TITLE[game]]}</span>
      <SegmentProgress items={progress} current={index - setStart} />
      <span className="num shrink-0 text-sm font-semibold text-muted-foreground" aria-label={fill(c.answered, { n: fmt.num(answered), p: fmt.pct(answered ? right / answered : 0) })}>
        {fmt.num(answered)}
        {answered > 0 && <span className="ml-1 font-medium opacity-80">· {fmt.pct(right / answered)}</span>}
      </span>
      <span className={cn("flex shrink-0 items-center gap-0.5 rounded-full py-0.5 pr-2 pl-1 text-sm font-bold transition-colors", combo > 0 ? "bg-marigold-soft text-marigold-ink" : "text-muted-foreground/60")} aria-label={fill(c.combo, { n: fmt.num(combo) })} title={fill(c.bestCombo, { n: fmt.num(bestCombo) })}>
        <LiveEmoji name="fire" size={22} react={combo > 0 ? combo : undefined} className={cn(combo === 0 && "opacity-40 grayscale")} />
        <span className="num">{fmt.num(combo)}</span>
      </span>
    </>
  );

  return (
    <FocusFrame
      closeHref={CLOSE_HREF}
      closeLabel={c.close}
      top={top}
      className={resolved ? "pb-[58dvh] sm:pb-[44dvh]" : undefined}
      bottom={
        <AnimatePresence mode="wait" initial={false}>
          {resolved ? (
            <Feedback key={`after-${q.key}`} q={q} ok={results[index]} onContinue={next} />
          ) : (
            <motion.div key={`before-${q.key}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex justify-end">
              <Button size="xl" className="min-w-36 flex-1 sm:flex-none" disabled={selected === null} onClick={check}>
                {c.check}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      }
    >
      <Question key={q.key} q={q} selected={selected} resolved={resolved} ok={results[index]} onSelect={setSelected} />
      {index > 0 && index % SET === 0 && !resolved && <p className="num mt-3 text-center text-[13px] text-muted-foreground">{fill(c.setDone, { n: fmt.num(SET) })}</p>}
    </FocusFrame>
  );
}

function Question({ q, selected, resolved, ok, onSelect }: { q: GrammarQuestion; selected: number | null; resolved: boolean; ok?: boolean; onSelect: (i: number) => void }) {
  const c = useCopy(grammarCopy);
  const say = useSpeak();
  const reduce = useReducedMotion();
  const react = resolved ? `done-${ok}` : undefined;
  return (
    <motion.div initial={reduce ? false : { opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
      <QuestionCard ask={c[q.ask]} emoji={q.emoji} react={react} reaction={ok ? "pop" : "wiggle"} onPicture={q.prompt ? () => say(q.prompt) : undefined} label={q.prompt ? fill(c.listen, { w: q.prompt }) : undefined}>
        {q.prompt && (
          <div className="mt-3 flex items-center justify-center gap-1">
            <p className={cn("text-center leading-snug font-semibold", q.game === "tense" ? "font-paper text-[1.35rem]" : "display-tight text-[2rem]")} lang={q.promptLang}>
              {q.prompt}
            </p>
            <ListenButton text={q.prompt} label={fill(c.listen, { w: q.prompt })} />
          </div>
        )}
        <BubbleChoices choices={q.choices} answer={q.answer} selected={selected} revealed={resolved} onSelect={onSelect} lang={q.choicesLang} />
      </QuestionCard>
    </motion.div>
  );
}

function Feedback({ q, ok, onContinue }: { q: GrammarQuestion; ok?: boolean; onContinue: () => void }) {
  const c = useCopy(grammarCopy);
  const reduce = useReducedMotion();
  return (
    <motion.div initial={reduce ? false : { y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 420, damping: 34 }} role="status" aria-live="polite">
      <div className="flex items-center gap-2.5">
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", ok ? "bg-brand-soft text-brand-ink" : "bg-coral-soft text-coral-ink")} aria-hidden>
          {ok ? <Check className="size-5" strokeWidth={3} /> : <X className="size-5" strokeWidth={3} />}
        </span>
        <div className="min-w-0">
          <p className={cn("text-[1.05rem] leading-tight font-semibold", ok ? "text-brand-ink" : "text-coral-ink")}>{ok ? c.correct : c.notQuite}</p>
          {!ok && <p className="text-[13.5px] text-muted-foreground">{fill(c.answerIs, { a: q.choices[q.answer] })}</p>}
        </div>
      </div>
      <div className="mt-3 max-h-[38dvh] overflow-y-auto rounded-2xl bg-card p-3.5 ring-1 ring-border">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <p className="text-[1.05rem] leading-snug font-semibold" lang="en">
              {q.explain.title}
            </p>
            <p className="mt-1 text-[14.5px] leading-relaxed" lang="en">
              {q.explain.body}
            </p>
            {q.explain.bodyBn && (
              <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground" lang="bn">
                {q.explain.bodyBn}
              </p>
            )}
          </div>
          <ListenButton text={q.explain.say} label={fill(c.listen, { w: q.explain.title })} />
        </div>
        {q.explain.href && (
          <ForwardLink href={q.explain.href} className="mt-2 inline-flex text-[13.5px] font-medium text-primary">
            {c.readLesson}
          </ForwardLink>
        )}
      </div>
      <Button size="xl" className={cn("mt-3 w-full", !ok && "bg-graphite text-background hover:bg-graphite/90")} onClick={onContinue} autoFocus>
        {c.continue}
      </Button>
    </motion.div>
  );
}
