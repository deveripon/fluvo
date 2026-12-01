"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Crown, Lock, Swords, Trophy, Sparkles } from "lucide-react";
import { useProgress } from "@/stores/progress-store";
import { chapterLevels } from "@/features/today/insights";
import type { Chapter, GameModeDef, Subject } from "@plusmcq/contracts";
import { Emoji3D } from "@/components/media/emoji-3d";
import { ForwardLink } from "@/components/shared/nav-link";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { IconTile, ListGroup, ListRow } from "@/components/shared/list";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useAccount } from "@/stores/account-store";
import { cn } from "@/lib/utils";
import { playCopy } from "./copy";

const LOOK: Record<string, string> = {
  survival: "bg-coral-soft text-coral-ink",
  speed: "bg-marigold-soft text-marigold-ink",
  boss: "bg-graphite text-background",
  rapid: "bg-lagoon-soft text-lagoon-ink",
};

/** GMD-05: the four modes, battles, leagues and events in one place. */
export function PlayHub({ modes, chapters, subjects }: { modes: GameModeDef[]; chapters: Chapter[]; subjects: Subject[] }) {
  const c = useCopy(playCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const rating = useAccount((s) => s.battleRating);
  const [bossOpen, setBossOpen] = useState(false);
  const best = useProgress((s) => s.bestScores);
  const topicStats = useProgress((s) => s.topicStats);
  const bosses = useProgress((s) => s.bossBeaten);
  const placement = useAccount((s) => s.placement);
  const levels = useMemo(() => chapterLevels(topicStats, placement, bosses), [topicStats, placement, bosses]);

  return (
    <>
      <ForwardLink href="/battle" className="pressable relative flex items-center gap-4 overflow-hidden rounded-3xl bg-primary p-5 text-primary-foreground">
        <Emoji3D name="crossed-swords" size={72} />
        <span className="min-w-0 flex-1">
          <span className="block text-[1.3rem] font-semibold">{c.battleTitle}</span>
          <span className="block text-[14px] opacity-90">{c.battleSub}</span>
          <span className="num mt-2 inline-flex items-center gap-1.5 rounded-full bg-black/15 px-2.5 py-0.5 text-[13px] font-semibold">
            <Swords className="size-3.5" aria-hidden />
            {c.rating} {fmt.num(rating)}
          </span>
        </span>
        <ArrowRight className="size-6 shrink-0" aria-hidden />
      </ForwardLink>

      <h2 className="mt-7 mb-3 text-[1.08rem] font-semibold">{c.modes}</h2>
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {modes.map((m) => {
          const body = (
            <>
              <Emoji3D name={m.art} size={56} />
              <span className="mt-3 block text-[1.05rem] font-semibold">{bi(m.name)}</span>
              <span className="mt-1 block text-[13px] leading-snug opacity-90">{bi(m.blurb)}</span>
              <span className="mt-3 flex flex-wrap gap-1.5">
                <span className="num inline-block rounded-full px-2 py-0.5 text-[12px] font-semibold ring-1 ring-current/30">{fill(c.xpBoost, { n: fmt.num(m.xpMultiplier) })}</span>
                <span className="num inline-block rounded-full bg-black/10 px-2 py-0.5 text-[12px] font-semibold">{best[m.id] ? fill(c.bestLabel, { n: fmt.num(best[m.id]) }) : c.noBest}</span>
              </span>
            </>
          );
          const cls = cn("pressable flex h-full w-full flex-col items-start rounded-3xl p-4 text-left", LOOK[m.id]);
          return (
            <li key={m.id}>
              {m.id === "boss" ? (
                <button type="button" className={cls} onClick={() => setBossOpen(true)}>
                  {body}
                </button>
              ) : (
                <ForwardLink href={`/play/${m.id}`} className={cls}>
                  {body}
                </ForwardLink>
              )}
            </li>
          );
        })}
      </ul>

      <ListGroup className="mt-7">
        <ListRow href="/leaderboard" leading={<IconTile className="bg-marigold-soft text-marigold-ink"><Trophy /></IconTile>} title={c.leaderboard} />
        <ListRow href="/events" leading={<IconTile className="bg-rose-soft text-rose-ink"><Sparkles /></IconTile>} title={c.events} />
      </ListGroup>

      <ResponsiveSheet open={bossOpen} onOpenChange={setBossOpen} title={c.pickChapter} description={c.bossRule}>
        <div className="space-y-5">
          {subjects.map((s) => {
            const list = chapters.filter((ch) => ch.subjectId === s.id);
            if (!list.length) return null;
            return (
              <div key={s.id}>
                <p className="mb-1.5 text-[13px] font-medium text-muted-foreground">{bi(s.name)}</p>
                <ul className="overflow-hidden rounded-2xl ring-1 ring-border [&>li+li]:border-t">
                  {list.map((ch) => {
                    const level = levels[ch.id] ?? "not-started";
                    const beaten = bosses.includes(ch.id);
                    const open = beaten || level === "proficient" || level === "mastered";
                    return (
                      <li key={ch.id}>
                        {open ? (
                          <ForwardLink href={`/play/boss/${ch.id}`} className="flex items-center gap-3 px-3.5 py-3 hover:bg-muted">
                            <span className="num grid size-8 place-items-center rounded-lg bg-muted text-sm font-semibold">{fmt.num(ch.number)}</span>
                            <span className="flex-1 text-[15px]">{bi(ch.name)}</span>
                            {beaten ? (
                              <span className="inline-flex items-center gap-1 text-[12.5px] font-medium text-marigold-ink">
                                <Crown className="size-4" />
                                {c.bossBeatenTag}
                              </span>
                            ) : (
                              <Emoji3D name="dragon" size={24} />
                            )}
                          </ForwardLink>
                        ) : (
                          <div className="flex items-center gap-3 px-3.5 py-3 text-muted-foreground" aria-disabled>
                            <span className="num grid size-8 place-items-center rounded-lg bg-muted text-sm font-semibold">{fmt.num(ch.number)}</span>
                            <span className="flex-1 text-[15px]">{bi(ch.name)}</span>
                            <span className="inline-flex items-center gap-1 text-[12px]">
                              <Lock className="size-3.5" />
                              {c.bossLocked}
                            </span>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      </ResponsiveSheet>
    </>
  );
}
