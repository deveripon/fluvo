"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Bookmark, BookmarkCheck, Check, Clock3, Flag, Lightbulb, Lock, MoreHorizontal, NotebookPen, StickyNote, Volume2, VolumeX, X } from "lucide-react";
import type { Question, StemSet } from "@plusmcq/contracts";
import { FocusFrame, SegmentProgress } from "@/components/app/focus-frame";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { MathText } from "@/components/shared/math-text";
import { useFormat } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { api } from "@/services";
import type { PracticeSet } from "@/services";
import { DAILY_BONUS, useProgress } from "@/stores/progress-store";
import { useEntitlements } from "@/lib/entitlements";
import { optionOrderFor } from "@/lib/option-order";
import { dayKey } from "@/lib/day";
import { Emoji3D } from "@/components/media/emoji-3d";
import { ForwardLink } from "@/components/shared/nav-link";
import { ParentGateScreen, useParentGate } from "@/features/shell/parent-gate";

import { useSessions } from "@/stores/session-store";
import { QuestionView } from "@/features/question/question-view";
import { ExplanationPanel } from "@/features/question/explanation-panel";
import { ReportSheet } from "@/features/question/report-sheet";
import { NoteSheet } from "@/features/question/note-sheet";
import { XpBurst } from "@/features/question/xp-burst";
import { useReadAloud } from "@/features/question/use-read-aloud";
import { questionCopy } from "@/features/question/copy";
import { practiceCopy } from "./copy";
import { PracticeSummary } from "./practice-summary";

interface Answer {
  choice: number | null;
  ms: number;
  xp: number;
  hinted: boolean;
}

const KEYS: Record<string, number> = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3, "১": 0, "২": 1, "৩": 2, "৪": 3 };

/**
 * One-question-at-a-time practice with instant feedback (PRC-01…07, QST-05).
 * Progress is kept per set in the session store, so a reload or lost signal resumes the set.
 */
