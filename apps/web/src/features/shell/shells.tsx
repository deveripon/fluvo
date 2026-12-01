"use client";

import { AppShell } from "@/components/app/app-shell";
import { ORG_NAV, PARENT_NAV, PARENT_TABS, STUDENT_NAV, STUDENT_TABS, STUDIO_NAV } from "@/components/app/nav";
import { LanguageToggle } from "@/components/app/prefs-controls";
import { UserAvatar } from "@/components/media/user-avatar";
import { useCopy } from "@/i18n/use-copy";
import { cn } from "@/lib/utils";
import { ProfileGate } from "@/features/vocab/profile/profile-gate";
import { useVocab } from "@/stores/vocab-store";
import { LearnerRailFooter, RailFooter } from "./rail-footer";
import { StreakChip } from "./streak-chip";
import { shellCopy } from "./copy";

/**
 * Fluvo's shell: the learner's own profile in the tab bar and the rail (no PLUS-MCQ surfaces,
 * no outside website link; Ripon, 1 Dec 2026), and the first-run setup gate.
 */
export function StudentShell({ children }: { children: React.ReactNode }) {
  const c = useCopy(shellCopy);
  const avatarSeed = useVocab((s) => s.profile?.avatarSeed ?? "fluvo");
  const name = useVocab((s) => s.profile?.name ?? c.student);
  return (
    <AppShell
      root="/today"
      nav={STUDENT_NAV}
      tabs={STUDENT_TABS}
      topRight={
        <>
          <LanguageToggle compact className="lg:hidden" />
          <StreakChip />
        </>
      }
      railFooter={<LearnerRailFooter />}
      renderTabIcon={(item, active) =>
        item.href === "/me" ? <UserAvatar seed={avatarSeed} name={name} size="xs" className={cn("size-6 ring-2", active ? "ring-primary" : "ring-transparent")} /> : null
      }
    >
      <ProfileGate />
      {children}
    </AppShell>
  );
}

export function ParentShell({ children }: { children: React.ReactNode }) {
  const c = useCopy(shellCopy);
  return (
    <AppShell root="/parent" nav={PARENT_NAV} tabs={PARENT_TABS} surfaceLabel={c.parentLabel} topRight={<LanguageToggle compact className="lg:hidden" />} railFooter={<RailFooter role="guardian" />}>
      {children}
    </AppShell>
  );
}

export function OrgShell({ children }: { children: React.ReactNode }) {
  const c = useCopy(shellCopy);
  return (
    <AppShell root="/org" nav={ORG_NAV} surfaceLabel={c.orgLabel} topRight={<LanguageToggle compact className="lg:hidden" />} railFooter={<RailFooter role="teacher" />}>
      {children}
    </AppShell>
  );
}

export function StudioShell({ children }: { children: React.ReactNode }) {
  const c = useCopy(shellCopy);
  return (
    <AppShell root="/cms" nav={STUDIO_NAV} surfaceLabel={c.studioLabel} topRight={<LanguageToggle compact className="lg:hidden" />} railFooter={<RailFooter role="staff" />}>
      {children}
    </AppShell>
  );
}
