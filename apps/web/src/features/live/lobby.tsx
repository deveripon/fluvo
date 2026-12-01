"use client";

import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import type { LiveExam } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { AvatarStack } from "@/components/media/user-avatar";
import { useRemaining } from "@/components/shared/countdown";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { PEERS, FRIENDS } from "@/data/people";
import { liveCopy } from "./copy";

/** LIV-03, LIV-04: the waiting room with a live count, the rules, and the late-join window. */
export function Lobby({ exam }: { exam: LiveExam }) {
  const c = useCopy(liveCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const router = useRouter();
  const startsAt = Date.parse(exam.startsAt);
  const remaining = useRemaining(startsAt);
  const lateLeft = useRemaining(startsAt + exam.lateJoinMinutes * 60_000);
  const [count, setCount] = useState(Math.round(exam.registered * 0.66));
  useEffect(() => {
    const id = setInterval(() => setCount((n) => n + Math.round(Math.random() * 40)), 1500);
    return () => clearInterval(id);
  }, []);
  const started = remaining === 0;
  const closed = started && lateLeft === 0;
  const friends = PEERS.filter((p) => FRIENDS.includes(p.name)).map((p) => ({ seed: p.seed, name: p.name }));
  const enter = () => router.push(`/live/${exam.id}/exam?at=${startsAt}`, { transitionTypes: ["nav-forward"] });

  return (
    <div className="mx-auto max-w-xl text-center">
      <p className="text-[13px] text-muted-foreground">{bi(exam.title)}</p>
      <div className="relative mx-auto my-6 grid size-56 place-items-center">
        <motion.span className="absolute inset-0 rounded-full border-2 border-coral/40" animate={{ scale: [1, 1.15], opacity: [0.7, 0] }} transition={{ repeat: Infinity, duration: 1.8, ease: "easeOut" }} aria-hidden />
        <span className="absolute inset-3 rounded-full bg-coral-soft" aria-hidden />
        <span className="relative">
          <span className="block text-[12px] text-coral-ink">{started ? (closed ? c.closed : fill(c.lateJoin, { t: fmt.clock(lateLeft ?? 0) })) : c.startsIn}</span>
          <span className="num display-tight block text-[3.4rem] leading-none font-semibold text-coral-ink" role="timer">
            {remaining === null ? "--:--" : fmt.clock(remaining)}
          </span>
        </span>
      </div>
      <p className="num text-[1.4rem] font-semibold">
        <motion.span key={count} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }}>
          {fmt.num(count)}
        </motion.span>{" "}
        <span className="text-base font-normal text-muted-foreground">{c.inLobby}</span>
      </p>
      <div className="mt-3 flex items-center justify-center gap-2 text-sm text-muted-foreground">
        <AvatarStack people={friends} max={5} />
        {c.friendsHere}
      </div>

      <div className="mt-8 rounded-3xl bg-card p-5 text-left ring-1 ring-border">
        <p className="mb-3 font-semibold">{c.rules}</p>
        <ul className="space-y-2.5 text-[14.5px]">
          {[c.rule1, c.rule2, c.rule3, c.rule4, c.rule5].map((r) => (
            <li key={r} className="flex gap-2.5">
              <Check className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
              {r}
            </li>
          ))}
        </ul>
      </div>

      <div className="sticky bottom-[calc(var(--tabbar-h)+var(--safe-bottom))] mt-6 bg-background pt-3 pb-3 lg:bottom-0 lg:pb-6">
        <Button size="xl" className="w-full shadow-lg" disabled={!started || closed} onClick={enter}>
          {c.start}
        </Button>
        {!started && <p className="mt-2 text-[12.5px] text-muted-foreground">{c.waiting}</p>}
      </div>
    </div>
  );
}