export function PracticePlayer({ set, sessionKey, xpMultiplier = 1, seed = "", href, chapterId }: { set: PracticeSet; sessionKey: string; xpMultiplier?: number; seed?: string; href?: string; chapterId?: string }) {
  const c = useCopy(practiceCopy);
  const qc = useCopy(questionCopy);
  const fmt = useFormat();
  const router = useRouter();
  const recordAnswer = useProgress((s) => s.recordAnswer);
  const toggleBookmark = useProgress((s) => s.toggleBookmark);
  const bookmarks = useProgress((s) => s.bookmarks);
  const todayDone = useProgress((s) => s.todayDone);
  const todayTarget = useProgress((s) => s.todayTarget);
  const startSession = useSessions((s) => s.start);
  const saveAnswer = useSessions((s) => s.answer);
  const goTo = useSessions((s) => s.goTo);
  const discard = useSessions((s) => s.discard);
  const { speak, stop, speaking, supported: canSpeak } = useReadAloud();
  const ent = useEntitlements();
  const parentGate = useParentGate("practice");
  const [parentPassed, setParentPassed] = useState(false);

  const [questions, setQuestions] = useState<Question[]>(set.questions);
  const stemSets = useMemo(() => new Map<string, StemSet>(set.stemSets.map((s) => [s.id, s])), [set.stemSets]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, Answer>>({});
  // AIX-01: a hint before answering halves the XP for that question.
  const [hintOpen, setHintOpen] = useState(false);
  const [burst, setBurst] = useState<{ text: string; note?: string } | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [done, setDone] = useState(false);
  const shownAt = useRef(0);
  const [elapsed, setElapsed] = useState(0);
  const panelRef = useRef<HTMLDivElement>(null);

  const q = questions[index];
  const answer = q ? answers[q.id] : undefined;
  const revealed = Boolean(answer);

  // Resume a set already in progress on this phone (PRC-07).
  useEffect(() => {
    const unsub = useSessions.persist.onFinishHydration(() => restore());
    if (useSessions.persist.hasHydrated()) restore();
    function restore() {
      const existing = useSessions.getState().sessions[sessionKey];
      const s = startSession({ key: sessionKey, kind: "practice", questionIds: set.questions.map((x) => x.id), href, title: set.title, chapterId });
      const restored: Record<string, Answer> = {};
      for (const [id, a] of Object.entries(s.answers)) restored[id] = { choice: a.choice, ms: a.ms, xp: 0, hinted: false };
      if (existing && Object.keys(restored).length > 0 && !existing.submittedAt) {
        setAnswers(restored);
        setIndex(Math.min(s.index, set.questions.length - 1));
        toast(c.resumed, { duration: 2200 });
      }
    }
    return unsub;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionKey]);

  // Per-question clock (QST-08).
  useEffect(() => {
    shownAt.current = Date.now();
    stop();
    if (revealed) return;
    const id = setInterval(() => setElapsed(Math.round((Date.now() - shownAt.current) / 1000)), 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const choose = useCallback(
    (option: number) => {
      if (!q || answers[q.id]) return;
      const ms = Date.now() - shownAt.current;
      // AIX-01: a hint costs nothing.
      const outcome = recordAnswer(q, option, ms, set.mode, xpMultiplier);
      const next: Answer = { choice: option, ms, xp: outcome.xp, hinted: hintOpen };
      setAnswers((a) => ({ ...a, [q.id]: next }));
      saveAnswer(sessionKey, q.id, { choice: option, ms, checked: true });
      haptic(outcome.correct ? "success" : "error");
      if (outcome.correct) {
        setBurst(outcome.xp > 0 ? { text: fill(qc.xpGain, { n: fmt.num(outcome.xp) }) } : { text: "+0 XP", note: outcome.tooFast ? qc.tooFast : qc.alreadyToday });
        setTimeout(() => setBurst(null), 1400);
      }
      if (todayDone + 1 === todayTarget) setTimeout(() => toast.success(c.targetDone), 600);
      setTimeout(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 450);
    },
    [q, answers, recordAnswer, set.mode, xpMultiplier, hintOpen, saveAnswer, sessionKey, qc, fmt, todayDone, todayTarget, c.targetDone],
  );

  const next = useCallback(() => {
    if (index < questions.length - 1) {
      const n = index + 1;
      setElapsed(0);
      setHintOpen(false);
      setIndex(n);
      goTo(sessionKey, n);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      setDone(true);
      useSessions.getState().submit(sessionKey);
      window.scrollTo({ top: 0 });
      // The set counts towards the streak, the daily challenge and the speed badge (STK-01, STK-03, BDG-04).
      const list = Object.entries(answers);
      const correct = questions.filter((x) => answers[x.id]?.choice === x.answer).length;
      const ms = list.reduce((sum, [, a]) => sum + a.ms, 0);
      const hard = questions.filter((x) => x.difficulty === "hard").length;
      const easy = questions.filter((x) => x.difficulty === "easy").length;
      const progress = useProgress.getState();
      const before = progress.counters.speedSets;
      const r = progress.finishSet({ kind: set.mode, total: questions.length, correct, ms, difficulty: hard > easy ? "hard" : easy > questions.length / 2 ? "easy" : "medium" });
      if (set.mode === "daily") {
        progress.completeDailyChallenge(dayKey());
        toast.success(fill(c.dailyDoneToast, { xp: fmt.num(DAILY_BONUS) }));
      }
      if (r.repaired) toast.success(c.streakBack);
      else if (r.extended) toast.success(fill(c.streakUp, { n: fmt.num(r.streak) }));
      if (r.speed && useProgress.getState().counters.speedSets > before) toast(c.speedToast);
    }
  }, [index, questions, answers, goTo, sessionKey, set.mode, c, fmt]);

  const addSimilar = useCallback(async () => {
    if (!q) return;
    const similar = await api.questions.similar(q.id);
    if (!similar || questions.some((x) => x.id === similar.id)) {
      toast(c.similarAdded);
      return;
    }
    setQuestions((qs) => [...qs.slice(0, index + 1), similar, ...qs.slice(index + 1)]);
    toast(c.similarAdded);
  }, [q, questions, index, c.similarAdded]);

  // Keyboard on desktop.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLElement && /input|textarea/i.test(e.target.tagName)) return;
      if (done) return;
      const k = e.key.toLowerCase();
      if (!revealed && k in KEYS) choose(KEYS[k]);
      else if (revealed && (k === "enter" || k === "arrowright")) next();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [choose, next, revealed, done]);

  // PRC-01: the free plan's daily question limit, from the one entitlements table (PLA-06).
  const overLimit = !done && q && !answers[q.id] && ent.leftToday === 0;
  if (overLimit) {
    return (
      <FocusFrame closeHref={set.backHref} closeLabel={c.close}>
        <div className="mx-auto max-w-sm py-16 text-center">
          <Emoji3D name="hourglass-done" size={88} className="mx-auto" />
          <p className="mt-4 text-xl font-semibold">{c.limitTitle}</p>
          <p className="mt-2 text-muted-foreground">{fill(c.limitBody, { n: fmt.num(ent.dailyPracticeLimit ?? 0) })}</p>
          <div className="mt-6 grid gap-2">
            <Button asChild size="xl">
              <ForwardLink href="/plans">{c.getPlus}</ForwardLink>
            </Button>
            <Button asChild size="xl" variant="ghost">
              <ForwardLink href={set.backHref}>{c.limitLater}</ForwardLink>
            </Button>
          </div>
        </div>
      </FocusFrame>
    );
  }

  // PAR-07: the parent's daily time limit, checked before a new set starts.
  if (parentGate && !parentPassed && !done && Object.keys(answers).length === 0) {
    return (
      <FocusFrame closeHref={set.backHref} closeLabel={c.close}>
        <ParentGateScreen feature="practice" gate={parentGate} back={set.backHref} onPass={() => setParentPassed(true)} />
      </FocusFrame>
    );
  }

  if (!q && !done) {
    return (
      <FocusFrame closeHref={set.backHref} closeLabel={c.close}>
        <div className="py-24 text-center">
          <p className="text-lg font-semibold">{c.emptyTitle}</p>
          <p className="mt-1 text-muted-foreground">{c.emptyBody}</p>
          <Button size="xl" className="mt-6" onClick={() => router.push("/practice/quick")}>
            {c.quickPractice}
          </Button>
        </div>
      </FocusFrame>
    );
  }

  if (done) {
    const results = questions.map((x) => ({ question: x, choice: answers[x.id]?.choice ?? null, ms: answers[x.id]?.ms ?? 0 }));
    const xp = Object.values(answers).reduce((s, a) => s + a.xp, 0);
    return (
      <PracticeSummary
        title={set.title}
        results={results}
        xp={xp}
        backHref={set.backHref}
        onRetryWrong={() => {
          const wrong = questions.filter((x) => answers[x.id]?.choice !== x.answer);
          discard(sessionKey);
          setQuestions(wrong);
          setAnswers({});
          setElapsed(0);
          setHintOpen(false);
          setIndex(0);
          setDone(false);
        }}
        onMore={() => {
          discard(sessionKey);
          router.refresh();
          router.push("/practice/quick");
        }}
      />
    );
  }

  const stemSet = q.stemSetId ? stemSets.get(q.stemSetId) : undefined;
  const stemFirst = stemSet ? questions.findIndex((x) => x.id === stemSet.questionIds[0]) + 1 : undefined;
  const isCorrect = answer?.choice === q.answer;
  const saved = Boolean(bookmarks[q.id]);
  const note = bookmarks[q.id]?.note;
  const order = seed ? optionOrderFor(q, seed) : undefined;
  const progressItems = questions.map((x) => {
    const a = answers[x.id];
    if (!a) return "pending" as const;
    return a.choice === x.answer ? ("correct" as const) : ("wrong" as const);
  });

  return (
    <FocusFrame
      closeHref={set.backHref}
      closeLabel={c.close}
      top={
        <>
          <SegmentProgress items={progressItems} current={index} />
          <span className="num shrink-0 text-sm font-semibold text-muted-foreground">{fill(c.counter, { i: fmt.num(index + 1), n: fmt.num(questions.length) })}</span>
        </>
      }
      bottom={
        <AnimatePresence mode="wait" initial={false}>
          {revealed ? (
            <motion.div key="after" initial={{ y: 16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: "spring", stiffness: 420, damping: 32 }} className="flex items-center gap-3">
              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", isCorrect ? "bg-brand-soft text-brand-ink" : "bg-coral-soft text-coral-ink")} aria-hidden>
                  {isCorrect ? <Check className="size-5" strokeWidth={3} /> : <X className="size-5" strokeWidth={3} />}
                </span>
                <div className="min-w-0">
                  <p className={cn("text-[1.05rem] leading-tight font-semibold", isCorrect ? "text-brand-ink" : "text-coral-ink")}>{isCorrect ? qc.correct : qc.wrong}</p>
                  <p className="num text-[12.5px] text-muted-foreground">{fill(qc.timeSpent, { t: fmt.duration(Math.round((answer?.ms ?? 0) / 1000)) })}</p>
                </div>
              </div>
              <Button size="xl" className={cn("min-w-36", !isCorrect && "bg-graphite text-background hover:bg-graphite/90")} onClick={next} autoFocus>
                {index === questions.length - 1 ? c.finish : c.next}
              </Button>
            </motion.div>
          ) : (
            <motion.div key="before" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-1">
              <ToolButton
                onClick={() => {
                  if (!ent.isPlus) {
                    toast(qc.hintPlus, { action: { label: qc.seePlans, onClick: () => router.push("/plans") } });
                    return;
                  }
                  setHintOpen((h) => !h);
                }}
                active={hintOpen}
                disabled={!q.hint}
                label={qc.hint}
                icon={ent.isPlus || !q.hint ? <Lightbulb /> : <Lock />}
              />
              {canSpeak && <ToolButton onClick={() => (speaking ? stop() : speak(q))} active={speaking} label={speaking ? qc.stopReading : qc.readAloud} icon={speaking ? <VolumeX /> : <Volume2 />} />}
              <ToolButton
                onClick={() => {
                  const now = toggleBookmark(q.id);
                  haptic("tap");
                  toast(now ? qc.saved : qc.unsaved, { duration: 1500 });
                }}
                active={saved}
                label={saved ? qc.saved : qc.save}
                icon={saved ? <BookmarkCheck /> : <Bookmark />}
              />
              <span className="num ml-auto flex items-center gap-1.5 pr-1 text-sm text-muted-foreground" aria-label={qc.timeSpent}>
                <Clock3 className="size-4" aria-hidden />
                {fmt.clock(elapsed)}
              </span>
              <DropdownMenu>
                <DropdownMenuTrigger className="grid size-11 place-items-center rounded-xl text-foreground/70 hover:bg-muted" aria-label={c.more}>
                  <MoreHorizontal className="size-5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" side="top" className="w-56">
                  <DropdownMenuItem onSelect={() => setNoteOpen(true)} className="gap-2 py-2.5">
                    <NotebookPen className="size-4" />
                    {c.note}
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => setReportOpen(true)} className="gap-2 py-2.5">
                    <Flag className="size-4" />
                    {qc.report}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </motion.div>
          )}
        </AnimatePresence>
      }
    >
      <div className="relative">
        <div className="absolute top-0 right-0 z-10">
          <XpBurst show={Boolean(burst)} amount={burst?.text ?? null} note={burst?.note} />
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={q.id} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}>
            <div className="rounded-3xl bg-paper p-4 ring-1 ring-paper-line sm:p-6">
              {note && (
                <div className="mb-3 flex gap-2 rounded-xl bg-marigold-soft px-3 py-2 font-sans text-[14px] text-marigold-ink">
                  <StickyNote className="mt-0.5 size-4 shrink-0" aria-hidden />
                  <p>
                    <span className="font-semibold">{qc.yourNote}: </span>
                    {note}
                  </p>
                </div>
              )}
              <QuestionView question={q} number={index + 1} stemSet={stemSet} stemFirstNumber={stemFirst} choice={answer?.choice ?? null} revealed={revealed} onChoose={choose} optionOrder={order} />
              <AnimatePresence>
                {hintOpen && !revealed && q.hint && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                    <div className="mt-4 flex gap-2.5 rounded-xl bg-lagoon-soft p-3 text-[15px] text-lagoon-ink">
                      <Lightbulb className="mt-0.5 size-4 shrink-0" aria-hidden />
                      <div>
                        <MathText text={q.hint} />
                        <p className="mt-1 text-[12px] opacity-90">{qc.hintUsed}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {revealed && (
              <motion.div ref={panelRef} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35, type: "spring", stiffness: 300, damping: 30 }} className="mt-4 scroll-mt-20">
                <ExplanationPanel question={q} choice={answer?.choice ?? null} onSimilar={addSimilar} optionOrder={order} />
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
        <p className="mt-6 hidden text-center text-[12px] text-muted-foreground lg:block">{c.keyboardHint}</p>
      </div>
      <ReportSheet questionId={q.id} open={reportOpen} onOpenChange={setReportOpen} />
      <NoteSheet questionId={q.id} open={noteOpen} onOpenChange={setNoteOpen} />
    </FocusFrame>
  );
}

function ToolButton({ onClick, icon, label, active, disabled }: { onClick: () => void; icon: React.ReactNode; label: string; active?: boolean; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      className={cn("flex h-11 flex-col items-center justify-center rounded-xl px-2.5 text-[11px] font-medium text-foreground/70 hover:bg-muted disabled:opacity-35 sm:flex-row sm:gap-1.5 sm:px-3 sm:text-[13px] [&_svg]:size-5 sm:[&_svg]:size-[18px]", active && "bg-lagoon-soft text-lagoon-ink")}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
