"use client";

/*
 * What and why: one grammar chapter as a single continuous scroll. Ripon (24 Dec 2026) asked for
 * the step-by-step screens to become one flowing lesson with every rule, full explanations and
 * the exact place each word goes, and for it to be fun and easy to remember. So the page is the
 * story, a list of what it teaches, each rule in turn (story line, explanation, finer points,
 * blocks, examples, a memory trick and a quick game), a recap card, and then practice that keeps
 * coming as you scroll. Solving as many as the chapter's own questions ticks it on Learn.
 */

import { motion, useReducedMotion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ChevronRight } from "lucide-react";
import { LiveEmoji } from "@/components/media/live-emoji";
import { ForwardLink } from "@/components/shared/nav-link";
import { PageHeader } from "@/components/shared/page-header";
import { useFormat } from "@/components/providers/prefs-provider";
import { ListenButton } from "@/features/vocab/learn/listen-button";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { markChapterDone, useChaptersDone } from "@/lib/chapters-done";
import { sentenceOf } from "@/lib/grammar";
import { cn } from "@/lib/utils";
import { BlockSentence, ChoiceQuestion, Formula, SentenceBuilder } from "./blocks";
import { LEARN_PATH, chapterById, type Chapter, type ChapterStep, type PracticeItem, type StepExample } from "./chapters";
import { grammarCopy } from "./copy";
import { SortGame, TrickCard } from "./games";

/** The line of the story that opens a rule, as a small story card. */
function Scene({ scene }: { scene: NonNullable<ChapterStep["scene"]> }) {
  const c = useCopy(grammarCopy);
  return (
    <div className="mb-4 flex items-start gap-2 rounded-2xl bg-marigold-soft px-4 py-3 text-marigold-ink">
      <div className="min-w-0 flex-1">
        <p className="text-[12px] font-semibold opacity-80">{c.storyLabel}</p>
        <p className="mt-0.5 font-paper text-[16.5px] leading-snug font-medium" lang="en">
          {scene.en}
        </p>
        <p className="mt-1 text-[14.5px] leading-relaxed opacity-90" lang="bn">
          {scene.bn}
        </p>
      </div>
      <ListenButton text={scene.en} label={fill(c.listen, { w: scene.en })} className="-mt-1 -mr-2 shrink-0" />
    </div>
  );
}

function Example({ ex }: { ex: StepExample }) {
  const c = useCopy(grammarCopy);
  const bi = useBi();
  const english = (ex.lang ?? "en") === "en";
  const text = sentenceOf(ex.blocks, ex.form === "none" ? "positive" : ex.form);
  return (
    <>
      {ex.label && <p className="mb-2 text-[12.5px] font-semibold text-muted-foreground">{bi(ex.label)}</p>}
      <div className="flex items-start gap-2">
        <BlockSentence blocks={ex.blocks} form={ex.form} lang={ex.lang} className="min-w-0 flex-1" />
        {english && <ListenButton text={ex.form === "none" ? text.slice(0, -1) : text} label={fill(c.listen, { w: text })} className="-mt-1 -mr-2 shrink-0" />}
      </div>
      {ex.bn && (
        <p className="mt-2 text-[15px] text-muted-foreground" lang="bn">
          {ex.bn}
        </p>
      )}
    </>
  );
}

