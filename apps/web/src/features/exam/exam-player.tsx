"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ChevronLeft, ChevronRight, Eraser, Flag, MonitorSmartphone, Shuffle, TableProperties, Timer } from "lucide-react";
import type { Exam, IntegrityEvent, Question, StemSet } from "@plusmcq/contracts";
import { FocusFrame } from "@/components/app/focus-frame";
import { OmrGrid } from "@/components/brand/omr-grid";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { useRemaining } from "@/components/shared/countdown";
import { Emoji3D } from "@/components/media/emoji-3d";
import { useFormat } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { seeded } from "@/lib/random";
import { optionOrderFor } from "@/lib/option-order";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { useSessions } from "@/stores/session-store";
import { useAccount } from "@/stores/account-store";
import { QuestionView } from "@/features/question/question-view";
import { api } from "@/services";
import type { SubmittedAnswer } from "@/services";
import type { SessionAnswer } from "@/stores/session-store";
import { examCopy } from "./copy";

const toSubmitted = (answers: Record<string, SessionAnswer> = {}): SubmittedAnswer[] => Object.entries(answers).map(([questionId, a]) => ({ questionId, choice: a.choice, ms: a.ms }));

export interface ExamPlayerProps {
  exam: Exam;
  questions: Question[];
  stemSets: StemSet[];
  mode: "exam" | "live";
  /** For live exams the clock starts at the scheduled time, not when the student opens it (LIV-04). */
  startsAt?: string;
  resultHref: string;
  closeHref: string;
  studentId: string;
}

/**
 * The timed exam screen (MTS-03…05, LNG-05) and, in live mode, the integrity rules
 * of the national test: per-student order (INT-01), focus log (INT-02) and one device (INT-03).
 */
