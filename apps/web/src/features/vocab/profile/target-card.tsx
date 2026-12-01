"use client";

import { useMemo } from "react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { Meter } from "@/components/shared/progress-ring";
import { Pill } from "@/components/shared/pill";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useNow } from "@/hooks/use-clock";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { dayKey } from "@/lib/day";
import { targetProgress, type TargetProgress } from "@/lib/profile";
import { learnedIds, useVocab } from "@/stores/vocab-store";
import { profileCopy } from "./copy";

const STATUS: Record<TargetProgress["status"], { key: "statusDone" | "statusAhead" | "statusOnTrack" | "statusBehind" | "statusEnded"; tone: "brand" | "lagoon" | "marigold" | "coral" | "neutral"; art: string }> = {
  done: { key: "statusDone", tone: "brand", art: "trophy" },
  ahead: { key: "statusAhead", tone: "brand", art: "rocket" },
  "on-track": { key: "statusOnTrack", tone: "lagoon", art: "bullseye" },
  behind: { key: "statusBehind", tone: "marigold", art: "running-shoe" },
  ended: { key: "statusEnded", tone: "neutral", art: "hourglass-done" },
};

/** Learned words against the target: the meter, days left, the pace needed and an honest status. */
export function TargetCard({ action, className }: { action?: React.ReactNode; className?: string }) {
  const c = useCopy(profileCopy);
  const { fmt } = usePrefs();
  const now = useNow();
  const target = useVocab((s) => s.profile?.target);
  const cards = useVocab((s) => s.cards);
  const p = useMemo(() => (target ? targetProgress(target, learnedIds({ cards, log: {} }).length, dayKey(now)) : null), [target, cards, now]);
  if (!target || !p) return null;
  const st = STATUS[p.status];

  return (
    <section className={className ?? "rounded-3xl bg-card p-5 ring-1 ring-border"} aria-label={c.targetCard}>
      <div className="flex items-start gap-4">
        <LiveEmoji name={st.art} size={52} react={p.status} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-[13px] text-muted-foreground">{c.targetCard}</p>
            <Pill tone={st.tone}>{c[st.key]}</Pill>
          </div>
          <p className="num mt-1 text-[1.15rem] leading-snug font-semibold">{fill(c.targetLine, { l: fmt.num(p.learned), w: fmt.num(p.words) })}</p>
          <p className="num text-[13px] text-muted-foreground">{fill(c.until, { d: fmt.date(`${target.by}T06:00:00Z`, { day: "numeric", month: "long", year: "numeric" }) })}</p>
        </div>
      </div>
      <Meter value={p.ratio} className="mt-4 h-2" label={fill(c.targetLine, { l: fmt.num(p.learned), w: fmt.num(p.words) })} />
      <div className="num mt-2 flex flex-wrap justify-between gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
        <span>{p.status === "ended" ? c.endedHint : p.status === "done" ? fmt.pct(1) : p.daysLeft === 0 ? c.lastDay : fill(c.daysLeft, { n: fmt.num(p.daysLeft) })}</span>
        {p.status !== "done" && p.status !== "ended" && <span>{fill(c.perDay, { n: fmt.num(p.perDay) })}</span>}
      </div>
      {action && <div className="mt-4">{action}</div>}
    </section>
  );
}
