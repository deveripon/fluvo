"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, useMemo } from "react";
import { RefreshCw } from "lucide-react";
import { UserAvatar } from "@/components/media/user-avatar";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/shared/segmented";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { customTargetError, dateBounds, daysBetween, LIMITS, PRESETS, presetTarget, sessionLabel, type LearningTarget, type TargetPreset } from "@/lib/profile";
import { latestDay } from "@/lib/vocab";
import { cn } from "@/lib/utils";
import { profileCopy } from "./copy";

/** New words a day the presets assume: the size of the newest day's list (50 so far). */
export const wordsPerDay = () => latestDay()?.words.length ?? 50;

const field = "h-12 w-full rounded-xl bg-card px-3.5 text-[16px] ring-1 ring-input outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring";

/** The person's name, their portrait (with "Try another picture") and an optional line about their work. */
export function AboutFields({
  name,
  about,
  seed,
  onName,
  onAbout,
  onShuffle,
  nameError,
  autoFocus,
}: {
  name: string;
  about: string;
  seed: string;
  onName: (v: string) => void;
  onAbout: (v: string) => void;
  onShuffle: () => void;
  nameError?: boolean;
  autoFocus?: boolean;
}) {
  const c = useCopy(profileCopy);
  const id = useId();
  const reduce = useReducedMotion();
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <motion.span key={seed} initial={reduce ? false : { scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 420, damping: 26 }}>
          <UserAvatar seed={seed} name={name || c.picture} size="xl" />
        </motion.span>
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-muted-foreground">{c.picture}</p>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="mt-1.5 h-10 rounded-xl"
            onClick={() => {
              haptic("tap");
              onShuffle();
            }}
          >
            <RefreshCw aria-hidden />
            {c.anotherPicture}
          </Button>
        </div>
      </div>

      <div>
        <label htmlFor={`${id}-name`} className="mb-1.5 block text-[14px] font-medium">
          {c.name}
        </label>
        <input
          id={`${id}-name`}
          value={name}
          onChange={(e) => onName(e.target.value)}
          maxLength={LIMITS.name}
          autoComplete="given-name"
          autoFocus={autoFocus}
          placeholder={c.namePlaceholder}
          aria-invalid={nameError || undefined}
          aria-describedby={nameError ? `${id}-name-error` : undefined}
          className={cn(field, nameError && "ring-2 ring-coral")}
        />
        {nameError && (
          <p id={`${id}-name-error`} role="alert" className="mt-1.5 text-[13px] text-coral-ink">
            {c.nameNeeded}
          </p>
        )}
      </div>

      <div>
        <label htmlFor={`${id}-about`} className="mb-1.5 block text-[14px] font-medium">
          {c.about}
        </label>
        <textarea
          id={`${id}-about`}
          value={about}
          onChange={(e) => onAbout(e.target.value)}
          maxLength={LIMITS.about}
          rows={2}
          placeholder={c.aboutPlaceholder}
          className={cn(field, "h-auto min-h-20 resize-none py-3 leading-snug")}
        />
        <p className="mt-1.5 text-[13px] text-muted-foreground">{c.aboutHint}</p>
      </div>
    </div>
  );
}

export interface TargetDraft {
  preset: TargetPreset;
  words: string;
  by: string;
}

/** Turns the picker's draft into a target, or says which field is wrong. */
export function targetFromDraft(d: TargetDraft, today: string): { target?: LearningTarget; error?: "words" | "date" } {
  if (d.preset !== "custom") return { target: presetTarget(d.preset, today, wordsPerDay()) };
  const words = Number(d.words);
  const error = customTargetError(words, d.by, today);
  return error ? { error } : { target: { preset: "custom", words, by: d.by, setAt: today } };
}

export function draftOf(t: LearningTarget | undefined, today: string): TargetDraft {
  if (t) return { preset: t.preset, words: String(t.words), by: t.by };
  const p = presetTarget("3m", today, wordsPerDay());
  return { preset: "3m", words: String(p.words), by: p.by };
}

