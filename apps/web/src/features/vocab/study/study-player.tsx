"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
import { speak } from "@/lib/vocab";
import { previewInterval, useVocab } from "@/stores/vocab-store";
import { cn } from "@/lib/utils";
import { studyCopy } from "./copy";
import type { StudyMode } from "./modes";
import { buildIds, buildQueue, CHUNK, endlessIds, RECENT, REQUEUE_GAP, toItem, type StudyItem } from "./queue";
import { CardFace, speakableOf } from "./study-card";

const TITLE: Record<StudyMode, keyof typeof studyCopy> = {
  new: "titleNew",
  review: "titleReview",
  hard: "titleHard",
  day: "titleDay",
  quick: "titleQuick",
  verbs: "titleVerbs",
  word: "titleWord",
};

const GRADES: { rating: Rating; label: "again" | "hard" | "good" | "easy"; variant: "secondary" | "default" | "soft"; className?: string }[] = [
  { rating: 1, label: "again", variant: "secondary", className: "text-coral-ink" },
  { rating: 2, label: "hard", variant: "secondary" },
  { rating: 3, label: "good", variant: "default" },
  { rating: 4, label: "easy", variant: "soft" },
];

/** Cards still waiting below the one in view; fewer than this and the next batch is appended. */
const TOP_UP_AT = 4;

interface Graded {
  rating: Rating;
  /** The card as it was before this grade, so the grade can be changed. */
  before: Card | undefined;
}

/**
 * A study session as one vertical feed of cards (Ripon, 1 Dec 2026: scroll up and down, not
 * swipe). Each card reveals its answer in place and is graded Again, Hard, Good or Easy (FSRS
 * 1–4). A grade can be changed while it is the latest one for that card. The feed never ends:
 * when the session's own cards run low, the endless queue appends more, and the session only
 * tracks its count, its accuracy and the personal best.
 */
