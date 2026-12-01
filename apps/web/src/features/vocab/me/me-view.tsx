"use client";

import { useMemo } from "react";
import { UserAvatar } from "@/components/media/user-avatar";
import { Stat } from "@/components/shared/stat";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useNow } from "@/hooks/use-clock";
import { dayKey } from "@/lib/day";
import { DAYS, SENTENCES } from "@/lib/vocab";
import { isMastered, learnedIds, streakOf, useVocab } from "@/stores/vocab-store";
import { ActivityHeatmap } from "./activity-heatmap";
import { meCopy } from "./copy";
import { MeData } from "./me-data";
import { MeSettings } from "./me-settings";

/** Me, cloned from PLUS-MCQ's profile and settings: who, how far, twelve weeks of practice, settings and data. */
export function MeView() {
  const c = useCopy(meCopy);
  const { fmt } = usePrefs();
  const now = useNow();
  const cards = useVocab((s) => s.cards);
  const log = useVocab((s) => s.log);
  const goal = useVocab((s) => s.settings.dailyGoal);
  const today = dayKey(now);

  const stats = useMemo(() => {
    const state = { cards, log };
    return {
      words: learnedIds(state).length,
      sentences: SENTENCES.filter((x) => cards[x.id]).length,
      mastered: Object.keys(cards).filter((id) => isMastered(state, id)).length,
      streak: streakOf(state, today),
      reviewed: Object.values(log).reduce((sum, d) => sum + d.c, 0),
    };
  }, [cards, log, today]);
  const first = DAYS[0]?.id;

  return (
    <div className="pb-8">
      <section className="flex flex-col items-center pt-4 text-center sm:flex-row sm:items-center sm:gap-6 sm:text-left">
        <UserAvatar seed="ripon" name={c.name} size="2xl" />
        <div className="mt-3 min-w-0 sm:mt-0">
          <h1 className="display-tight text-[1.9rem] leading-tight font-semibold">{c.name}</h1>
          <p className="text-[14.5px] text-muted-foreground">{fill(c.tagline, { n: fmt.num(DAYS.length) })}</p>
          {first && <p className="num mt-1 text-[12.5px] text-muted-foreground">{fill(c.since, { d: fmt.date(`${first}T06:00:00Z`, { day: "numeric", month: "long", year: "numeric" }) })}</p>}
        </div>
      </section>

      <section className="mt-6 rounded-2xl bg-card p-4 ring-1 ring-border" aria-label={c.stats}>
        <div className="grid grid-cols-3 gap-x-3 gap-y-5 text-center">
          <Stat value={fmt.num(stats.words)} label={c.wordsLearned} />
          <Stat value={fmt.num(stats.sentences)} label={c.sentencesLearned} />
          <Stat value={fmt.num(stats.mastered)} label={c.mastered} tone="text-primary" />
          <Stat value={fmt.num(stats.streak.current)} label={c.streak} tone="text-marigold-ink" />
          <Stat value={fmt.num(stats.streak.best)} label={c.best} />
          <Stat value={fmt.num(stats.reviewed)} label={c.reviewed} />
        </div>
        <p className="mt-4 border-t pt-3 text-[12.5px] text-muted-foreground">{c.masteredHelp}</p>
      </section>

      <div className="mt-3">
        <ActivityHeatmap log={log} today={today} goal={Math.max(1, goal)} />
      </div>

      <div className="mt-6 space-y-6">
        <MeSettings />
        <MeData />
      </div>

      <p className="mt-6 text-center text-[12.5px] text-muted-foreground">{c.footer}</p>
    </div>
  );
}