/** Three preset cards (1, 3, 6 months) and a custom one with its own word count and end date. */
export function TargetPicker({ draft, onChange, today, showErrors }: { draft: TargetDraft; onChange: (d: TargetDraft) => void; today: string; showErrors?: boolean }) {
  const c = useCopy(profileCopy);
  const { fmt } = usePrefs();
  const id = useId();
  const perDay = wordsPerDay();
  const bounds = dateBounds(today);
  const { target, error } = useMemo(() => targetFromDraft(draft, today), [draft, today]);
  const label: Record<TargetPreset, string> = { "1m": c.preset1m, "3m": c.preset3m, "6m": c.preset6m, custom: c.presetCustom };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label={c.target}>
        {[...PRESETS, "custom" as const].map((p) => {
          const on = draft.preset === p;
          const t = p === "custom" ? undefined : presetTarget(p, today, perDay);
          return (
            <button
              key={p}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => {
                haptic("tap");
                onChange(p === "custom" ? { ...draft, preset: p } : { preset: p, words: String(t!.words), by: t!.by });
              }}
              className={cn("pressable flex min-h-20 flex-col items-start justify-center rounded-2xl p-3.5 text-left ring-1 transition-colors", on ? "bg-brand-soft text-brand-ink ring-2 ring-primary" : "bg-card ring-border hover:bg-muted/50")}
            >
              <span className="text-[15px] font-semibold">{label[p]}</span>
              {t ? (
                <span className="num mt-0.5 text-[12.5px] opacity-80">
                  {fill(c.presetWords, { n: fmt.num(t.words) })} · {fill(c.presetPace, { n: fmt.num(perDay) })}
                </span>
              ) : (
                <span className="mt-0.5 text-[12.5px] opacity-80">{c.targetSub}</span>
              )}
            </button>
          );
        })}
      </div>

      {draft.preset === "custom" && (
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${id}-words`} className="mb-1.5 block text-[13.5px] font-medium">
              {c.customWords}
            </label>
            <input
              id={`${id}-words`}
              type="number"
              inputMode="numeric"
              min={LIMITS.minWords}
              max={LIMITS.maxWords}
              step={50}
              value={draft.words}
              onChange={(e) => onChange({ ...draft, words: e.target.value })}
              aria-invalid={(showErrors && error === "words") || undefined}
              className={cn(field, "num", showErrors && error === "words" && "ring-2 ring-coral")}
            />
          </div>
          <div>
            <label htmlFor={`${id}-by`} className="mb-1.5 block text-[13.5px] font-medium">
              {c.customBy}
            </label>
            <input
              id={`${id}-by`}
              type="date"
              min={bounds.min}
              max={bounds.max}
              value={draft.by}
              onChange={(e) => onChange({ ...draft, by: e.target.value })}
              aria-invalid={(showErrors && error === "date") || undefined}
              className={cn(field, "num", showErrors && error === "date" && "ring-2 ring-coral")}
            />
          </div>
          {showErrors && error && (
            <p role="alert" className="col-span-2 text-[13px] text-coral-ink">
              {error === "words" ? fill(c.wordsError, { min: fmt.num(LIMITS.minWords), max: fmt.num(LIMITS.maxWords) }) : c.dateError}
            </p>
          )}
        </div>
      )}

      {target && (
        <p className="num rounded-2xl bg-muted px-4 py-3 text-[14px]" aria-live="polite">
          {fill(c.targetSummary, {
            n: fmt.num(target.words),
            d: fmt.date(`${target.by}T06:00:00Z`, { day: "numeric", month: "long", year: "numeric" }),
            p: fmt.num(Math.ceil(target.words / Math.max(1, daysBetween(today, target.by)))),
          })}
        </p>
      )}
    </div>
  );
}

const MORNING_HOURS = [5, 6, 7, 8, 9, 10, 11];
const EVENING_HOURS = [14, 15, 16, 17, 18, 19, 20, 21, 22];
const GOALS = ["30", "50", "80"] as const;

/** The two session times as native selects (the phone's own picker), and the daily card goal. */
export function TimesFields({ morning, evening, goal, onMorning, onEvening, onGoal }: { morning: number; evening: number; goal?: number; onMorning: (h: number) => void; onEvening: (h: number) => void; onGoal?: (n: number) => void }) {
  const c = useCopy(profileCopy);
  const { fmt, locale } = usePrefs();
  const id = useId();
  const goalValue = (GOALS as readonly string[]).includes(String(goal)) ? (String(goal) as (typeof GOALS)[number]) : "50";
  const select = cn(field, "num pr-3");
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor={`${id}-m`} className="mb-1.5 block text-[13.5px] font-medium">
            {c.morning}
          </label>
          <select id={`${id}-m`} value={morning} onChange={(e) => onMorning(Number(e.target.value))} className={select}>
            {MORNING_HOURS.map((h) => (
              <option key={h} value={h}>
                {sessionLabel(h, locale)}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`${id}-e`} className="mb-1.5 block text-[13.5px] font-medium">
            {c.evening}
          </label>
          <select id={`${id}-e`} value={evening} onChange={(e) => onEvening(Number(e.target.value))} className={select}>
            {EVENING_HOURS.map((h) => (
              <option key={h} value={h}>
                {sessionLabel(h, locale)}
              </option>
            ))}
          </select>
        </div>
      </div>
      {onGoal && (
        <div>
          <p className="mb-1.5 text-[13.5px] font-medium">{c.goal}</p>
          <Segmented size="sm" ariaLabel={c.goal} value={goalValue} onChange={(v) => onGoal(Number(v))} options={GOALS.map((g) => ({ value: g, label: fill(c.goalValue, { n: fmt.num(Number(g)) }) }))} />
        </div>
      )}
    </div>
  );
}