/** One rule: story line, explanation, finer points, blocks, examples, table, trick and game. */
function Rule({ step, n, total }: { step: ChapterStep; n: number; total: number }) {
  const c = useCopy(grammarCopy);
  const bi = useBi();
  const fmt = useFormat();
  const inline = step.rule && step.examples?.length === 1 && !step.examples[0].label;
  const listed = step.examples && !inline ? step.examples : [];
  return (
    <section id={`rule-${n}`} className="scroll-mt-20 border-t pt-6 pb-2" aria-labelledby={`rule-${n}-title`}>
      <p className="num mb-3 inline-flex items-center rounded-full bg-muted px-2.5 py-1 text-[12px] font-semibold text-muted-foreground">
        {fill(c.ruleN, { n: fmt.num(n) })} / {fmt.num(total)}
      </p>
      {step.scene && <Scene scene={step.scene} />}
      <div className="flex items-start gap-4">
        <LiveEmoji name={step.emoji} size={52} />
        <div className="min-w-0">
          <h2 id={`rule-${n}-title`} className="text-[1.2rem] leading-snug font-semibold">
            {bi(step.title)}
          </h2>
          <p className="mt-1.5 text-[16px] leading-relaxed whitespace-pre-line text-muted-foreground">{bi(step.text)}</p>
        </div>
      </div>
      {step.points && (
        <ol className="mt-4 space-y-2">
          {step.points.map((p, i) => (
            <li key={i} className="flex items-start gap-3 rounded-2xl bg-card px-4 py-3 ring-1 ring-border">
              <span className="num grid size-6 shrink-0 place-items-center rounded-full bg-primary text-[12px] font-semibold text-primary-foreground">{fmt.num(i + 1)}</span>
              <span className="min-w-0 flex-1 text-[15.5px] leading-relaxed">{bi(p)}</span>
            </li>
          ))}
        </ol>
      )}
      {step.rule && (
        <div className="mt-4 rounded-2xl bg-card p-4 ring-1 ring-border">
          <Formula blocks={step.rule} />
          {inline && step.examples && (
            <>
              <ArrowDown className="my-3 size-4 text-muted-foreground" aria-hidden />
              <Example ex={step.examples[0]} />
            </>
          )}
        </div>
      )}
      {listed.length > 0 && (
        <ul className="mt-3 space-y-2.5">
          {listed.map((ex, i) => (
            <li key={i} className="rounded-2xl bg-card p-4 ring-1 ring-border">
              <Example ex={ex} />
            </li>
          ))}
        </ul>
      )}
      {step.table && (
        <div className="mt-3 overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          <dl className="[&>div+div]:border-t">
            {step.table.map(([a, b]) => (
              <div key={a} className="flex items-center justify-between gap-4 px-4 py-2.5">
                <dt className="min-w-0 font-paper text-[16px] font-medium break-words" lang="en">
                  {a}
                </dt>
                <dd className="min-w-0 text-right text-[15px] break-words text-muted-foreground" lang={/^[\x00-\x7F]+$/.test(b) ? "en" : "bn"}>
                  {b}
                </dd>
              </div>
            ))}
          </dl>
          {step.tableNote && <p className="border-t bg-muted/50 px-4 py-2.5 text-[14px] text-muted-foreground">{bi(step.tableNote)}</p>}
        </div>
      )}
      {step.trick && <TrickCard trick={step.trick} />}
      {step.game && <SortGame game={step.game} />}
    </section>
  );
}

