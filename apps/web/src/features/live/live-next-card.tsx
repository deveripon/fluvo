"use client";

import { toast } from "sonner";
import { BellRing, Radio } from "lucide-react";
import type { LiveExam } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Countdown } from "@/components/shared/countdown";
import { ForwardLink } from "@/components/shared/nav-link";
import { BookCover } from "@/components/media/book-cover";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { subjectById } from "@/data/subjects";
import { liveCopy } from "./copy";
import { useAccount } from "@/stores/account-store";

/** The next national test, with countdown and one-tap registration (LIV-01). */
export function LiveNextCard({ exam }: { exam: LiveExam }) {
  const c = useCopy(liveCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const registered = useAccount((s) => s.registeredLive.includes(exam.id));
  const toggle = useAccount((s) => s.toggleLive);
  const subject = subjectById.get(exam.subjectIds[0]);
  const lobby = exam.status === "lobby";
  return (
    <section className="relative overflow-hidden rounded-3xl bg-graphite p-5 text-background sm:p-6">
      <div className="flex items-start gap-4">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 text-[13px] font-medium">
            {lobby ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-coral px-2.5 py-0.5 text-white">
                <Radio className="size-3.5" aria-hidden />
                LIVE
              </span>
            ) : (
              <span className="opacity-70">{exam.kind === "scholarship" ? c.scholarship : c.weekly}</span>
            )}
            <span className="rounded-full bg-background/10 px-2 py-0.5">{c.free}</span>
          </p>
          <h2 className="mt-2 text-[1.25rem] leading-snug font-semibold sm:text-[1.4rem]">{bi(exam.title)}</h2>
          <p className="num mt-1 text-[14px] opacity-70" suppressHydrationWarning>
            {fmt.date(exam.startsAt, { weekday: "long", day: "numeric", month: "long" })} · {fmt.time(exam.startsAt)}
          </p>
        </div>
        {subject && <BookCover subject={subject} alt={bi(subject.name)} className="hidden w-16 sm:block" sizes="64px" />}
      </div>
      <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[12px] opacity-60">{c.startsIn}</p>
          <Countdown to={exam.startsAt} className="num display-tight text-[2.4rem] leading-none font-semibold" />
          <p className="num mt-1 text-[13px] opacity-70">{fill(c.registered, { n: fmt.num(exam.registered) })}</p>
        </div>
        {lobby ? (
          <Button asChild size="xl" className="bg-coral text-white hover:bg-coral/90">
            <ForwardLink href={`/live/${exam.id}`}>{c.joinLobby}</ForwardLink>
          </Button>
        ) : registered ? (
          <span className="inline-flex h-12 items-center gap-2 rounded-xl bg-background/10 px-4 text-sm font-medium">
            <BellRing className="size-4" aria-hidden />
            {c.registeredYes}
          </span>
        ) : (
          <Button
            size="xl"
            variant="marigold"
            onClick={() => {
              toggle(exam.id, { title: exam.title, startsAt: exam.startsAt });
              toast.success(c.registeredYes, { description: c.reminderNote });
            }}
          >
            {c.register}
          </Button>
        )}
      </div>
    </section>
  );
}
