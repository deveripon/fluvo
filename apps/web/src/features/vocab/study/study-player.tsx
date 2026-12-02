"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import type { Card, Rating } from "@/lib/fsrs";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { BackLink } from "@/components/shared/nav-link";
import { LiveEmoji } from "@/components/media/live-emoji";
import { FocusFrame } from "@/components/app/focus-frame";
import { useFormat } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { track } from "@/lib/analytics";
import { speak } from "@/lib/vocab";
import { previewInterval, useVocab } from "@/stores/vocab-store";
import { cn } from "@/lib/utils";
import { studyCopy } from "./copy";
import { TITLE, type StudyMode } from "./modes";
import { buildIds, buildQueue, CHUNK, endlessIds, RECENT, REQUEUE_GAP, sessionDay, toItem, type StudyItem } from "./queue";
import { Emoji3D } from "@/components/media/emoji-3d";
import { learnCopy } from "@/features/vocab/learn/copy";
import { dayProgress } from "@/features/vocab/learn/stats";
import { CardFace, speakableOf } from "./study-card";
import { loadSession, saveSession, sessionKey } from "./saved-session";
import { dayKey } from "@/lib/day";


const GRADES: { rating: Rating; label: "again" | "hard" | "good" | "easy"; variant: "secondary" | "default" | "soft"; className?: string }[] = [
  { rating: 1, label: "again", variant: "secondary", className: "text-coral-ink" },
  { rating: 2, label: "hard", variant: "secondary" },
  { rating: 3, label: "good", variant: "default" },
  { rating: 4, label: "easy", variant: "soft" },
];

/** Cards still waiting below the one in view; fewer than this and the next batch is appended. */
const TOP_UP_AT = 4;
/** Cards built when the feed opens, and how many stay built below the one in view. */
const FIRST_CARDS = 6;
const CARDS_AHEAD = 8;

interface Graded {
  rating: Rating;
  /** The card as it was before this grade, so the grade can be changed. */
  before: Card | undefined;
  /** Counted as Good because the card was flipped and then left behind, not tapped. */
  auto?: boolean;
}

/** A later copy of the same card has been graded, so the grade on `uid` is history now. */
function lockedIn(list: StudyItem[], g: Record<string, Graded>, uid: string) {
  const i = list.findIndex((x) => x.uid === uid);
  const id = list[i]?.id;
  return list.slice(i + 1).some((x) => x.id === id && g[x.uid]);
}

/**
 * A study session as one vertical feed of cards (Ripon, 1 Dec 2026: scroll up and down, not
 * swipe). Tapping a card flips it to the answer and tapping again flips it back (Ripon, 2 Dec
 * 2026: no Show answer button); with the answer showing it is graded Again, Hard, Good or Easy (FSRS
 * 1–4). A grade can be changed while it is the latest one for that card. A card that was flipped
 * and then left behind, scrolled above the screen or still open when the session is left, counts
 * as Good (Ripon, 2 Dec 2026: flip, read and move on should count). The feed never ends: when the
 * session's own cards run low, the endless queue appends more, and the session only tracks its
 * count, its accuracy and the personal best.
 */
