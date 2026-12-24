"use client";

/*
 * What and why: the small games and memory aids inside a grammar rule. Ripon (24 Dec 2026) asked
 * for grammar that is fun, easy to understand and easy to remember: where a, an and the go, in,
 * on or at, vowel sounds and the rest. A rule therefore ends with a catchy line to remember and,
 * where it fits, a quick sorting game: one word at a time, tap where it belongs, hear it said,
 * and a miss comes back later until it sticks.
 */

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Volume2 } from "lucide-react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { Button } from "@/components/ui/button";
import { useFormat } from "@/components/providers/prefs-provider";
import { useSpeak } from "@/features/vocab/learn/listen-button";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import type { Bilingual } from "@plusmcq/contracts";
import type { SortGame as Game } from "./chapters";
import { grammarCopy } from "./copy";

/** The rule in one catchy line, on a note that stands out from the explanation. */
export function TrickCard({ trick }: { trick: Bilingual }) {
  const c = useCopy(grammarCopy);
  const bi = useBi();
  return (
    <div className="mt-3 flex items-start gap-3 rounded-2xl bg-rose-soft px-4 py-3 text-rose-ink">
      <LiveEmoji name="light-bulb" size={36} />
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-semibold opacity-80">{c.trickLabel}</p>
        <p className="mt-0.5 text-[16px] leading-snug font-semibold">{bi(trick)}</p>
      </div>
    </div>
  );
}

/** A fixed shuffle, so the server and the phone draw the same first order. */
function order(n: number, seed: number): number[] {
  const out = Array.from({ length: n }, (_, i) => i);
  let s = seed || 1;
  for (let i = n - 1; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const seedOf = (text: string) => [...text].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) % 2147483647, 7);

type Answer = { picked: number; right: boolean } | null;

/**
 * The sorting game: a word card, a speaker to hear its first sound, and one big button per
 * choice. A right tap fills the gap and says it aloud; a wrong one shows the right choice and the
 * reason, and the word returns at the end of the round.
 */