/** Every rule on one card, each line a jump back to it, for a last look before practice. */
function Recap({ chapter }: { chapter: Chapter }) {
  const c = useCopy(grammarCopy);
  const bi = useBi();
  const fmt = useFormat();
  return (
    <section className="border-t pt-6" aria-labelledby="recap-title">
      <div className="flex items-start gap-4">
        <LiveEmoji name="brain" size={52} />
        <div className="min-w-0">
          <h2 id="recap-title" className="text-[1.2rem] leading-snug font-semibold">
            {c.recapTitle}
          </h2>
          <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{c.recapSub}</p>
        </div>
      </div>
      <ol className="mt-4 overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
        {chapter.steps.map((s, i) => (
          <li key={i}>
            <a href={`#rule-${i + 1}`} className="flex items-start gap-3 px-4 py-3 hover:bg-muted/40">
              <span className="num grid size-6 shrink-0 place-items-center rounded-full bg-muted text-[12px] font-semibold">{fmt.num(i + 1)}</span>
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] leading-snug font-semibold">{bi(s.title)}</span>
                {(s.trick ?? s.points?.[0]) && <span className="mt-0.5 block text-[14px] leading-relaxed text-muted-foreground">{bi((s.trick ?? s.points?.[0])!)}</span>}
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}

/**
 * The practice pool: the chapter's own questions, plus a build-the-sentence round for every
 * full English example in its rules, so there is always more to practise without inventing
 * wrong options that might in fact be right.
 */
function poolOf(chapter: Chapter): PracticeItem[] {
  const own = chapter.practice;
  const seen = new Set(own.filter((p) => p.kind === "build").map((p) => sentenceOf(p.blocks, p.form)));
  const built: PracticeItem[] = [];
  for (const s of chapter.steps) {
    for (const ex of s.examples ?? []) {
      if (ex.form === "none" || (ex.lang ?? "en") !== "en" || !ex.bn || ex.blocks.length < 3 || ex.blocks.some((b) => !b[3])) continue;
      const text = sentenceOf(ex.blocks, ex.form);
      if (seen.has(text)) continue;
      seen.add(text);
      built.push({ kind: "build", blocks: ex.blocks, form: ex.form, bn: ex.bn });
    }
  }
  // The first round mixes the two kinds; every later round is the whole pool in a new order.
  const mixed: PracticeItem[] = [];
  for (let i = 0; i < Math.max(own.length, built.length); i++) {
    if (own[i]) mixed.push(own[i]);
    if (built[i]) mixed.push(built[i]);
  }
  return mixed;
}

/** The item at a position in the endless feed: round 0 as mixed, later rounds reshuffled. */
function itemAt(pool: PracticeItem[], i: number): PracticeItem {
  const round = Math.floor(i / pool.length);
  const k = i % pool.length;
  if (round === 0) return pool[k];
  const idx = pool.map((_, j) => j);
  let s = round * 7919 + pool.length;
  for (let a = idx.length - 1; a > 0; a--) {
    s = (s * 16807) % 2147483647;
    const b = s % (a + 1);
    [idx[a], idx[b]] = [idx[b], idx[a]];
  }
  return pool[idx[k]];
}

const BATCH = 4;
const CAP = 120;

/** Practice that keeps coming: a few questions, and more each time the end comes into view. */
function Practice({ chapter }: { chapter: Chapter }) {
  const c = useCopy(grammarCopy);
  const bi = useBi();
  const fmt = useFormat();
  const reduce = useReducedMotion();
  const pool = useMemo(() => poolOf(chapter), [chapter]);
  const finished = useChaptersDone().includes(chapter.id);
  const [count, setCount] = useState(BATCH);
  const [solved, setSolved] = useState<Set<number>>(() => new Set());
  const end = useRef<HTMLDivElement>(null);
  const need = chapter.practice.length;
  const here = LEARN_PATH.findIndex((p) => p.chapterId === chapter.id);
  const next = LEARN_PATH[here + 1];

  useEffect(() => {
    const el = end.current;
    if (!el || count >= CAP) return;
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) setCount((n) => Math.min(CAP, n + BATCH));
    }, { rootMargin: "600px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, [count]);

  const solve = (i: number) => setSolved((prev) => (prev.has(i) ? prev : new Set(prev).add(i)));

  useEffect(() => {
    if (solved.size >= need) markChapterDone(chapter.id);
  }, [solved, need, chapter.id]);

  const done = finished || solved.size >= need;

  return (
    <section className="border-t pt-6" aria-labelledby="practice-title">
      <div className="flex items-start gap-4">
        <LiveEmoji name={done ? "trophy" : "flexed-biceps"} size={52} react={solved.size} reaction="pop" />
        <div className="min-w-0 flex-1">
          <h2 id="practice-title" className="text-[1.2rem] leading-snug font-semibold">
            {c.feedTitle}
          </h2>
          <p className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{fill(c.feedSub, { n: fmt.num(need) })}</p>
        </div>
      </div>

      <div className="sticky top-16 z-10 -mx-1 mt-4 rounded-2xl bg-background/85 px-1 py-2 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted" aria-hidden>
            <div className="h-full rounded-full bg-primary transition-[width] duration-500" style={{ width: `${Math.min(1, (done ? need : solved.size) / need) * 100}%` }} />
          </div>
          <span className="num shrink-0 text-[13px] font-semibold text-muted-foreground" aria-live="polite">
            {solved.size > need ? fill(c.feedSolvedMore, { n: fmt.num(solved.size) }) : fill(c.feedSolved, { n: fmt.num(done ? Math.max(solved.size, need) : solved.size), t: fmt.num(need) })}
          </span>
        </div>
      </div>

      {done && (
        <motion.div initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-3 rounded-2xl bg-brand-soft p-4 text-brand-ink">
          <p className="text-[16px] font-semibold">{bi(chapter.done)}</p>
          {next && (
            <ForwardLink href={next.href} className={cn("pressable mt-3 flex items-center gap-3 rounded-2xl p-3", next.look)}>
              <LiveEmoji name={next.emoji} size={40} />
              <span className="min-w-0 flex-1 text-[1rem] font-semibold">{fill(c.nextChapter, { t: bi(next.title) })}</span>
              <ChevronRight className="size-5 shrink-0" aria-hidden />
            </ForwardLink>
          )}
        </motion.div>
      )}

      <ol className="mt-3 space-y-4">
        {Array.from({ length: Math.min(count, CAP) }, (_, i) => {
          const item = itemAt(pool, i);
          return (
            <li key={i}>
              <p className="num mb-2 text-[13px] font-semibold text-muted-foreground">
                {fmt.num(i + 1)} · {item.kind === "build" ? c.feedBuild : c.chooseTap}
              </p>
              {item.kind === "build" ? (
                <>
                  <p className="mb-2 text-[16px]" lang="bn">
                    {item.bn}
                  </p>
                  <SentenceBuilder blocks={item.blocks} form={item.form} onDone={() => solve(i)} />
                </>
              ) : (
                <ChoiceQuestion before={item.before} after={item.after} options={item.options} answer={item.answer} bn={item.bn} why={bi(item.why)} onDone={() => solve(i)} />
              )}
            </li>
          );
        })}
      </ol>
      <div ref={end} className="py-6 text-center text-[13px] text-muted-foreground">
        {count < CAP ? (
          c.feedMore
        ) : (
          <a href="#top" className="inline-flex items-center gap-1.5 font-semibold text-primary-ink">
            <ArrowUp className="size-4" aria-hidden />
            {c.backToTop}
          </a>
        )}
      </div>
    </section>
  );
}

/** A chapter: the story, what it teaches, every rule in turn, the recap and endless practice. */
export function ChapterView({ id }: { id: string }) {
  const c = useCopy(grammarCopy);
  const bi = useBi();
  const fmt = useFormat();
  const chapter = chapterById(id);
  if (!chapter) return null;
  const games = chapter.steps.filter((s) => s.game).length;
  return (
    <>
      <span id="top" />
      <PageHeader back="/learn/grammar" backLabel={c.grammarTab} title={bi(chapter.title)} subtitle={bi(chapter.sub)} />

      <div className={cn("flex items-start gap-4 rounded-3xl p-4", chapter.look)}>
        <LiveEmoji name={chapter.emoji} size={56} priority />
        <div className="min-w-0 flex-1">
          <p className="text-[15.5px] leading-relaxed">{bi(chapter.story)}</p>
          <p className="num mt-2 text-[13px] font-semibold opacity-80">{fill(c.rulesCount, { n: fmt.num(chapter.steps.length), g: fmt.num(games) })}</p>
        </div>
      </div>

      <nav aria-label={c.inThisChapter} className="mt-5 mb-6">
        <p className="mb-2.5 text-[13px] font-semibold text-muted-foreground">{c.inThisChapter}</p>
        <ol className="flex flex-wrap gap-2">
          {chapter.steps.map((s, i) => (
            <li key={i} className="max-w-full">
              <a href={`#rule-${i + 1}`} className="pressable flex max-w-full items-center gap-1.5 rounded-full bg-card py-1.5 pr-3 pl-1.5 text-[13.5px] font-medium ring-1 ring-border hover:ring-foreground/20">
                <span className="num grid size-6 shrink-0 place-items-center rounded-full bg-muted text-[11.5px] font-semibold">{fmt.num(i + 1)}</span>
                <span className="truncate">{bi(s.title)}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      {chapter.steps.map((s, i) => (
        <Rule key={i} step={s} n={i + 1} total={chapter.steps.length} />
      ))}
      <Recap chapter={chapter} />
      <Practice chapter={chapter} />
    </>
  );
}
