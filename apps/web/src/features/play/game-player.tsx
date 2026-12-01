"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { GameModeDef, Question } from "@plusmcq/contracts";
import { FocusFrame } from "@/components/app/focus-frame";
import { Button } from "@/components/ui/button";
import { Emoji3D } from "@/components/media/emoji-3d";
import { MathText } from "@/components/shared/math-text";
import { BackLink } from "@/components/shared/nav-link";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { optionLabel } from "@/lib/format";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { useProgress } from "@/stores/progress-store";
import { QuestionView } from "@/features/question/question-view";
import { playCopy } from "./copy";

type Phase = "ready" | "playing" | "done";
interface Played {
  q: Question;
  choice: number | null;
  correct: boolean;
}

/**
 * Survival, speed challenge, rapid fire and chapter boss (GMD-01…04) share one engine;
 * each mode only changes the rules for lives, clocks and when the game ends.
 */
export function GamePlayer({ mode, pool, subtitle, chapterId }: { mode: GameModeDef; pool: Question[]; subtitle?: string; chapterId?: string }) {
  const c = useCopy(playCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const recordAnswer = useProgress((s) => s.recordAnswer);
  const awardBonus = useProgress((s) => s.awardBonus);
  const recordBest = useProgress((s) => s.recordBest);
  const beatBoss = useProgress((s) => s.beatBoss);
  const finishSet = useProgress((s) => s.finishSet);
  const [best, setBest] = useState(false);

  const total = mode.id === "boss" || mode.id === "speed" ? Math.min(mode.questions ?? 15, pool.length) : Infinity;
  const [phase, setPhase] = useState<Phase>(mode.id === "boss" || mode.id === "survival" ? "playing" : "ready");
  const [countdown, setCountdown] = useState(3);
  const [index, setIndex] = useState(0);
  const [lives, setLives] = useState(mode.lives ?? 0);
  const [played, setPlayed] = useState<Played[]>([]);
  const [choice, setChoice] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [xp, setXp] = useState(0);
  const full = { perQ: mode.secondsPerQuestion ? mode.secondsPerQuestion * 1000 : null, totalLeft: mode.totalSeconds ? mode.totalSeconds * 1000 : null };
  const [clock, setClock] = useState(full);
  const startedAt = useRef(0);
  const shownAt = useRef(0);
  const deck = useMemo(() => pool, [pool]);
  const q = deck[index % deck.length];
  const correctCount = played.filter((p) => p.correct).length;

  // 3-2-1 before timed modes.
  useEffect(() => {
    if (phase !== "ready" || countdown === 0) return;
    const id = setTimeout(() => {
      if (countdown === 1) setPhase("playing");
      setCountdown((n) => n - 1);
    }, 650);
    return () => clearTimeout(id);
  }, [phase, countdown]);

  useEffect(() => {
    if (phase === "playing" && !startedAt.current) startedAt.current = Date.now();
    shownAt.current = Date.now();
  }, [phase, index]);


  function reset() {
    setPlayed([]);
    setIndex(0);
    setLives(mode.lives ?? 0);
    setXp(0);
    setChoice(null);
    setRevealed(false);
    startedAt.current = 0;
    setClock(full);
    setCountdown(3);
    setPhase(mode.id === "boss" || mode.id === "survival" ? "playing" : "ready");
  }

  const finish = useCallback(
    (final: Played[]) => {
      setPhase("done");
      const right = final.filter((p) => p.correct).length;
      const won = mode.id === "boss" ? right / Math.max(1, final.length) >= 0.8 : true;
      const bonus = won ? 30 : 0;
      if (bonus) awardBonus(bonus, mode.id === "boss" ? "boss" : "game", mode.id === "boss" && subtitle ? `Chapter boss: ${subtitle}` : undefined);
      setXp((x) => x + bonus);
      // GMD-05: the best score per mode; survival counts questions survived, the others right answers.
      setBest(recordBest(mode.id, mode.id === "survival" ? final.length : right));
      // GMD-03: beating the boss marks the chapter Mastered.
      if (mode.id === "boss" && won && chapterId) beatBoss(chapterId);
      finishSet({ kind: `game-${mode.id}`, total: final.length, correct: right, ms: Date.now() - startedAt.current, difficulty: mode.id === "boss" ? "hard" : "medium" });
      haptic(won ? "success" : "warn");
    },
    [mode.id, awardBonus, recordBest, beatBoss, finishSet, chapterId, subtitle],
  );

  const answer = useCallback(
    (option: number | null) => {
      if (revealed || phase !== "playing" || !q) return;
      const ms = Date.now() - shownAt.current;
      const outcome = option === null ? { correct: false, xp: 0 } : recordAnswer(q, option, ms, `game-${mode.id}`, mode.xpMultiplier);
      setChoice(option);
      setRevealed(true);
      setXp((x) => x + outcome.xp);
      haptic(outcome.correct ? "success" : "error");
      const next = [...played, { q, choice: option, correct: outcome.correct }];
      setPlayed(next);
      const livesLeft = mode.id === "survival" && !outcome.correct ? lives - 1 : lives;
      if (mode.id === "survival") setLives(livesLeft);
      setTimeout(
        () => {
          setRevealed(false);
          setChoice(null);
          if ((mode.id === "survival" && livesLeft <= 0) || next.length >= total) finish(next);
          else {
            setClock((c) => ({ ...c, perQ: mode.secondsPerQuestion ? mode.secondsPerQuestion * 1000 : null }));
            setIndex((i) => i + 1);
          }
        },
        mode.id === "rapid" ? 280 : 650,
      );
    },
    [revealed, phase, q, recordAnswer, mode.id, mode.xpMultiplier, mode.secondsPerQuestion, played, lives, total, finish],
  );

  // Clocks: 8 s per question (speed), 60 s total (rapid). One interval drives both, and
  // runs out the question or the game from inside its callback, never during render.
  const latest = useRef({ answer, finish, played, revealed });
  useEffect(() => {
    latest.current = { answer, finish, played, revealed };
  });
  useEffect(() => {
    if (phase !== "playing") return;
    const id = setInterval(() => {
      const now = Date.now();
      const next = {
        perQ: mode.secondsPerQuestion ? Math.max(0, mode.secondsPerQuestion * 1000 - (now - shownAt.current)) : null,
        totalLeft: mode.totalSeconds && startedAt.current ? Math.max(0, mode.totalSeconds * 1000 - (now - startedAt.current)) : null,
      };
      setClock(next);
      const l = latest.current;
      if (l.revealed) return;
      if (next.perQ !== null && next.perQ <= 0) l.answer(null);
      else if (next.totalLeft !== null && next.totalLeft <= 0) l.finish(l.played);
    }, 100);
    return () => clearInterval(id);
  }, [phase, mode.secondsPerQuestion, mode.totalSeconds]);
  const { perQ, totalLeft } = clock;

  if (phase === "done") {
    const ratio = played.length ? correctCount / played.length : 0;
    const bossWon = mode.id === "boss" && ratio >= 0.8;
    const headline =
      mode.id === "survival" ? fill(c.survived, { n: fmt.num(played.length) }) : mode.id === "rapid" ? fill(c.rapidResult, { n: fmt.num(correctCount) }) : mode.id === "boss" ? (bossWon ? c.bossBeaten : c.bossWon) : fill(c.speedResult, { n: fmt.num(correctCount), t: fmt.num(played.length) });
    const missed = played.filter((p) => !p.correct);
    return (
      <FocusFrame closeHref="/play" closeLabel={c.close} bottom={
        <div className="flex gap-2">
          <Button asChild size="xl" variant="secondary" className="flex-1"><BackLink href="/play">{c.back}</BackLink></Button>
          <Button size="xl" className="flex-1" onClick={reset}>{c.again}</Button>
        </div>
      }>
        <div className="flex flex-col items-center pt-8 text-center">
          <motion.div initial={{ scale: 0.3, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 240, damping: 13 }}>
            <Emoji3D name={mode.id === "boss" ? (bossWon ? "crown" : "dragon") : ratio >= 0.8 ? "trophy" : mode.art} size={110} priority />
          </motion.div>
          <p className="mt-3 text-sm text-muted-foreground">{bi(mode.name)}{subtitle && ` · ${subtitle}`}</p>
          <h1 className="display-tight mt-1 text-[1.9rem] leading-tight font-semibold">{headline}</h1>
          <p className="num mt-3 inline-flex items-center gap-1.5 rounded-full bg-marigold-soft px-3 py-1 font-semibold text-marigold-ink">
            <Emoji3D name="glowing-star" size={20} />
            {fill(c.xpWon, { n: fmt.num(xp) })}
          </p>
          {best && <p className="mt-3 font-semibold text-primary">{c.newBest}</p>}
          {mode.id === "boss" && bossWon && <p className="mt-2 text-[14px] text-muted-foreground">{c.chapterMastered}</p>}
          {mode.id === "speed" && correctCount >= 18 && <p className="mt-3 font-semibold text-primary">{c.speedBadge}</p>}
        </div>
        <h2 className="mt-10 mb-3 font-semibold">{c.reviewTitle}</h2>
        {missed.length === 0 ? (
          <p className="text-muted-foreground">{c.noMistakes}</p>
        ) : (
          <ul className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
            {missed.map((p, i) => (
              <li key={`${p.q.id}-${i}`} className="px-4 py-3">
                <MathText text={p.q.stem} className="block font-paper text-[15px] leading-relaxed" />
                <p className="mt-1 text-[13px] text-primary">
                  ({optionLabel(p.q.answer, p.q.version)}) <MathText text={p.q.options[p.q.answer].text} />
                </p>
              </li>
            ))}
          </ul>
        )}
      </FocusFrame>
    );
  }

  const hpLeft = mode.id === "boss" ? 1 - correctCount / total : 0;

  return (
    <FocusFrame
      closeHref="/play"
      closeLabel={c.close}
      top={
        <div className="flex flex-1 items-center gap-3">
          {mode.id === "survival" && (
            <span className="flex items-center gap-0.5" aria-label={`${c.lives} ${lives}`}>
              {Array.from({ length: mode.lives ?? 5 }, (_, i) => (
                <motion.span key={i} animate={{ scale: i < lives ? 1 : 0.7, opacity: i < lives ? 1 : 0.25 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}>
                  <Emoji3D name={i < lives ? "red-heart" : "broken-heart"} size={24} />
                </motion.span>
              ))}
            </span>
          )}
          {mode.id === "boss" && (
            <span className="flex flex-1 items-center gap-2">
              <Emoji3D name="dragon" size={30} />
              <span className="h-3 flex-1 overflow-hidden rounded-full bg-muted" aria-label={c.bossHp}>
                <motion.span className="block h-full rounded-full bg-coral" animate={{ width: `${hpLeft * 100}%` }} transition={{ type: "spring", stiffness: 200, damping: 20 }} />
              </span>
            </span>
          )}
          {perQ !== null && (
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden>
              <span className={cn("block h-full rounded-full", perQ < 3000 ? "bg-coral" : "bg-marigold")} style={{ width: `${(perQ / ((mode.secondsPerQuestion ?? 8) * 1000)) * 100}%` }} />
            </span>
          )}
          {totalLeft !== null && <span className={cn("num rounded-full px-3 py-1 text-[15px] font-semibold", totalLeft < 10_000 ? "bg-coral text-white" : "bg-muted")}>{fmt.clock(totalLeft / 1000)}</span>}
          <span className="num ml-auto rounded-full bg-marigold-soft px-3 py-1 text-[15px] font-semibold text-marigold-ink">{fmt.num(correctCount)}</span>
        </div>
      }
    >
      <AnimatePresence mode="wait">
        {phase === "ready" ? (
          <motion.div key="ready" className="grid min-h-[60dvh] place-items-center text-center" exit={{ opacity: 0 }}>
            <div>
              <Emoji3D name={mode.art} size={96} className="mx-auto" />
              <p className="mt-3 text-muted-foreground">{bi(mode.name)}</p>
              <motion.p key={countdown} initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="num display-tight mt-2 text-[5rem] leading-none font-semibold">
                {countdown > 0 ? fmt.num(countdown) : c.go}
              </motion.p>
            </div>
          </motion.div>
        ) : (
          q && (
            <motion.div key={`${q.id}-${index}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.16 }} className={cn("rounded-3xl bg-paper p-4 ring-1 ring-paper-line sm:p-6", revealed && (choice === q.answer ? "ring-2 ring-primary" : "ring-2 ring-coral"))}>
              <QuestionView question={q} number={index + 1} choice={choice} revealed={revealed} onChoose={(o) => answer(o)} showMeta={mode.id === "boss"} />
            </motion.div>
          )
        )}
      </AnimatePresence>
    </FocusFrame>
  );
}