export function SortGame({ game }: { game: Game }) {
  const c = useCopy(grammarCopy);
  const bi = useBi();
  const fmt = useFormat();
  const say = useSpeak();
  const reduce = useReducedMotion();
  // Seeded by the words, not the title, so both languages draw the same order.
  const seed = seedOf(game.items.map((x) => x.w).join("|"));
  const [round, setRound] = useState(0);
  const [queue, setQueue] = useState(() => order(game.items.length, seed));
  const [at, setAt] = useState(0);
  const [answer, setAnswer] = useState<Answer>(null);
  const [missed, setMissed] = useState<number[]>([]);
  const [streak, setStreak] = useState(0);
  const [shake, setShake] = useState(0);

  const total = game.items.length;
  const finished = at >= queue.length;
  const item = game.items[queue[Math.min(at, queue.length - 1)]];
  /** The item with the chosen word in its gap, as it is said aloud. */
  const phrase = (w: string, a: number) => {
    if (!game.join) return w;
    const word = game.join[a];
    const text = w.includes("___") ? w.replace("___", word) : `${word} ${w}`;
    return text.replace(/\s+/g, " ").replace(/\s([.,!?])/g, "$1").trim();
  };
  const [head, tail] = item.w.includes("___") ? item.w.split("___") : ["", item.w];

  const pick = (b: number) => {
    if (answer || finished) return;
    const right = b === item.a;
    setAnswer({ picked: b, right });
    if (right) {
      haptic("success");
      setStreak((n) => n + 1);
      say(phrase(item.w, item.a));
    } else {
      haptic("error");
      setShake((n) => n + 1);
      setStreak(0);
      // A miss comes back once at the end of the round.
      if (!missed.includes(queue[at])) {
        setMissed((m) => [...m, queue[at]]);
        setQueue((q) => [...q, q[at]]);
      }
    }
  };

  const next = () => {
    haptic("tap");
    setAnswer(null);
    setAt((n) => n + 1);
  };

  const again = () => {
    const r = round + 1;
    setRound(r);
    setQueue(order(total, seed + r));
    setAt(0);
    setAnswer(null);
    setMissed([]);
    setStreak(0);
  };

  const firstTry = total - missed.length;

  return (
    <div className="mt-4 overflow-hidden rounded-2xl bg-card ring-2 ring-primary/30">
      <div className="flex items-center gap-3 border-b bg-muted/40 px-4 py-3">
        <LiveEmoji name="video-game" size={34} />
        <div className="min-w-0 flex-1">
          <p className="text-[12px] font-semibold text-muted-foreground">{c.gameLabel}</p>
          <p className="text-[15.5px] leading-snug font-semibold">{bi(game.title)}</p>
        </div>
        {!finished && (
          <span className="num shrink-0 text-[13px] font-semibold text-muted-foreground">
            {fmt.num(Math.min(at + 1, queue.length))}/{fmt.num(queue.length)}
          </span>
        )}
      </div>

      {finished ? (
        <div className="flex flex-col items-center px-4 py-6 text-center">
          <LiveEmoji name={firstTry === total ? "trophy" : "flexed-biceps"} size={64} react={1} reaction="pop" />
          <p className="mt-3 text-[1.1rem] font-semibold">{firstTry === total ? c.gamePerfect : c.gameDone}</p>
          <p className="num mt-1 text-[14.5px] text-muted-foreground">{fill(c.gameScore, { n: fmt.num(firstTry), t: fmt.num(total) })}</p>
          <Button size="xl" variant="outline" className="mt-4 w-full" onClick={again}>
            {c.gameAgain}
          </Button>
        </div>
      ) : (
        <div className="p-4">
          <div className="flex min-h-20 items-center justify-center gap-2 rounded-2xl bg-muted/50 px-3 py-4">
            <p className={cn("flex min-w-0 flex-wrap items-baseline justify-center gap-x-2 gap-y-1 text-center font-paper leading-tight font-semibold", item.w.length > 24 ? "text-[19px]" : "text-[24px]")} lang="en" aria-live="polite">
              {head.trim() && <span>{head.trim()}</span>}
              {game.join &&
                (answer ? (
                  <motion.span key={`${at}-fill`} initial={reduce ? false : { scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={cn("rounded-lg px-2", game.join[item.a] ? "bg-brand-soft text-brand-ink" : "bg-muted text-[0.7em] text-muted-foreground")}>
                    {game.join[item.a] || c.nothingHere}
                  </motion.span>
                ) : (
                  <span className="inline-block min-w-12 rounded-lg border-b-2 border-dashed border-primary/60 text-muted-foreground" aria-label={c.blank}>
                    ?
                  </span>
                ))}
              {tail.trim() && <span>{tail.trim()}</span>}
            </p>
            <button type="button" onClick={() => say(answer ? phrase(item.w, item.a) : item.w)} className="pressable grid size-11 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-muted" aria-label={fill(c.listen, { w: item.w })}>
              <Volume2 className="size-5" aria-hidden />
            </button>
          </div>

          <div className={cn("mt-3 grid gap-2", game.buckets.length % 3 === 0 || game.buckets.length === 5 ? "grid-cols-3" : "grid-cols-2")}>
            {game.buckets.map((b, i) => {
              const isAnswer = answer && i === item.a;
              const isWrong = answer && !answer.right && i === answer.picked;
              return (
                <motion.button
                  key={`${i}-${isWrong ? shake : 0}`}
                  type="button"
                  onClick={() => pick(i)}
                  disabled={Boolean(answer)}
                  animate={isWrong && !reduce ? { x: [0, -7, 7, -4, 4, 0] } : undefined}
                  transition={{ duration: 0.35 }}
                  className={cn(
                    "pressable min-h-14 rounded-xl px-3 py-2 text-[17px] font-semibold ring-1 ring-black/5 transition-colors disabled:cursor-default",
                    isAnswer ? "bg-primary text-primary-foreground" : isWrong ? "bg-coral-soft text-coral-ink" : "bg-muted",
                  )}
                >
                  {bi(b)}
                </motion.button>
              );
            })}
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {answer && (
              <motion.div key={`why-${at}`} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-3">
                <div className={cn("flex items-start gap-3 rounded-xl px-3 py-2.5", answer.right ? "bg-brand-soft text-brand-ink" : "bg-coral-soft text-coral-ink")}>
                  <LiveEmoji name={answer.right ? (streak >= 3 ? "fire" : "party-popper") : "light-bulb"} size={32} react={1} reaction="pop" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[15px] font-semibold">
                      {answer.right ? (streak >= 3 ? fill(c.gameStreak, { n: fmt.num(streak) }) : c.rightAnswer) : fill(c.gameMiss, { a: phrase(item.w, item.a) })}
                    </span>
                    <span className="mt-0.5 block text-[14.5px] leading-relaxed">{bi(item.why)}</span>
                  </span>
                </div>
                <Button size="xl" className="mt-3 w-full" onClick={next}>
                  {at + 1 >= queue.length ? c.gameFinish : c.gameNext}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
