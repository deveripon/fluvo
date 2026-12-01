"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { Ban } from "lucide-react";
import type { Question } from "@plusmcq/contracts";
import { FocusFrame } from "@/components/app/focus-frame";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/media/user-avatar";
import { Emoji3D } from "@/components/media/emoji-3d";
import { BackLink } from "@/components/shared/nav-link";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { seeded } from "@/lib/random";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { useAccount } from "@/stores/account-store";
import { useProgress } from "@/stores/progress-store";
import { BATTLE_REACTIONS } from "@/data/game";
import { QuestionView } from "@/features/question/question-view";
import { battleCopy } from "./copy";

type Phase = "matching" | "intro" | "playing" | "done";
const SECONDS = 10;

/**
 * A 1 v 1 battle (BTL-01, 02, 04, 05, 06). In the prototype the opponent is simulated from
 * a classmate's profile; the server version pairs two students over a WebSocket.
 */
export function BattleMatch({ questions, opponent: human, subjectId, room, waitSeconds }: { questions: Question[]; opponent: { name: string; seed: string; rating: number; schoolName?: string }; subjectId: string; room?: string; waitSeconds: number }) {
  const c = useCopy(battleCopy);
  const { fmt } = usePrefs();
  const name = useAccount((s) => s.profile.displayName);
  const seed = useAccount((s) => s.profile.avatarSeed);
  const overall = useAccount((s) => s.battleRating);
  const ratings = useAccount((s) => s.battleRatings);
  const adjust = useAccount((s) => s.adjustRating);
  const recordBattle = useProgress((s) => s.recordBattle);
  // BTL-05: each subject has its own rating.
  const rating = ratings[subjectId] ?? overall;
  const [waited, setWaited] = useState(0);
  const [bot, setBot] = useState(false);
  const [offerBot, setOfferBot] = useState(false);
  const opponent = bot ? { name: c.botName, seed: "plus-practice-bot", rating, schoolName: c.botNote } : human;
  const recordAnswer = useProgress((s) => s.recordAnswer);
  const [phase, setPhase] = useState<Phase>("matching");
  const [index, setIndex] = useState(0);
  const [mine, setMine] = useState<(boolean | null)[]>([]);
  const [theirs, setTheirs] = useState<(boolean | null)[]>([]);
  const [choice, setChoice] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [left, setLeft] = useState(SECONDS);
  const [bubble, setBubble] = useState<{ from: "me" | "them"; emoji: string } | null>(null);
  const shownAt = useRef(0);
  const plan = useMemo(() => {
    const rng = seeded(`bot-${opponent.seed}`);
    return questions.map(() => ({ correct: rng.chance(0.68), afterMs: rng.int(2500, 8500) }));
  }, [questions, opponent.seed]);

  // BTL-02: count the wait; a real classmate turns up at `waitSeconds`, and after 15 seconds the bot is offered.
  const waitedRef = useRef(0);
  useEffect(() => {
    if (phase !== "matching" || bot) return;
    const id = setInterval(() => {
      waitedRef.current += 1;
      setWaited(waitedRef.current);
      if (waitedRef.current >= waitSeconds) setPhase("intro");
      else if (waitedRef.current >= 15) setOfferBot(true);
    }, 1000);
    return () => clearInterval(id);
  }, [phase, bot, waitSeconds]);
  const q = questions[index];

  useEffect(() => {
    if (phase === "intro") {
      const id = setTimeout(() => {
        setLeft(SECONDS);
        setPhase("playing");
      }, 1800);
      return () => clearTimeout(id);
    }
  }, [phase]);

  // Question clock and the opponent's answer.
  useEffect(() => {
    if (phase !== "playing") return;
    shownAt.current = Date.now();
    const bot = plan[index];
    const botTimer = setTimeout(() => setTheirs((t) => (t.length > index ? t : [...t, bot.correct])), bot.afterMs);
    const tick = setInterval(() => setLeft((l) => Math.max(0, l - 1)), 1000);
    return () => {
      clearTimeout(botTimer);
      clearInterval(tick);
    };
  }, [phase, index, plan]);

  useEffect(() => {
    if (phase === "playing" && left === 0 && !revealed) choose(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  function choose(option: number | null) {
    if (revealed || !q) return;
    const ok = option !== null && recordAnswer(q, option, Date.now() - shownAt.current, "battle").correct;
    haptic(ok ? "success" : "error");
    setChoice(option);
    setRevealed(true);
    setMine((m) => [...m, ok]);
    setTimeout(() => {
      setTheirs((t) => (t.length > index ? t : [...t, plan[index].correct]));
      setRevealed(false);
      setChoice(null);
      if (index + 1 >= questions.length) {
        setPhase("done");
      } else {
        setLeft(SECONDS);
        setIndex((i) => i + 1);
      }
    }, 1100);
  }

  const myScore = mine.filter(Boolean).length;
  const theirScore = theirs.filter(Boolean).length;

  // Elo with K = 24 (BTL-05), against the rating held when the match started.
  const [startRating] = useState(rating);
  const expected = 1 / (1 + 10 ** ((opponent.rating - startRating) / 400));
  const outcome = myScore > theirScore ? 1 : myScore === theirScore ? 0.5 : 0;
  const delta = Math.round(24 * (outcome - expected));

  useEffect(() => {
    if (phase !== "done") return;
    // Bot games are practice: they count as a played set but leave the rating alone.
    if (!bot) adjust(delta, subjectId);
    recordBattle(!bot && outcome === 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  function react(emoji: string) {
    setBubble({ from: "me", emoji });
    setTimeout(() => setBubble({ from: "them", emoji: BATTLE_REACTIONS[(BATTLE_REACTIONS.indexOf(emoji) + 3) % BATTLE_REACTIONS.length] }), 900);
    setTimeout(() => setBubble(null), 2200);
  }


  if (phase === "matching" || phase === "intro") {
    return (
      <FocusFrame closeHref="/battle" closeLabel={c.done}>
        <div className="grid min-h-[70dvh] place-items-center text-center">
          {phase === "matching" ? (
            <div>
              <div className="relative mx-auto grid size-48 place-items-center">
                {[0, 1, 2].map((i) => (
                  <motion.span key={i} className="absolute inset-0 rounded-full border-2 border-primary/40" initial={{ scale: 0.4, opacity: 0.8 }} animate={{ scale: 1.2, opacity: 0 }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.6 }} />
                ))}
                <UserAvatar seed={seed} name={name} size="xl" />
              </div>
              <p className="mt-6 text-lg font-medium">{room ? fill(c.joinedRoom, { name: human.name }) : c.searching}</p>
              {!room && (
                <>
                  <p className="mt-1 text-[14px] text-muted-foreground">{fill(c.searchingNear, { r: fmt.num(rating) })}</p>
                  <p className="num mt-2 text-sm font-semibold">{fill(c.waitSeconds, { n: fmt.num(waited) })}</p>
                </>
              )}
              {offerBot && (
                <div className="mx-auto mt-6 max-w-xs rounded-2xl bg-card p-4 text-left ring-1 ring-border">
                  <p className="font-semibold">{c.noOneYet}</p>
                  <p className="mt-1 text-[13.5px] text-muted-foreground">{c.noOneYetBody}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2">
                    <Button
                      size="lg"
                      onClick={() => {
                        setBot(true);
                        setPhase("intro");
                      }}
                    >
                      {c.playBot}
                    </Button>
                    <Button size="lg" variant="secondary" onClick={() => setOfferBot(false)}>
                      {c.keepWaiting}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="w-full max-w-md">
              <p className="mb-6 font-semibold text-primary">{c.found}</p>
              <div className="flex items-center justify-between gap-4">
                <motion.div initial={{ x: -80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 18 }} className="flex flex-1 flex-col items-center">
                  <UserAvatar seed={seed} name={name} size="xl" />
                  <p className="mt-2 font-semibold">{name}</p>
                  <p className="num text-sm text-muted-foreground">{fmt.num(rating)}</p>
                </motion.div>
                <motion.span initial={{ scale: 3, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.35 }} className="display-tight text-3xl font-bold text-coral">
                  {c.vs}
                </motion.span>
                <motion.div initial={{ x: 80, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 18 }} className="flex flex-1 flex-col items-center">
                  <UserAvatar seed={opponent.seed} name={opponent.name} size="xl" />
                  <p className="mt-2 font-semibold">{opponent.name}</p>
                  <p className="num text-sm text-muted-foreground">{fmt.num(opponent.rating)}</p>
                </motion.div>
              </div>
              {opponent.schoolName && <p className="mt-4 text-sm text-muted-foreground">{opponent.schoolName}</p>}
            </motion.div>
          )}
        </div>
      </FocusFrame>
    );
  }

  if (phase === "done") {
    const result = myScore > theirScore ? "win" : myScore === theirScore ? "draw" : "lose";
    return (
      <FocusFrame
        closeHref="/battle"
        closeLabel={c.done}
        bottom={
          <div className="flex gap-2">
            <Button asChild size="xl" variant="secondary" className="flex-1">
              <BackLink href="/battle">{c.done}</BackLink>
            </Button>
            <Button size="xl" className="flex-1" onClick={() => window.location.reload()}>
              {c.rematch}
            </Button>
          </div>
        }
      >
        <div className="pt-10 text-center">
          <motion.div initial={{ scale: 0.3 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 240, damping: 12 }}>
            <Emoji3D name={result === "win" ? "trophy" : result === "draw" ? "handshake" : "flexed-biceps"} size={110} className="mx-auto" priority />
          </motion.div>
          <h1 className="display-tight mt-3 text-[2rem] font-semibold">{result === "win" ? c.win : result === "draw" ? c.draw : c.lose}</h1>
          <p className="num display-tight mt-4 text-[3rem] leading-none font-semibold">
            {fmt.num(myScore)} <span className="text-muted-foreground">–</span> {fmt.num(theirScore)}
          </p>
          {bot ? (
            <p className="mt-3 text-[14px] text-muted-foreground">{c.botNote}</p>
          ) : (
            <p className={cn("num mt-3 inline-block rounded-full px-3 py-1 font-semibold", delta >= 0 ? "bg-brand-soft text-brand-ink" : "bg-coral-soft text-coral-ink")}>{fill(c.ratingChange, { d: `${delta >= 0 ? "+" : "−"}${fmt.num(Math.abs(delta))}` })}</p>
          )}
          <button type="button" onClick={() => toast.success(c.blocked)} className="mx-auto mt-8 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-destructive">
            <Ban className="size-4" />
            {c.block} {opponent.name}
          </button>
        </div>
      </FocusFrame>
    );
  }

  return (
    <FocusFrame
      closeHref="/battle"
      closeLabel={c.done}
      top={<span className={cn("num ml-auto rounded-full px-3 py-1 font-semibold", left <= 3 ? "bg-coral text-white" : "bg-muted")}>{fmt.num(left)}</span>}
      bottom={
        <div className="flex items-center justify-center gap-1.5" aria-label={c.react}>
          {BATTLE_REACTIONS.map((e) => (
            <button key={e} type="button" onClick={() => react(e)} className="grid size-11 place-items-center rounded-full bg-muted text-xl transition-transform active:scale-90">
              {e}
            </button>
          ))}
        </div>
      }
    >
      <div className="mb-4 flex items-center gap-4 rounded-2xl bg-card p-3 pt-4 ring-1 ring-border">
        <BattlePlayer side="me" name={c.you} seed={seed} answers={mine} total={questions.length} emoji={bubble?.from === "me" ? bubble.emoji : null} />
        <span className="num shrink-0 text-lg font-semibold">
          {fmt.num(myScore)}–{fmt.num(theirScore)}
        </span>
        <BattlePlayer side="them" name={opponent.name} seed={opponent.seed} answers={theirs} total={questions.length} emoji={bubble?.from === "them" ? bubble.emoji : null} />
      </div>
      {q && (
        <motion.div key={q.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl bg-paper p-4 ring-1 ring-paper-line sm:p-6">
          <QuestionView question={q} number={index + 1} choice={choice} revealed={revealed} onChoose={(o) => choose(o)} showMeta={false} />
        </motion.div>
      )}
    </FocusFrame>
  );
}

/** One side of the scoreboard: avatar, a dot per question, and the latest reaction. */
function BattlePlayer({ side, name, seed, answers, total, emoji }: { side: "me" | "them"; name: string; seed: string; answers: (boolean | null)[]; total: number; emoji: string | null }) {
  return (
    <div className={cn("relative flex min-w-0 flex-1 items-center gap-2.5", side === "them" && "flex-row-reverse text-right")}>
      <UserAvatar seed={seed} name={name} size="md" />
      <div className="min-w-0">
        <p className="truncate text-[14px] font-semibold">{name}</p>
        <div className={cn("mt-1 flex gap-1", side === "them" && "justify-end")}>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={cn("size-2 rounded-full", answers[i] === true && "bg-primary", answers[i] === false && "bg-coral", answers[i] === undefined && "bg-muted")} />
          ))}
        </div>
      </div>
      <AnimatePresence>
        {emoji && (
          <motion.span key={emoji} initial={{ scale: 0, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0, opacity: 0 }} className={cn("absolute -top-9 text-3xl", side === "me" ? "left-2" : "right-2")}>
            {emoji}
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}
