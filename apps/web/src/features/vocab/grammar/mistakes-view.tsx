"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { PageHeader } from "@/components/shared/page-header";
import { ListenButton } from "@/features/vocab/learn/listen-button";
import { ShareButton } from "@/features/vocab/share/share-button";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { MISTAKES, type Mistake } from "@/lib/grammar";
import { grammarCopy } from "./copy";
import { GameLink } from "./parts";

/** Mistakes Bangla speakers often make: the wrong line first, then a tap shows the fix and why. */
export function MistakesView() {
  const c = useCopy(grammarCopy);
  return (
    <>
      <PageHeader back="/learn/grammar" backLabel={c.grammarTab} title={c.mistakesTitle} subtitle={c.mistakesSub} />
      <GameLink href="/quiz/mistakes" emoji="magnifying-glass-tilted-left" title={c.mistakesGame} sub={c.mistakesGameSub} />
      <ul className="mt-4 space-y-2.5 pb-8">
        {MISTAKES.map((m) => (
          <MistakeCard key={m.id} m={m} />
        ))}
      </ul>
    </>
  );
}

function MistakeCard({ m }: { m: Mistake }) {
  const c = useCopy(grammarCopy);
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  return (
    <li className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [contain-intrinsic-size:auto_8rem] [content-visibility:auto]">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          haptic("tap");
          setOpen((v) => !v);
        }}
        className="flex w-full items-start gap-2.5 px-4 py-3.5 text-left transition-colors hover:bg-muted/40"
      >
        <span className="mt-0.5 shrink-0 rounded-md bg-coral-soft px-1.5 py-0.5 text-[11px] font-semibold text-coral-ink">{c.wrong}</span>
        <span className="min-w-0 flex-1 text-[15.5px] leading-snug text-foreground/80 line-through decoration-coral/60" lang="en">
          {m.wrong}
        </span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? undefined : { height: 0, opacity: 0 }} transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }} className="overflow-hidden">
            <div className="border-t border-border/70 bg-brand-soft/60 px-4 py-3.5">
              <div className="flex items-start gap-2.5">
                <span className="mt-0.5 shrink-0 rounded-md bg-brand-soft px-1.5 py-0.5 text-[11px] font-semibold text-brand-ink">{c.right}</span>
                <span className="min-w-0 flex-1 text-[15.5px] leading-snug font-semibold" lang="en">
                  {m.right}
                </span>
                <ListenButton text={m.right} label={fill(c.listen, { w: m.right })} className="-mt-2 -mr-2" />
              </div>
              <p className="mt-2 text-[14px] leading-relaxed">{m.why}</p>
              <p className="mt-1 text-[14px] leading-relaxed text-muted-foreground" lang="bn">
                {m.whyBn}
              </p>
              <div className="mt-3 flex justify-end">
                <ShareButton what={{ kind: "mistake", mistake: m }} look="pill" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
}
