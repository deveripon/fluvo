"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { ArrowLeft, Check, RefreshCw } from "lucide-react";
import { Emoji3D } from "@/components/media/emoji-3d";
import { UserAvatar } from "@/components/media/user-avatar";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { usePrefs } from "@/components/providers/prefs-provider";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";

/** The frame every sign-up step sits in: progress, back, the step itself and a sticky action bar. */
export function StepShell({
  stepKey,
  index,
  total,
  onBack,
  backLabel,
  stepLabel,
  footer,
  children,
}: {
  stepKey: string;
  index: number;
  total: number;
  onBack?: () => void;
  backLabel: string;
  stepLabel: string;
  footer: ReactNode;
  children: ReactNode;
}) {
  const { fmt } = usePrefs();
  return (
    <div className="flex min-h-[70dvh] flex-col">
      <div className="mb-6 flex items-center gap-3">
        {onBack && (
          <button type="button" onClick={onBack} className="grid size-9 shrink-0 place-items-center rounded-xl hover:bg-muted" aria-label={backLabel}>
            <ArrowLeft className="size-5" />
          </button>
        )}
        <div className="flex flex-1 gap-1" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={index + 1} aria-label={fill(stepLabel, { i: fmt.num(index + 1), n: fmt.num(total) })}>
          {Array.from({ length: total }, (_, k) => (
            <span key={k} className={cn("h-1.5 flex-1 rounded-full transition-colors", k <= index ? "bg-primary" : "bg-muted")} />
          ))}
        </div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={stepKey} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.22 }} className="flex flex-1 flex-col">
          {children}
        </motion.div>
      </AnimatePresence>
      <div className="sticky bottom-0 mt-6 bg-background pt-3 pb-[calc(var(--safe-bottom)+12px)]">{footer}</div>
    </div>
  );
}

export function StepTitle({ title, sub }: { title: string; sub?: string }) {
  return (
    <>
      <h1 className="display-tight text-[1.9rem] leading-tight font-semibold text-balance">{title}</h1>
      {sub && <p className="mt-2 text-muted-foreground">{sub}</p>}
    </>
  );
}

/** One big tappable choice on a sign-up step. */
export function Tile({ on, onClick, art, label, sub }: { on: boolean; onClick: () => void; art?: string; label: string; sub?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => {
        haptic("tap");
        onClick();
      }}
      className={cn("pressable flex w-full items-center gap-3 rounded-2xl p-4 text-left ring-1 transition", on ? "bg-brand-soft ring-2 ring-primary" : "bg-card ring-border hover:ring-foreground/25")}
    >
      {art && <Emoji3D name={art} size={40} />}
      <span className="min-w-0 flex-1">
        <span className="block text-[1.05rem] font-semibold">{label}</span>
        {sub && <span className="block text-[13px] text-muted-foreground">{sub}</span>}
      </span>
      {on && <Check className="size-5 shrink-0 text-primary" />}
    </button>
  );
}

export function Field({ label, hint, error, children, htmlFor }: { label: string; hint?: string; error?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div>
      <label className="text-sm font-medium" htmlFor={htmlFor}>
        {label}
      </label>
      <div className="mt-1.5">{children}</div>
      {error ? <p className="mt-1.5 text-[13px] text-destructive">{error}</p> : hint ? <p className="mt-1.5 text-[12.5px] text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

/** Notionists faces generated from the typed name, so each student gets their own set to choose from. */
export function AvatarPicker({ name, value, onChange, page, onMore, label, moreLabel }: { name: string; value: string; onChange: (seed: string) => void; page: number; onMore: () => void; label: string; moreLabel: string }) {
  const base = (name.trim() || "student").replace(/\s+/g, "-");
  const seeds = Array.from({ length: 8 }, (_, i) => `${base}-${page * 8 + i + 1}`);
  return (
    <div>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">{label}</p>
        <button type="button" onClick={onMore} className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary">
          <RefreshCw className="size-3.5" />
          {moreLabel}
        </button>
      </div>
      <div className="mt-2 grid grid-cols-4 gap-2.5">
        {seeds.map((seed) => (
          <button
            key={seed}
            type="button"
            aria-pressed={value === seed}
            onClick={() => {
              haptic("tap");
              onChange(seed);
            }}
            className={cn("pressable grid aspect-square place-items-center rounded-2xl ring-1 transition", value === seed ? "bg-brand-soft ring-2 ring-primary" : "bg-card ring-border")}
          >
            <UserAvatar seed={seed} name="" size="lg" />
          </button>
        ))}
      </div>
    </div>
  );
}

/** A 4-digit PIN entry for shared family phones (ACC-05). */
export function PinInput({ value, onChange, onComplete, invalid, autoFocus = true }: { value: string; onChange: (v: string) => void; onComplete: (v: string) => void; invalid?: boolean; autoFocus?: boolean }) {
  return (
    <motion.div animate={invalid ? { x: [0, -10, 10, -6, 6, 0] } : { x: 0 }} transition={{ duration: 0.35 }} className="flex justify-center">
      <InputOTP maxLength={4} value={value} onChange={onChange} onComplete={onComplete} autoFocus={autoFocus} inputMode="numeric" pattern="^[0-9]*$">
        <InputOTPGroup className="gap-3">
          {Array.from({ length: 4 }, (_, i) => (
            <InputOTPSlot key={i} index={i} mask className={cn("num size-14 rounded-xl border text-2xl first:rounded-xl last:rounded-xl", invalid && "border-destructive")} />
          ))}
        </InputOTPGroup>
      </InputOTP>
    </motion.div>
  );
}

/** A finished-step note in the brand tint. */
export function DoneNote({ children }: { children: ReactNode }) {
  return (
    <AnimatePresence>
      <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="mt-4 flex gap-3 rounded-2xl bg-brand-soft p-4 text-brand-ink">
        <Check className="mt-0.5 size-5 shrink-0" />
        <div className="min-w-0">{children}</div>
      </motion.div>
    </AnimatePresence>
  );
}
