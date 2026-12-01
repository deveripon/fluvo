"use client";

import { useLiveChapters } from "./use-live-chapters";
import { CloudDownload, CircleCheck } from "lucide-react";
import type { Chapter } from "@plusmcq/contracts";
import type { ChapterProgress } from "@/services";
import { MasteryMeter, MASTERY_LABEL } from "@/components/shared/mastery";
import { ForwardLink } from "@/components/shared/nav-link";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useAccount } from "@/stores/account-store";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/utils";
import { learnCopy } from "./copy";
import { useOfflineToggle } from "./use-offline-toggle";

/** Chapters of a subject with mastery and offline download (SYL-02, OFF-03). */
export function ChapterList({ subjectSlug, chapters, progress: server }: { subjectSlug: string; chapters: Chapter[]; progress: ChapterProgress[] }) {
  const progress = useLiveChapters(chapters[0]?.subjectId ?? "", server);
  const c = useCopy(learnCopy);
  const bi = useBi();
  const { fmt, locale } = usePrefs();
  const downloads = useAccount((s) => s.downloads);
  const toggle = useOfflineToggle();
  const byId = new Map(progress.map((p) => [p.chapterId, p]));
  return (
    <ol className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
      {chapters.map((ch) => {
        const p = byId.get(ch.id);
        const saved = downloads.includes(ch.id);
        const acc = p && p.answered ? p.correct / p.answered : 0;
        return (
          <li key={ch.id} className="flex items-center">
            <ForwardLink href={`/learn/${subjectSlug}/${ch.id}`} className="flex min-w-0 flex-1 items-center gap-3.5 py-3 pr-2 pl-4 hover:bg-muted/50">
              <span className={cn("num grid size-10 shrink-0 place-items-center rounded-xl text-[15px] font-semibold", p?.level === "mastered" ? "bg-primary text-primary-foreground" : "bg-muted text-foreground/80")}>{fmt.num(ch.number)}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15.5px] font-medium">{bi(ch.name)}</span>
                <span className="mt-1 flex items-center gap-2.5 text-[12.5px] text-muted-foreground">
                  {p && p.level !== "not-started" ? (
                    <>
                      <MasteryMeter level={p.level} label={MASTERY_LABEL[p.level][locale]} />
                      <span>{MASTERY_LABEL[p.level][locale]}</span>
                      <span className="num">· {fmt.pct(acc)}</span>
                    </>
                  ) : (
                    <span>{c.notStarted}</span>
                  )}
                </span>
              </span>
            </ForwardLink>
            <button
              type="button"
              onClick={() => {
                haptic("tap");
                void toggle(ch.id);
              }}
              className={cn("mr-2 grid size-10 shrink-0 place-items-center rounded-xl hover:bg-muted", saved ? "text-primary" : "text-muted-foreground/70")}
              aria-label={saved ? c.downloaded : c.download}
              aria-pressed={saved}
            >
              {saved ? <CircleCheck className="size-5" /> : <CloudDownload className="size-5" />}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export function ChapterSummaryLine({ count, answered }: { count: number; answered: number }) {
  const c = useCopy(learnCopy);
  const { fmt } = usePrefs();
  return <>{fill(c.chapterCount, { n: fmt.num(count), q: fmt.num(answered) })}</>;
}
