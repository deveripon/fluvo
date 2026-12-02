"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { ForwardLink, BackLink } from "@/components/shared/nav-link";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { ListenButton, useSpeak } from "@/features/vocab/learn/listen-button";
import { ShareButton } from "@/features/vocab/share/share-button";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { TENSES, tenseById } from "@/lib/grammar";
import { grammarCopy } from "./copy";
import { GameLink, RevealBn } from "./parts";

/**
 * One tense, taught in order: when we use it (English and Bangla), how to build it (positive,
 * negative, question), the signal words, three examples to hear and guess, and the mistake to
 * avoid. Previous and next keep the twelve in sequence.
 */
export function TenseView({ tenseId }: { tenseId: string }) {
  const c = useCopy(grammarCopy);
  const say = useSpeak();
  const [nod, setNod] = useState(0);
  const t = tenseById(tenseId);
  if (!t) return null;
  const i = TENSES.indexOf(t);
  const prev = TENSES[i - 1];
  const next = TENSES[i + 1];
  const forms = [
    { label: c.positive, text: t.positive },
    { label: c.negative, text: t.negative },
    { label: c.question, text: t.question },
  ];

  return (
    <>
      <PageHeader back="/learn/tenses" backLabel={c.tensesTitle} title={t.name} subtitle={<span lang="bn">{t.bn}</span>} actions={<ShareButton what={{ kind: "tense", tenseId: t.id }} />} />

      <section className="flex items-start gap-4 rounded-3xl bg-marigold-soft p-5 text-marigold-ink">
        <LiveEmoji name={t.emoji} size={64} react={nod} reaction="nod" label={fill(c.listen, { w: t.examples[0].en })} onPress={() => say(t.examples[0].en)} priority />
        <div className="min-w-0">
          <h2 className="text-[13px] font-semibold opacity-80">{c.when}</h2>
          <p className="mt-0.5 text-[1.1rem] leading-snug font-semibold">{t.use}</p>
          <p className="mt-1 text-[15px] leading-relaxed opacity-90" lang="bn">
            {t.useBn}
          </p>
        </div>
      </section>

      <Section title={c.build}>
        <ul className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
          {forms.map((f) => (
            <li key={f.label} className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-baseline sm:gap-4">
              <span className="w-28 shrink-0 text-[12.5px] font-semibold text-muted-foreground">{f.label}</span>
              <span className="font-paper text-[16px] leading-snug" lang="en">
                {f.text}
              </span>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={c.signals}>
        <ul className="flex flex-wrap gap-2" lang="en">
          {t.signals.map((s) => (
            <li key={s} className="rounded-full bg-lagoon-soft px-3 py-1 text-[14px] font-medium text-lagoon-ink">
              {s}
            </li>
          ))}
        </ul>
      </Section>

      <Section title={c.examples}>
        <ul className="space-y-2.5">
          {t.examples.map((ex) => (
            <li key={ex.en} className="rounded-2xl bg-card p-4 ring-1 ring-border">
              <div className="flex items-start gap-2">
                <p className="min-w-0 flex-1 font-paper text-[17px] leading-snug font-medium" lang="en">
                  {ex.en}
                </p>
                <ListenButton text={ex.en} label={fill(c.listen, { w: ex.en })} className="-mt-1.5 -mr-2" />
              </div>
              <RevealBn text={ex.bn} className="mt-3" onShow={() => setNod((n) => n + 1)} />
            </li>
          ))}
        </ul>
      </Section>

      <section className="mt-2 rounded-2xl bg-coral-soft px-4 py-3.5 text-coral-ink" role="note">
        <p className="text-[13px] font-semibold">{c.watchOut}</p>
        <p className="mt-0.5 text-[15px] leading-relaxed">{t.tip}</p>
      </section>

      <div className="mt-4">
        <GameLink href="/quiz/tense" emoji="game-die" title={c.practiseTenses} sub={c.whichTenseSub} />
      </div>

      <nav className="mt-4 grid grid-cols-2 gap-2.5 pb-8" aria-label={c.tensesTitle}>
        {prev ? (
          <BackLink href={`/learn/tenses/${prev.id}`} className="pressable flex min-h-14 items-center gap-2 rounded-2xl bg-card px-3 py-2.5 ring-1 ring-border">
            <ChevronLeft className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            <span className="min-w-0 text-[13px] leading-tight">
              <span className="sr-only">{fill(c.prev, { t: prev.name })}</span>
              <span aria-hidden className="block truncate font-semibold">
                {prev.name}
              </span>
            </span>
          </BackLink>
        ) : (
          <span />
        )}
        {next && (
          <ForwardLink href={`/learn/tenses/${next.id}`} className="pressable flex min-h-14 items-center justify-end gap-2 rounded-2xl bg-card px-3 py-2.5 text-right ring-1 ring-border">
            <span className="min-w-0 text-[13px] leading-tight">
              <span className="sr-only">{fill(c.next, { t: next.name })}</span>
              <span aria-hidden className="block truncate font-semibold">
                {next.name}
              </span>
            </span>
            <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
          </ForwardLink>
        )}
      </nav>
    </>
  );
}
