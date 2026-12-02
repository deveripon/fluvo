"use client";

import { Deferred } from "@/components/shared/deferred";
import { useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LiveEmoji } from "@/components/media/live-emoji";
import { ForwardLink } from "@/components/shared/nav-link";
import { PageHeader } from "@/components/shared/page-header";
import { Section } from "@/components/shared/section";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill, type ResolvedCopy } from "@/i18n/copy";
import { useNow } from "@/hooks/use-clock";
import { dayKey } from "@/lib/day";
import { latestDay, WORDS } from "@/lib/vocab";
import { cn } from "@/lib/utils";
import type { DrillKind } from "@/features/vocab/drill/kinds";
import { dueForecast, dueIds, hardIds, learnedIds, useVocab } from "@/stores/vocab-store";
import { hourLabel } from "@/lib/profile";
import { useSessions } from "@/features/vocab/profile/use-profile";
import type { GrammarGame } from "@/features/vocab/grammar/quiz";
import { practiceCopy } from "./copy";

type Copy = ResolvedCopy<typeof practiceCopy>;

/** The eight drills, each with its one picture and its colour, in the PLUS-MCQ Play hub style. */
const MODES: { kind: DrillKind; art: string; look: string; sentences?: boolean; name: (c: Copy) => string; blurb: (c: Copy) => string }[] = [
  { kind: "mix", art: "game-die", look: "bg-graphite text-background", name: (c) => c.mixName, blurb: (c) => c.mixBlurb },
  { kind: "meaning", art: "bullseye", look: "bg-lagoon-soft text-lagoon-ink", name: (c) => c.meaningName, blurb: (c) => c.meaningBlurb },
  { kind: "blank", art: "memo", look: "bg-marigold-soft text-marigold-ink", name: (c) => c.blankName, blurb: (c) => c.blankBlurb },
  { kind: "type", art: "writing-hand", look: "bg-coral-soft text-coral-ink", name: (c) => c.typeName, blurb: (c) => c.typeBlurb },
  { kind: "listen", art: "headphone", look: "bg-rose-soft text-rose-ink", name: (c) => c.listenName, blurb: (c) => c.listenBlurb },
  { kind: "build", art: "puzzle-piece", look: "bg-brand-soft text-brand-ink", sentences: true, name: (c) => c.buildName, blurb: (c) => c.buildBlurb },
  { kind: "translate", art: "globe-showing-asia-australia", look: "bg-lagoon-soft text-lagoon-ink", sentences: true, name: (c) => c.translateName, blurb: (c) => c.translateBlurb },
  { kind: "speak", art: "speaking-head", look: "bg-marigold-soft text-marigold-ink", sentences: true, name: (c) => c.speakName, blurb: (c) => c.speakBlurb },
];

/** The four endless grammar games, one picture and colour each. */
const GAMES: { game: GrammarGame; art: string; look: string; name: (c: Copy) => string; blurb: (c: Copy) => string }[] = [
  { game: "tense", art: "hourglass-not-done", look: "bg-marigold-soft text-marigold-ink", name: (c) => c.tenseGame, blurb: (c) => c.tenseGameSub },
  { game: "verbs", art: "running-shoe", look: "bg-brand-soft text-brand-ink", name: (c) => c.verbsGame, blurb: (c) => c.verbsGameSub },
  { game: "idioms", art: "light-bulb", look: "bg-rose-soft text-rose-ink", name: (c) => c.idiomsGame, blurb: (c) => c.idiomsGameSub },
  { game: "mistakes", art: "magnifying-glass-tilted-left", look: "bg-lagoon-soft text-lagoon-ink", name: (c) => c.mistakesGame, blurb: (c) => c.mistakesGameSub },
];

/** Word drills need a few learned words to make good distractors; before that they use today's words. */
const MIN_LEARNED = 8;

