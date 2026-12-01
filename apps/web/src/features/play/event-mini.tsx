"use client";

import type { SeasonEvent } from "@plusmcq/contracts";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Meter } from "@/components/shared/progress-ring";
import { ForwardLink } from "@/components/shared/nav-link";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi } from "@/i18n/use-copy";

/** Compact running-event card (EVT-01). */
export function EventMini({ event }: { event: SeasonEvent }) {
  const bi = useBi();
  const { fmt } = usePrefs();
  return (
    <ForwardLink href="/events" className="flex items-center gap-3 rounded-3xl bg-card p-4 ring-1 ring-border">
      <Emoji3D name={event.art} size={44} />
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{bi(event.name)}</span>
        <Meter value={event.progress / event.goal} className="mt-2" barClassName="bg-marigold" />
        <span className="num mt-1 block text-[12px] text-muted-foreground">
          {fmt.num(event.progress)}/{fmt.num(event.goal)}
        </span>
      </span>
    </ForwardLink>
  );
}
