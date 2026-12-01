"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { ForwardLink } from "@/components/shared/nav-link";
import { Section } from "@/components/shared/section";
import { ListenButton, useSpeak } from "@/features/vocab/learn/listen-button";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { lessonsOf, verbChant } from "@/lib/grammar";
import { cn } from "@/lib/utils";
import { todayCopy } from "./copy";

const card = "flex h-full flex-col rounded-3xl bg-card p-4 ring-1 ring-border";

/** A tap-to-show answer that keeps its place, so revealing it does not jump the page. */
function Reveal({ label, children, onShow }: { label: string; children: React.ReactNode; onShow?: () => void }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(false);
  return (
    <AnimatePresence initial={false} mode="wait">
      {shown ? (
        <motion.div key="shown" initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2 }}>
          {children}
        </motion.div>
      ) : (
        <motion.button
          key="hidden"
          type="button"
          exit={reduce ? undefined : { opacity: 0 }}
          onClick={() => {
            haptic("tap");
            setShown(true);
            onShow?.();
          }}
          className="pressable w-full rounded-2xl border-2 border-dashed border-border px-3 py-3 text-[14px] font-medium text-muted-foreground hover:bg-muted/50"
        >
          {label}
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/**
 * Today's lessons (Ripon, 1 Dec 2026: every page carries real learning material): a tense, an
 * idiom, a mistake to spot and an irregular verb, the same all day and new each morning.
 */
export function TodayLessons({ today }: { today: string }) {
  const c = useCopy(todayCopy);
  const say = useSpeak();
  const { tense, idiom, mistake, verb } = useMemo(() => lessonsOf(today), [today]);
  const [nod, setNod] = useState(0);
  if (!tense || !idiom || !mistake || !verb) return null;
  const example = tense.examples[0];

  return (
    <Section title={c.lessons} description={c.lessonsSub} href="/learn" linkLabel={c.readLesson}>
      <ul className="grid gap-3 sm:grid-cols-2">
        <li className="rise-in" style={{ "--i": 0 } as React.CSSProperties}>
          <ForwardLink href={`/learn/tenses/${tense.id}`} className={cn(card, "pressable group hover:ring-foreground/20")}>
            <div className="flex items-start gap-3">
              <LiveEmoji name={tense.emoji} size={44} />
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] text-muted-foreground">{c.tenseOfDay}</p>
                <p className="text-[1.05rem] leading-tight font-semibold">{tense.name}</p>
                <p className="text-[13px] text-muted-foreground" lang="bn">
                  {tense.bn}
                </p>
              </div>
              <ChevronRight className="mt-1 size-4 shrink-0 text-muted-foreground/60" aria-hidden />
            </div>
            <p className="mt-3 text-[14px] leading-snug">{tense.use}</p>
            <p className="mt-2 rounded-xl bg-paper px-3 py-2 font-paper text-[15px] leading-snug ring-1 ring-paper-line" lang="en">
              {example.en}
            </p>
          </ForwardLink>
        </li>

        <li className="rise-in" style={{ "--i": 1 } as React.CSSProperties}>
          <div className={card}>
            <div className="flex items-start gap-3">
              <LiveEmoji name={idiom.emoji} size={44} react={nod} reaction="nod" label={fill(c.listenTo, { w: idiom.en })} onPress={() => say(`${idiom.en}. ${idiom.example}`)} />
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] text-muted-foreground">{c.idiomOfDay}</p>
                <p className="text-[1.05rem] leading-tight font-semibold" lang="en">
                  {idiom.en}
                </p>
              </div>
              <ListenButton text={`${idiom.en}. ${idiom.example}`} label={fill(c.listenTo, { w: idiom.en })} className="-mt-1 -mr-1" />
            </div>
            <p className="mt-3 font-paper text-[15px] leading-snug" lang="en">
              {idiom.example}
            </p>
            <div className="mt-3">
              <Reveal label={c.showMeaning} onShow={() => setNod((n) => n + 1)}>
                <p className="rounded-2xl bg-brand-soft px-3 py-2.5 text-[15px] font-medium text-brand-ink" lang="bn">
                  {idiom.bn}
                </p>
              </Reveal>
            </div>
          </div>
        </li>

        <li className="rise-in" style={{ "--i": 2 } as React.CSSProperties}>
          <div className={card}>
            <p className="text-[12.5px] text-muted-foreground">{c.mistakeOfDay}</p>
            <p className="mt-2 flex items-start gap-2 text-[15px] leading-snug">
              <span className="mt-0.5 shrink-0 rounded-md bg-coral-soft px-1.5 py-0.5 text-[11px] font-semibold text-coral-ink">{c.wrongLabel}</span>
              <span className="text-foreground/80 line-through decoration-coral/60" lang="en">
                {mistake.wrong}
              </span>
            </p>
            <div className="mt-3">
              <Reveal label={c.showRight}>
                <div className="rounded-2xl bg-brand-soft px-3 py-2.5 text-brand-ink">
                  <p className="flex items-start gap-2 text-[15px] leading-snug font-medium">
                    <span className="mt-0.5 shrink-0 rounded-md bg-card/70 px-1.5 py-0.5 text-[11px] font-semibold">{c.rightLabel}</span>
                    <span lang="en">{mistake.right}</span>
                  </p>
                  <p className="mt-1.5 text-[13.5px] leading-snug opacity-90">{mistake.why}</p>
                  <p className="mt-1 text-[13.5px] leading-snug opacity-90" lang="bn">
                    {mistake.whyBn}
                  </p>
                </div>
              </Reveal>
            </div>
          </div>
        </li>

        <li className="rise-in" style={{ "--i": 3 } as React.CSSProperties}>
          <div className={card}>
            <div className="flex items-start gap-3">
              <LiveEmoji name="running-shoe" size={44} label={fill(c.listenTo, { w: verbChant(verb) })} onPress={() => say(verbChant(verb))} />
              <div className="min-w-0 flex-1">
                <p className="text-[12.5px] text-muted-foreground">{c.verbOfDay}</p>
                <p className="text-[13px] text-muted-foreground" lang="bn">
                  {verb.bn}
                </p>
              </div>
              <ListenButton text={verbChant(verb)} label={fill(c.listenTo, { w: verbChant(verb) })} className="-mt-1 -mr-1" />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center" lang="en">
              {[verb.base, verb.past, verb.participle].map((f, i) => (
                <span key={i} className="rounded-xl bg-muted px-1.5 py-2 text-[15px] font-semibold break-words">
                  {f}
                </span>
              ))}
            </div>
            <p className="mt-2 text-[12.5px] text-muted-foreground">{c.chant}</p>
          </div>
        </li>
      </ul>
    </Section>
  );
}
