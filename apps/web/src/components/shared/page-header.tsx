import { ChevronLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { BackLink } from "./nav-link";

/**
 * Large page title in the native-app style. On phones the back chevron sits above the
 * title; on desktop the rail provides navigation so `back` is hidden from lg up.
 */
export function PageHeader({
  title,
  subtitle,
  back,
  backLabel,
  actions,
  className,
  children,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  back?: string;
  backLabel?: string;
  actions?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <header className={cn("pt-3 pb-5 sm:pt-6", className)}>
      {back && (
        <BackLink href={back} className="-ml-2 mb-1 inline-flex h-9 items-center gap-0.5 rounded-lg pr-2 pl-1 text-[15px] font-medium text-primary active:opacity-60" data-chrome>
          <ChevronLeft className="size-5" aria-hidden />
          {backLabel}
        </BackLink>
      )}
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="display-tight text-[1.75rem] leading-[1.15] font-semibold sm:text-[2rem]">{title}</h1>
          {subtitle && <p className="mt-1 text-[15px] text-muted-foreground">{subtitle}</p>}
        </div>
        {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
      </div>
      {children}
    </header>
  );
}
