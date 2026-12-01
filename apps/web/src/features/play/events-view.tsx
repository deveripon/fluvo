"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check } from "lucide-react";
import type { SeasonEvent } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Meter } from "@/components/shared/progress-ring";
import { Section } from "@/components/shared/section";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { PRIZE_DRAW } from "@/data/game";
import { CERTIFICATES } from "@/data/progress";
import { eventCopy } from "./copy";
import { useNow } from "@/hooks/use-clock";

/** EVT-01, EVT-02, EVT-03. */
export function EventsView({ events }: { events: SeasonEvent[] }) {
  const now = useNow();
  const c = useCopy(eventCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [joined, setJoined] = useState<string[]>(["test-exam-sprint"]);
  return (
    <>
      <ul className="space-y-3">
        {events.map((e) => {
          const running = Date.parse(e.startsAt) <= now;
          const isJoined = joined.includes(e.id);
          return (
            <li key={e.id} className="rounded-3xl bg-card p-5 ring-1 ring-border">
              <div className="flex items-start gap-4">
                <Emoji3D name={e.art} size={60} />
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] font-medium text-muted-foreground" suppressHydrationWarning>
                    {running ? c.running : c.upcoming} · {running ? fill(c.ends, { d: fmt.date(e.endsAt, { day: "numeric", month: "long" }) }) : fill(c.starts, { d: fmt.date(e.startsAt, { day: "numeric", month: "long" }) })}
                  </p>
                  <h3 className="text-[1.15rem] leading-snug font-semibold">{bi(e.name)}</h3>
                  <p className="mt-1 text-[14.5px] text-muted-foreground">{bi(e.blurb)}</p>
                </div>
              </div>
              {running && (
                <div className="mt-4">
                  <Meter value={e.progress / e.goal} barClassName="bg-marigold" className="h-2" />
                  <p className="num mt-1 text-[12.5px] text-muted-foreground">
                    {fmt.num(e.progress)} / {fmt.num(e.goal)}
                  </p>
                </div>
              )}
              <div className="mt-4 flex items-center justify-between gap-3 border-t pt-3">
                <p className="text-[13.5px]">
                  <span className="text-muted-foreground">{c.reward}: </span>
                  {bi(e.reward)}
                </p>
                <Button
                  size="lg"
                  variant={isJoined ? "soft" : "default"}
                  className="rounded-xl"
                  onClick={() => {
                    if (isJoined) return;
                    setJoined((j) => [...j, e.id]);
                    toast.success(c.joined);
                  }}
                >
                  {isJoined && <Check />}
                  {isJoined ? c.joined : c.join}
                </Button>
              </div>
            </li>
          );
        })}
      </ul>

      <Section title={fill(c.draw, { m: bi(PRIZE_DRAW.month) })}>
        <div className="rounded-3xl bg-paper p-5 ring-1 ring-paper-line">
          <p className="text-[14.5px]">
            <span className="font-semibold">{c.drawRule}: </span>
            {bi(PRIZE_DRAW.rule)}
          </p>
          <div className="mt-4 flex gap-2" aria-label={fill(c.drawProgress, { n: fmt.num(PRIZE_DRAW.entered), t: fmt.num(PRIZE_DRAW.needed) })}>
            {Array.from({ length: PRIZE_DRAW.needed }, (_, i) => (
              <span key={i} className={i < PRIZE_DRAW.entered ? "grid size-10 place-items-center rounded-full bg-primary text-primary-foreground" : "grid size-10 place-items-center rounded-full border-[1.5px] border-dashed border-foreground/30"}>
                {i < PRIZE_DRAW.entered && <Check className="size-5" />}
              </span>
            ))}
          </div>
          <p className="num mt-2 text-[13px] text-muted-foreground">{fill(c.drawProgress, { n: fmt.num(PRIZE_DRAW.entered), t: fmt.num(PRIZE_DRAW.needed) })}</p>
          <p className="mt-5 mb-2 text-[13px] font-semibold text-muted-foreground">{c.prizes}</p>
          <ul className="grid gap-2 sm:grid-cols-3">
            {PRIZE_DRAW.prizes.map((p) => (
              <li key={p.art} className="flex items-center gap-2.5 rounded-xl bg-card p-2.5 ring-1 ring-border">
                <Emoji3D name={p.art} size={32} />
                <span className="text-[14px]">{bi(p.name)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[12.5px] text-muted-foreground">{c.noCash}</p>
        </div>
      </Section>

      <Section title={c.certificates}>
        <ul className="grid gap-3 sm:grid-cols-3">
          {CERTIFICATES.map((cert) => (
            <li key={cert.id} className="rounded-2xl border-2 border-double border-marigold/50 bg-card p-4">
              <Emoji3D name={cert.art} size={36} />
              <p className="mt-2 font-semibold leading-snug">{bi(cert.title)}</p>
              <p className="num mt-1 text-[12.5px] text-muted-foreground">{bi(cert.detail)}</p>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
