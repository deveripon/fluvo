"use client";

import { useState } from "react";
import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { NOTIFICATIONS } from "@/data/account";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Button } from "@/components/ui/button";
import { useBi, useCopy } from "@/i18n/use-copy";
import { useFormat } from "@/components/providers/prefs-provider";
import { useAccount } from "@/stores/account-store";
import { cn } from "@/lib/utils";
import { shellCopy } from "./copy";

export function NotificationsButton() {
  const [open, setOpen] = useState(false);
  const c = useCopy(shellCopy);
  const bi = useBi();
  const fmt = useFormat();
  const router = useRouter();
  const readIds = useAccount((s) => s.readNotifications);
  const markRead = useAccount((s) => s.markRead);
  const kind = useAccount((s) => s.kind);
  const inbox = useAccount((s) => s.inbox);
  // Reminders raised on this phone, then (for the demo student) her seeded history.
  const list = [...inbox, ...(kind === "demo" ? NOTIFICATIONS : [])].sort((a, b) => b.at.localeCompare(a.at));
  const unread = list.filter((n) => !n.read && !readIds.includes(n.id));
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="relative grid size-10 place-items-center rounded-xl text-foreground/80 hover:bg-muted" aria-label={c.notifications}>
        <Bell className="size-[21px]" />
        {unread.length > 0 && <span className="absolute top-2 right-2.5 size-2 rounded-full bg-coral ring-2 ring-background" />}
      </button>
      <ResponsiveSheet
        open={open}
        onOpenChange={setOpen}
        title={c.notifications}
        footer={
          unread.length > 0 ? (
            <Button variant="secondary" size="xl" className="w-full" onClick={() => markRead(list.map((n) => n.id))}>
              {c.markAllRead}
            </Button>
          ) : undefined
        }
      >
        <ul className="-mx-2">
          {list.length === 0 && <li className="px-2 py-8 text-center text-[14.5px] text-muted-foreground">{bi({ bn: "এখনো কোনো নোটিফিকেশন নেই", en: "No notifications yet" })}</li>}
          {list.map((n) => {
            const isUnread = !n.read && !readIds.includes(n.id);
            return (
              <li key={n.id}>
                <button
                  type="button"
                  onClick={() => {
                    markRead([n.id]);
                    setOpen(false);
                    router.push(n.href);
                  }}
                  className="flex w-full items-start gap-3 rounded-xl p-2 text-left hover:bg-muted"
                >
                  <Emoji3D name={n.art} size={36} />
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-[15px] leading-snug", isUnread && "font-semibold")}>{bi(n.title)}</span>
                    <span className="block text-[13px] text-muted-foreground">{bi(n.body)}</span>
                    <span className="mt-0.5 block text-[12px] text-muted-foreground/80" suppressHydrationWarning>
                      {fmt.relative(n.at)}
                    </span>
                  </span>
                  {isUnread && <span className="mt-2 size-2 shrink-0 rounded-full bg-primary" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>
      </ResponsiveSheet>
    </>
  );
}
