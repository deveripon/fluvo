import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { ForwardLink } from "./nav-link";

/** An inset group of rows, like a settings list. Rows are separated by hairlines, not boxes. */
export function ListGroup({ children, className, title, footer }: { children: React.ReactNode; className?: string; title?: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className={className}>
      {title && <p className="mb-1.5 px-1 text-[13px] font-medium text-muted-foreground">{title}</p>}
      <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border/70 [&>*+*]:border-t [&>*+*]:border-border/70">{children}</div>
      {footer && <p className="mt-1.5 px-1 text-[13px] text-muted-foreground">{footer}</p>}
    </div>
  );
}

export interface ListRowProps {
  leading?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  trailing?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  chevron?: boolean;
  className?: string;
  destructive?: boolean;
}

export function ListRow({ leading, title, subtitle, trailing, href, onClick, chevron, className, destructive }: ListRowProps) {
  const body = (
    <>
      {leading && <span className="flex shrink-0 items-center">{leading}</span>}
      <span className="min-w-0 flex-1">
        <span className={cn("block truncate text-[15px] leading-snug", destructive && "text-destructive")}>{title}</span>
        {subtitle && <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{subtitle}</span>}
      </span>
      {trailing && <span className="flex shrink-0 items-center gap-2 text-sm text-muted-foreground">{trailing}</span>}
      {(chevron ?? Boolean(href)) && <ChevronRight className="size-4 shrink-0 text-muted-foreground/60" aria-hidden />}
    </>
  );
  const cls = cn("flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left", (href || onClick) && "transition-colors hover:bg-muted/60 active:bg-muted", className);
  if (href) {
    return (
      <ForwardLink href={href} className={cls}>
        {body}
      </ForwardLink>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cls}>
        {body}
      </button>
    );
  }
  return <div className={cls}>{body}</div>;
}

/** Square icon tile used as the leading element of rows. */
export function IconTile({ children, className }: { children: React.ReactNode; className?: string }) {
  return <span className={cn("grid size-9 place-items-center rounded-[10px] bg-muted text-foreground [&_svg]:size-[18px]", className)}>{children}</span>;
}
