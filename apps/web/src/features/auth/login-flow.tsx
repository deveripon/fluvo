"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, Laptop, Loader2, Lock, Plus, Smartphone } from "lucide-react";
import type { Student } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { UserAvatar } from "@/components/media/user-avatar";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { DEMO_NUMBERS, rememberSignup, switchToDemo } from "@/lib/account-switch";
import type { SessionRole } from "@/lib/session";
import { useAccount } from "@/stores/account-store";
import { ME, SIBLING } from "@/data/people";
import { DEVICES, MAX_DEVICES } from "@/data/account";
import { PinInput, Tile } from "./onboarding-parts";
import { authCopy } from "./copy";

const DEMOS: { key: "demoStudent" | "demoNew" | "demoParent" | "demoTeacher" | "demoStaff"; phone: string }[] = [
  { key: "demoStudent", phone: "01711234567" },
  { key: "demoNew", phone: "01999000111" },
  { key: "demoParent", phone: "01819876543" },
  { key: "demoTeacher", phone: "01712441022" },
  { key: "demoStaff", phone: "01700000001" },
];
const HOME: Record<SessionRole, string> = { student: "/today", guardian: "/parent", teacher: "/org", staff: "/cms" };

/** Codes allowed per number before a check, and in all, before a 15-minute wait (ACC-06). */
const FREE_SENDS = 2;
const MAX_SENDS = 5;

type Step = "phone" | "otp" | "devices" | "role" | "profile" | "pin";

/**
 * ACC-01…06. A known number signs in; any other number, or a new Google account, chooses who is
 * joining and goes through sign-up. Shared family phones pick a profile behind a PIN.
 */
