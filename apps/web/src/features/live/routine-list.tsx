"use client";

import { toast } from "sonner";
import { BellRing, Check } from "lucide-react";
import type { Bilingual } from "@plusmcq/contracts";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { useAccount } from "@/stores/account-store";
import { cn } from "@/lib/utils";
import { liveCopy } from "./copy";

/** LIV-02: the month's routine, each test one tap to register, with a reminder 30 minutes before. */
export function RoutineList({ rows }: { rows: { id: string; date: string; subject: Bilingual; title: Bilingual }[] }) {
  const c = useCopy(liveCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const registered = useAccount((s) => s.registeredLive);
  const toggle = useAccount((s) => s.toggleLive);
  return (
    <ol className="relative space-y-0 border-l-2 border-dashed border-border pl-5">
      {rows.map((r) => {
        const on = registered.includes(r.id);
        return (
          <li key={r.id} className="relative flex items-center gap-3 pb-4">
            <span className={cn("absolute top-1.5 -left-[27px] size-3 rounded-full border-2 border-background", on ? "bg-primary" : "bg-muted-foreground/40")} aria-hidden />
            <span className="min-w-0 flex-1">
              <span className="num block text-[12.5px] text-muted-foreground" suppressHydrationWarning>
                {fmt.date(r.date, { weekday: "short", day: "numeric", month: "short" })} · {fmt.time(r.date)}
              </span>
              <span className="block font-medium">{bi(r.subject)}</span>
            </span>
            <button
              type="button"
              aria-pressed={on}
              onClick={() => {
                toggle(r.id, { title: r.title, startsAt: r.date });
                if (!on) toast.success(c.registeredYes, { description: c.reminderNote });
              }}
              className={cn("inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-[13px] font-medium ring-1", on ? "bg-brand-soft text-brand-ink ring-primary/40" : "bg-card ring-border hover:bg-muted")}
            >
              {on ? <Check className="size-4" /> : <BellRing className="size-4" />}
              {on ? c.registeredShort : c.registerShort}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
