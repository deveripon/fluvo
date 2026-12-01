import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { BackLink } from "@/components/shared/nav-link";

/**
 * Full-screen frame for practice, exams and games: no tab bar, a slim top bar,
 * and a thumb-reachable action bar pinned above the home indicator.
 */
export function FocusFrame({ closeHref, closeLabel, top, bottom, children, className, onClose, wide }: { closeHref?: string; closeLabel: string; top?: React.ReactNode; bottom?: React.ReactNode; children: React.ReactNode; className?: string; onClose?: () => void; wide?: boolean }) {
  const w = wide ? "max-w-6xl" : "max-w-3xl";
  return (
    <div data-app-shell className="flex min-h-dvh flex-col bg-background">
      <header data-chrome className="sticky top-0 z-30 bg-background pt-safe">
        <div className={cn("mx-auto flex h-14 w-full items-center gap-3 px-3 sm:px-6", w)}>
          {onClose ? (
            <button type="button" onClick={onClose} className="-ml-1 grid size-10 shrink-0 place-items-center rounded-xl text-foreground/70 hover:bg-muted" aria-label={closeLabel}>
              <X className="size-6" />
            </button>
          ) : (
            <BackLink href={closeHref ?? "/today"} className="-ml-1 grid size-10 shrink-0 place-items-center rounded-xl text-foreground/70 hover:bg-muted" aria-label={closeLabel}>
              <X className="size-6" />
            </BackLink>
          )}
          <div className="flex min-w-0 flex-1 items-center gap-3">{top}</div>
        </div>
      </header>
      <main className={cn("mx-auto w-full flex-1 px-4 pt-2 pb-36 sm:px-6", w, className)}>{children}</main>
      {bottom && (
        <div data-chrome className="fixed inset-x-0 bottom-0 z-30 border-t border-border/80 bg-background pb-safe">
          <div className={cn("mx-auto w-full px-4 py-3 sm:px-6", w)}>{bottom}</div>
        </div>
      )}
    </div>
  );
}

/** Thin segmented progress: one segment per question, coloured by result. */
export function SegmentProgress({ items, current }: { items: ("pending" | "correct" | "wrong" | "answered" | "skipped")[]; current: number }) {
  const many = items.length > 30;
  return (
    <div className={cn("flex h-2 min-w-0 flex-1 items-center", many ? "gap-px" : "gap-[3px]")} aria-hidden>
      {items.map((s, i) => (
        <span
          key={i}
          className={cn(
            "h-full flex-1 rounded-full transition-colors duration-300",
            s === "pending" && (i === current ? "bg-foreground/35" : "bg-muted"),
            s === "correct" && "bg-primary",
            s === "wrong" && "bg-coral",
            s === "answered" && "bg-graphite/70",
            s === "skipped" && "bg-marigold",
          )}
        />
      ))}
    </div>
  );
}
