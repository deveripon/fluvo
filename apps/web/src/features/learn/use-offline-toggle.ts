"use client";

import { toast } from "sonner";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useAccount } from "@/stores/account-store";
import { useEntitlements } from "@/lib/entitlements";
import { ENTITLEMENTS } from "@/data/billing";
import { removeChapterOffline, saveChapterOffline } from "@/lib/offline-pack";
import { learnCopy } from "./copy";

/** OFF-03: one toggle for every download button, with the plan's chapter limit (free: 1). */
export function useOfflineToggle() {
  const c = useCopy(learnCopy);
  const downloads = useAccount((s) => s.downloads);
  const toggle = useAccount((s) => s.toggleDownload);
  const { isPlus } = useEntitlements();
  const max = ENTITLEMENTS[isPlus ? "plus" : "free"].offlineChapters;
  return async (chapterId: string) => {
    if (downloads.includes(chapterId)) {
      toggle(chapterId);
      toast(c.downloadRemoved);
      await removeChapterOffline(chapterId);
      return;
    }
    if (downloads.length >= max) {
      toast.error(fill(isPlus ? c.downloadFull : c.downloadFree, { n: String(max) }));
      return;
    }
    toggle(chapterId);
    const id = toast.loading(c.downloading);
    const r = await saveChapterOffline(chapterId);
    toast[r === "saved" ? "success" : "message"](r === "saved" ? c.downloadDone : c.downloadLater, { id });
  };
}