export function StudyPlayer({ mode, dayId, wordId }: { mode: StudyMode; dayId?: string; wordId?: string }) {
  const c = useCopy(studyCopy);
  const fmt = useFormat();
  const reduce = useReducedMotion();
  const grade = useVocab((s) => s.grade);
  const regrade = useVocab((s) => s.regrade);
  const recordSession = useVocab((s) => s.recordSession);
  const best = useVocab((s) => s.records.bestSession);
  const settings = useVocab((s) => s.settings);

  const [ready, setReady] = useState(false);
  const [items, setItems] = useState<StudyItem[]>([]);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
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
  const scroller = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<string, HTMLElement>());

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

  // The latest grades for the scroll observer, which runs outside React's render.
  const gradedRef = useRef(graded);
  const orderRef = useRef(order);
  useEffect(() => {
    gradedRef.current = graded;
    orderRef.current = order;
  }, [graded, order]);

  // The store loads from the phone after first paint; build the first cards once it has.
  useEffect(() => {
    let live = true;
    const run = () => {
      if (!live) return;
      const first = buildQueue(buildIds(mode, dayId, wordId)).map((x) => ({ ...x, uid: nextUid(x.id) }));
      setItems(withMore(first, {}, [], null));
      bestAtStart.current = useVocab.getState().records.bestSession;
      setReady(true);
    };
    const unsub = useVocab.persist.onFinishHydration(run);
    if (useVocab.persist.hasHydrated()) queueMicrotask(run);
    return () => {
      live = false;
      unsub();
    };
  }, [mode, dayId, wordId, nextUid, withMore]);

  const pending = useMemo(() => items.filter((x) => !graded[x.uid]), [items, graded]);
  const doneCount = order.length;
  const knew = order.filter((uid) => (graded[uid]?.rating ?? 1) >= 2).length;

  // Which card is in view, for the keyboard, and to keep the feed topped up while scrolling.
  useEffect(() => {
    const root = scroller.current;
    if (!root) return;
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const uid = (seen?.target as HTMLElement | undefined)?.dataset.uid;
        if (!uid) return;
        setActive(uid);
        setItems((list) => withMore(list, gradedRef.current, orderRef.current, uid));
      },
      { root, threshold: [0.35, 0.6] },
    );
    nodes.current.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [items.length, ready, withMore]);

  const scrollTo = useCallback(
    (uid: string | undefined) => {
      if (!uid) return;
      const el = nodes.current.get(uid);
      el?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    },
    [reduce],
  );

  const reveal = useCallback(
    (item: StudyItem) => {
      if (revealed[item.uid]) return;
      haptic("tap");
      if (settings.autoSpeak) speak(speakableOf(item), settings.rate);
      setRevealed((r) => ({ ...r, [item.uid]: true }));
    },
    [revealed, settings.autoSpeak, settings.rate],
  );

  /** A later copy of the same card has been graded, so this grade is history now. */
  const isLocked = useCallback(
    (uid: string) => {
      const i = items.findIndex((x) => x.uid === uid);
      const id = items[i]?.id;
      return items.slice(i + 1).some((x) => x.id === id && graded[x.uid]);
    },
    [items, graded],
  );

  const answer = useCallback(
    (item: StudyItem, rating: Rating) => {
      const prev = graded[item.uid];
      if (prev && isLocked(item.uid)) return;
      haptic(rating === 1 ? "tap" : "success");
      const before = prev ? prev.before : useVocab.getState().cards[item.id];
      if (prev) regrade(item.id, before, rating);
      else grade(item.id, rating);
      setGraded((g) => ({ ...g, [item.uid]: { rating, before } }));
      setEditing(null);

      // "Again" puts a copy a few cards later; changing it to a pass takes that copy back out.
      const copy = copies[item.uid];
      if (rating === 1 && !copy) {
        const again = { ...item, uid: nextUid(item.id) };
        setItems((list) => {
          const at = list.findIndex((x) => x.uid === item.uid);
          const next = [...list];
          next.splice(Math.min(next.length, at + 1 + REQUEUE_GAP), 0, again);
          return next;
        });
        setCopies((m) => ({ ...m, [item.uid]: again.uid }));
      } else if (rating >= 2 && copy && !graded[copy]) {
        setItems((list) => list.filter((x) => x.uid !== copy));
        setCopies((m) => {
          const next = { ...m };
          delete next[item.uid];
          return next;
        });
      }

      if (prev) return;
      const count = order.length + 1;
      const nextOrder = [...order, item.uid];
      setOrder(nextOrder);
      setItems((list) => withMore(list, { ...graded, [item.uid]: { rating, before } }, nextOrder, item.uid));
      recordSession(count);
      if (!announcedRecord.current && bestAtStart.current > 0 && count > bestAtStart.current) {
        announcedRecord.current = true;
        toast.success(fill(c.newRecord, { n: fmt.num(count) }));
      }
      // Bring the next card up once the grade has registered.
      const after = items.slice(items.findIndex((x) => x.uid === item.uid) + 1).find((x) => !graded[x.uid]);
      window.setTimeout(() => scrollTo(after?.uid), reduce ? 0 : 220);
    },
    [graded, isLocked, regrade, grade, copies, order, recordSession, c.newRecord, fmt, items, scrollTo, reduce, nextUid, withMore],
  );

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
        reveal(item);
      } else if (revealed[item.uid] && ["1", "2", "3", "4"].includes(e.key)) {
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
  }, [ready, items, active, revealed, reveal, answer, scrollTo]);

  const title = c[TITLE[mode]];
  const top = (
    <>
      <span className="hidden shrink-0 text-[15px] font-semibold sm:inline">{title}</span>
      <span className="min-w-0 flex-1" />
      <span className="num shrink-0 rounded-full bg-muted px-2.5 py-1 text-[13px] font-semibold" aria-live="polite">
        {fill(c.done, { n: fmt.num(doneCount) })}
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
      <div ref={scroller} className="h-[calc(100dvh-3.5rem-var(--safe-top))] snap-y snap-proximity overflow-y-auto overscroll-contain scroll-smooth px-4 pt-3 pb-[40dvh] motion-reduce:scroll-auto sm:px-6">
        <p className="mx-auto mb-3 max-w-md text-center text-[13px] text-muted-foreground">{c.scrollHint}</p>
        <ol className="mx-auto max-w-md space-y-4">
          {items.map((item, i) => {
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
                className="snap-start scroll-mt-3 [contain-intrinsic-size:auto_26rem] [content-visibility:auto]"
              >
                <FeedCard
                  item={item}
                  index={i + 1}
                  revealed={Boolean(revealed[item.uid])}
                  graded={g}
                  editing={editing === item.uid}
                  locked={Boolean(g) && isLocked(item.uid)}
                  onReveal={() => reveal(item)}
                  onGrade={(r) => answer(item, r)}
                  onEdit={() => setEditing(item.uid)}
                />
                {n !== undefined && (
                  <motion.div initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-4 flex items-center gap-3 rounded-2xl bg-marigold-soft px-4 py-3 text-marigold-ink" role="status">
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

/** One card in the feed: the question, the answer revealed in place, and the grade row. */
function FeedCard({
  item,
  index,
  revealed,
  graded,
  editing,
  locked,
  onReveal,
  onGrade,
  onEdit,
}: {
  item: StudyItem;
  index: number;
  revealed: boolean;
  graded?: Graded;
  editing: boolean;
  locked: boolean;
  onReveal: () => void;
  onGrade: (r: Rating) => void;
  onEdit: () => void;
}) {
  const c = useCopy(studyCopy);
  const fmt = useFormat();
  const reduce = useReducedMotion();
  const card = useVocab((s) => s.cards[item.id]);
  const react = graded ? graded.rating + (editing ? 10 : 0) : 0;
  const reaction = graded?.rating === 1 ? "wiggle" : "pop";
  const showGrades = revealed && (!graded || editing);
  // Intervals for a changed grade come from the card as it was before the first grade.
  const base = graded ? graded.before : card;

  return (
    <article
      aria-label={fill(c.cardOf, { n: fmt.num(index) })}
      className={cn("overflow-hidden rounded-3xl ring-1 transition-[box-shadow,background-color] duration-300", revealed ? "bg-card ring-border" : "bg-paper ring-paper-line", graded && !editing && "opacity-[0.92]")}
    >
      <div
        className={cn(!revealed && "cursor-pointer")}
        onClick={(e) => {
          if ((e.target as Element | null)?.closest?.("[data-no-flip]")) return;
          if (!revealed) onReveal();
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={revealed ? "back" : "front"}
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <CardFace item={item} face={revealed ? "back" : "front"} react={react} reaction={reaction} />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="border-t border-border/70 bg-background/40 p-3">
        {!revealed ? (
          <Button size="xl" className="h-12 w-full" onClick={onReveal}>
            {c.show}
          </Button>
        ) : showGrades ? (
          <div className="grid grid-cols-4 gap-2">
            {GRADES.map((g) => (
              <Button key={g.rating} size="xl" variant={g.variant} className={cn("h-14 flex-col gap-0 px-1", g.className, graded?.rating === g.rating && "ring-2 ring-ring/60")} onClick={() => onGrade(g.rating)}>
                <span>{c[g.label]}</span>
                <span className="num text-[11px] font-medium opacity-70">{previewInterval(base, g.rating)}</span>
              </Button>
            ))}
          </div>
        ) : graded ? (
          <div className="flex min-h-12 items-center justify-between gap-3 px-1">
            <span className={cn("text-[14px] font-medium", graded.rating === 1 ? "text-coral-ink" : "text-brand-ink")}>{fill(c.gradedAs, { g: c[GRADES[graded.rating - 1].label] })}</span>
            {locked ? (
              <span className="text-right text-[12px] text-muted-foreground">{c.locked}</span>
            ) : (
              <Button variant="ghost" size="sm" onClick={onEdit}>
                {c.change}
              </Button>
            )}
          </div>
        ) : null}
      </div>
    </article>
  );
}
