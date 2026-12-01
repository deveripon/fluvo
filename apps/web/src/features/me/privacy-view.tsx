"use client";

import { toast } from "sonner";
import { Check, Download, Hourglass, ShieldCheck, Trash2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { IconTile, ListGroup, ListRow } from "@/components/shared/list";
import { Segmented } from "@/components/shared/segmented";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { saveFile } from "@/lib/save-file";
import { useAccount } from "@/stores/account-store";
import { useProgress } from "@/stores/progress-store";
import { useSessions } from "@/stores/session-store";
import { useMyControls } from "@/stores/parent-controls";
import { accountCopy } from "./account-copy";

export const DELETE_GRACE_DAYS = 14;

/** 01711-23 45 67 style, with the middle hidden. */
const maskPhone = (p: string) => {
  const d = p.replace(/\D/g, "");
  return d.length >= 11 ? `${d.slice(0, 5)}-•• •• ${d.slice(-2)}` : p;
};

/** PRV-01…05: guardian consent, private by default, no ads, no open chat, export and delete. */
export function PrivacyView() {
  const c = useCopy(accountCopy);
  const { fmt } = usePrefs();
  const privacy = useAccount((s) => s.privacy);
  const set = useAccount((s) => s.setPrivacy);
  const consent = useAccount((s) => s.consent);
  const contact = useAccount((s) => s.guardianContact);
  const deletionAt = useAccount((s) => s.deletionRequestedAt);
  const requestDeletion = useAccount((s) => s.requestDeletion);
  const cancelDeletion = useAccount((s) => s.cancelDeletion);
  const parentOff = useMyControls()?.publicLeaderboards === false;
  // Until a guardian agrees, nothing about the child is shown publicly (PRV-01).
  const locked = consent === "pending";
  const deleteOn = deletionAt ? new Date(Date.parse(deletionAt) + DELETE_GRACE_DAYS * 86_400_000).toISOString() : undefined;
  const day = (iso: string) => fmt.date(iso, { day: "numeric", month: "long", year: "numeric" });

  /** PRV-04: everything this phone holds about the student, as one JSON file. */
  async function exportData() {
    const a = useAccount.getState();
    const p = useProgress.getState();
    const answers = Object.entries(p.attempts).flatMap(([questionId, list]) => list.map((r) => ({ questionId, ...r })));
    const file = {
      exportedAt: new Date().toISOString(),
      app: "PLUS-MCQ",
      account: { kind: a.kind, createdAt: a.createdAt, phone: a.phone, profile: a.profile, privacy: a.privacy, consent: a.consent, guardianContact: a.guardianContact, plan: { id: a.plan, expiresAt: a.planExpiresAt, trialEndsAt: a.trialEndsAt }, enrolments: a.enrolments, friends: a.friends },
      progress: { xp: p.xp, streak: p.streak, longestStreak: p.longestStreak, activeDays: p.activeDays, counters: p.counters, days: p.days, topicStats: p.topicStats, badges: p.earned, xpLog: p.xpLog, bestScores: p.bestScores },
      answers,
      mistakes: p.mistakes,
      bookmarks: p.bookmarks,
      reports: p.reports,
      sessions: useSessions.getState().sessions,
    };
    const blob = new Blob([JSON.stringify(file, null, 2)], { type: "application/json" });
    const r = await saveFile(blob, `plusmcq-data-${new Date().toISOString().slice(0, 10)}.json`);
    if (r === "saved") toast.success(fill(c.downloadReady, { n: fmt.num(answers.length) }));
  }

  return (
    <div className="space-y-6">
      {deleteOn && (
        <div className="flex gap-3 rounded-2xl bg-coral-soft p-4 text-coral-ink" role="status">
          <Hourglass className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div className="min-w-0 flex-1">
            <p className="font-semibold" suppressHydrationWarning>{fill(c.deletePending, { d: day(deleteOn) })}</p>
            <p className="text-[13.5px]">{c.deletePendingSub}</p>
            <Button
              size="sm"
              variant="outline"
              className="mt-3 bg-card"
              onClick={() => {
                cancelDeletion();
                toast.success(c.deleteCancelled);
              }}
            >
              {c.deleteCancel}
            </Button>
          </div>
        </div>
      )}

      {consent && (
        <ListGroup title={c.consentTitle}>
          {consent === "given" && contact ? (
            <ListRow
              leading={<IconTile className="bg-brand-soft text-brand-ink"><ShieldCheck /></IconTile>}
              title={<span className="whitespace-normal" suppressHydrationWarning>{fill(c.consentGiven, { who: c[`relation_${contact.relation}`], d: day(contact.givenAt ?? contact.requestedAt) })}</span>}
              subtitle={<span className="whitespace-normal">{fill(c.consentGivenSub, { phone: maskPhone(contact.phone) })}</span>}
            />
          ) : consent === "pending" && contact ? (
            <div className="flex gap-3 px-4 py-3.5">
              <IconTile className="bg-marigold-soft text-marigold-ink"><Hourglass /></IconTile>
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-medium">{c.consentPending}</p>
                <p className="text-[13px] text-muted-foreground" suppressHydrationWarning>{fill(c.consentPendingSub, { phone: maskPhone(contact.phone), d: day(contact.requestedAt) })}</p>
                <Button size="sm" variant="outline" className="mt-2" onClick={() => toast.success(fill(c.consentResent, { phone: maskPhone(contact.phone) }))}>
                  {c.consentResend}
                </Button>
              </div>
            </div>
          ) : (
            <ListRow leading={<IconTile><Check /></IconTile>} title={c.consentAdult} subtitle={<span className="whitespace-normal">{c.consentAdultSub}</span>} />
          )}
        </ListGroup>
      )}

      <ListGroup>
        <ListRow title={c.publicProfile} subtitle={locked ? c.consentPending : c.publicProfileSub} trailing={<Switch checked={privacy.publicProfile && !locked} disabled={locked} onCheckedChange={(v) => set({ publicProfile: v })} aria-label={c.publicProfile} />} />
        <ListRow title={c.showOnBoards} subtitle={parentOff ? c.parentBoards : locked ? c.consentPending : c.showOnBoardsSub} trailing={<Switch checked={privacy.showOnLeaderboards && !parentOff && !locked} disabled={parentOff || locked} onCheckedChange={(v) => set({ showOnLeaderboards: v })} aria-label={c.showOnBoards} />} />
        <ListRow title={c.showSchool} trailing={<Switch checked={privacy.showSchool} onCheckedChange={(v) => set({ showSchool: v })} aria-label={c.showSchool} />} />
        <div className="space-y-3 px-4 py-3.5">
          <p className="text-[15px]">{c.friendRequests}</p>
          <Segmented size="sm" value={privacy.friendRequests} onChange={(v) => set({ friendRequests: v })} options={[{ value: "classmates", label: c.fromClassmates }, { value: "nobody", label: c.fromNobody }]} />
        </div>
      </ListGroup>

      <ListGroup title={c.promises}>
        {[c.noAds, c.noChat, c.guardian, c.minimal].map((p) => (
          <ListRow key={p} leading={<IconTile className="bg-brand-soft text-brand-ink"><Check /></IconTile>} title={<span className="whitespace-normal">{p}</span>} />
        ))}
      </ListGroup>

      <ListGroup title={c.data}>
        <ListRow leading={<IconTile><Download /></IconTile>} title={c.download} subtitle={c.downloadSub} onClick={exportData} />
        {!deleteOn && (
          <AlertDialog>
            <AlertDialogTrigger className="flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left hover:bg-muted/60">
              <IconTile className="bg-coral-soft text-coral-ink"><Trash2 /></IconTile>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] text-destructive">{c.delete}</span>
                <span className="block text-[13px] text-muted-foreground">{c.deleteSub}</span>
              </span>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{c.deleteTitle}</AlertDialogTitle>
                <AlertDialogDescription>{c.deleteBody}</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>{c.cancel}</AlertDialogCancel>
                <AlertDialogAction
                  className="bg-destructive text-white hover:bg-destructive/90"
                  onClick={() => {
                    requestDeletion();
                    toast(fill(c.deleteRequested, { d: day(new Date(Date.now() + DELETE_GRACE_DAYS * 86_400_000).toISOString()) }));
                  }}
                >
                  {c.deleteConfirm}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </ListGroup>
    </div>
  );
}
