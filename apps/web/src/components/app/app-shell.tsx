"use client";

import { motion } from "motion/react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu } from "lucide-react";
import { cn } from "@/lib/utils";
import { useBi } from "@/i18n/use-copy";
import { Wordmark } from "@/components/brand/logo";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { TabLink } from "@/components/shared/nav-link";
import { isActive, type NavGroup, type NavItem } from "./nav";

export interface AppShellProps {
  /** Home route of this surface; matched exactly so it isn't highlighted on every sub-page. */
  root: string;
  nav: NavGroup[];
  /** Bottom tab bar on phones. Surfaces without tabs get a menu drawer instead. */
  tabs?: NavItem[];
  /** Small label next to the wordmark: "Parent", "Studio"… */
  surfaceLabel?: React.ReactNode;
  topRight?: React.ReactNode;
  railFooter?: React.ReactNode;
  /** Custom content for a tab icon, e.g. the student's avatar on the Me tab. */
  renderTabIcon?: (item: NavItem, active: boolean) => React.ReactNode;
  children: React.ReactNode;
}

function active(pathname: string, item: NavItem, root: string) {
  return isActive(pathname, item, item.href === root);
}

function Rail({ root, nav, surfaceLabel, railFooter, onNavigate }: Pick<AppShellProps, "root" | "nav" | "surfaceLabel" | "railFooter"> & { onNavigate?: () => void }) {
  const pathname = usePathname();
  const bi = useBi();
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 px-5">
        <TabLink href={root} onClick={onNavigate} aria-label="Fluvoc">
          <Wordmark />
        </TabLink>
        {surfaceLabel && <span className="mt-0.5 rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-medium text-muted-foreground">{surfaceLabel}</span>}
      </div>
      <nav className="no-scrollbar flex-1 overflow-y-auto px-3 pb-4" aria-label="Main">
        {nav.map((group, gi) => (
          <div key={gi} className={cn(gi > 0 && "mt-5")}>
            {group.label && <p className="mb-1 px-3 text-[12px] font-medium text-muted-foreground">{bi(group.label)}</p>}
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const on = active(pathname, item, root);
                const Icon = item.icon;
                return (
                  <li key={item.href}>
                    <TabLink
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={on ? "page" : undefined}
                      className={cn(
                        "flex h-10 items-center gap-3 rounded-xl px-3 text-[14.5px] transition-colors",
                        on ? "bg-brand-soft font-semibold text-brand-ink" : "text-foreground/80 hover:bg-muted hover:text-foreground",
                      )}
                    >
                      <Icon className={cn("size-[18px] shrink-0", on ? "text-primary" : "text-muted-foreground")} aria-hidden />
                      <span className="truncate">{bi(item.label)}</span>
                      {item.badge === "live" && <span className="ml-auto size-2 animate-pulse rounded-full bg-coral" aria-label="live" />}
                      {typeof item.badge === "number" && <span className="num ml-auto rounded-full bg-muted px-1.5 text-[11px] font-semibold text-muted-foreground">{item.badge}</span>}
                    </TabLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      {railFooter && <div className="border-t p-3">{railFooter}</div>}
    </div>
  );
}

function TabBar({ tabs, root, renderTabIcon }: { tabs: NavItem[]; root: string; renderTabIcon?: AppShellProps["renderTabIcon"] }) {
  const pathname = usePathname();
  const bi = useBi();
  return (
    <nav
      aria-label="Tabs"
      data-chrome
      style={{ viewTransitionName: "app-tabbar" }}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background pb-safe lg:hidden"
    >
      <ul className="mx-auto flex h-[var(--tabbar-h)] max-w-xl items-stretch">
        {tabs.map((item) => {
          const on = active(pathname, item, root);
          const Icon = item.icon;
          return (
            <li key={item.href} className="flex-1">
              <TabLink
                href={item.href}
                aria-current={on ? "page" : undefined}
                className={cn("relative flex h-full flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors", on ? "text-brand-ink" : "text-muted-foreground")}
              >
                <span className="relative grid h-8 w-14 place-items-center">
                  {on && <motion.span layoutId="tab-pill" className="absolute inset-0 rounded-full bg-brand-soft" transition={{ type: "spring", stiffness: 520, damping: 40 }} />}
                  <span className="relative">{renderTabIcon?.(item, on) ?? <Icon className={cn("size-[22px]", on && "text-primary")} strokeWidth={on ? 2.3 : 1.9} aria-hidden />}</span>
                </span>
                <span className={cn(on && "font-semibold")}>{bi(item.label)}</span>
              </TabLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/**
 * The frame for every signed-in surface. Phones get a sticky top bar and either a
 * bottom tab bar or a menu drawer; desktops get a navigation rail.
 */
export function AppShell({ root, nav, tabs, surfaceLabel, topRight, railFooter, renderTabIcon, children }: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div data-app-shell className="min-h-dvh lg:grid lg:grid-cols-[256px_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh border-r bg-sidebar lg:block" data-chrome>
        <Rail root={root} nav={nav} surfaceLabel={surfaceLabel} railFooter={railFooter} />
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-col">
        <header
          data-chrome
          style={{ viewTransitionName: "app-header" }}
          className={cn("sticky top-0 z-30 border-b bg-background pt-safe transition-colors", scrolled ? "border-border/80" : "border-transparent")}
        >
          <div className="mx-auto flex h-14 w-full items-center gap-2 px-4 sm:px-6 lg:h-16 lg:max-w-none">
            {!tabs && (
              <button type="button" onClick={() => setMenuOpen(true)} className="-ml-2 grid size-10 place-items-center rounded-xl hover:bg-muted lg:hidden" aria-label="Menu">
                <Menu className="size-5" />
              </button>
            )}
            <TabLink href={root} className="lg:hidden" aria-label="Fluvoc">
              <Wordmark className="[&_span:last-child]:text-[1.05rem]" />
            </TabLink>
            <div className="ml-auto flex items-center gap-1.5">{topRight}</div>
          </div>
        </header>

        <main className={cn("flex-1", tabs ? "pb-tabbar lg:pb-10" : "pb-10")}>{children}</main>
      </div>

      {tabs && <TabBar tabs={tabs} root={root} renderTabIcon={renderTabIcon} />}

      {!tabs && (
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="left" className="w-[84%] max-w-xs p-0">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <SheetDescription className="sr-only">Navigation</SheetDescription>
            <Rail root={root} nav={nav} surfaceLabel={surfaceLabel} railFooter={railFooter} onNavigate={() => setMenuOpen(false)} />
          </SheetContent>
        </Sheet>
      )}
    </div>
  );
}
