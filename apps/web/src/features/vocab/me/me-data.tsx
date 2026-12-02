"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { Download, RotateCcw, Upload } from "lucide-react";
import { ListGroup, ListRow } from "@/components/shared/list";
import { Switch } from "@/components/ui/switch";
import { ANALYTICS_AVAILABLE, isAnalyticsOff, setAnalyticsOff, subscribeAnalyticsOff } from "@/lib/analytics";
import { usePrefs } from "@/components/providers/prefs-provider";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { dayKey } from "@/lib/day";
import { saveFile } from "@/lib/save-file";
import { useVocab } from "@/stores/vocab-store";
import { clearSessions } from "@/features/vocab/study/saved-session";
import { makeBackup, parseBackup } from "./backup";
import { meCopy } from "./copy";

type Restorable = NonNullable<ReturnType<typeof parseBackup>>;

/** Back up the store as JSON, restore a checked backup after a confirm, or reset everything. */
export function MeData() {
  const c = useCopy(meCopy);
  const { fmt } = usePrefs();
  const reset = useVocab((s) => s.reset);
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Restorable | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  // The server cannot see the choice, so it renders the switch on; the browser corrects it at once.
  const counting = !useSyncExternalStore(subscribeAnalyticsOff, isAnalyticsOff, () => false);

  async function backup() {
    const s = useVocab.getState();
    const blob = new Blob([JSON.stringify(makeBackup(s), null, 1)], { type: "application/json" });
    if ((await saveFile(blob, `fluvoc-backup-${dayKey()}.json`)) === "saved") toast.success(c.backupDone);
  }

  async function pick(file: File | undefined) {
    if (!file) return;
    const parsed = parseBackup(await file.text(), useVocab.getState().settings);
    if (!parsed) toast.error(c.restoreBad);
    else setPending(parsed);
  }

  return (
    <>
      <ListGroup title={c.data}>
        <ListRow title={c.backup} subtitle={c.backupSub} onClick={() => void backup()} trailing={<Download className="size-4" aria-hidden />} />
        <ListRow title={c.restore} subtitle={c.restoreSub} onClick={() => fileRef.current?.click()} trailing={<Upload className="size-4" aria-hidden />} />
        {ANALYTICS_AVAILABLE && <ListRow title={c.usage} subtitle={c.usageSub} trailing={<Switch checked={counting} onCheckedChange={(on) => setAnalyticsOff(!on)} aria-label={c.usage} />} />}
        <ListRow title={c.reset} subtitle={c.resetSub} destructive onClick={() => setResetOpen(true)} trailing={<RotateCcw className="size-4 text-destructive" aria-hidden />} />
      </ListGroup>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          void pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      <AlertDialog open={pending !== null} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{c.restoreTitle}</AlertDialogTitle>
            <AlertDialogDescription>{fill(c.restoreBody, { n: fmt.num(Object.keys(pending?.cards ?? {}).length), d: fmt.num(Object.keys(pending?.log ?? {}).length) })}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{c.cancel}</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!pending) return;
                useVocab.setState({ cards: pending.cards, log: pending.log, settings: pending.settings, records: pending.records, lessons: pending.lessons, ...(pending.profile ? { profile: pending.profile } : {}) });
                setPending(null);
                toast.success(c.restoreDone);
              }}
            >
              {c.restoreCta}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{c.resetTitle}</AlertDialogTitle>
            <AlertDialogDescription>{c.resetBody}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{c.cancel}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                reset();
                clearSessions();
                toast.success(c.resetDone);
              }}
            >
              {c.resetCta}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
