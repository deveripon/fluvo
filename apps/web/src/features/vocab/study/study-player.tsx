"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import type { Rating } from "@/lib/fsrs";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { Stat } from "@/components/shared/stat";
import { BackLink, ForwardLink } from "@/components/shared/nav-link";
import { LiveEmoji } from "@/components/media/live-emoji";
import { FocusFrame, SegmentProgress } from "@/components/app/focus-frame";
import { useFormat } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { speak } from "@/lib/vocab";
import { newIdsOfDay, newSentenceIdsOfDay, previewInterval, useVocab } from "@/stores/vocab-store";
import { cn } from "@/lib/utils";
import { studyCopy } from "./copy";
import type { StudyMode } from "./modes";
import { buildIds, buildQueue, CHUNK, REQUEUE_GAP, sessionDay, type StudyItem } from "./queue";
import { CardFace, speakableOf } from "./study-card";

type Phase = "loading" | "card" | "break" | "done";

const TITLE: Record<StudyMode, keyof typeof studyCopy> = {
  new: "titleNew",
  review: "titleReview",
  hard: "titleHard",
  day: "titleDay",
  quick: "titleQuick",
  verbs: "titleVerbs",
  word: "titleWord",
};

const EMPTY: Record<StudyMode, { art: string; title: keyof typeof studyCopy }> = {
  new: { art: "trophy", title: "emptyNew" },
  review: { art: "check-mark-button", title: "emptyReview" },
  hard: { art: "flexed-biceps", title: "emptyHard" },
  day: { art: "open-book", title: "emptyOther" },
  quick: { art: "seedling", title: "emptyQuick" },
  verbs: { art: "open-book", title: "emptyOther" },
  word: { art: "magnifying-glass-tilted-left", title: "emptyOther" },
};

const GRADES: { rating: Rating; label: keyof typeof studyCopy; variant: "secondary" | "default" | "soft"; className?: string }[] = [
  { rating: 1, label: "again", variant: "secondary", className: "text-coral-ink" },
  { rating: 2, label: "hard", variant: "secondary" },
  { rating: 3, label: "good", variant: "default" },
  { rating: 4, label: "easy", variant: "soft" },
];

/** Plays a LiveEmoji reaction once, just after the picture appears. */
function useMountReaction() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setN(1), 120);
    return () => clearTimeout(t);
  }, []);
  return n;
}

/**
 * A study session: a flip-and-swipe deck of words and sentences graded Again / Hard / Good / Easy
 * (FSRS ratings 1–4). Cloned from PLUS-MCQ's flashcards; swipe right is Good, left is Again.
 */
