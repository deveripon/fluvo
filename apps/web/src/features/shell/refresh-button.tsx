"use client";

/*
 * What and why: a small button in the header corner that fetches the newest Fluvoc from the
 * network and reloads, so the learner can refresh at any time (Ripon, 3 Dec 2026). The installed
 * app has no browser bar to pull or reload from.
 */

import { RotateCw } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useCopy } from "@/i18n/use-copy";
import { haptic } from "@/lib/haptics";
import { checkRelease } from "@/lib/release";
import { cn } from "@/lib/utils";
import { shellCopy } from "./copy";

/** Reloads the screen from the network copy; with no connection it says so and keeps the saved one. */
export function RefreshButton({ className }: { className?: string }) {
  const c = useCopy(shellCopy);
  const [busy, setBusy] = useState(false);
  const refresh = async () => {
    if (busy) return;
    setBusy(true);
    haptic("tap");
    if ((await checkRelease({ keepFresh: true })) === "offline") {
      setBusy(false);
      toast(c.refreshOffline);
      return;
    }
    window.location.reload();
  };
  return (
    <button
      type="button"
      onClick={refresh}
      aria-busy={busy}
      aria-label={c.refresh}
      title={c.refresh}
      className={cn("-mr-2 grid size-10 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground", className)}
    >
      <RotateCw className={cn("size-5", busy && "animate-spin motion-reduce:animate-none")} aria-hidden />
    </button>
  );
}
