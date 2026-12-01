"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, ImagePlus, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Emoji3D } from "@/components/media/emoji-3d";
import { UserAvatar } from "@/components/media/user-avatar";
import { Segmented } from "@/components/shared/segmented";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { classLabel } from "@/lib/labels";
import { haptic } from "@/lib/haptics";
import { finishNewAccount, pendingSignup } from "@/lib/account-switch";
import { linkCodeFor, type AppSession, type SessionOrg } from "@/lib/session";
import { DISTRICTS, ME, SIBLING } from "@/data/people";
import { DoneNote, Field, StepShell, StepTitle, Tile } from "./onboarding-parts";
import { authCopy } from "./copy";

const prettyPhone = (p?: string) => (p && p.length === 11 ? `${p.slice(0, 5)}-${p.slice(5, 7)} ${p.slice(7, 9)} ${p.slice(9)}` : p ?? "");

/** Students a guardian can link in the prototype: the demo family. */
const LINKABLE = [ME, SIBLING];

/** PAR-01: a guardian signs up with their own number and links each child by the code on the child's profile. */
export function GuardianOnboarding() {
  const c = useCopy(authCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const router = useRouter();
  const [busy, start] = useTransition();
  const [step, setStep] = useState<"about" | "link">("about");
  const [name, setName] = useState("");
  const [relation, setRelation] = useState<"mother" | "father" | "other">("mother");
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [linked, setLinked] = useState<string[]>([]);

  function link() {
    const child = LINKABLE.find((s) => linkCodeFor(s.id) === code);
    if (!child) {
      setError(c.gBadCode);
      haptic("error");
      return;
    }
    if (linked.includes(child.id)) {
      setError(fill(c.gAlready, { name: child.displayName }));
      return;
    }
    setLinked((l) => [...l, child.id]);
    setCode("");
    setError(null);
    haptic("success");
  }

  function finish() {
    start(async () => {
      const session: AppSession = {
        v: 1,
        role: "guardian",
        kind: "new",
        createdAt: new Date().toISOString(),
        phone: pendingSignup()?.phone,
        guardianName: name.trim(),
        childIds: linked,
      };
      await finishNewAccount(session);
      router.replace("/parent");
    });
  }

  const steps = ["about", "link"] as const;
  const i = steps.indexOf(step);
  return (
    <StepShell
      stepKey={step}
      index={i}
      total={steps.length}
      onBack={i > 0 ? () => setStep("about") : undefined}
      backLabel={c.back}
      stepLabel={c.step}
      footer={
        step === "about" ? (
          <Button size="xl" className="w-full" disabled={name.trim().length < 2} onClick={() => setStep("link")}>
            {c.next}
          </Button>
        ) : (
          <Button size="xl" variant={linked.length ? "default" : "ghost"} className="w-full" disabled={busy} onClick={finish}>
            {busy && <Loader2 className="animate-spin" />}
            {linked.length ? c.gOpen : c.gSkip}
          </Button>
        )
      }
    >
      {step === "about" ? (
        <>
          <Emoji3D name="house" size={64} />
          <div className="mt-3">
            <StepTitle title={c.gTitle} sub={c.gSub} />
          </div>
          <div className="mt-6 space-y-5">
            <Field label={c.gName} htmlFor="guardian-name">
              <Input id="guardian-name" value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} placeholder={c.gNamePlaceholder} autoComplete="name" className="h-12 text-base" />
            </Field>
            <div>
              <p className="mb-2 text-sm font-medium">{c.relation}</p>
              <Segmented value={relation} onChange={setRelation} options={[{ value: "mother", label: c.mother }, { value: "father", label: c.father }, { value: "other", label: c.other }]} />
            </div>
          </div>
        </>
      ) : (
        <>
          <StepTitle title={c.gLinkTitle} sub={c.gLinkSub} />
          <form
            className="mt-6 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (code.length === 6) link();
            }}
          >
            <Input value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setError(null); }} inputMode="numeric" placeholder="000000" aria-label={c.gCode} aria-invalid={Boolean(error)} className="num h-12 flex-1 text-lg tracking-[0.3em]" />
            <Button type="submit" size="xl" variant="secondary" disabled={code.length !== 6}>
              {c.gLink}
            </Button>
          </form>
          {error && <p className="mt-2 text-[13px] text-destructive">{error}</p>}
          {linked.length > 0 && (
            <ul className="mt-4 space-y-2">
              {linked.map((id) => {
                const s = LINKABLE.find((x) => x.id === id)!;
                return (
                  <li key={id} className="flex items-center gap-3 rounded-2xl bg-brand-soft p-3 text-brand-ink">
                    <UserAvatar seed={s.avatarSeed} name={s.displayName} size="md" />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{fill(c.gLinked, { name: s.displayName })}</span>
                      <span className="block text-[13px] opacity-80">{bi(classLabel(s.classLevel))}</span>
                    </span>
                    <button type="button" aria-label={c.back} onClick={() => setLinked((l) => l.filter((x) => x !== id))} className="grid size-8 place-items-center rounded-lg hover:bg-background/40">
                      <X className="size-4" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="num mt-5 text-[13px] text-muted-foreground">{fill(c.gDemo, { a: fmt.num(Number(linkCodeFor(ME.id)), { useGrouping: false }), b: fmt.num(Number(linkCodeFor(SIBLING.id)), { useGrouping: false }) })}</p>
          <p className="mt-2 text-[13px] text-muted-foreground">{c.gFamily}</p>
        </>
      )}
    </StepShell>
  );
}

/** INS-01: a coaching centre or school signs up, its phone is already verified by the code, and it gives a licence number to check. */
export function InstitutionOnboarding() {
  const c = useCopy(authCopy);
  const bi = useBi();
  const router = useRouter();
  const [busy, start] = useTransition();
  const [step, setStep] = useState<"about" | "verify" | "ready">("about");
  const [owner, setOwner] = useState("");
  const [orgName, setOrgName] = useState("");
  const [kind, setKind] = useState<SessionOrg["kind"]>("coaching");
  const [area, setArea] = useState("");
  const [districtId, setDistrictId] = useState("dhaka");
  const [licence, setLicence] = useState("");
  const [file, setFile] = useState<string | null>(null);
  const phone = typeof window === "undefined" ? undefined : pendingSignup()?.phone;

  const licenceOk = kind === "school" ? /^\d{6}$/.test(licence) : licence.trim().length >= 5;

  function create() {
    start(async () => {
      const slug = orgName.trim().toLowerCase().replace(/[^a-z0-9ঀ-৿]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "org";
      const session: AppSession = {
        v: 1,
        role: "teacher",
        kind: "new",
        createdAt: new Date().toISOString(),
        phone,
        org: { id: `org-${slug}`, name: orgName.trim(), kind, area: area.trim(), districtId, ownerName: owner.trim(), licence: licence.trim(), verification: "pending" },
      };
      await finishNewAccount(session);
      setStep("ready");
      haptic("success");
    });
  }

  const steps = ["about", "verify", "ready"] as const;
  const i = steps.indexOf(step);
  const aboutOk = owner.trim().length >= 2 && orgName.trim().length >= 3 && area.trim().length >= 2;

  return (
    <StepShell
      stepKey={step}
      index={i}
      total={steps.length}
      onBack={step === "verify" ? () => setStep("about") : undefined}
      backLabel={c.back}
      stepLabel={c.step}
      footer={
        step === "about" ? (
          <Button size="xl" className="w-full" disabled={!aboutOk} onClick={() => setStep("verify")}>
            {c.next}
          </Button>
        ) : step === "verify" ? (
          <Button size="xl" className="w-full" disabled={!licenceOk || busy} onClick={create}>
            {busy && <Loader2 className="animate-spin" />}
            {c.oCreate}
          </Button>
        ) : (
          <Button size="xl" className="w-full" onClick={() => router.replace("/org")}>
            {c.oOpen}
          </Button>
        )
      }
    >
      {step === "about" && (
        <>
          <Emoji3D name="school" size={64} />
          <div className="mt-3">
            <StepTitle title={c.oTitle} sub={c.oSub} />
          </div>
          <div className="mt-6 space-y-5">
            <Field label={c.oYourName} htmlFor="owner-name">
              <Input id="owner-name" value={owner} onChange={(e) => setOwner(e.target.value.slice(0, 40))} autoComplete="name" className="h-12 text-base" />
            </Field>
            <div>
              <p className="mb-2 text-sm font-medium">{c.oKind}</p>
              <div className="space-y-2.5">
                <Tile on={kind === "coaching"} onClick={() => setKind("coaching")} art="man-teacher" label={c.oCoaching} />
                <Tile on={kind === "school"} onClick={() => setKind("school")} art="school" label={c.oSchool} />
              </div>
            </div>
            <Field label={c.oName} htmlFor="org-name">
              <Input id="org-name" value={orgName} onChange={(e) => setOrgName(e.target.value.slice(0, 60))} placeholder={c.oNamePlaceholder} autoComplete="organization" className="h-12 text-base" />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label={c.oArea} htmlFor="org-area">
                <Input id="org-area" value={area} onChange={(e) => setArea(e.target.value.slice(0, 40))} placeholder={c.oAreaPlaceholder} className="h-12 text-base" />
              </Field>
              <Field label={c.district} htmlFor="org-district">
                <select id="org-district" value={districtId} onChange={(e) => setDistrictId(e.target.value)} className="h-12 w-full rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
                  {DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {bi(d.name)}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
          </div>
        </>
      )}

      {step === "verify" && (
        <>
          <StepTitle title={c.oVerifyTitle} sub={c.oVerifySub} />
          {phone && (
            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-card p-3.5 ring-1 ring-border">
              <span className="grid size-8 place-items-center rounded-full bg-brand-soft text-brand-ink">
                <Check className="size-4" strokeWidth={3} />
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] text-muted-foreground">{c.oPhone}</span>
                <span className="num block font-semibold">{prettyPhone(phone)}</span>
              </span>
            </div>
          )}
          <div className="mt-5 space-y-5">
            <Field label={kind === "school" ? c.oEiin : c.oLicence} hint={kind === "school" ? c.oEiinHint : c.oLicenceHint} htmlFor="licence">
              <Input id="licence" value={licence} onChange={(e) => setLicence(kind === "school" ? e.target.value.replace(/\D/g, "").slice(0, 6) : e.target.value.slice(0, 30))} inputMode={kind === "school" ? "numeric" : "text"} className="num h-12 text-base tracking-wide" />
            </Field>
            <label className="flex cursor-pointer items-center gap-3 rounded-2xl border-2 border-dashed border-border p-4 hover:border-primary">
              <ImagePlus className="size-6 text-muted-foreground" />
              <span className="min-w-0 flex-1 text-[14.5px]">{file ? fill(c.oFileAdded, { name: file }) : c.oFile}</span>
              <input type="file" accept="image/*,application/pdf" className="sr-only" onChange={(e) => setFile(e.target.files?.[0]?.name ?? null)} />
            </label>
          </div>
        </>
      )}

      {step === "ready" && (
        <>
          <Emoji3D name="party-popper" size={80} />
          <div className="mt-3">
            <StepTitle title={fill(c.oDone, { name: orgName.trim() })} sub={c.oDoneSub} />
          </div>
          <DoneNote>
            <p>{kind === "school" ? c.oEiin : c.oLicence}: <span className="num font-semibold">{licence}</span></p>
          </DoneNote>
        </>
      )}
    </StepShell>
  );
}
