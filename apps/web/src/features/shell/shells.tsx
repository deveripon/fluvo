"use client";

import { AppShell } from "@/components/app/app-shell";
import { ORG_NAV, PARENT_NAV, PARENT_TABS, STUDIO_NAV } from "@/components/app/nav";
import { LanguageToggle } from "@/components/app/prefs-controls";
import { useCopy } from "@/i18n/use-copy";
import { RailFooter } from "./rail-footer";
import { shellCopy } from "./copy";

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
