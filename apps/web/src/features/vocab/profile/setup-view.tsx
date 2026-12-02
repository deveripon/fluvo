"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LiveEmoji } from "@/components/media/live-emoji";
import { LogoMark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { useFormat } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { dayKey } from "@/lib/day";
import { haptic } from "@/lib/haptics";
import { cleanProfileText, DEFAULT_SESSIONS, seedFor } from "@/lib/profile";
import { cn } from "@/lib/utils";
import { useVocab } from "@/stores/vocab-store";
import { profileCopy } from "./copy";
import { AboutFields, draftOf, TargetPicker, targetFromDraft, TimesFields } from "./profile-fields";

const STEPS = ["about", "target", "times"] as const;
const PICTURE: Record<(typeof STEPS)[number], string> = { about: "waving-hand", target: "bullseye", times: "alarm-clock" };

/** Only same-app paths are followed after setup, never an outside address. */
const safeNext = (v: string | null) => (v && v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/welcome") ? v : "/today");

/**
 * The first-run setup (Ripon, 1 Dec 2026: nothing personal hard-coded): the name and picture, a
 * target of 1, 3 or 6 months or a custom one, and the two practice times. Saved on the phone with
 * the rest of the progress, and editable later on Me.
 */
export function SetupView() {
  const c = useCopy(profileCopy);
  const fmt = useFormat();
  const router = useRouter();
  const params = useSearchParams();
  const reduce = useReducedMotion();
  const setProfile = useVocab((s) => s.setProfile);
  const setSetting = useVocab((s) => s.setSetting);
  const goal = useVocab((s) => s.settings.dailyGoal);
  const existing = useVocab((s) => s.profile);
  const [today] = useState(() => dayKey());

  const [step, setStep] = useState(0);
  const [name, setName] = useState(existing?.name ?? "");
  const [about, setAbout] = useState(existing?.about ?? "");
  const [shuffle, setShuffle] = useState(0);
  const [draft, setDraft] = useState(() => draftOf(existing?.target, today));
  const [morning, setMorning] = useState(existing?.morning ?? DEFAULT_SESSIONS.morning);
  const [evening, setEvening] = useState(existing?.evening ?? DEFAULT_SESSIONS.evening);
  const [tried, setTried] = useState(false);

  const seed = existing && !shuffle ? existing.avatarSeed : seedFor(name, shuffle);
  const current = STEPS[step];
  const text = cleanProfileText(name, about);
  const target = targetFromDraft(draft, today);

  function next() {
    setTried(true);
    if (current === "about" && !text) return;
    if (current === "target" && !target.target) return;
    haptic("tap");
    setTried(false);
    if (step < STEPS.length - 1) {
      setStep(step + 1);
      return;
    }
    if (!text || !target.target) return;
    setProfile({ ...text, avatarSeed: seed, startedAt: existing?.startedAt ?? today, target: target.target, morning, evening });
    haptic("success");
    router.replace(safeNext(params.get("next")));
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pt-[calc(var(--safe-top)+1rem)] pb-[calc(var(--safe-bottom)+1rem)]">
      <header className="flex items-center gap-2.5">
        <LogoMark className="size-8" title="Fluvoc" />
        <span className="text-[15px] font-semibold">Fluvoc</span>
        <span className="num ml-auto text-[13px] text-muted-foreground">{fill(c.stepOf, { i: fmt.num(step + 1), n: fmt.num(STEPS.length) })}</span>
      </header>
      <div className="mt-3 flex gap-1.5" aria-hidden>
        {STEPS.map((s, i) => (
          <span key={s} className={cn("h-1.5 flex-1 rounded-full transition-colors duration-300", i <= step ? "bg-primary" : "bg-muted")} />
        ))}
      </div>

      <main className="flex-1 pt-6">
        <AnimatePresence mode="wait" initial={false}>
          <motion.section
            key={current}
            initial={reduce ? false : { opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: -20 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            aria-labelledby="setup-title"
          >
            <LiveEmoji name={PICTURE[current]} size={64} react={step} onPress={() => haptic("tap")} />
            <h1 id="setup-title" className="display-tight mt-3 text-[1.75rem] leading-tight font-semibold">
              {current === "about" ? c.welcome : current === "target" ? c.target : c.times}
            </h1>
            <p className="mt-1 text-[15px] text-muted-foreground">{current === "about" ? c.welcomeSub : current === "target" ? c.targetSub : c.timesSub}</p>

            <div className="mt-6">
              {current === "about" && <AboutFields name={name} about={about} seed={seed} onName={setName} onAbout={setAbout} onShuffle={() => setShuffle((n) => n + 1)} nameError={tried && !text} autoFocus />}
              {current === "target" && <TargetPicker draft={draft} onChange={setDraft} today={today} showErrors={tried} />}
              {current === "times" && <TimesFields morning={morning} evening={evening} goal={goal} onMorning={setMorning} onEvening={setEvening} onGoal={(n) => setSetting("dailyGoal", n)} />}
            </div>
          </motion.section>
        </AnimatePresence>
      </main>

      <footer className="mt-8 flex gap-2">
        {step > 0 && (
          <Button size="xl" variant="secondary" className="flex-1" onClick={() => setStep(step - 1)}>
            {c.back}
          </Button>
        )}
        <Button size="xl" className="flex-[2]" onClick={next}>
          {step === STEPS.length - 1 ? c.start : c.next}
        </Button>
      </footer>
    </div>
  );
}
