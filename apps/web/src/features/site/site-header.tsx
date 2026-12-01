"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { Wordmark } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { TabLink } from "@/components/shared/nav-link";
import { LanguageToggle } from "@/components/app/prefs-controls";
import { useCopy } from "@/i18n/use-copy";
import { cn } from "@/lib/utils";
import { siteCopy } from "./copy";
import { InstallButton } from "./install-app";

export function SiteHeader() {
  const c = useCopy(siteCopy);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const links = [
    { href: "/plans", label: c.navPlans },
    { href: "/live/results/live-38", label: c.navLive },
    { href: "/blog", label: c.navBlog },
    { href: "/help", label: c.navHelp },
  ];
  return (
    <header className={cn("sticky top-0 z-40 bg-background pt-safe transition-[border-color]", scrolled ? "border-b border-border/80" : "border-b border-transparent")} data-chrome>
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <TabLink href="/" aria-label="PLUS-MCQ">
          <Wordmark />
        </TabLink>
        <nav className="hidden flex-1 items-center gap-1 md:flex" aria-label="Site">
          {links.map((l) => (
            <TabLink key={l.href} href={l.href} className="rounded-lg px-3 py-2 text-[15px] text-foreground/75 hover:bg-muted hover:text-foreground">
              {l.label}
            </TabLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <LanguageToggle compact />
          <InstallButton variant="ghost" size="default" label={c.getApp} className="hidden h-10 rounded-xl px-3 lg:inline-flex" />
          <Button asChild variant="ghost" className="hidden h-10 rounded-xl px-4 sm:inline-flex">
            <TabLink href="/login">{c.signIn}</TabLink>
          </Button>
          <Button asChild className="h-10 rounded-xl px-4">
            <TabLink href="/login">{c.startFree}</TabLink>
          </Button>
          <button type="button" className="grid size-10 place-items-center rounded-xl hover:bg-muted md:hidden" onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t px-4 py-3 md:hidden" aria-label="Site">
          {[...links, { href: "/login", label: c.signIn }].map((l) => (
            <TabLink key={l.href} href={l.href} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-3 text-[16px] hover:bg-muted">
              {l.label}
            </TabLink>
          ))}
          <InstallButton size="xl" className="mt-2 w-full" />
        </nav>
      )}
    </header>
  );
}
