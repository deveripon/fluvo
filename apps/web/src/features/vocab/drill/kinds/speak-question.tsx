"use client";

import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { Mic, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ListenButton, useSpeak } from "@/features/vocab/learn/listen-button";
import { useFormat } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { ActionBar, DrillScreen, QuestionCard, ToolButton, reactionOf, type KindProps } from "../drill-screen";
import { bestSpeechMatch, tokenize, type SpeechMatch, type SpeakQuestion as Q } from "../questions";
import { useSpeechCheck } from "../use-speech-check";
import { drillCopy } from "../copy";

const TRIES = 3;

/**
 * Say the word or sentence. The microphone checks it word by word; where speech recognition is
 * missing or not allowed, the person listens, repeats aloud and marks themself.
 */
export function SpeakQuestion(props: KindProps<Q>) {
  const { q, resolved, onResolve } = props;
  const c = useCopy(drillCopy);
  const fmt = useFormat();
  const say = useSpeak();
  const reduce = useReducedMotion();
  const { supported, listening, hear, stop } = useSpeechCheck();
  const [fallback, setFallback] = useState<"none" | "denied" | "off" | null>(null);
  const [tries, setTries] = useState(0);
  const [last, setLast] = useState<{ transcript: string; match: SpeechMatch } | null>(null);
  const [nothing, setNothing] = useState(false);

  const self = !supported ? "none" : fallback;

  const listen = async () => {
    if (resolved) return;
    if (listening) return stop();
    haptic("tap");
    setNothing(false);
    const r = await hear();
    if (r.kind === "denied") return setFallback("denied");
    if (r.kind === "unavailable") return setFallback("none");
    if (r.kind === "nothing") return setNothing(true);
    const best = bestSpeechMatch(r.alternatives, q.target);
    setLast(best);
    const n = tries + 1;
    setTries(n);
    if (best.match.pass) onResolve({ outcome: "correct", assisted: n > 1 });
    else if (n >= TRIES) onResolve({ outcome: "wrong", assisted: false });
    else haptic("error");
  };

  const misses = last && !last.match.pass ? tries : 0;
  const { react, reaction } = reactionOf(resolved, misses);
  const words = last?.match.words ?? tokenize(q.target).map((text) => ({ text, matched: false }));
  const big = tokenize(q.target).length <= 2;

  return (
    <DrillScreen
      {...props}
      actions={
        self ? (
          <ActionBar>
            <Button size="xl" variant="secondary" className="flex-1" onClick={() => onResolve({ outcome: "wrong", assisted: false })}>
              {c.selfNotYet}
            </Button>
            <Button size="xl" className="flex-1" onClick={() => onResolve({ outcome: "correct", assisted: false })}>
              {c.selfRight}
            </Button>
          </ActionBar>
        ) : (
          <ActionBar tools={<ToolButton onClick={() => say(q.say)} label={c.listen} icon={<Volume2 />} />}>
            <Button size="xl" variant="ghost" className="text-muted-foreground" onClick={() => setFallback("off")}>
              {c.cantSpeak}
            </Button>
          </ActionBar>
        )
      }
    >
      <QuestionCard ask={self ? c.selfTitle : c.askSpeak} emoji={q.emoji} react={react} reaction={reaction} onPicture={() => say(q.say)} label={c.listen}>
        <div className="mt-3 flex items-start justify-center gap-1">
          <p className={cn("text-center leading-snug font-semibold", big ? "display-tight text-[2rem]" : "font-paper text-[1.3rem]")} lang="en">
            {words.map((w, i) => (
              <span key={i} className={cn(last && (w.matched ? "text-brand-ink" : "text-coral-ink underline decoration-coral/60 decoration-2 underline-offset-4"))}>
                {w.text}
                {i < words.length - 1 ? " " : ""}
              </span>
            ))}
          </p>
          <ListenButton text={q.say} label={c.listen} />
        </div>
        <p className="mt-1 text-center text-[15px] text-muted-foreground" lang="bn">
          {q.bn}
        </p>

        {self ? (
          <p className="mt-5 rounded-xl bg-muted px-3 py-2.5 text-center text-[13.5px] text-muted-foreground">{self === "denied" ? c.selfDenied : self === "none" ? c.selfNoMic : c.selfTitle}</p>
        ) : (
          <div className="mt-6 flex flex-col items-center">
            <div className="relative grid place-items-center">
              {listening && !reduce && <motion.span className="absolute size-24 rounded-full bg-coral/25" initial={{ scale: 0.9, opacity: 0.8 }} animate={{ scale: 1.5, opacity: 0 }} transition={{ duration: 1.1, repeat: Infinity, ease: "easeOut" }} aria-hidden />}
              <motion.button
                type="button"
                onClick={listen}
                disabled={Boolean(resolved)}
                whileTap={reduce ? undefined : { scale: 0.92 }}
                aria-pressed={listening}
                aria-label={listening ? c.micListening : tries ? c.micAgain : c.micStart}
                className={cn("relative grid size-24 place-items-center rounded-full text-white shadow-lg transition-colors disabled:opacity-50", listening ? "bg-coral" : "bg-primary")}
              >
                <Mic className="size-10" aria-hidden />
              </motion.button>
            </div>
            <p className="mt-3 text-[14px] font-medium" aria-live="polite">
              {listening ? c.micListening : tries ? c.micAgain : c.micStart}
            </p>
            {nothing && <p className="mt-2 text-[13.5px] text-coral-ink">{c.heardNothing}</p>}
            {last && !resolved && (
              <div className="mt-3 text-center text-[13.5px] text-muted-foreground">
                <p>{fill(c.heard, { t: last.transcript })}</p>
                <p className="num">
                  {fill(c.matched, { n: fmt.num(last.match.matched), m: fmt.num(last.match.words.length) })} · {fill(c.attemptsLeft, { n: fmt.num(TRIES - tries) })}
                </p>
              </div>
            )}
          </div>
        )}
      </QuestionCard>
    </DrillScreen>
  );
}
