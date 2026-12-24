"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { LiveEmoji } from "@/components/media/live-emoji";
import { PageHeader } from "@/components/shared/page-header";
import { ListenButton, useSpeak } from "@/features/vocab/learn/listen-button";
import { ShareButton } from "@/features/vocab/share/share-button";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { IDIOMS, type Idiom } from "@/lib/grammar";
import { grammarCopy } from "./copy";
import { GameLink, norm, RevealBn, SearchField } from "./parts";

const TEXT = new Map(IDIOMS.map((x) => [x.id, norm([x.en, x.bn, x.example].join(" | "))]));

/** Everyday idioms: the picture reads it aloud, the example shows it in use, the meaning waits behind a tap. */
export function IdiomsView() {
  const c = useCopy(grammarCopy);
  const [text, setText] = useState("");
  const q = norm(useDeferredValue(text));
  const list = useMemo(() => (q ? IDIOMS.filter((x) => TEXT.get(x.id)!.includes(q)) : IDIOMS), [q]);

  return (
    <>
      <PageHeader back="/learn/grammar" backLabel={c.grammarTab} title={c.idiomsTitle} subtitle={c.idiomsSub} />
      <GameLink href="/quiz/idioms" emoji="light-bulb" title={c.idiomsGame} sub={c.idiomsGameSub} />
      <div className="sticky top-[calc(var(--safe-top)+3.5rem)] z-10 -mx-4 mt-4 bg-background px-4 py-2 sm:-mx-6 sm:px-6 lg:top-16">
        <SearchField value={text} onChange={setText} placeholder={c.search} label={c.search} />
      </div>
      {list.length === 0 ? (
        <EmptyState art="thinking-face" title={c.noMatch} body={c.noMatchBody} />
      ) : (
        <ul className="mt-2 space-y-2.5 pb-8">
          {list.map((x) => (
            <IdiomCard key={x.id} idiom={x} />
          ))}
        </ul>
      )}
    </>
  );
}

function IdiomCard({ idiom }: { idiom: Idiom }) {
  const c = useCopy(grammarCopy);
  const say = useSpeak();
  const [nod, setNod] = useState(0);
  const spoken = `${idiom.en}. ${idiom.example}`;
  return (
    <li className="rounded-2xl bg-card p-4 ring-1 ring-border [contain-intrinsic-size:auto_11rem] [content-visibility:auto]">
      <div className="flex items-start gap-3">
        <LiveEmoji name={idiom.emoji} size={44} react={nod} reaction="nod" label={fill(c.listen, { w: idiom.en })} onPress={() => say(spoken)} className="-mt-0.5" />
        <div className="min-w-0 flex-1">
          <p className="text-[17px] leading-snug font-semibold" lang="en">
            {idiom.en}
          </p>
          <p className="mt-1 font-paper text-[15px] leading-snug text-foreground/85" lang="en">
            {idiom.example}
          </p>
        </div>
        <ListenButton text={spoken} label={fill(c.listen, { w: idiom.en })} className="-mt-1.5 -mr-2" />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <RevealBn text={idiom.bn} label={c.showMeaning} className="min-w-0 flex-1" onShow={() => setNod((n) => n + 1)} />
        <ShareButton what={{ kind: "idiom", idiom }} />
      </div>
    </li>
  );
}
