"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Chapter, Question, QuestionTag, Subject } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { ForwardLink } from "@/components/shared/nav-link";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useAccount } from "@/stores/account-store";
import { ENTITLEMENTS } from "@/data/billing";
import { cn } from "@/lib/utils";
import { questionCopy } from "@/features/question/copy";
import { builderCopy } from "./builder-copy";

type Pool = Pick<Question, "subjectId" | "chapterId" | "tag" | "difficulty" | "board" | "version">;

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick} className={cn("pressable h-10 rounded-full px-4 text-[14px] font-medium ring-1 transition-colors", on ? "bg-graphite text-background ring-graphite" : "bg-card ring-border hover:bg-muted")}>
      {children}
    </button>
  );
}

/** PRC-03: build a set from subjects, chapters, types, difficulty and count. */
export function CustomBuilder({ subjects, chapters, pool }: { subjects: Subject[]; chapters: Chapter[]; pool: Pool[] }) {
  const c = useCopy(builderCopy);
  const qc = useCopy(questionCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const router = useRouter();
  const plan = useAccount((s) => s.plan);
  const version = useAccount((s) => s.profile.version);
  const [subjectIds, setSubjectIds] = useState<string[]>([subjects[0]?.id].filter(Boolean) as string[]);
  const [chapterIds, setChapterIds] = useState<string[]>([]);
  const [tags, setTags] = useState<QuestionTag[]>([]);
  const [diff, setDiff] = useState<("easy" | "medium" | "hard")[]>([]);
  const [count, setCount] = useState(15);
  const [boardsOnly, setBoardsOnly] = useState(false);
  const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const matching = useMemo(
    () =>
      pool.filter(
        (q) =>
          q.version === version &&
          (!subjectIds.length || subjectIds.includes(q.subjectId)) &&
          (!chapterIds.length || chapterIds.includes(q.chapterId)) &&
          (!tags.length || tags.includes(q.tag)) &&
          (!diff.length || diff.includes(q.difficulty)) &&
          (!boardsOnly || Boolean(q.board)),
      ).length,
    [pool, version, subjectIds, chapterIds, tags, diff, boardsOnly],
  );
  const n = Math.min(count, matching);
  const locked = !ENTITLEMENTS[plan].customSets;
  const visibleChapters = chapters.filter((ch) => subjectIds.includes(ch.subjectId));

  function start() {
    const p = new URLSearchParams();
    if (subjectIds.length) p.set("s", subjectIds.join(","));
    if (chapterIds.length) p.set("c", chapterIds.join(","));
    if (tags.length) p.set("t", tags.join(","));
    if (diff.length) p.set("d", diff.join(","));
    if (boardsOnly) p.set("b", "1");
    if (version === "en") p.set("v", "en");
    p.set("n", String(count));
    router.push(`/practice/set?${p.toString()}`, { transitionTypes: ["nav-forward"] });
  }

  return (
    <div className="space-y-7 pb-28">
      <fieldset>
        <legend className="mb-2.5 text-[15px] font-semibold">{c.subjects}</legend>
        <div className="flex flex-wrap gap-2">
          {subjects.map((s) => (
            <Toggle key={s.id} on={subjectIds.includes(s.id)} onClick={() => { setSubjectIds(toggle(subjectIds, s.id)); setChapterIds([]); }}>
              {bi(s.name)}
            </Toggle>
          ))}
        </div>
      </fieldset>

      {visibleChapters.length > 0 && (
        <fieldset>
          <legend className="mb-1 text-[15px] font-semibold">{c.chapters}</legend>
          <p className="mb-2.5 text-[13px] text-muted-foreground">{c.chaptersHint}</p>
          <div className="flex flex-wrap gap-2">
            {visibleChapters.map((ch) => (
              <Toggle key={ch.id} on={chapterIds.includes(ch.id)} onClick={() => setChapterIds(toggle(chapterIds, ch.id))}>
                <span className="num text-muted-foreground">{fmt.num(ch.number)}.</span> {bi(ch.name)}
              </Toggle>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="mb-2.5 text-[15px] font-semibold">{c.types}</legend>
        <div className="flex flex-wrap gap-2">
          {(["conceptual", "formula", "memory", "tricky"] as QuestionTag[]).map((t) => (
            <Toggle key={t} on={tags.includes(t)} onClick={() => setTags(toggle(tags, t))}>
              {qc[t]}
            </Toggle>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2.5 text-[15px] font-semibold">{c.difficulty}</legend>
        <div className="flex flex-wrap gap-2">
          {(["easy", "medium", "hard"] as const).map((d) => (
            <Toggle key={d} on={diff.includes(d)} onClick={() => setDiff(toggle(diff, d))}>
              {qc[d]}
            </Toggle>
          ))}
        </div>
      </fieldset>

      <div>
        <div className="mb-3 flex items-baseline justify-between">
          <label className="text-[15px] font-semibold">{c.count}</label>
          <span className="num display-tight text-2xl font-semibold">{fmt.num(count)}</span>
        </div>
        <Slider value={[count]} min={5} max={50} step={5} onValueChange={([v]) => setCount(v)} aria-label={c.count} />
      </div>

      <label className="flex items-center justify-between gap-4 rounded-2xl bg-card p-4 ring-1 ring-border">
        <span>
          <span className="block font-medium">{c.boardsOnly}</span>
          <span className="block text-[13px] text-muted-foreground">{c.boardsOnlyHint}</span>
        </span>
        <Switch checked={boardsOnly} onCheckedChange={setBoardsOnly} />
      </label>

      <div className="fixed inset-x-0 bottom-[calc(var(--tabbar-h)+var(--safe-bottom))] z-20 border-t bg-background px-4 py-3 lg:bottom-0 lg:left-64">
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          {locked ? (
            <>
              <p className="flex-1 text-[13px] text-muted-foreground">{c.plusOnly}</p>
              <Button asChild size="xl" variant="marigold">
                <ForwardLink href="/plans">{c.tryFree}</ForwardLink>
              </Button>
            </>
          ) : (
            <>
              <p className="num flex-1 text-sm text-muted-foreground">{fill(c.available, { n: fmt.num(matching) })}</p>
              <Button size="xl" disabled={n === 0} onClick={start}>
                {fill(c.start, { n: fmt.num(n) })}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
