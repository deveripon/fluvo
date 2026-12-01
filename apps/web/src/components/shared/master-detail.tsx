"use client";

import { useIsDesktop } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import { ResponsiveSheet } from "./responsive-sheet";

/**
 * A list beside its selected item on desktop; on phones the item opens in a bottom sheet.
 * The parent owns which item is selected and whether the phone sheet is open.
 */
export function MasterDetail({
  list,
  detail,
  title,
  sheetOpen,
  onSheetOpenChange,
  placeholder,
  className,
}: {
  list: React.ReactNode;
  detail: React.ReactNode | null;
  title: React.ReactNode;
  sheetOpen: boolean;
  onSheetOpenChange: (open: boolean) => void;
  placeholder?: React.ReactNode;
  className?: string;
}) {
  const desktop = useIsDesktop();
  return (
    <div className={cn("lg:grid lg:grid-cols-[minmax(300px,380px)_minmax(0,1fr)] lg:gap-6", className)}>
      <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border lg:sticky lg:top-20 lg:max-h-[calc(100dvh-7rem)] lg:self-start lg:overflow-y-auto">{list}</div>
      {desktop ? (
        <div className="min-w-0 rounded-3xl bg-card p-5 ring-1 ring-border">{detail ?? <div className="grid min-h-64 place-items-center text-center text-[14.5px] text-muted-foreground">{placeholder}</div>}</div>
      ) : (
        <ResponsiveSheet open={sheetOpen && detail !== null} onOpenChange={onSheetOpenChange} title={title}>
          {detail}
        </ResponsiveSheet>
      )}
    </div>
  );
}

/** A selectable row inside MasterDetail's list; shows the selection only where the detail is beside it. */
export function MasterRow({ active, onClick, children, className }: { active: boolean; onClick: () => void; children: React.ReactNode; className?: string }) {
  return (
    <button type="button" onClick={onClick} data-active={active} aria-current={active || undefined} className={cn("relative w-full px-4 py-3 text-left transition hover:bg-muted/40 lg:data-[active=true]:bg-brand-soft/70", className)}>
      {active && <span className="absolute inset-y-2 left-0 hidden w-1 rounded-r-full bg-primary lg:block" />}
      {children}
    </button>
  );
}
