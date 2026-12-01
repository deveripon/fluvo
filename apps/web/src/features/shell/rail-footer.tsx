"use client";

import { ChevronRight } from "lucide-react";
import { LanguageToggle, ThemeToggle } from "@/components/app/prefs-controls";
import { UserAvatar } from "@/components/media/user-avatar";
import { TabLink } from "@/components/shared/nav-link";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import type { DemoRole } from "@/stores/account-store";
import { useVocab } from "@/stores/vocab-store";
import { SurfaceSwitcher } from "./surface-switcher";
import { shellCopy } from "./copy";

/** Fluvo's rail footer: language, theme and the learner's own card, which opens Me. */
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

export function RailFooter({ role }: { role: DemoRole }) {
  const c = useCopy(shellCopy);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 px-1">
        <LanguageToggle className="min-w-0 flex-1" />
        <ThemeToggle compact className="w-[4.75rem] shrink-0" labels={{ light: c.light, dark: c.dark }} />
      </div>
      <SurfaceSwitcher current={role} />
    </div>
  );
}
