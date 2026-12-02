"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, Mic, RotateCcw, Square, Volume2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LogoMark } from "@/components/brand/logo";
import { LiveEmoji } from "@/components/media/live-emoji";
import { UserAvatar } from "@/components/media/user-avatar";
import { PageHeader } from "@/components/shared/page-header";
import { Pill } from "@/components/shared/pill";
import { ForwardLink } from "@/components/shared/nav-link";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill, type ResolvedCopy } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { localId } from "@/lib/id";
import { cn } from "@/lib/utils";
import { latestDay, sentencesOfDay, speak, wordsOfDay } from "@/lib/vocab";
import { phraseSetById } from "@/lib/grammar";
import { useVocab } from "@/stores/vocab-store";
import { talkCopy } from "./copy";
import { greetingFor, parseReply, ROLE_PHRASES, TALK_LIMITS, TALK_ROLES, type TalkRequest, type TalkRole } from "./roles";
import { talkActions, usedToday, useTalkStore, type TalkMessage } from "./talk-store";
import { useRecognizer, useSpeaker } from "./use-speech";
import { TALK_OPEN } from "./availability";

type Copy = ResolvedCopy<typeof talkCopy>;

/** Each scenario: its one picture and its name. The opening line comes from greetingFor, with the learner's name. */
const ROLE: Record<TalkRole, { art: string; name: (c: Copy) => string; sub: (c: Copy) => string }> = {
  standup: { art: "busts-in-silhouette", name: (c) => c.standup, sub: (c) => c.standupSub },
  client: { art: "handshake", name: (c) => c.client, sub: (c) => c.clientSub },
  interview: { art: "identification-card", name: (c) => c.interview, sub: (c) => c.interviewSub },
  smalltalk: { art: "hot-beverage", name: (c) => c.smalltalk, sub: (c) => c.smalltalkSub },
  free: { art: "speech-balloon", name: (c) => c.free, sub: (c) => c.freeSub },
};

const greetingOf = (role: TalkRole, name?: string): TalkMessage => ({ id: `greet-${role}`, role: "assistant", text: greetingFor(role, name) });

type Failure = { kind: "setup" } | { kind: "error"; message: string };

/** True until Talk opens: the screen shows everything but sends nothing. */
const readOnly = !TALK_OPEN;

/**
 * Talk: a spoken-English partner with role-play scenarios, voice in and out, and gentle corrections.
 * While Talk is not open (availability.ts) the screen is read only: the scenarios, their opening
 * lines and the useful phrases can be browsed and heard, and a "coming soon" note takes the place
 * of the mic and the message box (Ripon, 2 Dec 2026).
 */
