"use client";

import { useMemo } from "react";
import { ArrowRight } from "lucide-react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { ForwardLink } from "@/components/shared/nav-link";
import { useFormat } from "@/components/providers/prefs-provider";
import { useClientValue } from "@/hooks/use-hydrated";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { studyCopy } from "@/features/vocab/study/copy";
import { parseLast, readLastRaw } from "@/features/vocab/study/saved-session";
import { TITLE } from "@/features/vocab/study/modes";

/**
 * "Pick up where you left off": shown on Today when a study session from today was left part
 * way, and it opens that feed at the card that was in view. Read from the phone after first paint.
 */
export function ResumeCard({ today }: { today: string }) {
  const c = useCopy(studyCopy);
  const fmt = useFormat();
  const raw = useClientValue(readLastRaw, null);
  const last = useMemo(() => parseLast(raw, today), [raw, today]);
  if (!last) return null;
  const title = c[TITLE[last.mode]];
  return (
    <ForwardLink href={last.href} className="pressable rise-in flex items-center gap-4 rounded-3xl bg-brand-soft p-4 text-brand-ink">
      <LiveEmoji name="bookmark" size={48} />
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{c.resumeTitle}</span>
        <span className="num block truncate text-[13px] opacity-90">{last.done === 1 ? fill(c.resumeSubOne, { t: title }) : fill(c.resumeSub, { t: title, n: fmt.num(last.done) })}</span>
      </span>
      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground" aria-hidden>
        <ArrowRight className="size-5" />
      </span>
    </ForwardLink>
  );
}
