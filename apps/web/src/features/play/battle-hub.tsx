"use client";

import { ShieldCheck, Zap, Link2 } from "lucide-react";
import type { Chapter, Subject } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/media/user-avatar";
import { Emoji3D } from "@/components/media/emoji-3d";
import { ForwardLink } from "@/components/shared/nav-link";
import { Section } from "@/components/shared/section";
import { IconTile, ListGroup, ListRow } from "@/components/shared/list";
import { ChipRow } from "@/components/shared/segmented";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useAccount } from "@/stores/account-store";
import { BATTLE_STATS } from "@/data/progress";
import { subjectById } from "@/data/subjects";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { battleCopy } from "./copy";

/** BTL-02 quick match, BTL-04 battle by chapter, BTL-06 safe battles (no chat, reactions only, block and report). */
export function BattleHub({ subjects, chapters }: { subjects: Subject[]; chapters: Chapter[] }) {
  const c = useCopy(battleCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const rating = useAccount((s) => s.battleRating);
  const ratings = useAccount((s) => s.battleRatings);
  const demo = useAccount((s) => s.kind === "demo");
  const [subject, setSubject] = useState(subjects[0]?.id ?? "");
  const subjectName = bi(subjects.find((s) => s.id === subject)?.name);
  return (
    <>
      <section className="flex items-center gap-5 rounded-3xl bg-card p-5 ring-1 ring-border">
        <Emoji3D name="crossed-swords" size={64} />
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-muted-foreground">{c.rating}</p>
          <p className="num display-tight text-[2.4rem] leading-none font-semibold">{fmt.num(rating)}</p>
          {demo && (
            <p className="num mt-1 text-[13px] text-muted-foreground">
              {fill(c.record, { w: fmt.num(BATTLE_STATS.wins), l: fmt.num(BATTLE_STATS.losses), d: fmt.num(BATTLE_STATS.draws) })} · {fill(c.peak, { n: fmt.num(BATTLE_STATS.peak) })}
            </p>
          )}
          <p className="num mt-1 text-[13px] font-medium text-primary">
            {fill(c.subjectRating, { s: subjectName })}: {fmt.num(ratings[subject] ?? rating)}
          </p>
        </div>
      </section>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <Button asChild size="xl" className="h-16 rounded-2xl text-base">
          <ForwardLink href={`/battle/match?s=${subject}`}>
            <Zap />
            {c.quick}
          </ForwardLink>
        </Button>
        <Button asChild size="xl" variant="secondary" className="h-16 rounded-2xl text-base">
          <ForwardLink href="/battle/invite">
            <Link2 />
            {c.friend}
          </ForwardLink>
        </Button>
      </div>

      <Section title={c.byChapter}>
        <ChipRow value={subject} onChange={setSubject} options={subjects.map((s) => ({ value: s.id, label: bi(s.name) }))} />
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {chapters
            .filter((ch) => ch.subjectId === subject)
            .map((ch) => (
              <li key={ch.id}>
                <ForwardLink href={`/battle/match?c=${ch.id}`} className="flex items-center gap-3 rounded-xl bg-card px-3.5 py-3 ring-1 ring-border hover:bg-muted/50">
                  <span className="num grid size-8 place-items-center rounded-lg bg-muted text-sm font-semibold">{fmt.num(ch.number)}</span>
                  <span className="flex-1 truncate text-[15px]">{bi(ch.name)}</span>
                </ForwardLink>
              </li>
            ))}
        </ul>
      </Section>

      {demo && <Section title={c.recent}>
        <ul className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
          {BATTLE_STATS.history.map((b) => {
            const result = b.you > b.them ? "w" : b.you === b.them ? "d" : "l";
            return (
              <li key={b.id} className="flex items-center gap-3 px-4 py-3">
                <UserAvatar seed={b.seed} name={b.opponent} size="md" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{b.opponent}</span>
                  <span className="block text-[12.5px] text-muted-foreground" suppressHydrationWarning>
                    {bi(subjectById.get(b.subjectId)?.name)} · {fmt.relative(b.at)}
                  </span>
                </span>
                <span className="num text-right">
                  <span className="block font-semibold">
                    {fmt.num(b.you)}–{fmt.num(b.them)}
                  </span>
                  <span className={cn("block text-[12px] font-medium", result === "w" ? "text-primary" : result === "l" ? "text-coral" : "text-muted-foreground")}>
                    {b.delta > 0 ? "+" : b.delta < 0 ? "−" : "±"}
                    {fmt.num(Math.abs(b.delta))}
                  </span>
                </span>
              </li>
            );
          })}
        </ul>
      </Section>}

      <ListGroup className="mt-2">
        <ListRow leading={<IconTile className="bg-brand-soft text-brand-ink"><ShieldCheck /></IconTile>} title={c.safe} subtitle={c.safeBody} className="items-start" />
      </ListGroup>
    </>
  );
}
