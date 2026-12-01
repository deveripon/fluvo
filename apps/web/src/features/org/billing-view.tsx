"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { Institution, SeatInvoice } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Kpi } from "@/components/data/kpi";
import { Pill } from "@/components/shared/pill";
import { Section } from "@/components/shared/section";
import { Meter } from "@/components/shared/progress-ring";
import { BrandLogo } from "@/components/media/brand-logo";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { orgCopy } from "./copy";

/** INS-04: seat-based billing. */
export function OrgBillingView({ org, invoices }: { org: Institution; invoices: SeatInvoice[] }) {
  const c = useCopy(orgCopy);
  const { fmt, locale } = usePrefs();
  const [paid, setPaid] = useState<string[]>([]);
  const monthName = (m: string) => new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { month: "long", year: "numeric" }).format(new Date(`${m}-01`));
  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label={c.seats} value={fmt.num(org.seats)}>
          <Meter value={org.seats ? org.activeStudents / org.seats : 0} className="mt-3" />
          <p className="num mt-1.5 text-[12.5px] text-muted-foreground">{fill(c.seatsUsed, { a: fmt.num(org.activeStudents), n: fmt.num(org.seats) })}</p>
        </Kpi>
        <Kpi label={c.activeStudents} value={fmt.num(org.activeStudents)} sub={c.activeDef} />
        <Kpi label={c.perStudent} value={fmt.taka(org.pricePerStudent)} />
        <Kpi label={c.thisMonth} value={fmt.taka(invoices[0]?.amount ?? 0)} tone={invoices[0] ? "warn" : undefined} sub={invoices[0] ? c.dueStatus : undefined} />
      </div>
      <Button size="lg" variant="outline" className="mt-3 h-10 rounded-xl" onClick={() => toast.success(c.saved)}>
        {c.addSeats}
      </Button>
      <Section title={c.invoices}>
        {invoices.length === 0 && <p className="rounded-2xl bg-card p-4 text-[14.5px] text-muted-foreground ring-1 ring-border">{c.noInvoices}</p>}
        <ul className="divide-y rounded-2xl bg-card ring-1 ring-border">
          {invoices.map((inv) => {
            const status = paid.includes(inv.id) ? "paid" : inv.status;
            return (
              <li key={inv.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{monthName(inv.month)}</span>
                  <span className="num block text-[12.5px] text-muted-foreground">
                    {fmt.num(inv.activeStudents)} × {fmt.taka(org.pricePerStudent)}
                  </span>
                </span>
                <span className="num font-semibold">{fmt.taka(inv.amount)}</span>
                <Pill tone={status === "paid" ? "brand" : status === "due" ? "marigold" : "coral"}>{status === "paid" ? c.paid : status === "due" ? c.dueStatus : c.overdue}</Pill>
                {status !== "paid" && (
                  <Button size="lg" className="h-10 gap-2 rounded-xl" onClick={() => { setPaid((p) => [...p, inv.id]); toast.success(c.invoicePaid); }}>
                    <BrandLogo src="/brands/bkash.webp" name="bKash" className="h-6 w-10 rounded" />
                    {c.payInvoice}
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </Section>
    </>
  );
}
