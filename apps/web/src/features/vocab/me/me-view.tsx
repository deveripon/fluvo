"use client";

import { ShareButton } from "@/features/vocab/share/share-button";
import { Deferred } from "@/components/shared/deferred";
import { useMemo, useState } from "react";
import { Pencil } from "lucide-react";
import { UserAvatar } from "@/components/media/user-avatar";
import { Button } from "@/components/ui/button";
import { EditProfileSheet, EditTargetSheet } from "@/features/vocab/profile/profile-sheets";
import { TargetCard } from "@/features/vocab/profile/target-card";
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

/**
 * Me, cloned from PLUS-MCQ's profile and settings: who (from the learner's own profile), the
 * target, how far, the records, twelve weeks of practice, settings and data.
 */
export function MeView() {
  const c = useCopy(meCopy);
  const { fmt } = usePrefs();
  const now = useNow();
  const cards = useVocab((s) => s.cards);
  const log = useVocab((s) => s.log);
  const goal = useVocab((s) => s.settings.dailyGoal);
  const profile = useVocab((s) => s.profile);
  const records = useVocab((s) => s.records);
  const today = dayKey(now);
  const [editing, setEditing] = useState(false);
  const [targeting, setTargeting] = useState(false);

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
  const name = profile?.name ?? c.you;

  return (
    <div className="pb-8">
      <section className="flex flex-col items-center pt-4 text-center sm:flex-row sm:items-center sm:gap-6 sm:text-left">
        <button type="button" onClick={() => setEditing(true)} className="pressable rounded-full outline-offset-4" aria-label={c.editProfile} disabled={!profile}>
          <UserAvatar seed={profile?.avatarSeed ?? "fluvo"} name={name} size="2xl" />
        </button>
        <div className="mt-3 min-w-0 flex-1 sm:mt-0">
          <h1 className="display-tight text-[1.9rem] leading-tight font-semibold break-words">{name}</h1>
          {profile?.about ? <p className="text-[14.5px] text-muted-foreground">{profile.about}</p> : <p className="text-[14.5px] text-muted-foreground">{fill(c.tagline, { n: fmt.num(DAYS.length) })}</p>}
          {profile && <p className="num mt-1 text-[12.5px] text-muted-foreground">{fill(c.since, { d: fmt.date(`${profile.startedAt}T06:00:00Z`, { day: "numeric", month: "long", year: "numeric" }) })}</p>}
        </div>
        {profile && (
          <div className="mt-3 flex items-center gap-2 sm:mt-0">
            <Button variant="outline" size="lg" className="h-10 rounded-xl" onClick={() => setEditing(true)}>
              <Pencil aria-hidden />
              {c.editProfile}
            </Button>
            <ShareButton what={{ kind: "profile" }} look="button" />
          </div>
        )}
      </section>

      <TargetCard
        className="mt-6 rounded-3xl bg-card p-5 ring-1 ring-border"
        action={
          <Button variant="secondary" size="lg" className="h-10 rounded-xl" onClick={() => setTargeting(true)}>
            {c.changeTarget}
          </Button>
        }
      />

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

      <section className="mt-3 rounded-2xl bg-card p-4 ring-1 ring-border" aria-label={c.records}>
        <p className="mb-3 text-[13px] font-medium text-muted-foreground">{c.records}</p>
        <div className="grid grid-cols-3 gap-x-3 gap-y-5 text-center">
          <Stat value={fmt.num(records.bestSession)} label={c.bestSession} tone="text-primary" />
          <Stat value={fmt.num(records.bestCombo)} label={c.bestCombo} tone="text-marigold-ink" />
          <Stat value={fmt.num(records.grammarAnswered)} label={records.grammarAnswered ? `${c.grammar} · ${fill(c.grammarSub, { p: fmt.pct(records.grammarCorrect / records.grammarAnswered) })}` : c.grammar} />
        </div>
      </section>

      <Deferred minHeight={1400}>
        <div className="mt-3">
          <ActivityHeatmap log={log} today={today} goal={Math.max(1, goal)} />
        </div>

        <div className="mt-6 space-y-6">
          <MeSettings />
          <MeData />
        </div>
      </Deferred>

      <p className="mt-6 text-center text-[12.5px] text-muted-foreground">{c.footer}</p>
      <EditProfileSheet open={editing} onOpenChange={setEditing} />
      <EditTargetSheet open={targeting} onOpenChange={setTargeting} />
    </div>
  );
}
