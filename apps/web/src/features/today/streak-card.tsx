"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { CalendarOff, Check, RotateCcw, Snowflake } from "lucide-react";
import { Emoji3D } from "@/components/media/emoji-3d";
import { ProgressRing } from "@/components/shared/progress-ring";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { FREEZE_COST, MAX_FREEZES, useProgress } from "@/stores/progress-store";
import { cn } from "@/lib/utils";
import { addDays, dayKey } from "@/lib/day";
import { ForwardLink } from "@/components/shared/nav-link";
import { PAUSE_WINDOWS } from "@/data/progress";
import { BADGES } from "@/data/game";
import { useNow } from "@/hooks/use-clock";
import { todayCopy } from "./copy";

/**
 * Streak and today's target together (STK-02…06): the reason to open the app every day.
 * The week runs Saturday to Friday, as the school week does in Bangladesh.
 */
export function StreakCard() {
  const c = useCopy(todayCopy);
  const bi = useBi();
  const { fmt, locale } = usePrefs();
  const streak = useProgress((s) => s.streak);
  const longest = useProgress((s) => s.longestStreak);
  const freezes = useProgress((s) => s.freezes);
  const done = useProgress((s) => s.todayDone);
  const target = useProgress((s) => s.todayTarget);
  const pausedDays = useProgress((s) => s.pausedDays);
  const activeDays = useProgress((s) => s.activeDays);
  const frozenDays = useProgress((s) => s.frozenDays);
  const xp = useProgress((s) => s.xp);
  const repair = useProgress((s) => s.repair);
  const buyFreeze = useProgress((s) => s.buyFreeze);
  const now = useNow();
  const setPausedDays = useProgress((s) => s.setPausedDays);
  const [pauseOpen, setPauseOpen] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);

  const today = dayKey(now);
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(today, i - 6);
    return { date, done: activeDays.includes(date), frozen: frozenDays.includes(date) };
  });
  // STK-03: the next streak badge tier.
  const tiers = BADGES.find((b) => b.id === "warrior-7")?.tiers ?? [7, 20, 50, 100];
  const nextTier = tiers.find((t) => t > streak);
  const repairOpen = repair && Date.parse(repair.until) > now;
  const weekday = new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { weekday: "narrow", timeZone: "Asia/Dhaka" });
  const ratio = Math.min(1, done / target);

  return (
    <section className="rounded-3xl bg-card p-5 ring-1 ring-border" aria-label={c.streak}>
      <div className="flex items-center gap-4">
        <motion.div initial={{ scale: 0.6, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 14 }}>
          <Emoji3D name="fire" size={64} priority />
        </motion.div>
        <div className="min-w-0 flex-1">
          <p className="num display-tight text-[2.6rem] leading-none font-semibold text-marigold-ink">{fmt.num(streak)}</p>
          <p className="mt-1 text-[14px] text-muted-foreground">
            {c.streak} · {fill(c.longest, { n: fmt.num(longest) })}
          </p>
        </div>
        <ProgressRing value={ratio} size={78} stroke={8} barClassName={ratio >= 1 ? "stroke-primary" : "stroke-marigold"}>
          <span className="text-center leading-none">
            <span className="num block text-lg font-semibold">{fmt.num(done)}</span>
            <span className="num block text-[11px] text-muted-foreground">/{fmt.num(target)}</span>
          </span>
        </ProgressRing>
      </div>

      <ol className="mt-5 grid grid-cols-7 gap-1.5" aria-label={c.streak}>
        {last7.map((d, i) => {
          const isToday = i === last7.length - 1;
          const paused = pausedDays.includes(d.date);
          return (
            <li key={d.date} className="flex flex-col items-center gap-1.5">
              <span className="text-[11px] text-muted-foreground">{weekday.format(new Date(`${d.date}T06:00:00Z`))}</span>
              <span
                className={cn(
                  "grid size-9 place-items-center rounded-full text-[13px] font-semibold",
                  d.done && !isToday && "bg-marigold text-[#3d2600]",
                  d.frozen && "bg-lagoon-soft text-lagoon-ink",
                  paused && "bg-muted text-muted-foreground",
                  !d.done && !d.frozen && !isToday && !paused && "bg-muted text-muted-foreground/50",
                  isToday && (ratio >= 1 || d.done ? "bg-primary text-primary-foreground" : "ring-2 ring-marigold ring-offset-2 ring-offset-card"),
                )}
                aria-label={d.date}
              >
                {d.frozen ? <Snowflake className="size-4" /> : d.done || (isToday && ratio >= 1) ? <Check className="size-4" strokeWidth={3} /> : isToday ? fmt.num(Number(d.date.slice(-2))) : "·"}
              </span>
            </li>
          );
        })}
      </ol>

      {repairOpen && repair && (
        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-coral-soft p-3.5 text-coral-ink">
          <RotateCcw className="size-5 shrink-0" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{fill(c.repairTitle, { n: fmt.num(repair.lost) })}</p>
            <p className="text-[13px]" suppressHydrationWarning>
              {fill(c.repairBody, { t: fmt.relative(repair.until), d: fmt.num(repair.done) })}
            </p>
          </div>
          <Button asChild size="lg" className="rounded-xl bg-coral text-white hover:bg-coral/90">
            <ForwardLink href="/practice/daily">{c.repairCta}</ForwardLink>
          </Button>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3.5 text-[13.5px]">
        <span className="font-medium text-foreground/80">
          {ratio >= 1 ? c.targetDone : fill(c.targetLeft, { n: fmt.num(Math.max(0, target - done)) })}
          {nextTier && <span className="block text-[12.5px] font-normal text-muted-foreground">{fill(c.nextBadge, { n: fmt.num(nextTier - streak), badge: bi(BADGES.find((b) => b.id === "warrior-7")!.name).replace(/\d+|[০-৯]+/, fmt.num(nextTier)) })}</span>}
        </span>
        <span className="flex items-center gap-1">
          <Popover>
            <PopoverTrigger className="inline-flex h-8 items-center gap-1.5 rounded-full bg-lagoon-soft px-3 font-medium text-lagoon-ink">
              <Snowflake className="size-3.5" aria-hidden />
              {fill(c.freezes, { n: fmt.num(freezes) })}
            </PopoverTrigger>
            <PopoverContent className="w-72 text-sm">
              <p>{fill(c.freezeInfo, { cost: fmt.num(FREEZE_COST), max: fmt.num(MAX_FREEZES) })}</p>
              <Button
                size="lg"
                variant="secondary"
                className="mt-3 w-full rounded-xl"
                disabled={freezes >= MAX_FREEZES || xp < FREEZE_COST}
                onClick={() => {
                  if (buyFreeze()) toast.success(c.freezeBought);
                }}
              >
                <Snowflake />
                {freezes >= MAX_FREEZES ? fill(c.freezeFull, { max: fmt.num(MAX_FREEZES) }) : xp < FREEZE_COST ? fill(c.freezePoor, { n: fmt.num(FREEZE_COST - xp) }) : fill(c.buyFreeze, { cost: fmt.num(FREEZE_COST) })}
              </Button>
            </PopoverContent>
          </Popover>
          <button type="button" onClick={() => setPauseOpen(true)} className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-medium text-muted-foreground hover:bg-muted">
            <CalendarOff className="size-3.5" aria-hidden />
            {c.pause}
          </button>
        </span>
      </div>

      <ResponsiveSheet
        open={pauseOpen}
        onOpenChange={setPauseOpen}
        title={c.pauseTitle}
        description={c.pauseBody}
        footer={
          <Button
            size="xl"
            className="w-full"
            disabled={picked.length === 0}
            onClick={() => {
              const days = PAUSE_WINDOWS.filter((w) => picked.includes(w.id)).flatMap((w) => {
                const out: string[] = [];
                for (let d = new Date(w.from); d <= new Date(w.to); d.setDate(d.getDate() + 1)) out.push(d.toISOString().slice(0, 10));
                return out;
              });
              setPausedDays(days);
              setPauseOpen(false);
              toast.success(c.pauseSaved);
            }}
          >
            {c.pauseSet}
          </Button>
        }
      >
        <div className="space-y-2">
          {PAUSE_WINDOWS.map((w) => {
            const on = picked.includes(w.id);
            return (
              <button
                key={w.id}
                type="button"
                aria-pressed={on}
                onClick={() => setPicked((p) => (on ? p.filter((x) => x !== w.id) : [...p, w.id]))}
                className={cn("flex w-full items-center gap-3 rounded-xl p-3 text-left ring-1", on ? "bg-brand-soft ring-primary/50" : "ring-border hover:bg-muted")}
              >
                <Emoji3D name={w.id === "eid" ? "crescent-moon" : "memo"} size={36} />
                <span className="flex-1">
                  <span className="block font-medium">{bi(w.label)}</span>
                  <span className="num block text-[13px] text-muted-foreground">
                    {fmt.date(w.from, { day: "numeric", month: "long" })} – {fmt.date(w.to, { day: "numeric", month: "long" })}
                  </span>
                </span>
                {on && <span className="text-sm font-semibold text-primary">{c.pauseOn}</span>}
              </button>
            );
          })}
        </div>
      </ResponsiveSheet>
    </section>
  );
}
