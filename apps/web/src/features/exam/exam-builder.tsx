"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Chapter, Subject } from "@plusmcq/contracts";
import { Lock } from "lucide-react";
import { ForwardLink } from "@/components/shared/nav-link";
import { useEntitlements } from "@/lib/entitlements";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Segmented } from "@/components/shared/segmented";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { cn } from "@/lib/utils";
import { examCopy } from "./copy";

/** MTS-01, MTS-02, MTS-05: a timed exam from chosen subjects, with optional negative marking. */
export function ExamBuilder({ subjects, chapters }: { subjects: Subject[]; chapters: (Chapter & { count: number })[] }) {
  const { customSets } = useEntitlements();
  const [chosen, setChosen] = useState<string[]>([]);
  const c = useCopy(examCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const router = useRouter();
  const [picked, setPicked] = useState<string[]>([subjects[0]?.id].filter(Boolean) as string[]);
  const [count, setCount] = useState(25);
  const [minutes, setMinutes] = useState(25);
  const [neg, setNeg] = useState<"0" | "0.25" | "0.5">("0");
  const [mix, setMix] = useState<"board" | "hard" | "easy">("board");

  function start() {
    const p = new URLSearchParams({ s: picked.join(","), n: String(count), m: String(minutes), neg });
    const inPicked = chosen.filter((id) => picked.some((s) => id.startsWith(`${s}-ch`)));
    if (inPicked.length) p.set("c", inPicked.join(","));
    if (mix === "hard") p.set("d", "medium,hard");
    if (mix === "easy") p.set("d", "easy,medium");
    router.push(`/exam/custom?${p}`, { transitionTypes: ["nav-forward"] });
  }

  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="mb-2.5 text-[15px] font-semibold">{c.subjects}</legend>
        <div className="flex flex-wrap gap-2">
          {subjects.map((s) => {
            const on = picked.includes(s.id);
            return (
              <button key={s.id} type="button" aria-pressed={on} onClick={() => setPicked(on ? picked.filter((x) => x !== s.id) : [...picked, s.id])} className={cn("pressable h-10 rounded-full px-4 text-[14px] font-medium ring-1", on ? "bg-graphite text-background ring-graphite" : "bg-card ring-border hover:bg-muted")}>
                {bi(s.name)}
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* MTS-02: narrow the exam to chosen chapters. */}
      <fieldset>
        <legend className="mb-2.5 flex w-full items-baseline justify-between text-[15px] font-semibold">
          {c.chapters}
          <span className="text-[13px] font-normal text-muted-foreground">{chosen.length ? fill(c.chaptersSome, { n: fmt.num(chosen.length) }) : c.chaptersAll}</span>
        </legend>
        <div className="max-h-64 space-y-3 overflow-y-auto rounded-2xl bg-card p-3 ring-1 ring-border">
          {picked.map((sid) => (
            <div key={sid}>
              <p className="mb-1.5 text-[12.5px] font-medium text-muted-foreground">{bi(subjects.find((s) => s.id === sid)?.name)}</p>
              <div className="flex flex-wrap gap-1.5">
                {chapters
                  .filter((ch) => ch.subjectId === sid)
                  .map((ch) => {
                    const on = chosen.includes(ch.id);
                    return (
                      <button key={ch.id} type="button" aria-pressed={on} onClick={() => setChosen(on ? chosen.filter((x) => x !== ch.id) : [...chosen, ch.id])} title={fill(c.availableN, { n: fmt.num(ch.count) })} className={cn("h-8 rounded-full px-3 text-[13px] ring-1", on ? "bg-primary text-primary-foreground ring-primary" : "bg-background ring-border hover:bg-muted")}>
                        {fmt.num(ch.number)}. {bi(ch.name)}
                      </button>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      </fieldset>

      <div>
        <div className="mb-3 flex items-baseline justify-between">
          <label className="text-[15px] font-semibold">{c.count}</label>
          <span className="num display-tight text-2xl font-semibold">{fmt.num(count)}</span>
        </div>
        <Slider value={[count]} min={10} max={50} step={5} onValueChange={([v]) => { setCount(v); setMinutes(v); }} aria-label={c.count} />
      </div>
      <div>
        <div className="mb-3 flex items-baseline justify-between">
          <label className="text-[15px] font-semibold">{c.time}</label>
          <span className="num display-tight text-2xl font-semibold">{fill(c.minutes, { n: fmt.num(minutes) })}</span>
        </div>
        <Slider value={[minutes]} min={5} max={90} step={5} onValueChange={([v]) => setMinutes(v)} aria-label={c.time} />
      </div>

      <div>
        <p className="mb-2.5 text-[15px] font-semibold">{c.negative}</p>
        <Segmented value={neg} onChange={setNeg} options={[{ value: "0", label: c.negativeNone }, { value: "0.25", label: `−${fmt.num(0.25)}` }, { value: "0.5", label: `−${fmt.num(0.5)}` }]} />
        {neg !== "0" && <p className="mt-2 text-[13px] text-marigold-ink">{fill(c.negativeHint, { n: fmt.num(Number(neg)) })}</p>}
      </div>

      <div>
        <p className="mb-2.5 text-[15px] font-semibold">{c.mix}</p>
        <Segmented value={mix} onChange={setMix} options={[{ value: "board", label: c.mixBoard }, { value: "hard", label: c.mixHard }, { value: "easy", label: c.mixEasy }]} />
      </div>

      {customSets ? (
        <Button size="xl" className="w-full" disabled={!picked.length} onClick={start}>
          {c.startExam}
        </Button>
      ) : (
        <div className="rounded-2xl bg-marigold-soft p-4 text-marigold-ink">
          <p className="flex items-center gap-2 font-semibold">
            <Lock className="size-4" aria-hidden />
            {c.plusBuilder}
          </p>
          <p className="mt-1 text-[14px]">{c.plusBuilderBody}</p>
          <Button asChild size="xl" variant="marigold" className="mt-3 w-full">
            <ForwardLink href="/plans">{c.seePlans}</ForwardLink>
          </Button>
        </div>
      )}
    </div>
  );
}
