"use client";

import { motion } from "motion/react";
import type { BadgeDef } from "@plusmcq/contracts";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Meter } from "@/components/shared/progress-ring";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { cn } from "@/lib/utils";
import { meCopy } from "./copy";
import { useBadgeValues } from "./badge-progress";

/** BDG-01…08: every badge with its rule and progress. */
export function BadgeGrid({ badges }: { badges: (BadgeDef & { value: number; earnedAt?: string })[] }) {
  const c = useCopy(meCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const live = useBadgeValues(badges);
  const merged = badges.map((b) => ({ ...b, value: live[b.id]?.value ?? b.value, target: live[b.id]?.target ?? b.target, earnedAt: live[b.id] ? live[b.id].earnedAt && (b.earnedAt ?? live[b.id].earnedAt) : b.earnedAt }));
  const sorted = [...merged].sort((a, b) => Number(Boolean(b.earnedAt)) - Number(Boolean(a.earnedAt)));
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {sorted.map((b, i) => {
        const earned = Boolean(b.earnedAt);
        const nextTier = b.tiers?.find((t) => t > b.value);
        const target = earned && nextTier ? nextTier : b.target;
        return (
          <motion.li key={b.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }} className={cn("flex flex-col rounded-3xl p-4 ring-1", earned ? "bg-card ring-marigold/40" : "bg-card/60 ring-border")}>
            <span className={cn("grid size-16 place-items-center rounded-2xl", earned ? "bg-marigold-soft" : "bg-muted")}>
              <Emoji3D name={b.art} size={44} className={cn(!earned && "opacity-40 grayscale")} />
            </span>
            <p className="mt-3 font-semibold leading-snug">{bi(b.name)}</p>
            <p className="mt-0.5 flex-1 text-[13px] text-muted-foreground">{bi(b.rule)}</p>
            <div className="mt-3">
              <Meter value={Math.min(1, b.value / target)} barClassName={earned ? "bg-marigold" : "bg-primary"} />
              <p className="num mt-1 text-[12px] text-muted-foreground" suppressHydrationWarning>
                {earned
                  ? nextTier
                    ? fill(c.nextTier, { n: fmt.num(nextTier) })
                    : Date.parse(b.earnedAt!) > 0
                      ? fill(c.earned, { d: fmt.date(b.earnedAt!) })
                      : c.earnedPlain
                  : `${fmt.num(b.value)}/${fmt.num(b.target)} · ${fill(c.toGo, { n: fmt.num(b.target - b.value) })}`}
              </p>
            </div>
          </motion.li>
        );
      })}
    </ul>
  );
}
