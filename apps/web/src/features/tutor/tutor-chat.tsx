"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowUp, BookMarked, Calculator, CircleHelp, Flag, Lightbulb, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Question, TutorMessage } from "@plusmcq/contracts";
import { MathText } from "@/components/shared/math-text";
import { Segmented } from "@/components/shared/segmented";
import { LogoMark } from "@/components/brand/logo";
import { UserAvatar } from "@/components/media/user-avatar";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { TUTOR_SUGGESTIONS } from "@/data/tutor";
import { ENTITLEMENTS } from "@/data/billing";
import { useAccount } from "@/stores/account-store";
import { useReviewQueue } from "@/stores/review-queue";
import { useEntitlements } from "@/lib/entitlements";
import { dayKey } from "@/lib/day";
import { groundTutor, type Grounding } from "./actions";
import { cn } from "@/lib/utils";
import { fullSolution, tutorReply } from "./engine";
import { tutorCopy } from "./copy";
import { localId } from "@/lib/id";

const USED = "plusmcq-tutor-used";
const noop = () => () => {};
const stamp = () => Date.now();
function usedToday(): number {
  try {
    const v = JSON.parse(localStorage.getItem(USED) ?? "null");
    return v?.day === dayKey() ? v.n : 0;
  } catch {
    return 0;
  }
}
function bumpUsed() {
  try {
    localStorage.setItem(USED, JSON.stringify({ day: dayKey(), n: usedToday() + 1 }));
  } catch {
    /* blocked storage: the counter resets */
  }
}

/**
 * The tutor conversation (TUT-01…06). Socratic mode asks guiding questions instead of
 * handing over answers; every reply shows what it was grounded on.
 */