/** The Practice tab: today's FSRS review with the week ahead, the game modes, focus lists and how it works. */
export function PracticeView() {
  const c = useCopy(practiceCopy);
  const { fmt, locale } = usePrefs();
  const now = useNow();
  const cards = useVocab((s) => s.cards);
  const log = useVocab((s) => s.log);
  const records = useVocab((s) => s.records);
  const sessions = useSessions();
  const today = dayKey(now);
  const latest = latestDay();

  const { due, hard, learned, week } = useMemo(() => {
    const s = { cards, log };
    return { due: dueIds(s, today).length, hard: hardIds(s).length, learned: learnedIds(s).length, week: dueForecast(s, 7, today) };
  }, [cards, log, today]);
  const verbs = useMemo(() => WORDS.filter((w) => w.group === "verbs").length, []);

  const max = Math.max(1, ...week);
  const wd = new Intl.DateTimeFormat(locale === "bn" ? "bn-BD" : "en-GB", { weekday: "short", timeZone: "Asia/Dhaka" });
  const base = Date.parse(`${today}T06:00:00Z`);
  const minutes = Math.max(1, Math.ceil((due * 12) / 60));
  const hasCards = Object.keys(cards).length > 0;
  const wordSource = learned >= MIN_LEARNED || !latest ? "from=learned" : `from=day&day=${latest.id}`;

  const [pulse, setPulse] = useState(0);

  return (
    <>
      <PageHeader title={c.title} subtitle={c.subtitle} />

      <section className="rounded-3xl bg-lagoon-soft p-5 text-lagoon-ink">
        <div className="flex items-start gap-4">
          <LiveEmoji name="card-index-dividers" size={64} react={pulse} onPress={() => setPulse((n) => n + 1)} label={c.today} />
          <div className="min-w-0 flex-1">
            <h2 className="text-[1.25rem] font-semibold">{c.today}</h2>
            <p className="num text-[15px] opacity-90">{due ? fill(c.todaySub, { n: fmt.num(due), m: fmt.num(minutes) }) : hasCards ? c.nothingDue : c.noWordsYet}</p>
          </div>
        </div>
        <div className="mt-5 flex h-24 items-end gap-2" role="img" aria-label={`${c.upcoming}: ${week.map((n, i) => fill(c.barLabel, { day: i === 0 ? c.todayShort : wd.format(new Date(base + i * 86_400_000)), n: fmt.num(n) })).join(", ")}`}>
          {week.map((n, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1.5" aria-hidden>
              <span className="num text-[11px] font-semibold">{fmt.num(n)}</span>
              <span className={cn("w-full rounded-md transition-[height] duration-500", i === 0 ? "bg-lagoon" : "bg-lagoon/30")} style={{ height: `${Math.max(6, (n / max) * 56)}px` }} />
              <span className="text-[11px] opacity-90">{i === 0 ? c.todayShort : wd.format(new Date(base + i * 86_400_000))}</span>
            </div>
          ))}
        </div>
        <Button asChild size="xl" className="mt-5 w-full bg-lagoon text-white hover:bg-lagoon/90">
          <ForwardLink href={due ? "/study/review" : learned ? "/study/quick" : "/study/new"}>{due ? c.start : learned ? c.practiseInstead : c.learnNew}</ForwardLink>
        </Button>
      </section>

      <Section title={c.modes} description={learned >= MIN_LEARNED ? c.modesSub : c.modesSubDay} className="mt-3">
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {MODES.map((m) => (
            <li key={m.kind}>
              <ForwardLink href={`/drill/${m.kind}?${m.sentences ? "from=sentences" : wordSource}`} className={cn("pressable flex h-full w-full flex-col items-start rounded-3xl p-4 text-left", m.look)}>
                <LiveEmoji name={m.art} size={52} />
                <span className="mt-3 block text-[1.05rem] leading-tight font-semibold">{m.name(c)}</span>
                <span className="mt-1 block text-[13px] leading-snug opacity-90">{m.blurb(c)}</span>
                <span className="mt-3 inline-block rounded-full bg-black/10 px-2 py-0.5 text-[12px] font-semibold">{m.sentences ? c.sentencesTag : c.wordsTag}</span>
              </ForwardLink>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={c.grammar} description={c.grammarSub}>
        <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {GAMES.map((g, i) => (
            <li key={g.game}>
              <ForwardLink href={`/quiz/${g.game}`} className={cn("pressable rise-in flex h-full w-full flex-col items-start rounded-3xl p-4 text-left", g.look)} style={{ "--i": i } as React.CSSProperties}>
                <LiveEmoji name={g.art} size={48} />
                <span className="mt-3 block text-[1.05rem] leading-tight font-semibold">{g.name(c)}</span>
                <span className="mt-1 block text-[13px] leading-snug opacity-90">{g.blurb(c)}</span>
              </ForwardLink>
            </li>
          ))}
        </ul>
        <p className="num mt-3 px-1 text-[13px] text-muted-foreground">
          {records.grammarAnswered ? fill(c.grammarRecord, { n: fmt.num(records.grammarAnswered), p: fmt.pct(records.grammarCorrect / records.grammarAnswered), b: fmt.num(records.bestCombo) }) : c.endless}
        </p>
      </Section>

      <Deferred minHeight={800}>
        <Section title={c.focus}>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-4 rounded-3xl bg-card p-4 ring-1 ring-border sm:col-span-2">
              <LiveEmoji name="check-mark-button" size={48} />
              <ForwardLink href={learned ? "/study/quick" : "/study/new"} className="pressable min-w-0 flex-1">
                <span className="block font-semibold">{c.learnedTitle}</span>
                <span className="num block text-[13px] text-muted-foreground">{learned ? fill(c.learnedSub, { n: fmt.num(learned) }) : c.learnedNone}</span>
              </ForwardLink>
              <Button asChild variant="outline" size="sm" className="shrink-0 rounded-full">
                <ForwardLink href="/words?f=learned">{c.learnedList}</ForwardLink>
              </Button>
            </div>
            <ForwardLink href="/study/hard" className="pressable flex items-center gap-4 rounded-3xl bg-card p-4 ring-1 ring-border">
              <LiveEmoji name="fire" size={48} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{c.hard}</span>
                <span className="num block text-[13px] text-muted-foreground">{hard ? fill(c.hardSub, { n: fmt.num(hard) }) : c.hardNone}</span>
              </span>
              <ArrowRight className="size-5 text-muted-foreground" aria-hidden />
            </ForwardLink>
            <ForwardLink href="/study/verbs" className="pressable flex items-center gap-4 rounded-3xl bg-card p-4 ring-1 ring-border">
              <LiveEmoji name="running-shoe" size={48} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{c.verbs}</span>
                <span className="num block text-[13px] text-muted-foreground">{verbs ? fill(c.verbsSub, { n: fmt.num(verbs) }) : c.verbsNone}</span>
              </span>
              <ArrowRight className="size-5 text-muted-foreground" aria-hidden />
            </ForwardLink>
          </div>
        </Section>

        <Section title={c.how} description={c.howIntro}>
          <ol className="overflow-hidden rounded-3xl bg-card ring-1 ring-border [&>li+li]:border-t">
            {[
              [c.howAgainTitle, c.howAgain],
              [c.howGoodTitle, c.howGood],
              [c.howGoalTitle, c.howGoal],
              [c.howDailyTitle, fill(c.howDaily, { m: hourLabel(sessions.morning, locale), e: hourLabel(sessions.evening, locale) })],
            ].map(([t, body], i) => (
              <li key={t} className="flex gap-3 p-4">
                <span className="num grid size-7 shrink-0 place-items-center rounded-full bg-muted text-[13px] font-semibold">{fmt.num(i + 1)}</span>
                <span className="min-w-0">
                  <span className="block font-semibold">{t}</span>
                  <span className="mt-0.5 block text-[14px] leading-relaxed text-muted-foreground">{body}</span>
                </span>
              </li>
            ))}
          </ol>
        </Section>
      </Deferred>
    </>
  );
}