export function StudyPlayer({ mode, dayId, wordId }: { mode: StudyMode; dayId?: string; wordId?: string }) {
  const c = useCopy(studyCopy);
  const lc = useCopy(learnCopy);
  const fmt = useFormat();
  // The day a new-words or whole-day feed is about; learning its last item earns the day's trophy.
  const trophyDay = sessionDay(mode, dayId);
  const reduce = useReducedMotion();
  const grade = useVocab((s) => s.grade);
  const regrade = useVocab((s) => s.regrade);
  const recordSession = useVocab((s) => s.recordSession);
  const best = useVocab((s) => s.records.bestSession);
  const settings = useVocab((s) => s.settings);

  const [ready, setReady] = useState(false);
  const [items, setItems] = useState<StudyItem[]>([]);
  /** Cards turned to their answer side right now. */
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});
  const [graded, setGraded] = useState<Record<string, Graded>>({});
  /** uids in the order they were first graded, for the count and the milestones. */
  const [order, setOrder] = useState<string[]>([]);
  /** An "Again" card's uid mapped to the copy queued later in the feed. */
  const [copies, setCopies] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const counter = useRef(0);
  const bestAtStart = useRef(0);
  const announcedRecord = useRef(false);
  const nodes = useRef(new Map<string, HTMLElement>());
  /** The card to bring back into view after a saved session is restored. */
  const resumeAt = useRef<string | null>(null);
  const key = sessionKey(mode, dayId, wordId);
  const [today] = useState(() => dayKey());

  const nextUid = useCallback((id: string) => `${id}#${++counter.current}`, []);

  /** Appends the next batch when fewer than TOP_UP_AT ungraded cards are left below `at`. */
  const withMore = useCallback(
    (list: StudyItem[], g: Record<string, Graded>, o: string[], at: string | null) => {
      const i = at ? list.findIndex((x) => x.uid === at) : 0;
      const below = list.slice(Math.max(0, i)).filter((x) => !g[x.uid]).length;
      if (below >= TOP_UP_AT) return list;
      const recent = o.slice(-RECENT).map((uid) => list.find((x) => x.uid === uid)?.id).filter((x): x is string => Boolean(x));
      const skip = [...list.filter((x) => !g[x.uid]).map((x) => x.id), ...recent];
      const more = endlessIds(skip, 10).map((id) => toItem(id)).filter((x): x is StudyItem => Boolean(x));
      return more.length ? [...list, ...more.map((x) => ({ ...x, uid: nextUid(x.id) }))] : list;
    },
    [nextUid],
  );

  // The latest feed state for the scroll observer and the leave handlers, which run outside
  // React's render. Grading writes them straight away, so several grades in one tick (a fast
  // scroll past many flipped cards) each see the ones before.
  const itemsRef = useRef(items);
  const gradedRef = useRef(graded);
  const orderRef = useRef(order);
  const copiesRef = useRef(copies);
  const activeRef = useRef(active);
  useEffect(() => {
    itemsRef.current = items;
    gradedRef.current = graded;
    orderRef.current = order;
    copiesRef.current = copies;
    activeRef.current = active;
  }, [items, graded, order, copies, active]);
  /** Cards turned to their answer at least once in this visit: the ones that count when left behind. */
  const seen = useRef(new Set<string>());

  // The store loads from the phone after first paint; build the first cards once it has.
  useEffect(() => {
    let live = true;
    const run = () => {
      if (!live) return;
      bestAtStart.current = useVocab.getState().records.bestSession;
      // Coming back the same day reopens the same feed at the same card.
      const saved = loadSession(key, today);
      if (saved) {
        const restored = saved.items.flatMap((x) => {
          const item = toItem(x.id);
          return item ? [{ ...item, uid: x.uid }] : [];
        });
        if (restored.length) {
          const g: Record<string, Graded> = Object.fromEntries(Object.entries(saved.graded).map(([uid, v]) => [uid, { rating: v.rating, before: v.before, ...(v.auto ? { auto: true } : {}) }]));
          counter.current = saved.counter;
          resumeAt.current = saved.active;
          setGraded(g);
          setOrder(saved.order.filter((uid) => g[uid]));
          setCopies(saved.copies);
          setActive(saved.active);
          setItems(withMore(restored, g, saved.order, saved.active));
          setReady(true);
          return;
        }
      }
      const first = buildQueue(buildIds(mode, dayId, wordId)).map((x) => ({ ...x, uid: nextUid(x.id) }));
      setItems(withMore(first, {}, [], null));
      setReady(true);
    };
    const unsub = useVocab.persist.onFinishHydration(run);
    if (useVocab.persist.hasHydrated()) queueMicrotask(run);
    return () => {
      live = false;
      unsub();
    };
  }, [mode, dayId, wordId, nextUid, withMore, key, today]);

  /** Writes the feed as it stands in the refs, for the leave handlers that run after React stops rendering. */
  const persistNow = useCallback(() => {
    const list = itemsRef.current;
    if (!list.length) return;
    saveSession(key, { v: 1, day: today, mode, dayId, wordId, items: list.map((x) => ({ uid: x.uid, id: x.id })), graded: gradedRef.current, order: orderRef.current, copies: copiesRef.current, counter: counter.current, active: activeRef.current });
  }, [key, today, mode, dayId, wordId]);

  // Keep the session saved as it changes. Writes wait for a short pause, so scrolling never
  // stalls on storage; leaving the feed saves at once (see the leave handlers below).
  useEffect(() => {
    if (!ready || !items.length) return;
    const t = setTimeout(() => saveSession(key, { v: 1, day: today, mode, dayId, wordId, items: items.map((x) => ({ uid: x.uid, id: x.id })), graded, order, copies, counter: counter.current, active }), 250);
    return () => clearTimeout(t);
  }, [ready, key, today, mode, dayId, wordId, items, graded, order, copies, active]);

  // After a restore, jump straight (no animation) to the card that was in view.
  useEffect(() => {
    if (!ready || !resumeAt.current) return;
    const el = nodes.current.get(resumeAt.current);
    resumeAt.current = null;
    el?.scrollIntoView({ behavior: "auto", block: "start" });
  }, [ready, items.length]);

  const pending = useMemo(() => items.filter((x) => !graded[x.uid]), [items, graded]);
  // Only the cards near the one in view are built; the rest are added as the feed scrolls. All 60
  // cards of a day took over a second to build on a mid-range phone (2 Dec 2026).
  const activeAt = active ? items.findIndex((x) => x.uid === active) : 0;
  const shown = Math.min(items.length, Math.max(FIRST_CARDS, activeAt + CARDS_AHEAD + 1));
  const doneCount = order.length;
  const knew = order.filter((uid) => (graded[uid]?.rating ?? 1) >= 2).length;

  const scrollTo = useCallback(
    (uid: string | undefined) => {
      if (!uid) return;
      const el = nodes.current.get(uid);
      el?.scrollIntoView({ behavior: "auto", block: "start" });
    },
    [],
  );

  /** Turns a card over; the answer side reads aloud when "Read aloud on flip" is on. */
  /** The trophy toast, when the day this feed is about has just been finished. */
  const celebrate = useCallback(
    (wasDone: boolean) => {
      if (wasDone || !trophyDay || !dayProgress(trophyDay, useVocab.getState().cards).complete) return;
      haptic("success");
      toast.success(lc.dayCompleteToast, { icon: <Emoji3D name="trophy" size={22} /> });
    },
    [trophyDay, lc.dayCompleteToast],
  );
  const isDone = () => (trophyDay ? dayProgress(trophyDay, useVocab.getState().cards).complete : true);

  // Turning a card to its answer counts it as learned at once, as Good (Ripon, 2 Dec 2026: a
  // flipped card should show as learned straight away). The card it had before is kept, so a
  // grade given afterwards replaces that first Good instead of adding a second review.
  const credited = useRef<Record<string, Card | undefined>>({});
  const flip = useCallback(
    (item: StudyItem) => {
      haptic("tap");
      const toBack = !flipped[item.uid];
      if (toBack) seen.current.add(item.uid);
      if (toBack && settings.autoSpeak) speak(speakableOf(item), settings.rate);
      if (toBack && !gradedRef.current[item.uid] && !(item.uid in credited.current)) {
        const wasDone = isDone();
        credited.current[item.uid] = useVocab.getState().cards[item.id];
        grade(item.id, 3);
        celebrate(wasDone);
      }
      setFlipped((f) => ({ ...f, [item.uid]: toBack }));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- isDone reads the store and trophyDay, both covered by celebrate.
    [flipped, settings.autoSpeak, settings.rate, grade, celebrate],
  );

  /** A later copy of the same card has been graded, so this grade is history now. */
  const isLocked = useCallback((uid: string) => lockedIn(items, graded, uid), [items, graded]);

  /**
   * Grades a card, or changes its grade. `auto` marks a card counted as Good because it was left
   * behind after flipping; it gets no haptic and does not close a grade being changed elsewhere.
   */
  const answer = useCallback(
    (item: StudyItem, rating: Rating, auto = false) => {
      const g0 = gradedRef.current;
      const prev = g0[item.uid];
      if (prev && lockedIn(itemsRef.current, g0, item.uid)) return;
      if (!auto) haptic(rating === 1 ? "tap" : "success");
      const flippedFirst = item.uid in credited.current;
      const before = prev ? prev.before : flippedFirst ? credited.current[item.uid] : useVocab.getState().cards[item.id];
      const wasDone = isDone();
      if (prev || flippedFirst) regrade(item.id, before, rating);
      else grade(item.id, rating);
      celebrate(wasDone);
      const g = { ...g0, [item.uid]: auto ? { rating, before, auto: true } : { rating, before } };
      gradedRef.current = g;
      setGraded(g);
      setEditing((e) => (auto && e !== item.uid ? e : null));

      // "Again" puts a copy a few cards later; changing it to a pass takes that copy back out.
      const copy = copiesRef.current[item.uid];
      if (rating === 1 && !copy) {
        const again = { ...item, uid: nextUid(item.id) };
        const list = itemsRef.current;
        const at = list.findIndex((x) => x.uid === item.uid);
        const next = [...list];
        next.splice(Math.min(next.length, at + 1 + REQUEUE_GAP), 0, again);
        itemsRef.current = next;
        setItems(next);
        copiesRef.current = { ...copiesRef.current, [item.uid]: again.uid };
        setCopies(copiesRef.current);
      } else if (rating >= 2 && copy && !g[copy]) {
        itemsRef.current = itemsRef.current.filter((x) => x.uid !== copy);
        setItems(itemsRef.current);
        const next = { ...copiesRef.current };
        delete next[item.uid];
        copiesRef.current = next;
        setCopies(next);
      }

      if (prev) return;
      const nextOrder = [...orderRef.current, item.uid];
      orderRef.current = nextOrder;
      setOrder(nextOrder);
      itemsRef.current = withMore(itemsRef.current, g, nextOrder, item.uid);
      setItems(itemsRef.current);
      const count = nextOrder.length;
      recordSession(count);
      if (!announcedRecord.current && bestAtStart.current > 0 && count > bestAtStart.current) {
        announcedRecord.current = true;
        toast.success(fill(c.newRecord, { n: fmt.num(count) }));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- isDone reads the store and trophyDay, both covered by celebrate.
    [regrade, grade, recordSession, c.newRecord, fmt, nextUid, withMore, celebrate],
  );

  /** Counts as Good every card in `uids` (all of them when left out) that was flipped and not graded. */
  const countSeen = useCallback(
    (uids?: Iterable<string>) => {
      for (const uid of uids ?? [...seen.current]) {
        if (!seen.current.has(uid) || gradedRef.current[uid]) continue;
        const item = itemsRef.current.find((x) => x.uid === uid);
        if (item) answer(item, 3, true);
      }
    },
    [answer],
  );

  // Leaving the feed (closing it, another page, or the app going to the background) is moving
  // on, so the cards already flipped count, and the feed is saved with those grades in it. The
  // handlers read the latest functions through a ref, so a re-render never counts as leaving.
  const leaveRef = useRef(() => {});
  const countSeenRef = useRef(countSeen);
  // Cards already counted for usage, so leaving twice (hidden, then closed) adds only the new ones.
  const countedCards = useRef(0);
  useEffect(() => {
    countSeenRef.current = countSeen;
    leaveRef.current = () => {
      countSeen();
      persistNow();
      const n = Object.keys(gradedRef.current).length;
      if (n > countedCards.current) {
        track({ event: "study_progress", props: { mode, cards: n - countedCards.current } });
        countedCards.current = n;
      }
    };
  }, [countSeen, persistNow, mode]);
  useEffect(() => {
    if (!ready) return;
    const leave = () => leaveRef.current();
    const onHide = () => {
      if (document.visibilityState === "hidden") leave();
    };
    document.addEventListener("visibilitychange", onHide);
    window.addEventListener("pagehide", leave);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, [ready]);

  // Which card is in view, for the keyboard, and to keep the feed topped up while scrolling.
  useEffect(() => {
    if (!ready) return;
    const io = new IntersectionObserver(
      (entries) => {
        // A card wholly above the screen has been scrolled past: if it was flipped, it counts.
        const passed = entries.filter((e) => !e.isIntersecting && e.boundingClientRect.bottom <= 0).map((e) => (e.target as HTMLElement).dataset.uid).filter((x): x is string => Boolean(x));
        if (passed.length) countSeenRef.current(passed);
        const inView = entries.filter((e) => e.isIntersecting && e.intersectionRatio >= 0.35).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const uid = (inView?.target as HTMLElement | undefined)?.dataset.uid;
        if (!uid) return;
        setActive(uid);
        setItems((list) => withMore(list, gradedRef.current, orderRef.current, uid));
      },
      { threshold: [0, 0.35, 0.6] },
    );
    nodes.current.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items.length, shown, ready, withMore]);

  // Stable handlers for the cards, so a card re-renders only when its own state changes, not on
  // every scroll step (setActive) of the feed.
  const flipRef = useRef(flip);
  const answerRef = useRef(answer);
  useEffect(() => {
    flipRef.current = flip;
    answerRef.current = answer;
  }, [flip, answer]);
  const onFlip = useCallback((item: StudyItem) => flipRef.current(item), []);
  const onGrade = useCallback((item: StudyItem, r: Rating) => answerRef.current(item, r), []);
  const onEdit = useCallback((uid: string) => {
    setEditing(uid);
    setFlipped((f) => ({ ...f, [uid]: true }));
  }, []);

  // Space shows the answer, 1–4 grade, arrows and j/k move between cards.
  useEffect(() => {
    if (!ready) return;
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(t.tagName))) return;
      const i = items.findIndex((x) => x.uid === active);
      const item = items[Math.max(0, i)];
      if (!item) return;
      if (e.key === " ") {
        e.preventDefault();
        flip(item);
      } else if (flipped[item.uid] && ["1", "2", "3", "4"].includes(e.key)) {
        e.preventDefault();
        answer(item, Number(e.key) as Rating);
      } else if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        scrollTo(items[i + 1]?.uid);
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        scrollTo(items[i - 1]?.uid);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ready, items, active, flipped, flip, answer, scrollTo]);

  const title = c[TITLE[mode]];
  const top = (
    <>
      <span className="hidden shrink-0 text-[15px] font-semibold sm:inline">{title}</span>
      <span className="min-w-0 flex-1" />
      <span className="num shrink-0 rounded-full bg-muted px-2.5 py-1 text-[13px] font-semibold" aria-live="polite">
        {doneCount === 1 ? c.doneOne : fill(c.done, { n: fmt.num(doneCount) })}
      </span>
      {doneCount > 0 && <span className="num shrink-0 text-[13px] text-muted-foreground">{fill(c.knewPct, { p: fmt.pct(knew / doneCount) })}</span>}
      {best > 0 && <span className="num hidden shrink-0 text-[13px] text-muted-foreground min-[400px]:inline">{fill(c.best, { n: fmt.num(Math.max(best, doneCount)) })}</span>}
    </>
  );

  if (!ready) {
    return <FocusFrame closeHref="/today" closeLabel={c.close} top={<span className="text-[15px] font-semibold">{title}</span>}>{null}</FocusFrame>;
  }

  if (!items.length) {
    return (
      <FocusFrame closeHref="/today" closeLabel={c.close} top={<span className="text-[15px] font-semibold">{title}</span>}>
        <EmptyState
          className="py-20"
          art="seedling"
          title={c.emptyOther}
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

  // The milestone note sits under every CHUNK-th card graded in this session.
  const milestoneAfter = new Map(order.map((uid, i) => [uid, i + 1] as const).filter(([, n]) => n % CHUNK === 0));

  return (
    <FocusFrame closeHref="/today" closeLabel={c.close} top={top} className="px-0 pt-0 pb-0 sm:px-0">
      {/* The page itself scrolls, with no snapping and no scripted scrolling, so it moves like any page (Ripon, 2 Dec 2026). */}
      <div className="px-4 pt-3 pb-[40dvh] sm:px-6">
        <p className="mx-auto mb-3 max-w-md text-center text-[13px] text-muted-foreground">{c.scrollHint}</p>
        <ol className="mx-auto max-w-md border-t border-dashed border-border/60">
          {items.slice(0, shown).map((item, i) => {
            const g = graded[item.uid];
            const n = milestoneAfter.get(item.uid);
            return (
              <li
                key={item.uid}
                data-uid={item.uid}
                ref={(el) => {
                  if (el) nodes.current.set(item.uid, el);
                  else nodes.current.delete(item.uid);
                }}
                className="scroll-mt-16 border-b border-dashed border-border/60"
              >
                <FeedCard
                  item={item}
                  index={i + 1}
                  flipped={Boolean(flipped[item.uid])}
                  graded={g}
                  editing={editing === item.uid}
                  locked={Boolean(g) && isLocked(item.uid)}
                  onFlip={onFlip}
                  onGrade={onGrade}
                  onEdit={onEdit}
                />
                {n !== undefined && (
                  <motion.div initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 border-t border-dashed border-border/60 px-2 py-3 text-marigold-ink" role="status">
                    <LiveEmoji name="fire" size={32} react={n} />
                    <p className="num text-[14px] font-medium">{fill(c.milestone, { n: fmt.num(n) })}</p>
                  </motion.div>
                )}
              </li>
            );
          })}
        </ol>
        {!pending.length && <p className="mt-6 text-center text-[13px] text-muted-foreground">{c.moreComing}</p>}
      </div>
    </FocusFrame>
  );
}

/**
 * One card in the feed. The card itself is the control: a tap flips it over to the answer with a
 * 3D turn, another tap flips it back to the word. Both sides share one grid cell, so the card is
 * as tall as its longer side and nothing below it jumps while it turns. The grade row sits under
 * the card and does not turn with it. Cards are flat and run on as one sheet, split by a dimmed
 * dashed line (Ripon, 2 Dec 2026: no rounded cards).
 */
const FeedCard = memo(function FeedCard({
  item,
  index,
  flipped,
  graded,
  editing,
  locked,
  onFlip,
  onGrade,
  onEdit,
}: {
  item: StudyItem;
  index: number;
  flipped: boolean;
  graded?: Graded;
  editing: boolean;
  locked: boolean;
  onFlip: (item: StudyItem) => void;
  onGrade: (item: StudyItem, r: Rating) => void;
  onEdit: (uid: string) => void;
}) {
  const c = useCopy(studyCopy);
  const fmt = useFormat();
  const reduce = useReducedMotion();
  const card = useVocab((s) => s.cards[item.id]);
  const react = graded ? graded.rating + (editing ? 10 : 0) : 0;
  const reaction = graded?.rating === 1 ? "wiggle" : "pop";
  // Intervals for a changed grade come from the card as it was before the first grade.
  const base = graded ? graded.before : card;
  // The answer side always carries its grade row (hidden while the word side faces up), so the
  // card keeps one height and nothing below it moves when it flips.
  const showGrades = !graded || editing;

  // The 3D layers exist only while the card turns; at rest it is a flat block, so a long feed
  // scrolls without dozens of composited layers (Ripon, 2 Dec 2026: scrolling felt sticky).
  const [turning, setTurning] = useState(false);
  const turn = () => {
    if (!reduce) setTurning(true);
    onFlip(item);
  };
  const onCard = (e: React.MouseEvent) => {
    // The picture, the listen buttons and the grade row act on their own instead of flipping.
    if ((e.target as Element | null)?.closest?.("[data-no-flip]")) return;
    turn();
  };

  const gradedLine = graded ? (
    <div data-no-flip="" className="flex min-h-14 items-center justify-between gap-3 px-4">
      <span className={cn("text-[14px] font-medium", graded.rating === 1 ? "text-coral-ink" : "text-brand-ink")}>{fill(graded.auto ? c.countedAs : c.gradedAs, { g: c[GRADES[graded.rating - 1].label] })}</span>
      {locked ? (
        <span className="text-right text-[12px] text-muted-foreground">{c.locked}</span>
      ) : (
        <Button variant="ghost" size="sm" onClick={() => onEdit(item.uid)}>
          {c.change}
        </Button>
      )}
    </div>
  ) : null;

  const grades = (
    <div data-no-flip="" className="grid grid-cols-4 gap-2 px-3">
      {GRADES.map((g) => (
        <Button key={g.rating} size="xl" variant={g.variant} className={cn("h-14 flex-col gap-0 px-1", g.className, graded?.rating === g.rating && "ring-2 ring-ring/60")} onClick={() => onGrade(item, g.rating)}>
          <span>{c[g.label]}</span>
          <span className="num text-[11px] font-medium opacity-70">{previewInterval(base, g.rating)}</span>
        </Button>
      ))}
    </div>
  );

  // What sits at the foot of each side: the grades on the answer side, the grade already given
  // on either side, and on the word side a flip control that only keyboards and screen readers see.
  const foot = (side: "front" | "back") =>
    side === "back" ? (
      showGrades ? grades : gradedLine
    ) : (
      gradedLine ?? (
        <button type="button" onClick={turn} className="sr-only focus-visible:not-sr-only focus-visible:mx-3 focus-visible:block focus-visible:rounded-xl focus-visible:py-3 focus-visible:text-center focus-visible:text-[13.5px]">
          {c.tapToFlip}
        </button>
      )
    );

  const face = (side: "front" | "back") => {
    const shown = (side === "back") === flipped;
    return (
      <div
        className={cn(
          "flex flex-col pb-4 [grid-area:1/1]",
          turning ? cn("[backface-visibility:hidden] [-webkit-backface-visibility:hidden]", side === "back" && "[transform:rotateY(180deg)]") : !shown && "invisible",
          !shown && "pointer-events-none",
        )}
        aria-hidden={!shown}
        inert={!shown}
      >
        <div className="min-h-0 flex-1">
          <CardFace item={item} face={side} react={react} reaction={reaction} />
        </div>
        {foot(side)}
      </div>
    );
  };

  return (
    <article aria-label={fill(c.cardOf, { n: fmt.num(index) })} className={cn("transition-opacity duration-300", graded && !editing && !flipped && "opacity-80")}>
      <div className={cn("cursor-pointer select-none", turning && "[perspective:1400px]")} onClick={onCard}>
        {reduce ? (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={flipped ? "back" : "front"} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }} className="pb-4">
              <CardFace item={item} face={flipped ? "back" : "front"} react={react} reaction={reaction} />
              {foot(flipped ? "back" : "front")}
            </motion.div>
          </AnimatePresence>
        ) : turning ? (
          <motion.div
            className="grid [transform-style:preserve-3d]"
            initial={{ rotateY: flipped ? 0 : 180 }}
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 28, mass: 0.8 }}
            onAnimationComplete={() => setTurning(false)}
          >
            {face("front")}
            {face("back")}
          </motion.div>
        ) : (
          <div className="grid">
            {face("front")}
            {face("back")}
          </div>
        )}
      </div>
    </article>
  );
});
