import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ForwardLink } from "./nav-link";

/** A titled block of a screen. The optional link sits on the title row, never as a footer button. */
export function Section({ title, href, linkLabel, description, children, className, id, action }: { title?: React.ReactNode; href?: string; linkLabel?: string; description?: React.ReactNode; children: React.ReactNode; className?: string; id?: string; action?: React.ReactNode }) {
  return (
    <section className={cn("py-4", className)} id={id} aria-labelledby={id ? `${id}-title` : undefined}>
      {(title || href || action) && (
        <div className={cn("mb-3 flex justify-between gap-3", action ? "items-center" : "items-baseline")}>
          <div className="min-w-0">
            {title && (
              <h2 id={id ? `${id}-title` : undefined} className="text-[1.08rem] font-semibold leading-tight">
                {title}
              </h2>
            )}
            {description && <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>}
          </div>
          {action}
          {href && (
            <ForwardLink href={href} className="inline-flex shrink-0 items-center text-sm font-medium text-primary active:opacity-60">
              {linkLabel}
              <ChevronRight className="size-4" aria-hidden />
            </ForwardLink>
          )}
        </div>
      )}
      {children}
    </section>
  );
}
