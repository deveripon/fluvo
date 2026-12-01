"use client";

import { Check, Circle, Hourglass } from "lucide-react";
import type { Assignment, Batch, Institution, SeatInvoice } from "@plusmcq/contracts";
import { Kpi } from "@/components/data/kpi";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Meter } from "@/components/shared/progress-ring";
import { Section } from "@/components/shared/section";
import { ForwardLink } from "@/components/shared/nav-link";
import { Pill } from "@/components/shared/pill";
import { EmptyState } from "@/components/shared/empty-state";
import { Button } from "@/components/ui/button";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { cn } from "@/lib/utils";
import type { OrgStudent } from "@/data/institution";
import { ORG_ACTIVITY } from "@/data/institution";
import { orgCopy } from "./copy";
import { useNow } from "@/hooks/use-clock";

/** INS-01, INS-05: the coaching centre at a glance. */
export function OrgOverview({ org, batches, students, assignments, invoice, teachers, createdAt }: { org: Institution; batches: Batch[]; students: OrgStudent[]; assignments: Assignment[]; invoice?: SeatInvoice; teachers: number; createdAt?: string }) {
  const now = useNow();
  const c = useCopy(orgCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const active = students.filter((s) => s.status === "active");
  const acc = active.reduce((s, x) => s + x.accuracy, 0) / Math.max(1, active.length);
  const hw = students.reduce((s, x) => s + x.homeworkDone, 0) / Math.max(1, students.reduce((s, x) => s + x.homeworkTotal, 0));
  const steps = [
    { label: c.stepProfile, done: org.verified, href: "/org/brand" },
    { label: c.stepTeachers, done: teachers > 1, href: "/org/people" },
    { label: c.stepBatch, done: batches.length > 0, href: "/org/batches" },
    { label: c.stepStudents, done: students.length > 0, href: "/org/students" },
    { label: c.stepBrand, done: Boolean(org.customDomain), href: "/org/brand" },
  ];
  const activity = createdAt ? [{ who: org.name, what: { bn: c.createdWorkspace, en: c.createdWorkspace }, at: createdAt }] : ORG_ACTIVITY;
  const upcoming = assignments.filter((a) => Date.parse(a.dueAt) > now).sort((a, b) => a.dueAt.localeCompare(b.dueAt));

  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label={c.activeStudents} value={fmt.num(org.activeStudents)} sub={fill(c.ofSeats, { n: fmt.num(org.seats) })}>
          <Meter value={org.seats ? org.activeStudents / org.seats : 0} className="mt-3" />
        </Kpi>
        <Kpi label={c.homework} value={students.length ? fmt.pct(hw) : "—"} tone={students.length ? "good" : undefined} />
        <Kpi label={c.avgAccuracy} value={active.length ? fmt.pct(acc) : "—"} />
        <Kpi label={c.thisMonth} value={fmt.taka(invoice?.amount ?? 0)} sub={`${fmt.num(invoice?.activeStudents ?? 0)} × ${fmt.taka(org.pricePerStudent)}`} />
      </div>

      {!org.verified && (
        <div className="mt-3 flex gap-3 rounded-2xl bg-marigold-soft p-4 text-marigold-ink">
          <Hourglass className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div>
            <p className="font-semibold">{c.pendingTitle}</p>
            <p className="mt-0.5 text-[14px]">{c.pendingBody}</p>
          </div>
        </div>
      )}

      <div className="mt-3 flex items-center gap-3 rounded-2xl bg-brand-soft p-4 text-brand-ink">
        <Emoji3D name="gem-stone" size={36} />
        <p className="text-[14.5px]">{c.plusIncluded}</p>
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        <div className="min-w-0">
          <Section title={c.upcoming}>
            {upcoming.length === 0 ? (
              <EmptyState
                art="memo"
                title={c.noUpcoming}
                body={c.noUpcomingBody}
                className="rounded-2xl bg-card py-8 ring-1 ring-border"
                action={
                  <Button asChild size="lg" className="rounded-xl">
                    <ForwardLink href="/org/batches">{c.createBatch}</ForwardLink>
                  </Button>
                }
              />
            ) : (
            <ul className="divide-y rounded-2xl bg-card ring-1 ring-border">
              {upcoming.map((a) => {
                const b = batches.find((x) => x.id === a.batchId)!;
                return (
                  <li key={a.id}>
                    <ForwardLink href={`/org/batches/${b.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-muted/40">
                      <Emoji3D name={a.kind === "exam" ? "stopwatch" : "memo"} size={32} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">{a.title}</span>
                        <span className="block truncate text-[12.5px] text-muted-foreground" suppressHydrationWarning>
                          {b.name} · {fill(c.due, { d: fmt.relative(a.dueAt) })}
                        </span>
                      </span>
                      <span className="num text-[13px] text-muted-foreground">{fill(c.submitted, { n: fmt.num(a.submitted), t: fmt.num(b.studentIds.length) })}</span>
                    </ForwardLink>
                  </li>
                );
              })}
            </ul>
            )}
          </Section>
          <Section title={c.batches} href="/org/batches" linkLabel={fmt.num(batches.length)}>
            <ul className="grid gap-3 sm:grid-cols-2">
              {batches.map((b) => (
                <li key={b.id}>
                  <ForwardLink href={`/org/batches/${b.id}`} className="block rounded-2xl bg-card p-4 ring-1 ring-border hover:ring-foreground/20">
                    <p className="font-semibold">{b.name}</p>
                    <p className="text-[13px] text-muted-foreground">{b.schedule}</p>
                    <p className="num mt-2 text-[13px]">{fill(c.studentsCount, { n: fmt.num(b.studentIds.length) })}</p>
                  </ForwardLink>
                </li>
              ))}
            </ul>
          </Section>
        </div>
        <aside>
          <Section title={c.setup} description={fill(c.setupSub, { n: fmt.num(steps.filter((s) => s.done).length), t: fmt.num(steps.length) })}>
            <ol className="rounded-2xl bg-card p-2 ring-1 ring-border">
              {steps.map((s) => (
                <li key={s.label}>
                  <ForwardLink href={s.href} className="flex items-center gap-3 rounded-xl px-2.5 py-2.5 hover:bg-muted/50">
                    {s.done ? <Check className="size-5 rounded-full bg-primary p-0.5 text-primary-foreground" /> : <Circle className="size-5 text-muted-foreground" />}
                    <span className={cn("text-[14.5px]", s.done && "text-muted-foreground line-through")}>{s.label}</span>
                  </ForwardLink>
                </li>
              ))}
            </ol>
          </Section>
          <Section title={c.activity}>
            <ul className="space-y-3">
              {activity.map((a) => (
                <li key={a.at} className="flex gap-3 text-[14px]">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-primary" aria-hidden />
                  <span>
                    <span className="font-medium">{a.who}</span> {bi(a.what)}
                    <span className="num block text-[12px] text-muted-foreground" suppressHydrationWarning>
                      {fmt.relative(a.at)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </Section>
          {org.verified && (
            <Pill tone="brand" className="mt-2">
              <Check aria-hidden />
              {c.verified}
            </Pill>
          )}
        </aside>
      </div>
    </>
  );
}
