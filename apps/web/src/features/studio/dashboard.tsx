"use client";

import type { ItemStats, ReviewItem, StaffMember } from "@plusmcq/contracts";
import { Kpi } from "@/components/data/kpi";
import { UserAvatar } from "@/components/media/user-avatar";
import { Section } from "@/components/shared/section";
import { ForwardLink } from "@/components/shared/nav-link";
import { MathText } from "@/components/shared/math-text";
import { Pill } from "@/components/shared/pill";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { questionById } from "@/data/questions";
import { BANK_TOTALS, CORRECTION_QUEUE, COVERAGE } from "@/data/studio";
import { studioCopy } from "./copy";
import { useNow } from "@/hooks/use-clock";

/** The content team's start page. */
export function StudioDashboard({ review, stats, staff }: { review: ReviewItem[]; stats: ItemStats[]; staff: StaffMember[] }) {
  const now = useNow();
  const c = useCopy(studioCopy);
  const { fmt } = usePrefs();
  const open = review.filter((r) => r.stage === "in-review" || r.stage === "draft" || r.stage === "changes-requested");
  const late = open.filter((r) => Date.parse(r.dueAt) < now).length;
  const suspicious = stats.filter((s) => s.suspiciousKey).length;
  const covered = COVERAGE.filter((x) => x.count >= x.target).length / COVERAGE.length;
  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label={c.verifiedQs} value={fmt.num(BANK_TOTALS.verified)} sub={`+${fmt.num(BANK_TOTALS.addedThisMonth)}`} tone="good" />
        <ForwardLink href="/cms/review" className="contents"><Kpi label={c.inReview} value={fmt.num(open.length)} sub={fill(c.overdue, { n: fmt.num(late) })} tone={late ? "bad" : undefined} /></ForwardLink>
        <ForwardLink href="/cms/review" className="contents"><Kpi label={c.reports} value={fmt.num(CORRECTION_QUEUE.reduce((s, x) => s + x.reports, 0))} /></ForwardLink>
        <ForwardLink href="/cms/quality" className="contents"><Kpi label={c.suspicious} value={fmt.num(suspicious)} tone="warn" sub={`${c.coverage} ${fmt.pct(covered)}`} /></ForwardLink>
      </div>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
        <Section title={c.myQueue} href="/cms/review" linkLabel={fmt.num(open.length)}>
          <ul className="divide-y rounded-2xl bg-card ring-1 ring-border">
            {open.slice(0, 6).map((r) => {
              const q = questionById.get(r.questionId);
              const isLate = Date.parse(r.dueAt) < now;
              return (
                <li key={r.id}>
                  <ForwardLink href="/cms/review" className="flex items-center gap-3 px-4 py-3 hover:bg-muted/40">
                    <MathText text={q?.stem ?? r.questionId} className="line-clamp-1 min-w-0 flex-1 font-paper text-[15px]" />
                    <Pill tone={isLate ? "coral" : "neutral"}>
                      <span suppressHydrationWarning>{isLate ? c.slaLate : fill(c.sla, { t: fmt.relative(r.dueAt) })}</span>
                    </Pill>
                  </ForwardLink>
                </li>
              );
            })}
          </ul>
        </Section>
        <Section title={c.team}>
          <ul className="divide-y rounded-2xl bg-card ring-1 ring-border">
            {staff.filter((s) => s.role !== "support" && s.role !== "admin").map((s) => (
              <li key={s.id} className="flex items-center gap-3 px-4 py-2.5">
                <UserAvatar seed={s.avatarSeed} name={s.name} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14.5px] font-medium">{s.name}</span>
                  <span className="num block text-[12px] text-muted-foreground">
                    {fill(c.approved, { n: fmt.num(s.approved) })} · {fill(c.pending, { n: fmt.num(s.pending) })}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </>
  );
}