export function TalkView() {
  const c = useCopy(talkCopy);
  const { fmt } = usePrefs();
  const reduce = useReducedMotion();
  const profile = useVocab((s) => s.profile);
  const seed = profile?.avatarSeed ?? "fluvo";
  const rate = useVocab((s) => s.settings.rate);
  const saved = useTalkStore();
  const role = saved.role;
  const stored = saved.chats[role];
  const messages = useMemo(() => (stored?.length ? stored : [greetingOf(role, profile?.name)]), [stored, role, profile?.name]);
  const phrases = useMemo(() => phraseSetById(ROLE_PHRASES[role])?.phrases ?? [], [role]);

  const [draft, setDraft] = useState("");
  const [live, setLive] = useState<{ id: string; text: string } | null>(null);
  const [failure, setFailure] = useState<Failure | null>(null);
  const [lastSent, setLastSent] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const speaker = useSpeaker();

  const day = latestDay();
  const today = useMemo(() => {
    if (!day) return { words: [] as string[], sentences: [] as string[], chips: [] as string[] };
    const words = wordsOfDay(day.id);
    return {
      words: words.slice(0, TALK_LIMITS.words).map((w) => `${w.en} (${w.bn})`.slice(0, TALK_LIMITS.wordChars)),
      sentences: sentencesOfDay(day.id).slice(0, TALK_LIMITS.sentences).map((s) => s.en.slice(0, TALK_LIMITS.sentenceChars)),
      chips: words.filter((w) => w.group === "work" || w.group === "speaking").slice(0, 8).map((w) => w.en),
    };
  }, [day]);

  const busy = live !== null;

  const send = useCallback(
    async (raw: string, history: TalkMessage[] = messages) => {
      const text = raw.trim().slice(0, TALK_LIMITS.chars);
      if (readOnly || !text || abort.current) return;
      speaker.stop();
      setFailure(null);
      setDraft("");
      setLastSent(text);
      const mine: TalkMessage = { id: localId("me"), role: "user", text };
      const base = [...(history.length ? history : [greetingOf(role, profile?.name)]), mine].slice(-TALK_LIMITS.turns);
      talkActions.setChat(role, base);
      const id = localId("coach");
      setLive({ id, text: "" });
      const ctrl = new AbortController();
      abort.current = ctrl;
      const payload: TalkRequest = {
        role,
        messages: base.map((m) => ({ role: m.role, content: (m.role === "assistant" ? parseReply(m.text).say || m.text : m.text).slice(0, TALK_LIMITS.chars) })),
        words: today.words,
        sentences: today.sentences,
        name: profile?.name?.slice(0, TALK_LIMITS.name),
        about: profile?.about?.slice(0, TALK_LIMITS.about),
        phrases: phrases.slice(0, TALK_LIMITS.phrases).map((p) => p.en.slice(0, TALK_LIMITS.phraseChars)),
      };
      let reply = "";
      try {
        const res = await fetch("/api/talk", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload), signal: ctrl.signal });
        if (!res.ok || !res.body) {
          const info = (await res.json().catch(() => null)) as { error?: string; message?: string } | null;
          if (res.status === 503 && info?.error === "not_configured") setFailure({ kind: "setup" });
          else setFailure({ kind: "error", message: info?.message ?? c.errorGeneric });
          haptic("error");
          return;
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          reply += decoder.decode(value, { stream: true });
          setLive({ id, text: reply });
        }
        reply += decoder.decode();
      } catch {
        if (!ctrl.signal.aborted) setFailure({ kind: "error", message: typeof navigator !== "undefined" && !navigator.onLine ? c.errorOffline : c.errorGeneric });
      } finally {
        abort.current = null;
        setLive(null);
        if (reply.trim()) {
          talkActions.setChat(role, [...base, { id, role: "assistant", text: reply.trim() }]);
          talkActions.countReply();
          setLastSent(null);
          haptic("tap");
          if (saved.voice && !ctrl.signal.aborted) speaker.speak(id, parseReply(reply).say, rate);
        }
      }
    },
    [messages, role, today, speaker, saved.voice, rate, c.errorGeneric, c.errorOffline, profile?.name, profile?.about, phrases],
  );

  const onHeard = useCallback((text: string) => void send(text), [send]);
  const mic = useRecognizer(onHeard);
  const [holding, setHolding] = useState(false);

  function stopAll() {
    abort.current?.abort();
    speaker.stop();
  }

  function newConversation() {
    stopAll();
    mic.cancel();
    talkActions.clear(role);
    setFailure(null);
    setLastSent(null);
  }

  function pickRole(next: TalkRole) {
    if (next === role) return;
    stopAll();
    mic.cancel();
    setFailure((f) => (f?.kind === "setup" ? f : null));
    talkActions.setRole(next);
  }

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "end" });
  }, [messages.length, live?.text, reduce]);

  // Hold to talk, or a quick tap that listens until the pause.
  const downAt = useRef(0);
  function micDown(e: React.PointerEvent) {
    if (e.button !== 0) return;
    e.preventDefault();
    if (mic.listening) {
      mic.stop();
      return;
    }
    if (busy) return;
    stopAll();
    downAt.current = Date.now();
    setHolding(true);
    haptic("tap");
    mic.start(true);
  }
  function micUp() {
    if (!downAt.current) return;
    const held = Date.now() - downAt.current > 400;
    downAt.current = 0;
    setHolding(false);
    if (held) mic.stop();
    else mic.letEnd();
  }

  const used = usedToday(saved);
  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  const showRetry = failure?.kind === "error" && lastSent && lastUser?.text === lastSent;

  return (
    <>
      <PageHeader
        title={c.title}
        subtitle={c.subtitle}
        actions={
          readOnly ? (
            <Pill tone="marigold">{c.comingSoon}</Pill>
          ) : stored?.length ? (
            <Button variant="ghost" size="sm" onClick={newConversation}>
              <RotateCcw aria-hidden />
              {c.newChat}
            </Button>
          ) : undefined
        }
      />

      {readOnly && <ComingSoon c={c} />}

      <section aria-label={c.pickRole} className={readOnly ? "mt-5" : undefined}>
        <h2 className="mb-2 text-[13px] font-medium text-muted-foreground">{c.pickRole}</h2>
        <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" role="radiogroup" aria-label={c.pickRole}>
          {TALK_ROLES.map((r) => {
            const on = r === role;
            return (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => {
                  haptic("tap");
                  pickRole(r);
                }}
                className={cn("pressable flex w-32 shrink-0 flex-col items-start rounded-2xl p-3 text-left ring-1 transition-colors", on ? "bg-brand-soft text-brand-ink ring-2 ring-primary" : "bg-card ring-border")}
              >
                <LiveEmoji name={ROLE[r].art} size={36} react={on ? 1 : 0} />
                <span className="mt-2 block text-[14px] leading-tight font-semibold">{ROLE[r].name(c)}</span>
                <span className={cn("mt-0.5 block text-[12px] leading-snug", on ? "opacity-90" : "text-muted-foreground")}>{ROLE[r].sub(c)}</span>
              </button>
            );
          })}
        </div>
      </section>

      {!readOnly && (
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-[13px]">
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2">
            <Switch size="sm" checked={saved.voice} onCheckedChange={(v) => {
                if (!v) speaker.stop();
                talkActions.setVoice(v);
              }} />
            {c.voice}
          </label>
          <label className="flex items-center gap-2">
            <Switch size="sm" checked={saved.hint} onCheckedChange={talkActions.setHint} />
            {c.hint}
          </label>
        </div>
        <span className="num text-[12px] text-muted-foreground">{fill(c.used, { n: fmt.num(used) })}</span>
      </div>
      )}

      {failure?.kind === "setup" && <SetupCard c={c} />}

      <div className="mt-4 space-y-4" aria-live="polite">
        {messages.map((m) => (
          <Bubble key={m.id} m={m} c={c} seed={seed} hint={saved.hint} speaking={speaker.speakingId === m.id} onSpeak={() => (speaker.speakingId === m.id ? speaker.stop() : speaker.speak(m.id, parseReply(m.text).say, rate))} onSpeakBetter={(t) => speaker.speak(`${m.id}-b`, t, rate)} canSpeak={speaker.supported} />
        ))}

        {!stored?.length && phrases.length > 0 && <PhraseHelp phrases={phrases} c={c} rate={rate} onUse={(t) => (readOnly ? speakPhrase(t, rate) : setDraft(t))} />}

        {!readOnly && !stored?.length && today.chips.length > 0 && (
          <div className="rounded-2xl bg-muted/60 p-3">
            <p className="mb-2 text-[13px] text-muted-foreground">{c.todayWords}</p>
            <div className="flex flex-wrap gap-1.5">
              {today.chips.map((w) => (
                <button key={w} type="button" onClick={() => setDraft((d) => `${d}${d && !d.endsWith(" ") ? " " : ""}${w} `)} className="rounded-full bg-card px-3 py-1 text-[13px] ring-1 ring-border hover:bg-accent">
                  {w}
                </button>
              ))}
            </div>
          </div>
        )}

        {live && (live.text ? <Bubble m={{ id: live.id, role: "assistant", text: live.text }} c={c} seed={seed} hint={saved.hint} streaming /> : <Thinking c={c} />)}

        {failure?.kind === "error" && (
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-coral-soft px-3.5 py-3 text-[14px] text-coral-ink">
            <span>{failure.message}</span>
            {showRetry && (
              <Button
                size="sm"
                variant="ghost"
                // Send the unanswered message again in its place.
                onClick={() => void send(lastSent, messages.slice(0, messages.lastIndexOf(lastUser)))}
              >
                {c.retry}
              </Button>
            )}
          </div>
        )}
        <div ref={endRef} />
      </div>

      {!readOnly && (
      <div className="sticky bottom-[calc(var(--tabbar-h)+var(--safe-bottom)+0.5rem)] z-10 mt-4 rounded-3xl bg-background/95 pt-2 pb-1 backdrop-blur lg:bottom-4">
        <div className="flex flex-col items-center gap-2">
          {mic.supported ? (
            <>
              <div className="flex items-center gap-3">
                <motion.button
                  type="button"
                  aria-label={mic.listening ? c.stop : c.mic}
                  aria-pressed={mic.listening}
                  disabled={busy && !mic.listening}
                  onPointerDown={micDown}
                  onPointerUp={micUp}
                  onPointerCancel={micUp}
                  onPointerLeave={() => downAt.current && micUp()}
                  onContextMenu={(e) => e.preventDefault()}
                  onKeyDown={(e) => {
                    if (e.key !== "Enter" && e.key !== " ") return;
                    e.preventDefault();
                    if (mic.listening) mic.stop();
                    else if (!busy) {
                      stopAll();
                      mic.start(false);
                    }
                  }}
                  animate={mic.listening && !reduce ? { scale: 1.08 } : { scale: 1 }}
                  whileTap={reduce ? undefined : { scale: 0.92 }}
                  className={cn("relative grid size-20 touch-none place-items-center rounded-full text-primary-foreground shadow-lg select-none disabled:opacity-40", mic.listening ? "bg-coral" : "bg-primary")}
                >
                  {mic.listening && !reduce && <motion.span aria-hidden className="absolute inset-0 rounded-full bg-coral/40" initial={{ scale: 1, opacity: 0.6 }} animate={{ scale: 1.45, opacity: 0 }} transition={{ duration: 1.2, repeat: Infinity }} />}
                  <Mic className="relative size-8" aria-hidden />
                </motion.button>
                {(busy || speaker.speakingId) && (
                  <Button variant="outline" size="icon-xl" className="rounded-full" onClick={stopAll} aria-label={c.stop}>
                    <Square className="fill-current" aria-hidden />
                  </Button>
                )}
              </div>
              <p className="min-h-5 px-2 text-center text-[13px] text-muted-foreground" aria-live="polite">
                {mic.listening ? mic.interim || (holding ? c.listening : c.listeningTap) : mic.error === "blocked" ? c.micBlocked : mic.error === "nothing" ? c.micNothing : c.holdToTalk}
              </p>
            </>
          ) : (
            <div className="flex w-full items-center justify-between gap-3">
              <p className="text-[13px] text-muted-foreground">{c.micOff}</p>
              {(busy || speaker.speakingId) && (
                <Button variant="outline" size="sm" onClick={stopAll}>
                  <Square className="fill-current" aria-hidden />
                  {c.stop}
                </Button>
              )}
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send(draft);
          }}
          className="mt-1 flex items-end gap-2 rounded-2xl bg-card p-1.5 ring-1 ring-border focus-within:ring-primary/60"
        >
          <textarea
            value={mic.listening ? mic.interim : draft}
            readOnly={mic.listening}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send(draft);
              }
            }}
            rows={1}
            maxLength={TALK_LIMITS.chars}
            lang="en"
            autoCapitalize="sentences"
            placeholder={c.placeholder}
            className="max-h-32 min-h-10 flex-1 resize-none bg-transparent px-2.5 py-2 text-[15px] outline-none placeholder:text-muted-foreground"
          />
          <button type="submit" disabled={!draft.trim() || busy || mic.listening} className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground disabled:opacity-40" aria-label={c.send}>
            <ArrowUp className="size-5" />
          </button>
        </form>
        <p className="mt-2 px-1 text-[12px] text-muted-foreground">{c.privacy}</p>
      </div>
      )}
    </>
  );
}

