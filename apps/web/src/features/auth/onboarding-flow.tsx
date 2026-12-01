"use client";

import { motion } from "motion/react";
import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ChevronRight, Loader2, Search } from "lucide-react";
import { MIN_ANSWER_MS, XP_BY_DIFFICULTY, type ClassLevel, type ExamGoal, type Group, type MasteryLevel, type Question, type Version } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Emoji3D } from "@/components/media/emoji-3d";
import { UserAvatar } from "@/components/media/user-avatar";
import { Segmented } from "@/components/shared/segmented";
import { MathText } from "@/components/shared/math-text";
import { Pill } from "@/components/shared/pill";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { classLabel, GOAL_LABEL, GROUP_LABEL, VERSION_LABEL } from "@/lib/labels";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { beginNewAccount, finishNewAccount, pendingSignup } from "@/lib/account-switch";
import { goalsFor, optionalChoices } from "@/lib/study-options";
import { packPlacement, type AppSession, type GuardianContact } from "@/lib/session";
import { CHILD_SAFE_PRIVACY } from "@/stores/account-store";
import { useProgress } from "@/stores/progress-store";
import { subjectById } from "@/data/subjects";
import { chapterById } from "@/data/syllabus";
import { DISTRICTS, ME, SCHOOLS } from "@/data/people";
import { REFERRAL } from "@/data/billing";
import { QuestionView } from "@/features/question/question-view";
import { placementQuiz, placementSubjects, warmupSet, type PlacementSubject } from "./onboarding-actions";
import { DoneNote, AvatarPicker, Field, StepShell, StepTitle, Tile } from "./onboarding-parts";
import { authCopy } from "./copy";

type StepId = "about" | "class" | "group" | "version" | "subject" | "goal" | "school" | "consent" | "referral" | "placement" | "warmup" | "ready";

const GROUP_ART: Record<Group, string> = { science: "microscope", business: "bar-chart", humanities: "scroll", general: "books" };
const GOALS_FOR = goalsFor;
const GOAL_ART: Record<ExamGoal, string> = { ssc: "graduation-cap", hsc: "graduation-cap", term: "memo", "scholarship-5": "sports-medal", "scholarship-8": "sports-medal" };

/** Invite codes the prototype knows: the demo student's own code. */
const INVITERS: Record<string, string> = { [REFERRAL.code]: ME.displayName };

const BD_PHONE = /^01[3-9]\d{8}$/;
const SUBJECT_ART: Record<string, string> = {
  physics: "atom-symbol", chemistry: "test-tube", biology: "dna", math: "abacus", "higher-math": "triangular-ruler", ict: "laptop", bangla: "closed-book", "bangla-1": "closed-book", "bangla-2": "writing-hand",
  english: "blue-book", "english-1": "blue-book", "english-2": "speech-balloon", bgs: "globe-showing-asia-australia", science: "microscope", islam: "crescent-moon", accounting: "ledger", business: "briefcase",
  finance: "bank", geography: "world-map", economics: "chart-increasing", civics: "handshake", history: "scroll",
};

interface SubjectResult {
  right: number;
  total: number;
  levels: Record<string, MasteryLevel>;
}
interface WarmAnswer {
  q: Question;
  choice: number;
  ms: number;
}

