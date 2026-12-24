"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useFormat } from "@/components/providers/prefs-provider";
import { ListenButton } from "@/features/vocab/learn/listen-button";
import { ShareButton } from "@/features/vocab/share/share-button";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { haptic } from "@/lib/haptics";
import { IRREGULAR_VERBS, verbChant, type IrregularVerb } from "@/lib/grammar";
import { grammarCopy } from "./copy";
import { GameLink, norm, SearchField } from "./parts";

const TEXT = new Map(IRREGULAR_VERBS.map((v) => [v.base, norm([v.base, v.past, v.participle, v.bn].join(" | "))]));

/**
 * The irregular verbs as a three-column table (base, past, past participle) with the Bangla
 * meaning and a listen button that reads the chant. "Test yourself" hides the past forms until
 * each is tapped.
 */
export function VerbsView() {
  const c = useCopy(grammarCopy);
  const fmt = useFormat();
  const [text, setText] = useState("");
  const [test, setTest] = useState(false);
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const q = norm(useDeferredValue(text));
  const verbs = useMemo(() => (q ? IRREGULAR_VERBS.filter((v) => TEXT.get(v.base)!.includes(q)) : IRREGULAR_VERBS), [q]);

  return (
    <>
      <PageHeader back="/learn/grammar" backLabel={c.grammarTab} title={c.verbsTitle} subtitle={c.verbsSub} />

      <GameLink href="/quiz/verbs" emoji="running-shoe" title={c.verbsGame} sub={c.verbsGameSub} />

      <div className="sticky top-[calc(var(--safe-top)+3.5rem)] z-10 -mx-4 mt-4 space-y-2.5 bg-background px-4 py-2 sm:-mx-6 sm:px-6 lg:top-16">
        <SearchField value={text} onChange={setText} placeholder={c.verbsSearch} label={c.search} />
        <div className="flex items-center justify-between gap-3">
          <label className="flex min-h-11 items-center gap-2.5 text-[14px]">
            <Switch
              checked={test}
              onCheckedChange={(v) => {
                setTest(v);
                setShown({});
              }}
            />
            <span>
              <span className="block font-medium">{c.testMe}</span>
              <span className="block text-[12px] text-muted-foreground">{c.testMeSub}</span>
            </span>
          </label>
          {test && (
            <Button variant="ghost" size="sm" onClick={() => setShown(Object.fromEntries(verbs.map((v) => [v.base, true])))}>
              {c.revealAll}
            </Button>
          )}
        </div>
      </div>

      {verbs.length === 0 ? (
        <EmptyState art="thinking-face" title={c.noMatch} body={c.noMatchBody} />
      ) : (
        <div className="mt-2 overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          <div className="grid grid-cols-[repeat(3,minmax(0,1fr))_auto] gap-1 border-b bg-muted/50 px-2.5 py-2 text-[11.5px] font-semibold text-muted-foreground" aria-hidden>
            <span>{c.base}</span>
            <span>{c.past}</span>
            <span>{c.participle}</span>
            <span className="w-[4.625rem]" />
          </div>
          <ul className="[&>li+li]:border-t" aria-label={fill(c.count, { n: fmt.num(verbs.length) })}>
            {verbs.map((v) => (
              <VerbRow key={v.base} v={v} hide={test && !shown[v.base]} onShow={() => setShown((s) => ({ ...s, [v.base]: true }))} />
            ))}
          </ul>
        </div>
      )}
      <div className="h-8" />
    </>
  );
}

function VerbRow({ v, hide, onShow }: { v: IrregularVerb; hide: boolean; onShow: () => void }) {
  const c = useCopy(grammarCopy);
  const same = v.base === v.past && v.past === v.participle;
  const cell = (form: string, label: string) =>
    hide ? (
      <button
        type="button"
        onClick={() => {
          haptic("tap");
          onShow();
        }}
        className="min-h-9 rounded-lg border border-dashed border-border px-1.5 text-left text-[12px] text-muted-foreground hover:bg-muted"
        aria-label={`${label}: ${c.hidden}`}
      >
        {c.hidden}
      </button>
    ) : (
      <span className="font-paper text-[clamp(12.5px,3.5vw,15.5px)] leading-tight font-semibold break-words" lang="en">
        <span className="sr-only">{label}: </span>
        {form}
      </span>
    );
  return (
    <li className="grid grid-cols-[repeat(3,minmax(0,1fr))_auto] items-center gap-1 px-2.5 py-2.5 [contain-intrinsic-size:auto_3.5rem] [content-visibility:auto]">
      <span className="min-w-0">
        <span className="block font-paper text-[clamp(12.5px,3.5vw,15.5px)] leading-tight font-semibold break-words" lang="en">
          <span className="sr-only">{c.base}: </span>
          {v.base}
        </span>
        <span className="block truncate text-[12.5px] text-muted-foreground" lang="bn">
          {v.bn}
        </span>
        {same && !hide && <span className="block text-[11px] text-lagoon-ink">{c.sameForms}</span>}
      </span>
      {cell(v.past, c.past)}
      {cell(v.participle, c.participle)}
      <span className="-mr-1.5 flex items-center">
        <ListenButton text={verbChant(v)} label={fill(c.listenForms, { w: v.base })} className="size-10 w-10" />
        <ShareButton what={{ kind: "verb", verb: v }} look="quiet" label={fill(c.shareVerbOf, { w: v.base })} />
      </span>
    </li>
  );
}