/** Takes the place of the mic and the message box while Talk is not open yet. */
function ComingSoon({ c }: { c: Copy }) {
  return (
    <section className="flex items-start gap-4 rounded-3xl bg-marigold-soft p-5 text-marigold-ink" aria-label={c.soonTitle}>
      <LiveEmoji name="speaking-head" size={52} />
      <div className="min-w-0">
        <h2 className="font-semibold">{c.soonTitle}</h2>
        <p className="mt-1 text-[14px] leading-relaxed">{c.soonBody}</p>
        <Button asChild size="lg" variant="outline" className="mt-3 h-10 rounded-xl bg-card">
          <ForwardLink href="/drill/speak?from=learned">{c.soonAction}</ForwardLink>
        </Button>
      </div>
    </section>
  );
}

function Bubble({ m, c, seed, hint, speaking, streaming, canSpeak, onSpeak, onSpeakBetter }: { m: TalkMessage; c: Copy; seed: string; hint: boolean; speaking?: boolean; streaming?: boolean; canSpeak?: boolean; onSpeak?: () => void; onSpeakBetter?: (text: string) => void }) {
  const mine = m.role === "user";
  const parts = mine ? { say: m.text } : parseReply(m.text);
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn("flex gap-2.5", mine && "flex-row-reverse")}>
      {mine ? <UserAvatar seed={seed} name={c.you} size="sm" /> : <LogoMark className="size-8 shrink-0" title={c.coach} />}
      <div className="flex max-w-[85%] min-w-0 flex-col gap-2">
        <div className={cn("rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed whitespace-pre-wrap", mine ? "rounded-tr-md bg-graphite text-background" : "rounded-tl-md bg-card ring-1 ring-border")} lang="en">
          {parts.say}
          {streaming && <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse rounded-sm bg-muted-foreground/60 align-middle motion-reduce:animate-none" aria-hidden />}
          {!mine && !streaming && canSpeak && onSpeak && (
            <button type="button" onClick={onSpeak} className={cn("mt-1.5 -mb-0.5 flex items-center gap-1 text-[12px] font-medium", speaking ? "text-primary" : "text-muted-foreground")} aria-label={speaking ? c.stop : c.replay}>
              {speaking ? <Square className="size-3.5 fill-current" aria-hidden /> : <Volume2 className="size-3.5" aria-hidden />}
              {speaking ? c.stop : c.replay}
            </button>
          )}
        </div>
        {!mine && parts.better && (
          <div className="rounded-2xl bg-marigold-soft px-3.5 py-2.5 text-marigold-ink ring-1 ring-marigold/40">
            <p className="text-[12px] font-semibold">{c.better}</p>
            <p className="mt-0.5 text-[15px] leading-relaxed" lang="en">
              {parts.better}
            </p>
            {!streaming && canSpeak && onSpeakBetter && (
              <button type="button" onClick={() => onSpeakBetter(parts.better!)} className="mt-1 flex items-center gap-1 text-[12px] font-medium opacity-80" aria-label={c.replay}>
                <Volume2 className="size-3.5" aria-hidden />
                {c.replay}
              </button>
            )}
          </div>
        )}
        <AnimatePresence initial={false}>
          {!mine && hint && parts.bangla && (
            <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden rounded-2xl bg-muted px-3.5 py-2 text-[14px] leading-relaxed text-muted-foreground" lang="bn">
              {parts.bangla}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

/** Lines from Learn → Work phrases for this scenario: hear one, or put it in the box to say or send. */
function PhraseHelp({ phrases, c, rate, onUse }: { phrases: { en: string; bn: string }[]; c: Copy; rate: number; onUse: (text: string) => void }) {
  const [open, setOpen] = useState(false);
  const list = open ? phrases : phrases.slice(0, 3);
  return (
    <div className="rounded-2xl bg-lagoon-soft p-3 text-lagoon-ink">
      <p className="mb-2 text-[13px] font-medium">{readOnly ? c.phrasesTitleSoon : c.phrasesTitle}</p>
      <ul className="space-y-1.5">
        {list.map((p) => (
          <li key={p.en} className="flex items-center gap-1.5 rounded-xl bg-card/80 py-1 pr-1 pl-3 text-foreground ring-1 ring-lagoon/15">
            <button type="button" onClick={() => onUse(p.en)} className="min-w-0 flex-1 py-1.5 text-left text-[14px] leading-snug" lang="en" aria-label={fill(c.usePhrase, { p: p.en })}>
              {p.en}
            </button>
            <button
              type="button"
              onClick={() => speakPhrase(p.en, rate)}
              className="grid size-9 shrink-0 place-items-center rounded-lg text-lagoon hover:bg-lagoon-soft"
              aria-label={fill(c.hearPhrase, { p: p.en })}
            >
              <Volume2 className="size-4" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      {phrases.length > 3 && (
        <button type="button" onClick={() => setOpen((v) => !v)} className="mt-2 text-[13px] font-medium underline-offset-2 hover:underline">
          {open ? c.fewerPhrases : fill(c.morePhrases, { n: String(phrases.length - 3) })}
        </button>
      )}
    </div>
  );
}

function speakPhrase(text: string, rate: number) {
  haptic("tap");
  speak(text, rate);
}

function Thinking({ c }: { c: Copy }) {
  const reduce = useReducedMotion();
  return (
    <div className="flex items-center gap-2.5">
      <LogoMark className="size-8" title={c.coach} />
      <span className="flex gap-1 rounded-2xl rounded-tl-md bg-card px-4 py-3 ring-1 ring-border" role="status" aria-label={c.thinking}>
        {[0, 1, 2].map((i) => (
          <motion.span key={i} className="size-1.5 rounded-full bg-muted-foreground" animate={reduce ? undefined : { y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 0.9, delay: i * 0.15 }} />
        ))}
      </span>
    </div>
  );
}

function SetupCard({ c }: { c: Copy }) {
  return (
    <section className="mt-4 flex items-start gap-4 rounded-3xl bg-marigold-soft p-5 text-marigold-ink">
      <LiveEmoji name="key" size={52} />
      <div className="min-w-0">
        <h2 className="font-semibold">{c.setupTitle}</h2>
        <p className="mt-1 text-[14px] leading-relaxed">{c.setupBody}</p>
        <p className="mt-1.5 text-[13px] opacity-90">{c.setupModel}</p>
      </div>
    </section>
  );
}