/** ONB-01…06, SYL-05, PRV-01, REF-02 and PLA-04: everything a new student sets up before the first screen. */
export function OnboardingFlow() {
  const c = useCopy(authCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const router = useRouter();
  const [busy, startBusy] = useTransition();

  // About
  const [name, setName] = useState("");
  const [seed, setSeed] = useState("");
  const [avatarPage, setAvatarPage] = useState(0);
  // Class, group, version, 4th subject
  const [cls, setCls] = useState<ClassLevel | null>(null);
  const [group, setGroup] = useState<Group>("science");
  const [version, setVersion] = useState<Version>("bn");
  const [optional, setOptional] = useState<string | undefined>(undefined);
  // Goal
  const [goal, setGoal] = useState<ExamGoal | null>(null);
  const [examDate, setExamDate] = useState("");
  // School
  const [districtId, setDistrictId] = useState("");
  const [schoolId, setSchoolId] = useState<string | undefined>(undefined);
  const [schoolQuery, setSchoolQuery] = useState("");
  // Consent
  const [guardianPhone, setGuardianPhone] = useState("");
  const [relation, setRelation] = useState<GuardianContact["relation"]>("mother");
  const [consent, setConsent] = useState<AppSession["consent"]>(undefined);
  const [contact, setContact] = useState<GuardianContact | undefined>(undefined);
  const [waiting, setWaiting] = useState(false);
  const [adult, setAdult] = useState<boolean | null>(null);
  // Referral
  const [code, setCode] = useState("");
  const [referrer, setReferrer] = useState<{ code: string; name: string } | null>(null);
  const [codeError, setCodeError] = useState(false);
  // Placement
  const [subjects, setSubjects] = useState<PlacementSubject[] | null>(null);
  const [active, setActive] = useState<{ subjectId: string; questions: Question[]; answers: number[] } | null>(null);
  const [results, setResults] = useState<Record<string, SubjectResult>>({});
  // Warm-up
  const [warm, setWarm] = useState<{ chapterId: string; questions: Question[] } | null>(null);
  const [warmIndex, setWarmIndex] = useState(0);
  const [warmAnswers, setWarmAnswers] = useState<WarmAnswer[]>([]);
  const shownAt = useRef(0);

  const [step, setStep] = useState<StepId>("about");
  const choices = optionalChoices(cls, group);
  const minor = !cls || cls < 11;
  const needsGuardian = minor || adult === false;

  const steps: StepId[] = useMemo(
    () => ["about", "class", ...(cls && cls >= 9 ? (["group"] as StepId[]) : []), "version", ...(choices.length ? (["subject"] as StepId[]) : []), "goal", "school", "consent", "referral", "placement", "warmup", "ready"],
    [cls, choices.length],
  );
  const i = steps.indexOf(step);
  const next = () => setStep(steps[Math.min(steps.length - 1, i + 1)]);
  const back = () => {
    if (step === "placement" && active) return setActive(null);
    setStep(steps[Math.max(0, i - 1)]);
  };

  // Seed the avatar from the name once the student starts typing.
  const firstSeed = `${(name.trim() || "student").replace(/\s+/g, "-")}-1`;
  const avatar = seed || firstSeed;

  // Guardian answers the consent SMS (simulated).
  useEffect(() => {
    if (!waiting) return;
    const id = setTimeout(() => {
      setWaiting(false);
      setConsent("given");
      setContact((ct) => (ct ? { ...ct, givenAt: new Date().toISOString() } : ct));
      haptic("success");
    }, 2400);
    return () => clearTimeout(id);
  }, [waiting]);

  const levels = useMemo(() => Object.assign({}, ...Object.values(results).map((r) => r.levels)) as Record<string, MasteryLevel>, [results]);
  const placedChapters = Object.values(levels).filter((l) => l !== "not-started").length;

  // Load what the placement and warm-up steps need when the student reaches them.
  useEffect(() => {
    if (step === "placement" && cls && !subjects) {
      startBusy(async () => setSubjects(await placementSubjects(cls, group, version, optional)));
    }
    if (step === "warmup" && cls && !warm) {
      startBusy(async () => {
        const set = await warmupSet(cls, group, version, levels);
        setWarm(set);
        setWarmIndex(0);
        setWarmAnswers([]);
        shownAt.current = Date.now();
      });
    }
  }, [step, cls, group, version, optional, subjects, warm, levels]);

  /** A changed class, group or version means a different bank, so placement and warm-up start over. */
  function rebank(nextCls: ClassLevel | null, nextGroup: Group) {
    setSubjects(null);
    setResults({});
    setWarm(null);
    setOptional((o) => (o && optionalChoices(nextCls, nextGroup).includes(o) ? o : undefined));
  }

  function startSubject(subjectId: string) {
    startBusy(async () => {
      const questions = await placementQuiz(subjectId, version);
      setActive({ subjectId, questions, answers: [] });
    });
  }

  function endSubject(a: { subjectId: string; questions: Question[]; answers: number[] }) {
    const byChapter: Record<string, [number, number]> = {};
    a.answers.forEach((choice, k) => {
      const q = a.questions[k];
      const cur = byChapter[q.chapterId] ?? [0, 0];
      byChapter[q.chapterId] = [cur[0] + (choice === q.answer ? 1 : 0), cur[1] + 1];
    });
    const lv: Record<string, MasteryLevel> = {};
    for (const [chapterId, [right, total]] of Object.entries(byChapter)) {
      const ratio = right / total;
      lv[chapterId] = ratio === 1 ? (total >= 2 ? "proficient" : "familiar") : ratio >= 0.5 ? "familiar" : "attempted";
    }
    const right = a.answers.filter((choice, k) => choice === a.questions[k].answer).length;
    if (a.answers.length) setResults((r) => ({ ...r, [a.subjectId]: { right, total: a.answers.length, levels: lv } }));
    setActive(null);
  }

  function checkCode() {
    const key = code.trim().toUpperCase();
    const who = INVITERS[key];
    if (who) {
      setReferrer({ code: key, name: who });
      setCodeError(false);
      haptic("success");
    } else {
      setReferrer(null);
      setCodeError(true);
      haptic("error");
    }
  }

  const warmDone = warm !== null && warm.questions.length > 0 && warmIndex >= warm.questions.length;
  const warmRight = warmAnswers.filter((a) => a.choice === a.q.answer).length;
  const warmXp = warmAnswers.reduce((sum, a) => sum + (a.choice === a.q.answer && a.ms >= MIN_ANSWER_MS ? XP_BY_DIFFICULTY[a.q.difficulty] : 0), 0) + 20;
  const trialDays = referrer ? 14 : 7;
  const [startedAt] = useState(() => Date.now());
  const trialEnd = new Date(startedAt + trialDays * 86_400_000).toISOString();

  function finish() {
    if (!cls || !goal) return;
    startBusy(async () => {
      // The history starts now: replay the warm-up into a clean slate so the first XP and streak day are real.
      beginNewAccount();
      const progress = useProgress.getState();
      for (const a of warmAnswers) progress.recordAnswer(a.q, a.choice, a.ms, "warmup");
      if (warmAnswers.length) progress.finishSet({ kind: "warmup", total: warmAnswers.length, correct: warmRight, ms: warmAnswers.reduce((s, a) => s + a.ms, 0), difficulty: "easy" });
      progress.earnBadge("first-win", 20, "First Win");
      const pending = pendingSignup();
      const session: AppSession = {
        v: 1,
        role: "student",
        kind: "new",
        createdAt: new Date().toISOString(),
        phone: pending?.phone,
        student: {
          displayName: name.trim(),
          avatarSeed: avatar,
          classLevel: cls,
          group: cls >= 9 ? group : "general",
          version,
          goal,
          examDate: examDate ? new Date(`${examDate}T09:00:00+06:00`).toISOString() : undefined,
          optionalSubjectId: optional,
          schoolId,
          districtId: districtId || undefined,
        },
        consent: needsGuardian ? (consent ?? "pending") : "adult",
        guardianContact: needsGuardian ? contact : undefined,
        placement: packPlacement(levels),
        referredBy: referrer?.code,
      };
      await finishNewAccount(session, { plan: "plus", trialEndsAt: trialEnd, planExpiresAt: trialEnd, privacy: CHILD_SAFE_PRIVACY });
      router.replace("/today");
    });
  }

  const district = DISTRICTS.find((d) => d.id === districtId);
  const schoolList = SCHOOLS.filter((s) => (!district || s.district.en === district.name.en) && (!schoolQuery || `${s.name.bn} ${s.name.en}`.toLowerCase().includes(schoolQuery.toLowerCase())));

  /* ---------------- Footer per step ---------------- */
  let footer: React.ReactNode;
  if (step === "consent" && needsGuardian && consent === undefined) {
    footer = waiting ? (
      <Button size="xl" variant="ghost" className="w-full" onClick={() => { setWaiting(false); setConsent("pending"); next(); }}>
        {c.consentLater}
      </Button>
    ) : (
      <Button
        size="xl"
        className="w-full"
        disabled={!BD_PHONE.test(guardianPhone)}
        onClick={() => {
          setContact({ phone: guardianPhone, relation, requestedAt: new Date().toISOString() });
          setWaiting(true);
        }}
      >
        {c.sendConsent}
      </Button>
    );
  } else if (step === "placement" && active) {
    footer = (
      <Button size="xl" variant="ghost" className="w-full" onClick={() => endSubject(active)}>
        {c.placementStop}
      </Button>
    );
  } else if (step === "warmup") {
    const q = warm?.questions[warmIndex];
    const answered = q && warmAnswers[warmIndex];
    footer = warmDone ? (
      <Button size="xl" className="w-full" onClick={next}>
        {c.next}
      </Button>
    ) : (
      <Button
        size="xl"
        className="w-full"
        disabled={!answered}
        onClick={() => {
          setWarmIndex((k) => k + 1);
          shownAt.current = Date.now();
        }}
      >
        {c.next}
      </Button>
    );
  } else if (step === "ready") {
    footer = (
      <Button size="xl" className="w-full" disabled={busy} onClick={finish}>
        {busy && <Loader2 className="animate-spin" />}
        {c.go}
      </Button>
    );
  } else {
    const skippable = step === "school" || step === "referral" || step === "placement";
    const blocked = (step === "about" && name.trim().length < 2) || (step === "class" && !cls) || (step === "subject" && !optional) || (step === "goal" && !goal) || (step === "consent" && adult === null && !minor);
    const empty = (step === "school" && !districtId && !schoolId) || (step === "referral" && !referrer) || (step === "placement" && placedChapters === 0);
    footer = (
      <Button size="xl" variant={skippable && empty ? "ghost" : "default"} className="w-full" disabled={blocked || busy} onClick={next}>
        {skippable && empty ? c.skip : c.next}
      </Button>
    );
  }

  return (
    <StepShell stepKey={active ? `quiz-${active.subjectId}` : step} index={i} total={steps.length} onBack={i > 0 && step !== "ready" ? back : undefined} backLabel={c.back} stepLabel={c.step} footer={footer}>
      {step === "about" && (
        <>
          <StepTitle title={c.aboutTitle} sub={c.aboutSub} />
          <div className="mt-6 space-y-6">
            <Field label={c.nameLabel} htmlFor="display-name">
              <div className="flex items-center gap-3">
                <UserAvatar seed={avatar} name={name} size="lg" />
                <Input id="display-name" value={name} onChange={(e) => setName(e.target.value.slice(0, 24))} placeholder={c.namePlaceholder} autoComplete="nickname" className="h-12 text-base" />
              </div>
            </Field>
            <AvatarPicker name={name} value={avatar} onChange={setSeed} page={avatarPage} onMore={() => setAvatarPage((p) => p + 1)} label={c.avatarLabel} moreLabel={c.moreAvatars} />
          </div>
        </>
      )}

      {step === "class" && (
        <>
          <StepTitle title={c.classTitle} />
          <div className="mt-6 grid grid-cols-4 gap-2.5">
            {([5, 6, 7, 8, 9, 10, 11, 12] as ClassLevel[]).map((n) => (
              <button key={n} type="button" aria-pressed={cls === n} onClick={() => { setCls(n); setGoal(null); rebank(n, group); haptic("tap"); }} className={cn("pressable flex aspect-square flex-col items-center justify-center rounded-2xl ring-1", cls === n ? "bg-primary text-primary-foreground ring-primary" : "bg-card ring-border hover:ring-foreground/25")}>
                <span className="num display-tight text-[1.8rem] leading-none font-semibold">{fmt.num(n)}</span>
                <span className="mt-1 text-[11px] opacity-75">{n >= 11 ? "HSC" : n >= 9 ? "SSC" : bi({ bn: "শ্রেণি", en: "Class" })}</span>
              </button>
            ))}
          </div>
          {cls && <p className="mt-4 text-center text-muted-foreground">{bi(classLabel(cls))}</p>}
        </>
      )}

      {step === "group" && (
        <>
          <StepTitle title={c.groupTitle} />
          <div className="mt-6 space-y-2.5">
            {(["science", "business", "humanities"] as Group[]).map((g) => (
              <Tile key={g} on={group === g} onClick={() => { setGroup(g); rebank(cls, g); }} art={GROUP_ART[g]} label={bi(GROUP_LABEL[g])} />
            ))}
          </div>
        </>
      )}

      {step === "version" && (
        <>
          <StepTitle title={c.versionTitle} sub={c.versionSub} />
          <div className="mt-6 space-y-2.5">
            <Tile on={version === "bn"} onClick={() => { setVersion("bn"); rebank(cls, group); }} art="green-book" label={bi(VERSION_LABEL.bn)} sub="বাংলা মাধ্যম" />
            <Tile on={version === "en"} onClick={() => { setVersion("en"); rebank(cls, group); }} art="blue-book" label={bi(VERSION_LABEL.en)} sub="English medium (NCTB)" />
          </div>
        </>
      )}

      {step === "subject" && (
        <>
          <StepTitle title={c.subjectTitle} sub={c.subjectSub} />
          <div className="mt-6 space-y-2.5">
            {choices.map((id) => {
              const s = subjectById.get(id);
              return s ? <Tile key={id} on={optional === id} onClick={() => setOptional(id)} art={SUBJECT_ART[s.slug] ?? "books"} label={bi(s.name)} /> : null;
            })}
          </div>
        </>
      )}

      {step === "goal" && cls && (
        <>
          <StepTitle title={c.goalTitle} sub={c.goalSub} />
          <div className="mt-6 space-y-2.5">
            {GOALS_FOR(cls).map((g) => (
              <Tile key={g} on={goal === g} onClick={() => setGoal(g)} art={GOAL_ART[g]} label={bi(GOAL_LABEL[g])} />
            ))}
          </div>
          {goal && (
            <div className="mt-6">
              <Field label={c.examDate} hint={c.examDateSub} htmlFor="exam-date">
                <Input id="exam-date" type="date" value={examDate} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setExamDate(e.target.value)} className="num h-12 text-base" />
              </Field>
            </div>
          )}
        </>
      )}

      {step === "school" && (
        <>
          <StepTitle title={c.schoolTitle} sub={c.schoolSub} />
          <div className="mt-6 space-y-5">
            <Field label={c.district} htmlFor="district">
              <select
                id="district"
                value={districtId}
                onChange={(e) => {
                  setDistrictId(e.target.value);
                  setSchoolId(undefined);
                }}
                className="h-12 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="">{c.pickDistrict}</option>
                {Array.from(new Set(DISTRICTS.map((d) => d.division.en))).map((div) => (
                  <optgroup key={div} label={bi(DISTRICTS.find((d) => d.division.en === div)!.division)}>
                    {DISTRICTS.filter((d) => d.division.en === div).map((d) => (
                      <option key={d.id} value={d.id}>
                        {bi(d.name)}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </Field>
            <Field label={c.school} hint={c.noSchool} htmlFor="school-search">
              <div className="relative">
                <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="school-search" value={schoolQuery} onChange={(e) => setSchoolQuery(e.target.value)} placeholder={c.schoolSearch} className="h-12 pl-9 text-base" />
              </div>
              {schoolList.length > 0 && (
                <ul className="mt-2 max-h-64 overflow-y-auto rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
                  {schoolList.map((s) => (
                    <li key={s.id}>
                      <button type="button" aria-pressed={schoolId === s.id} onClick={() => setSchoolId(schoolId === s.id ? undefined : s.id)} className={cn("flex w-full items-center gap-3 px-3.5 py-2.5 text-left", schoolId === s.id && "bg-brand-soft")}>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[15px] font-medium">{bi(s.name)}</span>
                          <span className="block text-[12.5px] text-muted-foreground">{bi(s.district)}</span>
                        </span>
                        {schoolId === s.id && <Check className="size-4 shrink-0 text-primary" />}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Field>
          </div>
        </>
      )}

      {step === "consent" && (
        <>
          <Emoji3D name="house" size={64} />
          <div className="mt-3">
            <StepTitle title={c.consentTitle} sub={c.consentSub} />
          </div>
          {!minor && (
            <div className="mt-6 space-y-2.5">
              <Tile on={adult === true} onClick={() => { setAdult(true); setConsent("adult"); }} art="identification-card" label={c.over18} />
              <Tile on={adult === false} onClick={() => { setAdult(false); setConsent(undefined); }} art="house" label={c.under18} />
            </div>
          )}
          {needsGuardian &&
            (consent === "given" ? (
              <DoneNote>
                <p>{c.consentGiven}</p>
              </DoneNote>
            ) : consent === "pending" ? (
              <DoneNote>
                <p>{c.consentPendingNote}</p>
              </DoneNote>
            ) : (
              <div className="mt-6 space-y-4">
                <div>
                  <p className="mb-2 text-sm font-medium">{c.relation}</p>
                  <Segmented value={relation} onChange={setRelation} options={[{ value: "mother", label: c.mother }, { value: "father", label: c.father }, { value: "other", label: c.other }]} />
                </div>
                <Field label={c.guardianPhone} htmlFor="guardian-phone" error={guardianPhone.length === 11 && !BD_PHONE.test(guardianPhone) ? c.invalid : undefined}>
                  <Input id="guardian-phone" value={guardianPhone} onChange={(e) => setGuardianPhone(e.target.value.replace(/\D/g, "").slice(0, 11))} inputMode="tel" autoComplete="off" placeholder="01XXXXXXXXX" className="num h-12 text-base" disabled={waiting} />
                </Field>
                {waiting && (
                  <p className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="size-4 animate-spin" />
                    {c.waitingConsent}
                  </p>
                )}
              </div>
            ))}
          <p className="mt-4 text-[13px] text-muted-foreground">{c.consentWhat}</p>
        </>
      )}

      {step === "referral" && (
        <>
          <Emoji3D name="wrapped-gift" size={64} />
          <div className="mt-3">
            <StepTitle title={c.referralTitle} sub={c.referralSub} />
          </div>
          <form
            className="mt-6 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (code.trim()) checkCode();
            }}
          >
            <Input value={code} onChange={(e) => { setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12)); setCodeError(false); }} placeholder={c.referralCode} aria-label={c.referralCode} aria-invalid={codeError} className="num h-12 flex-1 text-base tracking-wider uppercase" autoCapitalize="characters" />
            <Button type="submit" size="xl" variant="secondary" disabled={!code.trim()}>
              {c.referralApply}
            </Button>
          </form>
          {codeError && <p className="mt-2 text-[13px] text-destructive">{c.referralBad}</p>}
          {referrer && (
            <DoneNote>
              <p>{fill(c.referralOk, { name: referrer.name })}</p>
            </DoneNote>
          )}
          <p className="mt-4 text-[13px] text-muted-foreground">{c.referralDemo}</p>
        </>
      )}

      {step === "placement" &&
        (active ? (
          <PlacementQuiz
            key={active.subjectId}
            subjectName={bi(subjectById.get(active.subjectId)?.name)}
            questions={active.questions}
            label={c.placementQ}
            onAnswer={(choice) => {
              const answers = [...active.answers, choice];
              const nextActive = { ...active, answers };
              if (answers.length >= active.questions.length) setTimeout(() => endSubject(nextActive), 320);
              else setActive(nextActive);
            }}
          />
        ) : (
          <>
            <StepTitle title={c.placementTitle} sub={c.placementSub} />
            {!subjects ? (
              <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" />
                {c.placementLoading}
              </p>
            ) : (
              <ul className="mt-6 space-y-2">
                {subjects.map((s) => {
                  const subject = subjectById.get(s.id);
                  const r = results[s.id];
                  return (
                    <li key={s.id}>
                      <button type="button" disabled={busy} onClick={() => startSubject(s.id)} className="pressable flex w-full items-center gap-3 rounded-2xl bg-card p-3.5 text-left ring-1 ring-border hover:ring-foreground/25">
                        <Emoji3D name={SUBJECT_ART[subject?.slug ?? ""] ?? "books"} size={36} />
                        <span className="min-w-0 flex-1">
                          <span className="block font-semibold">{bi(subject?.name)}</span>
                          <span className="block text-[13px] text-muted-foreground">{fill(c.questionsN, { n: fmt.num(s.available) })}</span>
                        </span>
                        {r ? <Pill tone={r.right / r.total >= 0.5 ? "brand" : "marigold"}>{fill(c.placementRight, { n: fmt.num(r.right), t: fmt.num(r.total) })}</Pill> : <ChevronRight className="size-5 text-muted-foreground" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
            <p className="mt-4 text-[13px] text-muted-foreground">{placedChapters > 0 ? fill(c.placementSet, { n: fmt.num(placedChapters) }) : c.placementNone}</p>
          </>
        ))}

      {step === "warmup" &&
        (!warm ? (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            {c.placementLoading}
          </p>
        ) : warmDone ? (
          <div className="text-center">
            <motion.div initial={{ scale: 0.3, rotate: -15 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 240, damping: 12 }}>
              <Emoji3D name="party-popper" size={110} className="mx-auto" priority />
            </motion.div>
            <h1 className="display-tight mt-3 text-[2rem] font-semibold">{fill(c.warmupResult, { n: fmt.num(warmRight) })}</h1>
            <p className="mx-auto mt-2 max-w-sm text-muted-foreground">{warmRight === warm.questions.length ? fill(c.warmupBody, { xp: fmt.num(warmXp) }) : `${fill(c.warmupBody, { xp: fmt.num(warmXp) })} ${c.warmupMissBody}`}</p>
            <div className="mx-auto mt-5 flex max-w-xs items-center gap-3 rounded-2xl bg-marigold-soft p-3 text-left text-marigold-ink">
              <Emoji3D name="party-popper" size={40} />
              <span className="font-semibold">{bi({ bn: "প্রথম জয়", en: "First Win" })}</span>
            </div>
          </div>
        ) : (
          <>
            <StepTitle title={c.warmupTitle} sub={fill(c.warmupSub, { chapter: bi(chapterById.get(warm.chapterId)?.name) })} />
            {warm.questions[warmIndex] && (
              <WarmupQuestion
                key={warm.questions[warmIndex].id}
                question={warm.questions[warmIndex]}
                number={warmIndex + 1}
                total={warm.questions.length}
                label={c.placementQ}
                answer={warmAnswers[warmIndex]?.choice ?? null}
                onAnswer={(choice) => {
                  const q = warm.questions[warmIndex];
                  setWarmAnswers((a) => [...a, { q, choice, ms: Date.now() - shownAt.current }]);
                  haptic(choice === q.answer ? "success" : "error");
                }}
              />
            )}
          </>
        ))}

      {step === "ready" && cls && goal && (
        <>
          <Emoji3D name="rocket" size={64} />
          <div className="mt-3">
            <StepTitle title={fill(c.trialTitle, { n: fmt.num(trialDays) })} sub={fill(c.trialSub, { date: fmt.date(trialEnd, { day: "numeric", month: "long" }) })} />
          </div>
          {referrer && <p className="mt-2 text-[13.5px] font-medium text-primary">{c.trialRef}</p>}
          <div className="mt-6 rounded-3xl bg-card p-4 ring-1 ring-border">
            <div className="flex items-center gap-3">
              <UserAvatar seed={avatar} name={name} size="lg" />
              <div className="min-w-0">
                <p className="text-lg font-semibold">{name.trim()}</p>
                <p className="text-[13.5px] text-muted-foreground">
                  {[bi(classLabel(cls)), cls >= 9 ? bi(GROUP_LABEL[group]) : null, bi(VERSION_LABEL[version])].filter(Boolean).join(" · ")}
                </p>
              </div>
            </div>
            <ul className="mt-4 space-y-2 border-t pt-3 text-[14px]">
              <li className="flex justify-between gap-3">
                <span className="text-muted-foreground">{c.goalTitle}</span>
                <span className="text-right font-medium">
                  {bi(GOAL_LABEL[goal])}
                  {examDate && <span className="block text-[12.5px] font-normal text-muted-foreground">{fill(c.examOn, { date: fmt.date(examDate, { day: "numeric", month: "long", year: "numeric" }) })}</span>}
                </span>
              </li>
              {optional && (
                <li className="flex justify-between gap-3">
                  <span className="text-muted-foreground">{c.subjectTitle}</span>
                  <span className="text-right font-medium">{bi(subjectById.get(optional)?.name)}</span>
                </li>
              )}
              {(district || schoolId) && (
                <li className="flex justify-between gap-3">
                  <span className="text-muted-foreground">{c.schoolTitle}</span>
                  <span className="text-right font-medium">{[schoolId ? bi(SCHOOLS.find((s) => s.id === schoolId)?.name) : null, district ? bi(district.name) : null].filter(Boolean).join(", ")}</span>
                </li>
              )}
              <li className="flex justify-between gap-3">
                <span className="text-muted-foreground">{c.consentTitle}</span>
                <span className="text-right font-medium">{!needsGuardian ? c.summaryAdult : consent === "given" ? c.summaryConsentGiven : c.summaryConsentPending}</span>
              </li>
              {placedChapters > 0 && (
                <li className="flex justify-between gap-3">
                  <span className="text-muted-foreground">{c.placementTitle}</span>
                  <span className="text-right font-medium">{fill(c.placementSet, { n: fmt.num(placedChapters) })}</span>
                </li>
              )}
            </ul>
          </div>
        </>
      )}
    </StepShell>
  );
}

/** One placement question at a time. No right or wrong is shown: this only sets where to start. */
function PlacementQuiz({ subjectName, questions, label, onAnswer }: { subjectName: string; questions: Question[]; label: string; onAnswer: (choice: number) => void }) {
  const { fmt } = usePrefs();
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const q = questions[index];
  if (!q) return null;
  return (
    <>
      <p className="text-sm font-semibold text-primary">{subjectName}</p>
      <p className="num mt-1 text-[13px] text-muted-foreground">{fill(label, { i: fmt.num(index + 1), n: fmt.num(questions.length) })}</p>
      <div className="mt-4 rounded-3xl bg-paper p-4 ring-1 ring-paper-line">
        <QuestionView
          key={q.id}
          question={q}
          number={index + 1}
          choice={choice}
          revealed={false}
          showMeta={false}
          disabled={choice !== null}
          onChoose={(o) => {
            setChoice(o);
            haptic("tap");
            onAnswer(o);
            setTimeout(() => {
              setIndex((k) => k + 1);
              setChoice(null);
            }, 300);
          }}
        />
      </div>
    </>
  );
}

/** A warm-up question shows the answer and the explanation straight away. */
function WarmupQuestion({ question, number, total, label, answer, onAnswer }: { question: Question; number: number; total: number; label: string; answer: number | null; onAnswer: (choice: number) => void }) {
  const { fmt } = usePrefs();
  return (
    <>
      <p className="num mt-4 text-[13px] text-muted-foreground">{fill(label, { i: fmt.num(number), n: fmt.num(total) })}</p>
      <div className="mt-2 rounded-3xl bg-paper p-4 ring-1 ring-paper-line">
        <QuestionView question={question} number={number} choice={answer} revealed={answer !== null} showMeta={false} disabled={answer !== null} onChoose={onAnswer} />
        {answer !== null && <MathText text={question.explanation} as="div" className="mt-3 font-paper text-[15px] leading-relaxed text-foreground/80" />}
      </div>
    </>
  );
}