export function ExamPlayer({ exam, questions: source, stemSets, mode, startsAt, resultHref, closeHref, studentId }: ExamPlayerProps) {
  const c = useCopy(examCopy);
  const bi = useBi();
  const fmt = useFormat();
  const router = useRouter();
  const key = `${mode}:${exam.id}`;
  const extra = useAccount((s) => s.extraTimePct);
  const session = useSessions((s) => s.sessions[key]);
  const start = useSessions((s) => s.start);
  const saveAnswer = useSessions((s) => s.answer);
  const goTo = useSessions((s) => s.goTo);
  const toggleFlag = useSessions((s) => s.toggleFlag);
  const log = useSessions((s) => s.log);
  const submitSession = useSessions((s) => s.submit);
  const [ready, setReady] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [otherDevice, setOtherDevice] = useState(false);
  const shownAt = useRef(0);
  const submittedRef = useRef(false);

  // Per-student order for live exams; stem sets stay together (INT-01).
  const { questions, optionOrder } = useMemo(() => {
    if (mode !== "live") return { questions: source, optionOrder: {} as Record<string, number[]> };
    const rng = seeded(`${studentId}-${exam.id}`);
    const groups: Question[][] = [];
    for (const q of source) {
      const last = groups[groups.length - 1];
      if (q.stemSetId && last?.[0]?.stemSetId === q.stemSetId) last.push(q);
      else groups.push([q]);
    }
    const ordered = rng.shuffle(groups).flat();
    const order = Object.fromEntries(ordered.map((q) => [q.id, optionOrderFor(q, `${studentId}-${exam.id}`)]));
    return { questions: ordered, optionOrder: order };
  }, [mode, source, studentId, exam.id]);

  // Start or resume once the saved sessions are loaded.
  useEffect(() => {
    function init() {
      const minutes = exam.minutes * (1 + extra / 100);
      const base = mode === "live" && startsAt ? Date.parse(startsAt) : Date.now();
      start({ key, kind: mode === "live" ? "live" : "exam", questionIds: questions.map((q) => q.id), optionOrder, deadline: base + minutes * 60_000 });
      setReady(true);
    }
    if (useSessions.persist.hasHydrated()) init();
    return useSessions.persist.onFinishHydration(init);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const index = session?.index ?? 0;
  const answers = session?.answers ?? {};
  const flagged = session?.flagged ?? [];
  const q = questions[index];

  const submit = useCallback(
    (auto = false) => {
      if (submittedRef.current) return;
      submittedRef.current = true;
      const s = useSessions.getState().sessions[key];
      void api.exams.submit(exam.id, toSubmitted(s?.answers), s?.events ?? []).catch(() => {});
      submitSession(key);
      haptic("success");
      if (auto) toast(c.timeUp, { duration: 4000 });
      router.replace(resultHref, { transitionTypes: ["nav-forward"] });
    },
    [submitSession, key, exam.id, c.timeUp, router, resultHref],
  );

  const remaining = useRemaining(session?.deadline ?? null, () => ready && session && !session.submittedAt && submit(true));

  // ADR-006: answers stay on the phone and are flushed every 15 s, so a dropped connection loses nothing.
  useEffect(() => {
    if (!ready) return;
    const id = setInterval(() => {
      const s = useSessions.getState().sessions[key];
      if (s && !s.submittedAt) void api.exams.saveAnswers(exam.id, toSubmitted(s.answers)).catch(() => {});
    }, 15_000);
    return () => clearInterval(id);
  }, [ready, key, exam.id]);

  // Focus log (INT-02).
  useEffect(() => {
    if (mode !== "live") return;
    function onVis() {
      const event: IntegrityEvent = { at: new Date().toISOString(), kind: document.hidden ? "tab-hidden" : "tab-visible" };
      log(key, event);
      if (!document.hidden) toast.warning(c.tabWarn, { duration: 5000 });
    }
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [mode, key, log, c.tabWarn]);

  // One device per attempt (INT-03): another tab with the same attempt takes over this one.
  useEffect(() => {
    if (mode !== "live" || typeof BroadcastChannel === "undefined") return;
    const id = Math.random().toString(36).slice(2);
    const channel = new BroadcastChannel(`plusmcq-attempt-${exam.id}`);
    channel.onmessage = (e) => {
      if (e.data?.type === "claim" && e.data.id !== id) {
        setOtherDevice(true);
        log(key, { at: new Date().toISOString(), kind: "second-device" });
      }
    };
    channel.postMessage({ type: "claim", id });
    (window as unknown as { __claimAttempt?: () => void }).__claimAttempt = () => {
      channel.postMessage({ type: "claim", id });
      setOtherDevice(false);
    };
    return () => channel.close();
  }, [mode, exam.id, key, log]);

  useEffect(() => {
    shownAt.current = Date.now();
  }, [index]);

  const choose = (option: number) => {
    if (!q) return;
    const prev = answers[q.id];
    saveAnswer(key, q.id, { choice: option, ms: (prev?.ms ?? 0) + (Date.now() - shownAt.current), checked: false });
  };

  const go = (i: number) => {
    const n = Math.max(0, Math.min(questions.length - 1, i));
    goTo(key, n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const answeredCount = questions.filter((x) => answers[x.id]?.choice !== null && answers[x.id] !== undefined).length;
  const blank = questions.length - answeredCount;
  const stemMap = new Map(stemSets.map((s) => [s.id, s]));
  const rows = questions.map((x) => {
    const raw = answers[x.id]?.choice ?? null;
    const order = optionOrder[x.id];
    return { id: x.id, choice: raw === null ? null : order ? order.indexOf(raw) : raw, flagged: flagged.includes(x.id) };
  });
  const low = remaining !== null && remaining < 300;

  if (!ready || !q) {
    return <div className="grid min-h-dvh place-items-center text-muted-foreground">…</div>;
  }

  const stemSet = q.stemSetId ? stemMap.get(q.stemSetId) : undefined;
  const isFlagged = flagged.includes(q.id);

  const sheet = (
    <div>
      <p className="num mb-3 text-[13px] text-muted-foreground">{fill(c.sheetSub, { a: fmt.num(answeredCount), u: fmt.num(blank), f: fmt.num(flagged.length) })}</p>
      <OmrGrid
        rows={rows}
        current={index}
        version={q.version}
        onJump={(i) => {
          go(i);
          setSheetOpen(false);
        }}
        className="lg:grid-cols-1"
      />
    </div>
  );

  return (
    <FocusFrame
      wide
      onClose={() => setLeaveOpen(true)}
      closeLabel={c.leave}
      top={
        <>
          <span className={cn("num inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[15px] font-semibold tabular-nums", low ? "bg-coral text-white" : "bg-muted")} role="timer" aria-label={c.timeLeft}>
            <Timer className="size-4" aria-hidden />
            {remaining === null ? "--:--" : fmt.clock(remaining)}
          </span>
          <span className="num truncate text-sm text-muted-foreground">
            {fmt.num(index + 1)}/{fmt.num(questions.length)}
          </span>
          <div className="ml-auto flex items-center gap-1.5">
            {extra > 0 && <span className="hidden rounded-full bg-lagoon-soft px-2.5 py-1 text-[12px] font-medium text-lagoon-ink sm:inline">{fill(c.extraTime, { p: fmt.num(extra) })}</span>}
            {exam.negativeMarking > 0 && <span className="hidden rounded-full bg-marigold-soft px-2.5 py-1 text-[12px] font-medium text-marigold-ink sm:inline">{fill(c.negativeOn, { n: fmt.num(exam.negativeMarking) })}</span>}
            <button type="button" onClick={() => setSheetOpen(true)} className="grid size-10 place-items-center rounded-xl hover:bg-muted lg:hidden" aria-label={c.sheet}>
              <TableProperties className="size-5" />
            </button>
            <Button size="lg" className="h-9 rounded-xl px-4" onClick={() => setConfirmOpen(true)}>
              {c.submit}
            </Button>
          </div>
        </>
      }
      bottom={
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="xl" onClick={() => go(index - 1)} disabled={index === 0} aria-label={c.prev}>
            <ChevronLeft />
            <span className="hidden sm:inline">{c.prev}</span>
          </Button>
          <button
            type="button"
            onClick={() => toggleFlag(key, q.id)}
            aria-pressed={isFlagged}
            className={cn("inline-flex h-12 items-center gap-1.5 rounded-xl px-3 text-[14px] font-medium", isFlagged ? "bg-marigold-soft text-marigold-ink" : "text-foreground/70 hover:bg-muted")}
          >
            <Flag className="size-[18px]" />
            {isFlagged ? c.flagged : c.flag}
          </button>
          {answers[q.id]?.choice !== undefined && answers[q.id]?.choice !== null && (
            <button type="button" onClick={() => saveAnswer(key, q.id, { choice: null, ms: answers[q.id]?.ms ?? 0, checked: false })} className="hidden h-12 items-center gap-1.5 rounded-xl px-3 text-[14px] font-medium text-foreground/70 hover:bg-muted sm:inline-flex">
              <Eraser className="size-[18px]" />
              {c.clear}
            </button>
          )}
          <Button size="xl" className="ml-auto min-w-28" onClick={() => (index === questions.length - 1 ? setConfirmOpen(true) : go(index + 1))}>
            {index === questions.length - 1 ? c.submit : c.next}
            {index < questions.length - 1 && <ChevronRight />}
          </Button>
        </div>
      }
    >
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-8">
        <div className="min-w-0">
          <p className="mb-3 truncate text-[13px] text-muted-foreground">
            {bi(exam.title)}
            {mode === "live" && (
              <span className="ml-2 inline-flex items-center gap-1 text-lagoon-ink">
                <Shuffle className="size-3.5" aria-hidden />
                {c.shuffled}
              </span>
            )}
          </p>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={q.id} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.18 }} className="rounded-3xl bg-paper p-4 ring-1 ring-paper-line sm:p-6">
              <QuestionView
                question={q}
                number={index + 1}
                stemSet={stemSet}
                stemFirstNumber={stemSet ? questions.findIndex((x) => x.id === stemSet.questionIds[0]) + 1 : undefined}
                choice={answers[q.id]?.choice ?? null}
                revealed={false}
                onChoose={choose}
                optionOrder={optionOrder[q.id]}
                showMeta={false}
              />
            </motion.div>
          </AnimatePresence>
        </div>
        <aside className="hidden lg:block">
          <div className="sticky top-20 rounded-3xl bg-card p-4 ring-1 ring-border">
            <p className="mb-1 font-semibold">{c.sheet}</p>
            <div className="max-h-[calc(100dvh-12rem)] overflow-y-auto">{sheet}</div>
          </div>
        </aside>
      </div>

      <ResponsiveSheet open={sheetOpen} onOpenChange={setSheetOpen} title={c.sheet}>
        {sheet}
      </ResponsiveSheet>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{c.submitTitle}</AlertDialogTitle>
            <AlertDialogDescription>{blank > 0 ? fill(c.submitBody, { u: fmt.num(blank) }) : c.submitAll}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{c.keepGoing}</AlertDialogCancel>
            <AlertDialogAction onClick={() => submit()}>{c.confirmSubmit}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={leaveOpen} onOpenChange={setLeaveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{c.leave}</AlertDialogTitle>
            <AlertDialogDescription>{c.leaveBody}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{c.stay}</AlertDialogCancel>
            <AlertDialogAction onClick={() => router.push(closeHref, { transitionTypes: ["nav-back"] })}>{c.leaveYes}</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {otherDevice && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-background/95 p-6" role="alertdialog" aria-modal>
          <div className="max-w-sm text-center">
            <Emoji3D name="mobile-phone" size={80} className="mx-auto" />
            <MonitorSmartphone className="sr-only" />
            <p className="mt-4 text-xl font-semibold">{c.secondDevice}</p>
            <p className="mt-2 text-muted-foreground">{c.secondDeviceBody}</p>
            <Button size="xl" className="mt-6 w-full" onClick={() => (window as unknown as { __claimAttempt?: () => void }).__claimAttempt?.()}>
              {c.continueHere}
            </Button>
          </div>
        </div>
      )}
    </FocusFrame>
  );
}