export function LoginFlow() {
  const c = useCopy(authCopy);
  const { fmt } = usePrefs();
  const router = useRouter();
  const setShared = useAccount((s) => s.setSharedPhone);
  const pins = useAccount((s) => s.profilePins);
  const setPin = useAccount((s) => s.setProfilePin);
  const revoked = useAccount((s) => s.revokedDevices);
  const revoke = useAccount((s) => s.revokeDevice);
  const [step, setStep] = useState<Step>("phone");
  const [method, setMethod] = useState<"phone" | "google">("phone");
  const [phone, setPhone] = useState("");
  const [stay, setStay] = useState(true);
  const [shared, setSharedLocal] = useState(false);
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [sends, setSends] = useState(0);
  const [human, setHuman] = useState(false);
  const [puzzle, setPuzzle] = useState<[number, number] | null>(null);
  const [answer, setAnswer] = useState("");
  const [puzzleWrong, setPuzzleWrong] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [entering, setEntering] = useState(false);
  const [role, setRole] = useState<"student" | "guardian" | "teacher">("student");
  const [who, setWho] = useState<Student | null>(null);
  const [pin, setPinValue] = useState("");
  const [firstPin, setFirstPin] = useState<string | null>(null);
  const [pinError, setPinError] = useState<string | null>(null);
  const [resetFor, setResetFor] = useState<Student | null>(null);
  const digits = phone.replace(/\D/g, "");
  const valid = /^01[3-9]\d{8}$/.test(digits);
  const demoRole = DEMO_NUMBERS[digits];

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  /** Sends a code, asking for a quick check once this number has had a couple already. */
  function send() {
    if (sends >= MAX_SENDS) return;
    if (sends >= FREE_SENDS && !human) {
      setPuzzle([2 + Math.floor(Math.random() * 8), 2 + Math.floor(Math.random() * 8)]);
      setAnswer("");
      setPuzzleWrong(false);
      return;
    }
    setSends((n) => n + 1);
    setCooldown(60);
    setOtp("");
    if (step !== "otp") setStep("otp");
    else toast(c.resent);
  }

  function checkPuzzle() {
    if (!puzzle) return;
    if (Number(answer) === puzzle[0] + puzzle[1]) {
      setHuman(true);
      setPuzzle(null);
      setSends((n) => n + 1);
      setCooldown(60);
      setOtp("");
      setStep("otp");
      toast(c.resent);
    } else {
      setPuzzleWrong(true);
      setPuzzle([2 + Math.floor(Math.random() * 8), 2 + Math.floor(Math.random() * 8)]);
      setAnswer("");
      haptic("error");
    }
  }

  async function enterDemo(r: SessionRole, student?: Student) {
    setEntering(true);
    await switchToDemo(r, student);
    setShared(shared);
    router.replace(HOME[r]);
  }

  const verifyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(verifyTimer.current), []);

  const otherDevices = DEVICES.filter((d) => !revoked.includes(d.id));

  /** Runs when the sixth digit lands (typed, pasted or filled from the SMS). */
  function verify() {
    setVerifying(true);
    haptic("success");
    verifyTimer.current = setTimeout(() => {
      setVerifying(false);
      if (!demoRole) return setStep("role");
      if (resetFor) {
        // A verified number may set a new PIN for the profile whose PIN was forgotten (ACC-05).
        setPin(resetFor.id, "");
        setResetFor(null);
        return pickProfile(resetFor);
      }
      if (demoRole === "student" && shared) return setStep("profile");
      if (demoRole === "student" && otherDevices.length >= MAX_DEVICES) return setStep("devices");
      void enterDemo(demoRole);
    }, 700);
  }

  function startSignup() {
    rememberSignup({ phone: method === "phone" ? digits : undefined, method });
    router.push(`/start?as=${role}`);
  }

  function pickProfile(s: Student) {
    setWho(s);
    setPinValue("");
    setFirstPin(null);
    setPinError(null);
    setStep("pin");
  }

  function onPin(value: string) {
    if (!who) return;
    const saved = pins[who.id];
    if (saved) {
      if (value === saved) return void enterDemo("student", who);
      setPinError(c.pinWrong);
      haptic("error");
      setTimeout(() => setPinValue(""), 350);
      return;
    }
    if (firstPin === null) {
      setFirstPin(value);
      setPinValue("");
      return;
    }
    if (value === firstPin) {
      setPin(who.id, value);
      haptic("success");
      return void enterDemo("student", who);
    }
    setPinError(c.pinMismatch);
    setFirstPin(null);
    haptic("error");
    setTimeout(() => setPinValue(""), 350);
  }

  const pretty = digits.length === 11 ? `${digits.slice(0, 5)}-${digits.slice(5, 7)} ${digits.slice(7, 9)} ${digits.slice(9)}` : phone;
  const slide = { initial: { opacity: 0, x: 20 }, animate: { opacity: 1, x: 0 }, exit: { opacity: 0, x: -20 } };

  const captcha = puzzle && (
    <form
      className="mt-6 rounded-2xl bg-muted/60 p-4"
      onSubmit={(e) => {
        e.preventDefault();
        checkPuzzle();
      }}
    >
      <p className="font-semibold">{c.captchaTitle}</p>
      <p className="mt-1 text-[13.5px] text-muted-foreground">{c.captchaSub}</p>
      <div className="mt-3 flex items-center gap-3">
        <span aria-live="polite" className="num rounded-xl bg-card px-4 py-2.5 text-xl font-semibold tracking-wide ring-1 ring-border select-none" style={{ fontStyle: "italic", transform: "skewX(-6deg)" }}>
          {fmt.num(puzzle[0])} + {fmt.num(puzzle[1])} =
        </span>
        <Input value={answer} onChange={(e) => setAnswer(e.target.value.replace(/\D/g, "").slice(0, 2))} inputMode="numeric" aria-label={c.captchaTitle} aria-invalid={puzzleWrong} className="num h-12 w-20 text-center text-lg" autoFocus />
      </div>
      {puzzleWrong && <p className="mt-2 text-[13px] text-destructive">{c.captchaWrong}</p>}
      <Button type="submit" size="lg" className="mt-3 w-full" disabled={!answer}>
        {c.captchaSend}
      </Button>
    </form>
  );

  return (
    <AnimatePresence mode="wait">
      {step === "phone" && (
        <motion.div key="phone" {...slide}>
          <h1 className="display-tight text-[2rem] leading-tight font-semibold">{c.signInTitle}</h1>
          <p className="mt-2 text-muted-foreground">{c.signInSub}</p>
          <form
            className="mt-7"
            onSubmit={(e) => {
              e.preventDefault();
              if (valid) {
                setMethod("phone");
                send();
              }
            }}
          >
            <label className="text-sm font-medium" htmlFor="phone">
              {c.phone}
            </label>
            <div className="mt-1.5 flex h-14 items-center rounded-2xl bg-card ring-1 ring-border focus-within:ring-2 focus-within:ring-primary">
              <span className="num border-r px-4 text-[17px] text-muted-foreground">+{fmt.num(880, { useGrouping: false })}</span>
              <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d -]/g, "").slice(0, 14))} inputMode="numeric" autoComplete="tel-national" placeholder="01XXX-XXXXXX" className="num h-full min-w-0 flex-1 bg-transparent px-4 text-[18px] tracking-wide outline-none" />
            </div>
            {phone && !valid && digits.length >= 11 && <p className="mt-1.5 text-[13px] text-destructive">{c.invalid}</p>}
            <label className="mt-4 flex items-center gap-2.5 text-[14.5px]">
              <Checkbox checked={stay} onCheckedChange={(v) => setStay(Boolean(v))} />
              {c.stay}
            </label>
            <label className="mt-3 flex items-start gap-2.5 text-[14.5px]">
              <Checkbox checked={shared} onCheckedChange={(v) => setSharedLocal(Boolean(v))} className="mt-0.5" />
              <span>
                {c.shared}
                <span className="block text-[12.5px] text-muted-foreground">{c.sharedSub}</span>
              </span>
            </label>
            <Button type="submit" size="xl" className="mt-6 w-full" disabled={!valid}>
              {c.continue}
            </Button>
          </form>
          <div className="my-5 flex items-center gap-3 text-[13px] text-muted-foreground">
            <span className="h-px flex-1 bg-border" />
            {c.or}
            <span className="h-px flex-1 bg-border" />
          </div>
          <Button
            variant="outline"
            size="xl"
            className="w-full"
            onClick={() => {
              setMethod("google");
              setStep("role");
            }}
          >
            <svg viewBox="0 0 24 24" className="size-5" aria-hidden>
              <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8z" />
              <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.7c-1 .7-2.2 1.1-3.7 1.1a6.4 6.4 0 0 1-6-4.4H2.3v2.8A11 11 0 0 0 12 23z" />
              <path fill="#FBBC05" d="M6 14.3a6.6 6.6 0 0 1 0-4.2V7.3H2.3a11 11 0 0 0 0 9.8L6 14.3z" />
              <path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.2 1.6l3.1-3.1A11 11 0 0 0 2.3 7.3L6 10.1a6.4 6.4 0 0 1 6-4.7z" />
            </svg>
            {c.google}
          </Button>
          <div className="mt-8 rounded-2xl bg-muted/60 p-4">
            <p className="text-[13px] font-semibold">{c.demo}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {DEMOS.map((d) => (
                <button key={d.key} type="button" onClick={() => setPhone(d.phone)} className="rounded-full bg-card px-3 py-1.5 text-[13px] ring-1 ring-border hover:ring-primary">
                  {c[d.key]}
                </button>
              ))}
            </div>
          </div>
          <p className="mt-6 text-center text-[12px] text-muted-foreground">{c.terms}</p>
        </motion.div>
      )}

      {step === "otp" && (
        <motion.div key="otp" {...slide}>
          <button type="button" onClick={() => { setStep("phone"); setOtp(""); setPuzzle(null); }} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
            <ArrowLeft className="size-4" />
            {c.changeNumber}
          </button>
          <h1 className="display-tight text-[2rem] leading-tight font-semibold">{c.otpTitle}</h1>
          <p className="num mt-2 text-muted-foreground">{fill(c.otpSub, { phone: pretty })}</p>
          <div className="mt-7 flex justify-center">
            <InputOTP maxLength={6} value={otp} onChange={setOtp} onComplete={verify} autoFocus inputMode="numeric" autoComplete="one-time-code" disabled={verifying || entering}>
              <InputOTPGroup className="gap-2">
                {Array.from({ length: 6 }, (_, i) => (
                  <InputOTPSlot key={i} index={i} className="num size-12 rounded-xl border text-xl first:rounded-xl last:rounded-xl sm:size-14" />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>
          <p className="mt-3 text-center text-[13px] text-muted-foreground">{c.demoOtp}</p>
          <div className="mt-6 text-center">
            {verifying || entering ? (
              <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                {c.verifying}
              </span>
            ) : sends >= MAX_SENDS && cooldown <= 0 ? (
              <p className="text-[13.5px] text-marigold-ink">{c.tooMany}</p>
            ) : cooldown > 0 ? (
              <span className="num text-sm text-muted-foreground">{fill(c.resendIn, { t: fmt.clock(cooldown) })}</span>
            ) : !puzzle ? (
              <button type="button" className="text-sm font-semibold text-primary" onClick={send}>
                {c.resend}
              </button>
            ) : null}
          </div>
          {captcha}
        </motion.div>
      )}

      {step === "devices" && (
        <motion.div key="devices" {...slide}>
          <h1 className="display-tight text-[1.9rem] leading-tight font-semibold">{c.devicesTitle}</h1>
          <p className="mt-2 text-muted-foreground">{c.devicesSub}</p>
          <ul className="mt-6 space-y-2">
            {otherDevices.map((d) => (
              <li key={d.id} className="flex items-center gap-3 rounded-2xl bg-card p-3.5 ring-1 ring-border">
                <span className="grid size-10 place-items-center rounded-xl bg-muted">{d.kind === "desktop" ? <Laptop className="size-5" /> : <Smartphone className="size-5" />}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{d.label}</span>
                  <span className="block text-[12.5px] text-muted-foreground" suppressHydrationWarning>
                    {d.browser} · {fill(c.lastSeen, { t: fmt.relative(d.lastActive) })}
                  </span>
                </span>
                <Button
                  variant="destructive"
                  size="lg"
                  className="rounded-xl"
                  disabled={entering}
                  onClick={() => {
                    revoke(d.id);
                    toast.success(fill(c.signedOutOf, { d: d.label }));
                    void enterDemo("student");
                  }}
                >
                  {c.signOutOne}
                </Button>
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      {step === "role" && (
        <motion.div key="role" {...slide}>
          <button type="button" onClick={() => setStep("phone")} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
            <ArrowLeft className="size-4" />
            {c.back}
          </button>
          <h1 className="display-tight text-[2rem] leading-tight font-semibold">{c.roleTitle}</h1>
          <p className="mt-2 text-muted-foreground">{method === "google" ? c.roleSubGoogle : c.roleSub}</p>
          <div className="mt-6 space-y-2.5">
            <Tile on={role === "student"} onClick={() => setRole("student")} art="student" label={c.roleStudent} sub={c.roleStudentSub} />
            <Tile on={role === "guardian"} onClick={() => setRole("guardian")} art="house" label={c.roleGuardian} sub={c.roleGuardianSub} />
            <Tile on={role === "teacher"} onClick={() => setRole("teacher")} art="teacher" label={c.roleTeacher} sub={c.roleTeacherSub} />
          </div>
          <Button size="xl" className="mt-6 w-full" onClick={startSignup}>
            {c.next}
          </Button>
        </motion.div>
      )}

      {step === "profile" && (
        <motion.div key="profile" initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
          <h1 className="display-tight text-center text-[2rem] font-semibold">{c.whoStudying}</h1>
          <div className="mt-8 grid grid-cols-3 gap-4">
            {[ME, SIBLING].map((s) => (
              <button key={s.id} type="button" onClick={() => pickProfile(s)} className="pressable flex flex-col items-center gap-2 rounded-3xl p-3 hover:bg-muted">
                <span className="relative">
                  <UserAvatar seed={s.avatarSeed} name={s.displayName} size="xl" />
                  {pins[s.id] && (
                    <span className="absolute -right-1 -bottom-1 grid size-7 place-items-center rounded-full bg-card ring-2 ring-background" aria-label={c.pinLocked}>
                      <Lock className="size-3.5" />
                    </span>
                  )}
                </span>
                <span className="font-semibold">{s.displayName}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setRole("student");
                rememberSignup({ phone: digits, method: "phone" });
                router.push("/start?as=student");
              }}
              className="pressable flex flex-col items-center gap-2 rounded-3xl p-3 hover:bg-muted"
            >
              <span className="grid size-20 place-items-center rounded-full border-2 border-dashed border-border">
                <Plus className="size-7 text-muted-foreground" />
              </span>
              <span className="text-sm text-muted-foreground">{c.addProfile}</span>
            </button>
          </div>
        </motion.div>
      )}

      {step === "pin" && who && (
        <motion.div key={`pin-${who.id}`} {...slide} className="text-center">
          <button type="button" onClick={() => setStep("profile")} className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
            <ArrowLeft className="size-4" />
            {c.whoStudying}
          </button>
          <UserAvatar seed={who.avatarSeed} name={who.displayName} size="xl" className="mx-auto" />
          <h1 className="display-tight mt-4 text-[1.7rem] font-semibold">{pins[who.id] ? fill(c.pinEnter, { name: who.displayName }) : firstPin === null ? fill(c.pinSet, { name: who.displayName }) : c.pinConfirm}</h1>
          {!pins[who.id] && firstPin === null && <p className="mx-auto mt-2 max-w-xs text-muted-foreground">{c.pinSetSub}</p>}
          <div className="mt-6">
            <PinInput key={firstPin ?? "first"} value={pin} onChange={(v) => { setPinValue(v); setPinError(null); }} onComplete={onPin} invalid={Boolean(pinError)} />
          </div>
          {pinError && <p className="mt-3 text-[13.5px] text-destructive">{pinError}</p>}
          {entering && <Loader2 className="mx-auto mt-4 size-5 animate-spin text-muted-foreground" />}
          {pins[who.id] && (
            <button type="button" className="mt-6 text-[13.5px] font-semibold text-primary" onClick={() => { setResetFor(who); setStep("otp"); setOtp(""); }}>
              {c.pinForgot}
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
