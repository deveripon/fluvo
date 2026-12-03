"use client";

import { useState } from "react";
import { ArrowDown, ChevronLeft, ChevronRight } from "lucide-react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { ForwardLink, BackLink } from "@/components/shared/nav-link";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { Segmented } from "@/components/shared/segmented";
import { useFormat } from "@/components/providers/prefs-provider";
import { ListenButton, useSpeak } from "@/features/vocab/learn/listen-button";
import { ShareButton } from "@/features/vocab/share/share-button";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { TENSES, aspectOf, sentenceOf, tenseById, type SentenceForm, type TenseExample } from "@/lib/grammar";
import { haptic } from "@/lib/haptics";
import { grammarCopy } from "./copy";
import { BlockSentence, Formula, SentenceBuilder } from "./blocks";
import { GameLink, RevealBn } from "./parts";

/**
 * One tense as one scene of Mitu's story, taught in small steps (Ripon, 3 Dec 2026: very easy,
 * story-led, rules in Bangla like a grammar book): the scene, its Bangla definition and how to
 * spot it from the Bangla verb ending, the pattern as coloured blocks for positive, negative and
 * question, a game that builds the sentence block by block, then signal words, examples and the
 * mistake to avoid. Previous and next walk the story in order.
 */
export function TenseView({ tenseId }: { tenseId: string }) {
  const c = useCopy(grammarCopy);
  const say = useSpeak();
  const fmt = useFormat();
  const bi = useBi();
  const [nod, setNod] = useState(0);
  const [form, setForm] = useState<SentenceForm>("positive");
  const t = tenseById(tenseId);
  if (!t) return null;
  const i = TENSES.indexOf(t);
  const prev = TENSES[i - 1];
  const next = TENSES[i + 1];
  const blocks = t.forms[form];
  const kind = aspectOf(t.id);
  const usesForms = t.forms.positive.concat(t.forms.negative).some((b) => b[1] === "V2" || b[1] === "V3");
  return (
    <>
      <PageHeader
        back="/learn/tenses"
        backLabel={c.tensesTitle}
        title={t.name}
        subtitle={
          <span>
            <span lang="bn">{t.bn}</span>
            {t.book !== t.name && <span lang="en"> · {t.book}</span>}
          </span>
        }
        actions={<ShareButton what={{ kind: "tense", tenseId: t.id }} />}
      />

      <section className="rounded-3xl bg-marigold-soft p-5 text-marigold-ink" aria-label={fill(c.storyScene, { n: fmt.num(i + 1), t: fmt.num(TENSES.length) })}>
        <p className="num text-[12.5px] font-semibold opacity-80">{fill(c.storyScene, { n: fmt.num(i + 1), t: fmt.num(TENSES.length) })}</p>
        <div className="mt-3 flex items-start gap-4">
          <LiveEmoji name={t.emoji} size={64} react={nod} reaction="nod" label={fill(c.listen, { w: t.scene.en })} onPress={() => say(t.scene.en)} priority />
          <div className="min-w-0 flex-1">
            <p className="font-paper text-[1.25rem] leading-snug font-semibold" lang="en">
              {t.scene.en}
            </p>
            <p className="mt-1.5 text-[15px] leading-relaxed opacity-90" lang="bn">
              {t.scene.bn}
            </p>
          </div>
          <ListenButton text={t.scene.en} label={fill(c.listen, { w: t.scene.en })} className="-mt-1 -mr-2 shrink-0" />
        </div>
      </section>

      <section className="mt-3 overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>div+div]:border-t" aria-label={c.remember}>
        <div className="px-4 py-3">
          <h2 className="text-[12.5px] font-semibold text-muted-foreground">{c.meaning}</h2>
          <p className="mt-0.5 text-[16px] leading-relaxed" lang="bn">
            {t.def}
          </p>
        </div>
        {kind && (
          <div className="px-4 py-3">
            <h2 className="text-[12.5px] font-semibold text-muted-foreground">{fill(c.kindOf, { k: `${kind.bn} · ${kind.en}` })}</h2>
            <p className="mt-0.5 text-[16px] leading-relaxed">{bi(kind.def)}</p>
          </div>
        )}
        <div className="px-4 py-3">
          <h2 className="text-[12.5px] font-semibold text-muted-foreground">{c.spotIt}</h2>
          <p className="mt-0.5 text-[16px] leading-relaxed" lang="bn">
            {t.spot}
          </p>
        </div>
      </section>

      <Section title={c.build}>
        <Segmented
          options={[
            { value: "positive", label: c.positive },
            { value: "negative", label: c.negative },
            { value: "question", label: c.question },
          ]}
          value={form}
          onChange={(f) => {
            haptic("tap");
            setForm(f);
          }}
          ariaLabel={c.build}
        />
        <div className="mt-3 rounded-2xl bg-card p-4 ring-1 ring-border">
          <Formula blocks={blocks} />
          <ArrowDown className="my-3 size-4 text-muted-foreground" aria-hidden />
          <div className="flex items-start gap-2">
            <BlockSentence blocks={blocks} form={form} className="min-w-0 flex-1" />
            <ListenButton text={sentenceOf(blocks, form)} label={fill(c.listen, { w: sentenceOf(blocks, form) })} className="-mt-1 -mr-2 shrink-0" />
          </div>
        </div>
        {usesForms && (
          <ForwardLink href="/learn/verbs" className="mt-2 flex min-h-11 items-center gap-2 rounded-xl px-1 text-[13.5px] text-muted-foreground hover:text-foreground">
            <span className="min-w-0 flex-1" lang="en">
              {c.formsOfVerb}
            </span>
            <span className="shrink-0 font-semibold text-primary">{c.allVerbForms}</span>
            <ChevronRight className="size-4 shrink-0 text-primary" aria-hidden />
          </ForwardLink>
        )}
      </Section>

      <Section title={c.buildYourself}>
        <SentenceBuilder key={`${t.id}-${form}`} blocks={blocks} form={form} onDone={() => setNod((n) => n + 1)} />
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
        {(
          [
            [c.easyExamples, t.easy],
            [c.workExamples, t.examples],
          ] as [string, TenseExample[]][]
        ).map(([title, list]) => (
          <div key={title} className="mb-4 last:mb-0">
            <h3 className="mb-2 text-[13px] font-semibold text-muted-foreground">{title}</h3>
            <ul className="space-y-2.5">
              {list.map((ex) => (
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
          </div>
        ))}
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
