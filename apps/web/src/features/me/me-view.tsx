"use client";

import { useState } from "react";
import { toast } from "sonner";
import { BarChart3, Bookmark, CalendarRange, CloudDownload, Copy, CreditCard, Download, Gift, LifeBuoy, Lock, Pencil, Settings, Smartphone } from "lucide-react";
import type { ClassLevel } from "@plusmcq/contracts";
import type { BadgeDef, School } from "@plusmcq/contracts";
import { XP_BY_DIFFICULTY } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserAvatar } from "@/components/media/user-avatar";
import { SchoolLogo } from "@/components/media/school-logo";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Meter } from "@/components/shared/progress-ring";
import { Section } from "@/components/shared/section";
import { Stat } from "@/components/shared/stat";
import { IconTile, ListGroup, ListRow } from "@/components/shared/list";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { classLabel, GROUP_LABEL, VERSION_LABEL } from "@/lib/labels";
import { useAccount } from "@/stores/account-store";
import { useProgress } from "@/stores/progress-store";
import { levelFromXp } from "@/data/game";
import { CERTIFICATES } from "@/data/progress";
import { DISTRICTS, SCHOOLS } from "@/data/people";
import { chaptersOf, chapterById } from "@/data/syllabus";
import { subjectsForStudent } from "@/data/subjects";
import { cn } from "@/lib/utils";
import { linkCodeFor } from "@/lib/session";
import { useEntitlements } from "@/lib/entitlements";
import { ForwardLink } from "@/components/shared/nav-link";
import { AvatarPicker } from "@/features/auth/onboarding-parts";
import { chapterLevels } from "@/features/today/insights";
import { meCopy } from "./copy";
import { useBadgeValues } from "./badge-progress";
import { downloadCertificate } from "./certificate";
import { BatchCard } from "./batch-card";

