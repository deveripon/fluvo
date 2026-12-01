"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { GraduationCap, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Section } from "@/components/shared/section";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { classLabel } from "@/lib/labels";
import { useAccount } from "@/stores/account-store";
import { findBatchByCode } from "./actions";
import { meCopy } from "./copy";

/**
 * INS-03, INS-05: a student joins their coaching centre's batch with the code the teacher gave
 * them. While enrolled, the centre's licence gives them Plus; leaving ends that.
 */
export function BatchCard() {
  const c = useCopy(meCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const enrolments = useAccount((s) => s.enrolments);
  const enrol = useAccount((s) => s.enrol);
  const leaveBatch = useAccount((s) => s.leaveBatch);
  const classLevel = useAccount((s) => s.profile.classLevel);
  const [code, setCode] = useState("");
  const [pending, start] = useTransition();
  const [leaving, setLeaving] = useState<string | null>(null);
  const leavingBatch = enrolments.find((e) => e.batchId === leaving);

  const join = (e: React.FormEvent) => {
    e.preventDefault();
    start(async () => {
      const batch = await findBatchByCode(code);
      if (!batch) return void toast.error(c.batchBad);
      if (enrolments.some((x) => x.batchId === batch.batchId)) return void toast(fill(c.batchAlready, { b: batch.batchName }));
      if (batch.classLevel !== classLevel) return void toast.error(fill(c.batchClass, { cls: bi(classLabel(batch.classLevel)) }));
      enrol({ orgId: batch.orgId, orgName: batch.orgName, batchId: batch.batchId, batchName: batch.batchName });
      toast.success(fill(c.batchJoined, { b: batch.batchName, org: batch.orgName }));
      setCode("");
    });
  };

  return (
    <Section title={c.batches} description={c.batchesSub}>
      {enrolments.length > 0 && (
        <ul className="mb-3 overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          {enrolments.map((e) => (
            <li key={e.batchId} className="flex items-center gap-3 border-t px-4 py-3 first:border-t-0">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-lagoon-soft text-lagoon-ink">
                <GraduationCap className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{e.batchName}</span>
                <span className="block truncate text-[12.5px] text-muted-foreground" suppressHydrationWarning>
                  {e.orgName} · {fill(c.batchSince, { d: fmt.date(e.joinedAt, { day: "numeric", month: "short", year: "numeric" }) })}
                </span>
              </span>
              <Button variant="ghost" size="sm" onClick={() => setLeaving(e.batchId)} aria-label={`${c.batchLeave}: ${e.batchName}`}>
                <LogOut className="size-4" />
                <span className="hidden sm:inline">{c.batchLeave}</span>
              </Button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={join} className="rounded-2xl bg-card p-4 ring-1 ring-border">
        <label htmlFor="batch-code" className="text-[14.5px] font-semibold">
          {c.batchJoin}
        </label>
        <p className="text-[13px] text-muted-foreground">{c.batchJoinHint}</p>
        <div className="mt-3 flex gap-2">
          <Input id="batch-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="PSA-9A7K" autoCapitalize="characters" autoComplete="off" maxLength={16} className="num h-11 flex-1 uppercase" />
          <Button type="submit" className="h-11 px-5" disabled={pending || code.trim().length < 4}>
            {c.batchJoinCta}
          </Button>
        </div>
      </form>

      <ResponsiveSheet open={!!leavingBatch} onOpenChange={(o) => !o && setLeaving(null)} title={c.batchLeaveTitle}>
        {leavingBatch && (
          <div className="space-y-4 pb-2">
            <p className="text-[15px]">{fill(c.batchLeaveBody, { b: leavingBatch.batchName, org: leavingBatch.orgName })}</p>
            <div className="flex gap-2">
              <Button variant="outline" className="h-11 flex-1" onClick={() => setLeaving(null)}>
                {c.batchStay}
              </Button>
              <Button
                variant="destructive"
                className="h-11 flex-1"
                onClick={() => {
                  leaveBatch(leavingBatch.batchId);
                  toast(fill(c.batchLeft, { b: leavingBatch.batchName }));
                  setLeaving(null);
                }}
              >
                {c.batchLeave}
              </Button>
            </div>
          </div>
        )}
      </ResponsiveSheet>
    </Section>
  );
}