export function TutorChat({ initial = [], question, className, compact, draft: firstDraft = "" }: { initial?: TutorMessage[]; question?: Question; className?: string; compact?: boolean; draft?: string }) {
  const c = useCopy(tutorCopy);
  const bi = useBi();
  const { locale, fmt } = usePrefs();
  const { plan } = useEntitlements();
  const seed = useAccount((s) => s.profile.avatarSeed);
  const flagTutor = useReviewQueue((s) => s.flagTutor);
  const [messages, setMessages] = useState<TutorMessage[]>(initial);
  const [socratic, setSocratic] = useState(true);
  const [replyLocale, setReplyLocale] = useState(locale);
  const [draft, setDraft] = useState(firstDraft);
  const [thinking, setThinking] = useState(false);
  const stored = useSyncExternalStore(noop, usedToday, () => 0);
  const [sent, setSent] = useState(0);
  const used = stored + sent;
  // TUT-02: the student's tries on the current problem in Socratic mode, and what it is grounded on.
  const [tries, setTries] = useState(0);
  const [ground, setGround] = useState<Grounding | null | undefined>(undefined);
  const endRef = useRef<HTMLDivElement>(null);
  const limit = ENTITLEMENTS[plan].tutorMessagesPerDay;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, thinking]);

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || thinking || used >= limit) return;
    const mine: TutorMessage = { id: localId("me"), role: "student", text: trimmed, at: new Date().toISOString() };
    setMessages((m) => [...m, mine]);
    setDraft("");
    setThinking(true);
    bumpUsed();
    setSent((n) => n + 1);
    const started = stamp();
    void tutorReply({ text: trimmed, question, socratic, locale: replyLocale, tries, ground: (t) => groundTutor(t, /[\u0980-\u09FF]/.test(t) ? "bn" : "en") }).then((r) => {
      // TUT-05: refusals and worrying messages go to staff review.
      if (r.safety) flagTutor({ text: trimmed, reason: r.safety });
      if (r.ground !== undefined) {
        setGround(r.ground);
        if (r.ground && r.ground.question?.id !== ground?.question?.id) setTries(0);
      }
      if (socratic && !r.safety) setTries((n) => n + 1);
      setTimeout(() => {
        setMessages((m) => [...m, r.reply]);
        setThinking(false);
      }, Math.max(0, 700 - (stamp() - started)));
    });
  }

  function showSolution() {
    setMessages((m) => [...m, { id: localId("me"), role: "student", text: c.showSolution, at: new Date().toISOString() }, fullSolution({ question, ground }, replyLocale)]);
    setTries(0);
  }

  const last = messages[messages.length - 1];
  const offer = socratic && !thinking && last?.role === "tutor" && last.offerSolution;

  return (
    <div className={cn("flex min-h-0 flex-col", className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <Segmented
          size="sm"
          value={socratic ? "s" : "d"}
          onChange={(v) => {
            setSocratic(v === "s");
            setTries(0);
          }}
          options={[
            { value: "s", label: c.socratic },
            { value: "d", label: c.direct },
          ]}
        />
        {!compact && (
          <Segmented
            size="sm"
            ariaLabel={c.language}
            value={replyLocale}
            onChange={setReplyLocale}
            options={[
              { value: "bn", label: "বাংলা" },
              { value: "en", label: "English" },
            ]}
          />
        )}
        <span className="num text-[12px] text-muted-foreground">{fill(c.limit, { used: fmt.num(used), limit: fmt.num(limit) })}</span>
      </div>

      <div className={cn("min-h-0 flex-1 space-y-4 overflow-y-auto", compact ? "max-h-[46dvh]" : "")} aria-live="polite">
        {messages.map((m) => (
          <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn("flex gap-2.5", m.role === "student" && "flex-row-reverse")}>
            {m.role === "student" ? <UserAvatar seed={seed} name="" size="sm" /> : <LogoMark className="size-8 shrink-0" />}
            <div className={cn("max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed", m.role === "student" ? "rounded-tr-md bg-graphite text-background" : "rounded-tl-md bg-card ring-1 ring-border", (m.refused || m.flagged) && "bg-marigold-soft ring-marigold/40", m.unsure && "bg-muted ring-border")}>
              {m.unsure && (
                <p className="mb-1 flex items-center gap-1.5 text-[12px] font-semibold text-muted-foreground">
                  <CircleHelp className="size-3.5" aria-hidden />
                  {c.unsure}
                </p>
              )}
              <MathText text={m.text} as="div" />
              {m.flagged && (
                <p className="mt-2 flex items-center gap-1.5 border-t border-marigold/30 pt-2 text-[12px] text-marigold-ink">
                  <Flag className="size-3.5" aria-hidden />
                  {c.flagged}
                </p>
              )}
              {(m.grounding?.length || m.checked?.length) && (
                <div className="mt-2 space-y-1 border-t border-border/70 pt-2 text-[12px] text-muted-foreground">
                  {m.grounding && m.grounding.length > 0 && (
                    <p className="flex items-center gap-1.5">
                      <BookMarked className="size-3.5" aria-hidden />
                      {c.from}: {m.grounding.map((g) => (g.kind === "question" ? c.fromQuestion : g.kind === "explanation" ? c.fromExplanation : c.fromConcept)).join(", ")}
                    </p>
                  )}
                  {m.checked?.map((k) => (
                    <p key={k.expression} className="flex items-center gap-1.5">
                      <Calculator className="size-3.5" aria-hidden />
                      {c.checked}: <span className="num font-mono text-foreground/80">{k.expression} = {k.result}</span>
                    </p>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}
        <AnimatePresence>
          {thinking && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2.5">
              <LogoMark className="size-8" />
              <span className="flex gap-1 rounded-2xl rounded-tl-md bg-card px-4 py-3 ring-1 ring-border" aria-label={c.thinking}>
                {[0, 1, 2].map((i) => (
                  <motion.span key={i} className="size-1.5 rounded-full bg-muted-foreground" animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.15 }} />
                ))}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={endRef} />
      </div>

      <div className="pt-3">
        {offer && (
          <button type="button" onClick={showSolution} className="mb-2 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-soft px-3 py-2.5 text-[14px] font-medium text-brand-ink ring-1 ring-primary/30 hover:bg-brand-soft/70">
            <Lightbulb className="size-4" aria-hidden />
            {c.showSolution}
          </button>
        )}
        {used >= limit && <p className="mb-2 rounded-xl bg-muted px-3 py-2 text-[13px] text-muted-foreground">{fill(c.limitReached, { limit: fmt.num(limit) })}</p>}
        <div className="no-scrollbar -mx-1 mb-2 flex gap-2 overflow-x-auto px-1">
          {TUTOR_SUGGESTIONS.map((s) => (
            <button key={s.en} type="button" onClick={() => send(bi(s))} className="shrink-0 rounded-full bg-muted px-3 py-1.5 text-[13px] whitespace-nowrap hover:bg-accent">
              {bi(s)}
            </button>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
          className="flex items-end gap-2 rounded-2xl bg-card p-1.5 ring-1 ring-border focus-within:ring-primary/60"
        >
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(draft);
              }
            }}
            rows={1}
            placeholder={c.placeholder}
            className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2.5 py-2 text-[15px] outline-none placeholder:text-muted-foreground"
          />
          <button type="submit" disabled={!draft.trim() || thinking} className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground disabled:opacity-40" aria-label={c.send}>
            <ArrowUp className="size-5" />
          </button>
        </form>
        <p className="mt-2 flex items-center gap-1.5 text-[12px] text-muted-foreground">
          <ShieldCheck className="size-3.5 shrink-0" aria-hidden />
          {c.safety}
        </p>
      </div>
    </div>
  );
}