/** ONB-04, ONB-05, XPL-01, XPL-03, XPL-05: profile, year-end class change, level and the XP rules. */
export function MeView({ school, badges, joinedAt, studentId, certificates = true }: { school?: School; badges: (BadgeDef & { value: number; earnedAt?: string })[]; joinedAt: string; studentId: string; certificates?: boolean }) {
  const c = useCopy(meCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const profile = useAccount((s) => s.profile);
  const setProfile = useAccount((s) => s.setProfile);
  const ent = useEntitlements();
  const xp = useProgress((s) => s.xp);
  const streak = useProgress((s) => s.streak);
  const counters = useProgress((s) => s.counters);
  const xpLog = useProgress((s) => s.xpLog);
  const topicStats = useProgress((s) => s.topicStats);
  const placement = useAccount((s) => s.placement);
  const level = levelFromXp(xp);
  const [editOpen, setEditOpen] = useState(false);
  const [draftName, setDraftName] = useState(profile.displayName);
  const [draftSeed, setDraftSeed] = useState(profile.avatarSeed);
  const [draftDistrict, setDraftDistrict] = useState(profile.districtId ?? "");
  const [draftSchool, setDraftSchool] = useState(profile.schoolId ?? "");
  const [avatarPage, setAvatarPage] = useState(0);
  const [revise, setRevise] = useState<string[]>([]);
  const live = useBadgeValues(badges);
  const earned = badges.filter((b) => live[b.id]?.earnedAt ?? b.earnedAt);
  const answered = counters.answered;
  const accuracy = answered ? counters.correct / answered : 0;
  const code = linkCodeFor(studentId);
  const nextClass = Math.min(12, profile.classLevel + 1) as ClassLevel;
  const shownSchool = profile.schoolId ? (SCHOOLS.find((s) => s.id === profile.schoolId) ?? school) : undefined;
  const planLine = ent.source === "institution" ? fill(c.planInstitution, { org: ent.orgName ?? "" }) : ent.source === "free" ? c.planFree : fill(ent.source === "trial" ? c.planTrial : c.planPlus, { d: fmt.date(ent.until!, { day: "numeric", month: "short" }) });

  /** ONB-05: moving up keeps everything and offers last year's three weakest chapters. */
  function moveUp() {
    const levels = chapterLevels(topicStats, placement);
    const order = ["not-started", "attempted", "familiar", "proficient", "mastered"];
    const old = subjectsForStudent(profile.classLevel, profile.classLevel >= 9 ? profile.group : "general").flatMap((s) => chaptersOf(s.id));
    const weak = old
      .filter((ch) => levels[ch.id] && order.indexOf(levels[ch.id]) < 3)
      .sort((a, b) => order.indexOf(levels[a.id]) - order.indexOf(levels[b.id]))
      .slice(0, 3)
      .map((ch) => ch.id);
    setProfile({ classLevel: nextClass, group: nextClass >= 9 && profile.group === "general" ? "science" : profile.group });
    setRevise(weak);
    toast.success(fill(c.yearEndDone, { cls: bi(classLabel(nextClass)) }));
  }

  return (
    <>
      <section className="flex flex-col items-center pt-4 text-center sm:flex-row sm:items-center sm:gap-6 sm:text-left">
        <div className="relative">
          <UserAvatar seed={profile.avatarSeed} name={profile.displayName} size="2xl" />
          <button type="button" onClick={() => { setDraftName(profile.displayName); setDraftSeed(profile.avatarSeed); setEditOpen(true); }} className="absolute right-0 bottom-0 grid size-9 place-items-center rounded-full bg-graphite text-background ring-4 ring-background" aria-label={c.edit}>
            <Pencil className="size-4" />
          </button>
        </div>
        <div className="mt-3 min-w-0 sm:mt-0">
          <h1 className="display-tight text-[1.9rem] leading-tight font-semibold">{profile.displayName}</h1>
          <p className="text-[14.5px] text-muted-foreground">
            {[bi(classLabel(profile.classLevel)), profile.classLevel >= 9 ? bi(GROUP_LABEL[profile.group]) : null, bi(VERSION_LABEL[profile.version])].filter(Boolean).join(" · ")}
          </p>
          {shownSchool && (
            <p className="mt-2 inline-flex items-center gap-2 text-[14px]">
              <SchoolLogo school={shownSchool} alt="" size={24} className="rounded-md" />
              {bi(shownSchool.name)}
            </p>
          )}
          <p className="num mt-1 text-[12.5px] text-muted-foreground" suppressHydrationWarning>
            {fill(c.joined, { d: fmt.date(joinedAt, { month: "long", year: "numeric" }) })} · {planLine}
          </p>
        </div>
      </section>

      <section className="mt-6 rounded-3xl bg-graphite p-5 text-background">
        <div className="flex items-center gap-4">
          <span className="grid size-16 shrink-0 place-items-center rounded-full border-[3px] border-marigold">
            <span className="num display-tight text-2xl font-semibold">{fmt.num(level.level)}</span>
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[13px] opacity-70">{fill(c.level, { n: fmt.num(level.level) })}</p>
            <p className="text-[1.2rem] font-semibold">{bi(level.title)}</p>
            <Meter value={level.xpIntoLevel / level.xpForLevel} className="mt-2 h-2 bg-background/15" barClassName="bg-marigold" />
            <p className="num mt-1 text-[12.5px] opacity-70">
              {fmt.num(xp)} XP · {fill(c.toNext, { n: fmt.num(level.xpForLevel - level.xpIntoLevel) })}
            </p>
          </div>
        </div>
      </section>

      <div className="mt-3 grid grid-cols-4 gap-3 rounded-2xl bg-card p-4 text-center ring-1 ring-border">
        <Stat value={fmt.num(answered)} label={c.answered} />
        <Stat value={fmt.pct(accuracy)} label={c.accuracy} />
        <Stat value={fmt.num(streak)} label={c.streak} tone="text-marigold-ink" />
        <Stat value={fmt.num(earned.length)} label={c.badges} />
      </div>

      <Section title={c.badges} href="/me/badges" linkLabel={fill(c.badgesEarned, { n: fmt.num(earned.length), t: fmt.num(badges.length) })}>
        <ul className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 sm:mx-0 sm:px-0" tabIndex={0} aria-label={c.badges}>
          {badges.slice(0, 8).map((b) => (
            <li key={b.id} className="w-20 shrink-0 text-center">
              <span className={cn("mx-auto grid size-16 place-items-center rounded-2xl", b.earnedAt ? "bg-marigold-soft" : "bg-muted")}>
                <Emoji3D name={b.art} size={40} className={cn(!b.earnedAt && "opacity-35 grayscale")} />
              </span>
              <span className="mt-1.5 line-clamp-2 text-[12px] leading-tight">{bi(b.name)}</span>
            </li>
          ))}
        </ul>
      </Section>

      {/* PAR-01: the code a parent types to link this account. */}
      <section className="mt-3 flex items-center gap-4 rounded-2xl bg-card p-4 ring-1 ring-border">
        <Emoji3D name="house" size={44} />
        <div className="min-w-0 flex-1">
          <p className="font-semibold">{c.linkCode}</p>
          <p className="text-[13px] text-muted-foreground">{c.linkCodeSub}</p>
        </div>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(code);
              toast.success(c.copied);
            } catch {
              toast(code);
            }
          }}
          className="num flex shrink-0 items-center gap-2 rounded-xl bg-muted px-3 py-2 text-lg font-semibold tracking-[0.2em] select-all"
          aria-label={`${c.copy} ${code}`}
        >
          {fmt.num(Number(code), { useGrouping: false })}
          <Copy className="size-4 text-muted-foreground" />
        </button>
      </section>

      <BatchCard />

      {/* XPL-05: every XP entry, with the bonuses for exams, challenges and streaks marked. */}
      <Section title={c.xpHistory}>
        {xpLog.length === 0 ? (
          <p className="rounded-2xl bg-card p-4 text-[14.5px] text-muted-foreground ring-1 ring-border">{c.xpHistoryEmpty}</p>
        ) : (
          <ul className="divide-y rounded-2xl bg-card ring-1 ring-border">
            {[...xpLog]
              .reverse()
              .slice(0, 8)
              .map((e, i) => (
                <li key={`${e.at}-${i}`} className="flex items-center gap-3 px-4 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-[14.5px]", e.kind !== "practice" && "font-semibold")}>{c[`xp_${e.kind}` as keyof typeof c] as string}</span>
                    <span className="num block text-[12px] text-muted-foreground" suppressHydrationWarning>
                      {fmt.relative(e.at)}
                      {e.note ? ` · ${e.note}` : ""}
                    </span>
                  </span>
                  <span className={cn("num font-semibold", e.xp < 0 ? "text-coral" : e.kind === "practice" ? "text-foreground" : "text-marigold-ink")}>
                    {e.xp > 0 ? "+" : ""}
                    {fmt.num(e.xp)}
                  </span>
                </li>
              ))}
          </ul>
        )}
      </Section>

      <Section title={c.xpRules}>
        <ListGroup footer={c.xpFair}>
          <ListRow title={c.xpEasy} trailing={<span className="num font-semibold text-foreground">+{fmt.num(XP_BY_DIFFICULTY.easy)}</span>} />
          <ListRow title={c.xpMedium} trailing={<span className="num font-semibold text-foreground">+{fmt.num(XP_BY_DIFFICULTY.medium)}</span>} />
          <ListRow title={c.xpHard} trailing={<span className="num font-semibold text-foreground">+{fmt.num(XP_BY_DIFFICULTY.hard)}</span>} />
          <ListRow title={c.xpBonus} trailing={<span className="num font-semibold text-foreground">{c.xpBonusValue}</span>} />
        </ListGroup>
      </Section>

      {certificates && (
        <Section title={c.certificates}>
          <ul className="grid gap-3 sm:grid-cols-3">
            {CERTIFICATES.map((cert) => (
              <li key={cert.id} className="flex items-center gap-3 rounded-2xl border-2 border-double border-marigold/50 bg-card p-3 sm:flex-col sm:items-start">
                <Emoji3D name={cert.art} size={36} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[14.5px] leading-snug font-semibold">{bi(cert.title)}</span>
                  <span className="num block text-[12px] text-muted-foreground">{bi(cert.detail)}</span>
                </span>
                <Button
                  size="lg"
                  variant="outline"
                  className="h-9 shrink-0 rounded-xl"
                  onClick={() =>
                    void downloadCertificate({
                      title: bi(cert.title),
                      detail: bi(cert.detail),
                      name: profile.displayName,
                      awardedTo: c.certFor,
                      issued: fmt.date(cert.issuedAt, { day: "numeric", month: "long", year: "numeric" }),
                      filename: `plusmcq-${cert.id}.png`,
                    })
                  }
                >
                  <Download />
                  {c.download}
                </Button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {profile.classLevel < 12 && (
        <Section>
          <div className="flex items-center gap-4 rounded-3xl bg-lagoon-soft p-5 text-lagoon-ink">
            <Emoji3D name="graduation-cap" size={56} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{c.yearEnd}</p>
              <p className="text-[14px] opacity-90">{fill(c.yearEndBody, { cls: bi(classLabel(nextClass)) })}</p>
              <Button size="lg" className="mt-3 h-10 rounded-xl bg-lagoon text-white hover:bg-lagoon/90" onClick={moveUp}>
                {fill(c.yearEndCta, { cls: bi(classLabel(nextClass)) })}
              </Button>
            </div>
          </div>
        </Section>
      )}

      {revise.length > 0 && (
        <Section title={c.reviseTitle} description={c.reviseBody}>
          <ul className="divide-y rounded-2xl bg-card ring-1 ring-border">
            {revise.map((id) => (
              <li key={id}>
                <ForwardLink href={`/practice/chapter/${id}`} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-muted/40">
                  <span className="text-[14.5px]">{bi(chapterById.get(id)?.name)}</span>
                  <span className="text-[13px] font-medium text-primary">{c.progress}</span>
                </ForwardLink>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <div className="space-y-5 py-4">
        <ListGroup>
          <ListRow href="/progress" leading={<IconTile className="bg-brand-soft text-brand-ink"><BarChart3 /></IconTile>} title={c.progress} />
          <ListRow href="/plan" leading={<IconTile className="bg-lagoon-soft text-lagoon-ink"><CalendarRange /></IconTile>} title={c.plan} />
          <ListRow href="/me/saved" leading={<IconTile className="bg-marigold-soft text-marigold-ink"><Bookmark /></IconTile>} title={c.saved} />
          <ListRow href="/me/downloads" leading={<IconTile><CloudDownload /></IconTile>} title={c.downloads} />
        </ListGroup>
        <ListGroup>
          <ListRow href="/me/billing" leading={<IconTile className="bg-brand-soft text-brand-ink"><CreditCard /></IconTile>} title={c.billing} trailing={ent.isPlus ? "Plus" : c.planFree} />
          <ListRow href="/me/invite" leading={<IconTile className="bg-rose-soft text-rose-ink"><Gift /></IconTile>} title={c.invite} subtitle={c.inviteSub} />
        </ListGroup>
        <ListGroup>
          <ListRow href="/me/settings" leading={<IconTile><Settings /></IconTile>} title={c.settings} />
          <ListRow href="/me/privacy" leading={<IconTile><Lock /></IconTile>} title={c.privacy} />
          <ListRow href="/me/devices" leading={<IconTile><Smartphone /></IconTile>} title={c.devices} />
          <ListRow href="/help" leading={<IconTile><LifeBuoy /></IconTile>} title={c.help} />
        </ListGroup>
      </div>

      <ResponsiveSheet
        open={editOpen}
        onOpenChange={setEditOpen}
        title={c.edit}
        footer={
          <Button
            size="xl"
            className="w-full"
            disabled={!draftName.trim()}
            onClick={() => {
              setProfile({ displayName: draftName.trim().slice(0, 24), avatarSeed: draftSeed, districtId: draftDistrict || undefined, schoolId: draftSchool || undefined });
              setEditOpen(false);
              toast.success(c.savedToast);
            }}
          >
            {c.save}
          </Button>
        }
      >
        <label className="block">
          <span className="text-sm font-medium">{c.name}</span>
          <Input value={draftName} onChange={(e) => setDraftName(e.target.value)} className="mt-1.5 h-12 text-base" maxLength={24} />
          <span className="mt-1 block text-[12.5px] text-muted-foreground">{c.nameHint}</span>
        </label>
        <div className="mt-5">
          <AvatarPicker name={draftName} value={draftSeed} onChange={setDraftSeed} page={avatarPage} onMore={() => setAvatarPage((p) => p + 1)} label={c.avatar} moreLabel={c.shuffle} />
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium">{c.district}</span>
            <select value={draftDistrict} onChange={(e) => setDraftDistrict(e.target.value)} className="mt-1.5 h-12 w-full rounded-lg border border-input bg-card px-3 text-base">
              <option value="">{c.noneSelected}</option>
              {DISTRICTS.map((d) => (
                <option key={d.id} value={d.id}>
                  {bi(d.name)}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-medium">{c.school}</span>
            <select value={draftSchool} onChange={(e) => setDraftSchool(e.target.value)} className="mt-1.5 h-12 w-full rounded-lg border border-input bg-card px-3 text-base">
              <option value="">{c.noneSelected}</option>
              {SCHOOLS.map((s) => (
                <option key={s.id} value={s.id}>
                  {bi(s.name)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className="mt-5 rounded-2xl bg-muted/60 p-4">
          <p className="text-sm font-semibold">{c.publicPreview}</p>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-card p-3 ring-1 ring-border">
            <UserAvatar seed={draftSeed} name={draftName} size="md" />
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{draftName.trim() || profile.displayName}</span>
              <span className="block text-[12.5px] text-muted-foreground">
                {fill(c.level, { n: fmt.num(level.level) })} · {fill(c.badgesEarned, { n: fmt.num(earned.length), t: fmt.num(badges.length) })}
              </span>
            </span>
          </div>
          <p className="mt-2 text-[12.5px] text-muted-foreground">{c.publicPreviewSub}</p>
        </div>
      </ResponsiveSheet>
    </>
  );
}