export function StudyPlayer({ mode, dayId, wordId }: { mode: StudyMode; dayId?: string; wordId?: string }) {
  const c = useCopy(studyCopy);
  const fmt = useFormat();
  const router = useRouter();
  const reduce = useReducedMotion();
  const grade = useVocab((s) => s.grade);
  const cards = useVocab((s) => s.cards);
  const settings = useVocab((s) => s.settings);
  const day = sessionDay(mode, dayId);

  const [phase, setPhase] = useState<Phase>("loading");
  const [base, setBase] = useState<StudyItem[]>([]);
  const [deck, setDeck] = useState<StudyItem[]>([]);
  const [flipped, setFlipped] = useState(false);
  /** Last rating per id in this session, for the progress bar. */
  const [last, setLast] = useState<Record<string, Rating>>({});
  const [knew, setKnew] = useState(0);
  const [again, setAgain] = useState(0);
  const [react, setReact] = useState(0);
  const [reaction, setReaction] = useState<"pop" | "wiggle">("pop");
  const busy = useRef(false);
  const shown = useRef(0);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-12, 12]);
  const tint = useTransform(x, [-140, 0, 140], ["rgba(229,72,77,.18)", "rgba(0,0,0,0)", "rgba(11,122,85,.18)"]);

  const start = useCallback(() => {
    const q = buildQueue(buildIds(mode, dayId, wordId));
    setBase(q);
    setDeck(q);
    setLast({});
    setKnew(0);
    setAgain(0);
    setFlipped(false);
    x.set(0);
    busy.current = false;
    setPhase(q.length ? "card" : "done");
  }, [mode, dayId, wordId, x]);

  // The store loads from the phone after first paint; build the queue once it has.
  useEffect(() => {
    let live = true;
    const run = () => {
      if (live) start();
    };
    const unsub = useVocab.persist.onFinishHydration(run);
    if (useVocab.persist.hasHydrated()) queueMicrotask(run);
    return () => {
      live = false;
      unsub();
    };
  }, [start]);

  const card = deck[0];
  const seen = Object.keys(last).length;

  const flip = useCallback(() => {
    if (!card || busy.current) return;
    haptic("tap");
    if (!flipped && settings.autoSpeak) speak(speakableOf(card), settings.rate);
    setFlipped(!flipped);
  }, [card, flipped, settings.autoSpeak, settings.rate]);

  const answer = useCallback(
    (rating: Rating) => {
      if (!card || busy.current) return;
      busy.current = true;
      haptic(rating === 1 ? "tap" : "success");
      grade(card.id, rating);
      const first = !(card.id in last);
      if (first && rating >= 2) setKnew((k) => k + 1);
      if (rating === 1) setAgain((a) => a + 1);
      const nextLast = { ...last, [card.id]: rating };
      setLast(nextLast);
      setReaction(rating === 1 ? "wiggle" : "pop");
      setReact((r) => r + 1);

      const rest = deck.slice(1);
      if (rating === 1) {
        shown.current += 1;
        rest.splice(Math.min(REQUEUE_GAP, rest.length), 0, { ...card, uid: `${card.id}#r${shown.current}` });
      }
      const seenNow = Object.keys(nextLast).length;
      setTimeout(
        () => {
          x.set(0);
          setFlipped(false);
          setDeck(rest);
          busy.current = false;
          if (!rest.length) setPhase("done");
          else if (mode === "new" && first && seenNow % CHUNK === 0 && seenNow < base.length) setPhase("break");
        },
        reduce ? 0 : 280,
      );
    },
    [card, deck, last, base.length, grade, mode, reduce, x],
  );

  // Space flips; 1–4 grade once the answer shows.
  useEffect(() => {
    if (phase !== "card") return;
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      if (e.key === " ") {
        e.preventDefault();
        flip();
      } else if (flipped && ["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        answer(Number(e.key) as Rating);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, flipped, flip, answer]);

  const progress = useMemo(() => base.map((b) => (last[b.id] === undefined ? "pending" : last[b.id] >= 2 ? "correct" : "wrong") as "pending" | "correct" | "wrong"), [base, last]);
  const currentIndex = card ? base.findIndex((b) => b.id === card.id) : -1;
  const counter = Math.min(base.length, card && !(card.id in last) ? seen + 1 : seen);

  const title = c[TITLE[mode]];
  const top = (
    <>
      <span className="hidden shrink-0 text-[15px] font-semibold sm:inline">{title}</span>
      <SegmentProgress items={progress} current={currentIndex} />
      <span className="num shrink-0 text-sm font-semibold text-muted-foreground">{fill(c.counter, { i: fmt.num(Math.max(1, counter)), n: fmt.num(base.length) })}</span>
    </>
  );

  if (phase === "loading") {
    return <FocusFrame closeHref="/today" closeLabel={c.close} top={<span className="text-[15px] font-semibold">{title}</span>}>{null}</FocusFrame>;
  }

  if (!base.length) {
    const e = EMPTY[mode];
    return (
      <FocusFrame closeHref="/today" closeLabel={c.close} top={<span className="text-[15px] font-semibold">{title}</span>}>
        <EmptyState
          className="py-20"
          art={e.art}
          title={c[e.title]}
          body={c.emptyBody}
          action={
            <Button asChild size="xl">
              <BackLink href="/today">{c.goToday}</BackLink>
            </Button>
          }
        />
      </FocusFrame>
    );
  }

  if (phase === "done") {
    return (
      <FocusFrame closeHref="/today" closeLabel={c.close} top={<span className="text-[15px] font-semibold">{title}</span>}>
        <DoneScreen
          day={day}
          ids={base.map((b) => b.id)}
          counts={{ cards: base.length, knew, again }}
          cards={cards}
          onNext={() => (mode === "new" ? start() : router.push(`/study/new?day=${day}`))}
        />
      </FocusFrame>
    );
  }

  if (phase === "break") {
    return (
      <FocusFrame
        closeHref="/today"
        closeLabel={c.close}
        top={top}
        bottom={
          <div className="mx-auto grid max-w-sm grid-cols-2 gap-3">
            <Button size="xl" variant="secondary" onClick={() => setPhase("done")}>
              {c.stopHere}
            </Button>
            <Button size="xl" onClick={() => setPhase("card")}>
              {c.keepGoing}
            </Button>
          </div>
        }
      >
        <BreakCard done={seen} next={Math.min(CHUNK, base.length - seen)} />
      </FocusFrame>
    );
  }

  return (
    <FocusFrame
      closeHref="/today"
      closeLabel={c.close}
      top={top}
      bottom={
        flipped ? (
          <div className="mx-auto grid max-w-sm grid-cols-4 gap-2">
            {GRADES.map((g) => (
              <Button key={g.rating} size="xl" variant={g.variant} className={cn("h-14 flex-col gap-0 px-1", g.className)} onClick={() => answer(g.rating)}>
                <span>{c[g.label]}</span>
                <span className="num text-[11px] font-medium opacity-70">{card ? previewInterval(cards[card.id], g.rating) : ""}</span>
              </Button>
            ))}
          </div>
        ) : (
          <div className="mx-auto max-w-sm">
            <Button size="xl" className="h-14 w-full" onClick={flip}>
              {c.show}
            </Button>
          </div>
        )
      }
    >
      <div className="flex flex-col items-center pt-2">
        <div className="relative h-[28rem] w-full max-w-sm [perspective:1200px]">
          {deck[1] && <div className="absolute inset-0 translate-y-3 scale-[0.95] rounded-3xl bg-card ring-1 ring-border" aria-hidden />}
          <AnimatePresence>
            {card && (
              <motion.div
                key={card.uid}
                className="absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing"
                style={{ x, rotate }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.9}
                onDragEnd={(_, info: PanInfo) => {
                  if (info.offset.x > 110) answer(3);
                  else if (info.offset.x < -110) answer(1);
                }}
                initial={{ scale: 0.92, opacity: 0, y: 12 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                onTap={(e) => {
                  if ((e.target as Element | null)?.closest?.("[data-no-flip]")) return;
                  flip();
                }}
              >
                {reduce ? (
                  <motion.div className={cn("size-full overflow-y-auto rounded-3xl ring-1", flipped ? "bg-card ring-border" : "bg-paper ring-paper-line")} style={flipped ? undefined : { backgroundColor: tint }}>
                    <CardFace item={card} face={flipped ? "back" : "front"} react={react} reaction={reaction} />
                  </motion.div>
                ) : (
                  <motion.div className="relative size-full [transform-style:preserve-3d]" animate={{ rotateY: flipped ? 180 : 0 }} transition={{ type: "spring", stiffness: 260, damping: 26 }}>
                    <motion.div className="absolute inset-0 rounded-3xl bg-paper ring-1 ring-paper-line [backface-visibility:hidden]" style={{ backgroundColor: tint }} aria-hidden={flipped}>
                      <CardFace item={card} face="front" react={react} reaction={reaction} />
                    </motion.div>
                    <motion.div className="absolute inset-0 overflow-y-auto rounded-3xl bg-card ring-1 ring-border [backface-visibility:hidden] [transform:rotateY(180deg)]" aria-hidden={!flipped}>
                      <motion.div className="pointer-events-none absolute inset-0 rounded-3xl" style={{ backgroundColor: tint }} aria-hidden />
                      <CardFace item={card} face="back" react={react} reaction={reaction} />
                    </motion.div>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <p className="mt-6 text-center text-[13px] text-muted-foreground">{c.swipeHint}</p>
      </div>
    </FocusFrame>
  );
}

function BreakCard({ done, next }: { done: number; next: number }) {
  const c = useCopy(studyCopy);
  const fmt = useFormat();
  const pop = useMountReaction();
  return (
    <div className="mx-auto mt-4 flex max-w-sm flex-col items-center rounded-3xl bg-paper px-6 py-12 text-center ring-1 ring-paper-line">
      <LiveEmoji name="hot-beverage" size={96} react={pop} onPress={() => haptic("tap")} priority />
      <p className="mt-5 text-xl font-semibold">{fill(c.breakTitle, { n: fmt.num(done) })}</p>
      <p className="mt-1 text-[15px] text-muted-foreground">{fill(c.breakBody, { n: fmt.num(next) })}</p>
    </div>
  );
}

function DoneScreen({
  day,
  ids,
  counts,
  cards,
  onNext,
}: {
  day?: string;
  ids: string[];
  counts: { cards: number; knew: number; again: number };
  cards: ReturnType<typeof useVocab.getState>["cards"];
  onNext: () => void;
}) {
  const c = useCopy(studyCopy);
  const fmt = useFormat();
  const pop = useMountReaction();
  useEffect(() => haptic("success"), []);

  const nextDue = useMemo(() => {
    const dues = ids.map((id) => cards[id]?.due).filter((d): d is string => Boolean(d)).map((d) => Date.parse(d));
    return dues.length ? Math.min(...dues) : undefined;
  }, [ids, cards]);

  // New items still waiting on the session's day.
  const remaining = useMemo(() => {
    if (!day) return 0;
    const s = { cards, log: {} };
    return newIdsOfDay(s, day).length + newSentenceIdsOfDay(s, day).length;
  }, [day, cards]);

  return (
    <div className="mx-auto flex max-w-sm flex-col items-center py-10 text-center">
      <LiveEmoji name="party-popper" size={104} react={pop} onPress={() => haptic("success")} priority />
      <p className="mt-5 text-2xl font-semibold">{c.doneTitle}</p>
      <div className="mt-6 grid w-full grid-cols-3 gap-3 rounded-2xl bg-card p-4 ring-1 ring-border">
        <Stat value={fmt.num(counts.cards)} label={c.doneCards} />
        <Stat value={fmt.num(counts.knew)} label={c.doneKnew} tone="text-primary" />
        <Stat value={fmt.num(counts.again)} label={c.doneAgain} tone={counts.again ? "text-coral" : undefined} />
      </div>
      {nextDue !== undefined && <p className="num mt-4 text-[15px] text-muted-foreground">{fill(c.nextReview, { t: fmt.relative(nextDue) })}</p>}
      <div className="mt-8 grid w-full gap-2">
        {remaining > 0 && (
          <Button size="xl" onClick={onNext}>
            {fill(c.learnNext, { n: fmt.num(Math.min(CHUNK, remaining)) })}
          </Button>
        )}
        {day && (
          <Button asChild size="xl" variant={remaining > 0 ? "secondary" : "default"}>
            <ForwardLink href={`/drill/mix?from=day&day=${day}`}>{c.quizThese}</ForwardLink>
          </Button>
        )}
        <Button asChild size="xl" variant="secondary">
          <BackLink href="/today">{c.backToday}</BackLink>
        </Button>
      </div>
    </div>
  );
}
