"use client";

import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import type { Chapter, Subject } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { BookCover } from "@/components/media/book-cover";
import { EmptyState } from "@/components/shared/empty-state";
import { ForwardLink } from "@/components/shared/nav-link";
import { Meter } from "@/components/shared/progress-ring";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useAccount } from "@/stores/account-store";
import { ENTITLEMENTS } from "@/data/billing";
import { useEntitlements } from "@/lib/entitlements";
import { removeChapterOffline, savedBytes } from "@/lib/offline-pack";
import { accountCopy } from "./account-copy";

/** OFF-03: chapters saved for offline practice. */
export function DownloadsView({ chapters, subjects }: { chapters: Chapter[]; subjects: Subject[] }) {
  const c = useCopy(accountCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const downloads = useAccount((s) => s.downloads);
  const toggle = useAccount((s) => s.toggleDownload);
  const { isPlus } = useEntitlements();
  const max = ENTITLEMENTS[isPlus ? "plus" : "free"].offlineChapters;
  const saved = chapters.filter((ch) => downloads.includes(ch.id));
  const kb = Math.round(savedBytes(saved.map((s) => s.id)) / 1024);
  if (!saved.length) return <EmptyState art="mobile-phone-with-arrow" title={c.noDownloads} body={c.noDownloadsBody} action={<Button asChild size="xl"><ForwardLink href="/learn">{c.addMore}</ForwardLink></Button>} />;
  return (
    <>
      <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
        <p className="num text-sm text-muted-foreground">{fill(c.storage, { used: `${fmt.num(Math.round(kb / 100) / 10)} MB`, n: fmt.num(saved.length), max: fmt.num(max) })}</p>
        <Meter value={saved.length / max} className="mt-2 h-2" />
      </div>
      <ul className="mt-4 overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
        {saved.map((ch) => {
          const s = subjects.find((x) => x.id === ch.subjectId)!;
          return (
            <li key={ch.id} className="flex items-center gap-3 px-4 py-3">
              <ForwardLink href={`/practice/chapter/${ch.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                <BookCover subject={s} alt="" className="w-10" sizes="40px" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {fmt.num(ch.number)}. {bi(ch.name)}
                  </span>
                  <span className="block text-[12.5px] text-muted-foreground">{bi(s.name)}</span>
                </span>
              </ForwardLink>
              <button type="button" onClick={() => { toggle(ch.id); toast(c.removed); void removeChapterOffline(ch.id); }} className="grid size-10 place-items-center rounded-xl text-muted-foreground hover:bg-coral-soft hover:text-coral" aria-label={c.remove}>
                <Trash2 className="size-5" />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[13px] text-muted-foreground">{c.syncNote}</p>
      <Button asChild size="xl" variant="secondary" className="mt-4 w-full">
        <ForwardLink href="/learn">{c.addMore}</ForwardLink>
      </Button>
    </>
  );
}
