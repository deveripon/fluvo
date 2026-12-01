"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { readSessionCookie } from "@/lib/session";
import { saveSession } from "@/lib/session-actions";
import { useProgress } from "./progress-store";
import { useSessions } from "./session-store";
import { useAccount, sessionFromAccount } from "./account-store";
import { useParentControls } from "./parent-controls";
import { useReviewQueue } from "./review-queue";
import { useVocab } from "./vocab-store";
import { ME } from "@/data/people";

const signature = (s: ReturnType<typeof sessionFromAccount> | null) => (s ? JSON.stringify({ ...s, createdAt: s.kind === "demo" ? "" : s.createdAt }) : "");

/**
 * Stores start from the same seed on server and client, then load what this phone saved after
 * the first paint, which keeps hydration exact. After that, any change to who is signed in or to
 * the profile is written to the session cookie and the server screens refresh to follow it.
 */
export function StoreHydrator() {
  const router = useRouter();
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let ready = false;

    const sync = () => {
      const account = useAccount.getState();
      if (!account.signedIn) return;
      const wanted = sessionFromAccount(account);
      const current = readSessionCookie();
      // The untouched demo student needs no cookie: the server already assumes her.
      const untouchedDemo = !current && wanted.kind === "demo" && wanted.role === "student" && wanted.student?.displayName === ME.displayName && wanted.student.classLevel === ME.classLevel && wanted.student.version === ME.version && wanted.student.group === ME.group;
      if (untouchedDemo || signature(current) === signature(wanted)) return;
      void saveSession(wanted).then(() => router.refresh());
    };

    void Promise.all([useProgress.persist.rehydrate(), useSessions.persist.rehydrate(), useAccount.persist.rehydrate(), useParentControls.persist.rehydrate(), useReviewQueue.persist.rehydrate(), useVocab.persist.rehydrate()]).then(() => {
      useProgress.getState().rollover();
      ready = true;
      sync();
    });

    const unsub = useAccount.subscribe((s, prev) => {
      if (!ready) return;
      if (s.profile === prev.profile && s.role === prev.role && s.kind === prev.kind && s.childIds === prev.childIds && s.org === prev.org && s.placement === prev.placement && s.consent === prev.consent && s.guardianContact === prev.guardianContact && s.referredBy === prev.referredBy && s.enrolments === prev.enrolments) return;
      clearTimeout(timer);
      timer = setTimeout(sync, 250);
    });
    return () => {
      unsub();
      clearTimeout(timer);
    };
  }, [router]);
  return null;
}
