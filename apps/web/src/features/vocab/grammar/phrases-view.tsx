"use client";

import { TALK_OPEN } from "@/features/vocab/talk/availability";
import { useState } from "react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { ChipRow } from "@/components/shared/segmented";
import { usePrefs } from "@/components/providers/prefs-provider";
import { ListenButton } from "@/features/vocab/learn/listen-button";
import { ShareButton } from "@/features/vocab/share/share-button";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { PHRASE_SETS, type PhraseSet } from "@/lib/grammar";
import { grammarCopy } from "./copy";
import { GameLink, RevealBn } from "./parts";

/** Ready-made lines for each work situation, filtered by a chip row; each line can be heard and its Bangla checked. */
export function PhrasesView() {
  const c = useCopy(grammarCopy);
  const { locale } = usePrefs();
  const [pick, setPick] = useState<string>("all");
  const sets = pick === "all" ? PHRASE_SETS : PHRASE_SETS.filter((p) => p.id === pick);

  return (
    <>
      <PageHeader back="/learn/grammar" backLabel={c.grammarTab} title={c.phrasesTitle} subtitle={c.phrasesSub} />
      <div className="sticky top-[calc(var(--safe-top)+3.5rem)] z-10 -mx-4 bg-background px-4 py-2 sm:-mx-6 sm:px-6 lg:top-16">
        <ChipRow value={pick} onChange={setPick} options={[{ value: "all", label: c.allSituations }, ...PHRASE_SETS.map((p) => ({ value: p.id, label: locale === "bn" ? p.bn : p.name }))]} />
      </div>
      {sets.map((p) => (
        <PhraseBlock key={p.id} set={p} />
      ))}
      <div className="mt-2 pb-8">
        {TALK_OPEN ? <GameLink href="/talk" emoji="speaking-head" title={c.phrasesTalk} sub={c.sayItSub} /> : <GameLink href="/drill/speak?from=learned" emoji="speaking-head" title={c.phrasesSay} sub={c.sayItSub} />}
      </div>
    </>
  );
}

function PhraseBlock({ set }: { set: PhraseSet }) {
  const c = useCopy(grammarCopy);
  const { locale } = usePrefs();
  return (
    <Section
      title={
        <span className="flex items-center gap-2.5">
          <LiveEmoji name={set.emoji} size={30} />
          {locale === "bn" ? set.bn : set.name}
        </span>
      }
      description={locale === "bn" ? set.useBn : set.use}
    >
      <ul className="space-y-2">
        {set.phrases.map((ph) => (
          <li key={ph.en} className="rounded-2xl bg-card p-3.5 ring-1 ring-border">
            <div className="flex items-start gap-2">
              <p className="min-w-0 flex-1 font-paper text-[16.5px] leading-snug font-medium" lang="en">
                {ph.en}
              </p>
              <ListenButton text={ph.en} label={fill(c.listen, { w: ph.en })} className="-mt-1.5 -mr-1.5" />
            </div>
            <div className="mt-2.5 flex items-center gap-2">
              <RevealBn text={ph.bn} className="min-w-0 flex-1" />
              <ShareButton what={{ kind: "phrase", phrase: ph, set }} />
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}
