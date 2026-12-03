"use client";

/*
 * What and why: Fluvoc's shell, the tab bar and rail every learner screen sits in. It lives apart
 * from PLUS-MCQ's shells so the app downloads none of their code or demo data (Ripon, 2 Dec 2026:
 * make it super fast).
 */

import { ChevronRight } from "lucide-react";
import { AppShell } from "@/components/app/app-shell";
import { STUDENT_NAV, STUDENT_TABS } from "@/components/app/nav";
import { LanguageToggle, ThemeToggle } from "@/components/app/prefs-controls";
import { UserAvatar } from "@/components/media/user-avatar";
import { TabLink } from "@/components/shared/nav-link";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { cn } from "@/lib/utils";
import { ProfileGate } from "@/features/vocab/profile/profile-gate";
import { useVocab } from "@/stores/vocab-store";
import { RefreshButton } from "./refresh-button";
import { RouteWarmup } from "./route-warmup";
import { StreakChip } from "./streak-chip";
import { shellCopy } from "./copy";

/**
 * Fluvoc's shell: the learner's own profile in the tab bar and the rail (no PLUS-MCQ surfaces,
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
          <RefreshButton />
        </>
      }
      railFooter={<LearnerRailFooter />}
      renderTabIcon={(item, active) =>
        item.href === "/me" ? <UserAvatar seed={avatarSeed} name={name} size="xs" className={cn("size-6 ring-2", active ? "ring-primary" : "ring-transparent")} /> : null
      }
    >
      <ProfileGate />
      <RouteWarmup />
      {children}
    </AppShell>
  );
}

/** Fluvoc's rail footer: language, theme and the learner's own card, which opens Me. */
export function LearnerRailFooter() {
  const c = useCopy(shellCopy);
  const { fmt } = usePrefs();
  const profile = useVocab((s) => s.profile);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 px-1">
        <LanguageToggle className="min-w-0 flex-1" />
        <ThemeToggle compact className="w-[4.75rem] shrink-0" labels={{ light: c.light, dark: c.dark }} />
      </div>
      <TabLink href="/me" className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-muted" data-chrome>
        <UserAvatar seed={profile?.avatarSeed ?? "fluvo"} name={profile?.name ?? c.student} size="md" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{profile?.name ?? c.student}</span>
          {profile && <span className="num block truncate text-[12px] text-muted-foreground">{fill(c.since, { d: fmt.date(`${profile.startedAt}T06:00:00Z`, { day: "numeric", month: "short", year: "numeric" }) })}</span>}
        </span>
        <ChevronRight className="size-4 text-muted-foreground" aria-hidden />
      </TabLink>
    </div>
  );
}

