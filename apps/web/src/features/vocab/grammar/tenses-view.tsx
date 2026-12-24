"use client";

import { ChevronRight } from "lucide-react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { ForwardLink } from "@/components/shared/nav-link";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { usePrefs } from "@/components/providers/prefs-provider";
import { RowList } from "@/features/vocab/learn/word-row";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { ASPECTS as KINDS, TENSE_GROUPS, TENSES, tenseById } from "@/lib/grammar";
import { cn } from "@/lib/utils";
import { grammarCopy } from "./copy";
import { Formula } from "./blocks";
import { GameLink, StructureCard } from "./parts";
import { ShareButton } from "@/features/vocab/share/share-button";

const ASPECTS = ["simple", "continuous", "perfect", "perfectContinuous"] as const;

/** One verb through all twelve tenses, so the grid itself teaches the pattern. */
const WORK: Record<string, string> = {
  "present-simple": "I work",
  "present-continuous": "I am working",
  "present-perfect": "I have worked",
  "present-perfect-continuous": "I have been working",
  "past-simple": "I worked",
  "past-continuous": "I was working",
  "past-perfect": "I had worked",
  "past-perfect-continuous": "I had been working",
  "future-simple": "I will work",
  "future-continuous": "I will be working",
  "future-perfect": "I will have worked",
  "future-perfect-continuous": "I will have been working",
};

/** The grid reads left to right in time: past, present (now), future. */
const COLS = [TENSE_GROUPS[1], TENSE_GROUPS[0], TENSE_GROUPS[2]];

/**
 * The 12 tenses as taught: a timeline that shows the grid (past, now, future by simple,
 * continuous, perfect and perfect continuous), then each time's four tenses, then the game.
 */
export function TensesView() {
  const c = useCopy(grammarCopy);
  const { locale } = usePrefs();
  const bi = useBi();

  return (
    <>
      <PageHeader back="/learn/grammar" backLabel={c.grammarTab} title={c.tensesTitle} subtitle={c.tensesSub} />

      <StructureCard />
      <ForwardLink href={`/learn/tenses/${TENSES[0].id}`} className="pressable mt-2.5 mb-4 flex items-start gap-3 rounded-3xl bg-marigold-soft p-4 text-marigold-ink">
        <LiveEmoji name="laptop" size={48} />
        <span className="min-w-0 flex-1">
          <span className="block text-[1.05rem] font-semibold">{c.storyTitle}</span>
          <span className="mt-0.5 block text-[14.5px] leading-relaxed opacity-90">{c.storyIntro}</span>
          <span className="mt-2 inline-flex items-center gap-1 text-[14px] font-semibold">
            {c.storyStart}
            <ChevronRight className="size-4" aria-hidden />
          </span>
        </span>
      </ForwardLink>

      <section className="rounded-3xl bg-card p-4 ring-1 ring-border" aria-label={c.timelineLabel}>
        <div className="relative grid grid-cols-[auto_repeat(3,minmax(0,1fr))] gap-x-2 gap-y-1.5 text-[12.5px]">
          <span />
          {COLS.map((g) => (
            <span key={g.id} className={cn("pb-1 text-center text-[13px] font-semibold", g.id === "present" && "text-primary")}>
              {locale === "bn" ? g.bn : g.en}
            </span>
          ))}
          {ASPECTS.map((a, row) => (
            <div key={a} className="contents">
              <span className="self-center pr-1 text-[11.5px] text-muted-foreground">{c[a]}</span>
              {COLS.map((g) => {
                const t = tenseById(g.ids[row]);
                return t ? (
                  <ForwardLink key={g.id} href={`/learn/tenses/${t.id}`} lang="en" className={cn("pressable flex min-h-12 items-center justify-center rounded-xl px-1.5 py-1.5 text-center text-[12px] leading-tight font-medium", g.id === "present" ? "bg-brand-soft text-brand-ink" : g.id === "past" ? "bg-marigold-soft text-marigold-ink" : "bg-lagoon-soft text-lagoon-ink")}>
                    <span className="sr-only">{t.name}: </span>
                    {WORK[t.id] ?? t.name}
                  </ForwardLink>
                ) : (
                  <span key={g.id} />
                );
              })}
            </div>
          ))}
          <span aria-hidden />
          <div className="col-span-3 mt-2 grid grid-cols-3 items-center" aria-hidden>
            <span className="h-0.5 rounded-full bg-marigold/50" />
            <span className="flex items-center gap-1">
              <span className="h-0.5 flex-1 rounded-full bg-primary/40" />
              <span className="rounded-full bg-primary px-2 py-0.5 text-[11px] font-semibold text-primary-foreground">{c.now}</span>
              <span className="h-0.5 flex-1 rounded-full bg-primary/40" />
            </span>
            <span className="h-0.5 rounded-full bg-lagoon/50" />
          </div>
        </div>
      </section>

      <Section title={c.kindsTitle} description={c.kindsSub}>
        <ul className="space-y-2.5">
          {KINDS.map((k, row) => (
            <li key={k.id} className="rounded-2xl bg-card p-4 ring-1 ring-border">
              <h3 className="text-[1.05rem] leading-snug font-semibold">
                <span lang="bn">{k.bn}</span>
                <span className="font-medium text-muted-foreground" lang="en">
                  {" "}
                  · {k.en}
                </span>
              </h3>
              <p className="mt-1 text-[15.5px] leading-relaxed">{bi(k.def)}</p>
              <Formula blocks={k.rule} className="mt-3" />
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {COLS.map((g) => {
                  const t = tenseById(g.ids[row]);
                  return t ? (
                    <ForwardLink key={g.id} href={`/learn/tenses/${t.id}`} className="pressable rounded-xl bg-muted/70 px-2 py-2 text-center">
                      <span className="sr-only">{t.name}: </span>
                      <span className="block text-[11.5px] text-muted-foreground">{locale === "bn" ? g.bn : g.en}</span>
                      <span className="mt-0.5 block font-paper text-[13.5px] leading-tight font-medium" lang="en">
                        {k.lines[g.id]}
                      </span>
                    </ForwardLink>
                  ) : null;
                })}
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <div className="mt-1">
        <GameLink href="/quiz/tense" emoji="game-die" title={c.whichTense} sub={c.whichTenseSub} />
      </div>

      {TENSE_GROUPS.map((g) => (
        <Section
          key={g.id}
          title={
            <span className="flex items-center gap-2.5">
              <LiveEmoji name={g.emoji} size={28} />
              {fill(c.ofTenses, { g: locale === "bn" ? g.bn : g.en })}
            </span>
          }
        >
          <RowList>
            {g.ids.map((id) => {
              const t = tenseById(id)!;
              return (
                <li key={id} className="flex items-center">
                  <ForwardLink href={`/learn/tenses/${id}`} className="flex min-h-16 min-w-0 flex-1 items-center gap-3 py-3 pr-2 pl-4 transition-colors hover:bg-muted/50 active:bg-muted">
                    <LiveEmoji name={t.emoji} size={36} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15.5px] font-semibold">{t.name}</span>
                      <span className="block text-[13px] text-muted-foreground" lang="bn">
                        {t.bn}
                      </span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-muted-foreground">{t.use}</span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground/60" aria-hidden />
                  </ForwardLink>
                  <ShareButton what={{ kind: "tense", tenseId: id }} look="quiet" label={fill(c.shareTenseOf, { t: t.name })} className="mr-2" />
                </li>
              );
            })}
          </RowList>
        </Section>
      ))}
      <div className="h-6" />
    </>
  );
}
