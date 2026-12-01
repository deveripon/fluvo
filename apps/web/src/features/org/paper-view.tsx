"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Download, Printer, ScanLine, Send, TriangleAlert } from "lucide-react";
import { Pill } from "@/components/shared/pill";
import { saveFile } from "@/lib/save-file";
import type { Institution, Paper, Question } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/shared/segmented";
import { MathText } from "@/components/shared/math-text";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { optionLabel, romanLabel } from "@/lib/format";
import { seeded } from "@/lib/random";
import { subjectById } from "@/data/subjects";
import { orgCopy } from "./copy";

type Sheet = { file: string; roll: string; set: string; marks: (number | null | "double")[]; score: number; check: boolean };

/**
 * PRN-02: grading the scanned sheets. The sheet reader (bubble detection on a phone photo) isn't
 * connected in the prototype, so each uploaded sheet gets simulated marks; everything after that
 * is real: each set's own answer key, double marks sent to a check, the score table and the CSV.
 */
function readSheets(files: File[], paper: Paper, keyFor: (set: string) => number[]): Sheet[] {
  return files.map((f, i) => {
    const rng = seeded(`${paper.id}-${f.name}-${f.size}-${i}`);
    const set = rng.pick(paper.sets);
    const key = keyFor(set);
    const skill = 0.45 + rng.next() * 0.5;
    const marks = key.map((k) => {
      const r = rng.next();
      if (r < 0.03) return "double" as const;
      if (r < 0.08) return null;
      return rng.next() < skill ? k : (k + 1 + rng.int(0, 2)) % 4;
    });
    const score = marks.reduce<number>((n, m, q) => n + (m === key[q] ? 1 : 0), 0);
    return { file: f.name, roll: String(100000 + rng.int(0, 899999)).slice(0, 6), set, marks, score, check: marks.includes("double") };
  });
}

/** PRN-01 and PRN-02: a printable paper in sets, its OMR sheet, the answer keys, and scan grading. */
export function PaperView({ paper, questions, org }: { paper: Paper; questions: Question[]; org: Institution }) {
  const c = useCopy(orgCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [set, setSet] = useState(paper.sets[0]);
  const [view, setView] = useState<"paper" | "omr" | "key" | "results">("paper");
  const [sheets, setSheets] = useState<Sheet[]>([]);
  const orderFor = (s: string) => (s === "A" ? questions : seeded(`${paper.id}-${s}`).shuffle(questions));
  const ordered = orderFor(set);
  const keyFor = (s: string) => orderFor(s).map((q) => q.answer);
  const v = questions[0]?.version ?? "bn";
  const avg = sheets.length ? sheets.reduce((n, x) => n + x.score, 0) / sheets.length : 0;

  function onScan(e: React.ChangeEvent<HTMLInputElement>) {
    const files = [...(e.target.files ?? [])].slice(0, 100);
    e.target.value = "";
    if (!files.length) return;
    const read = readSheets(files, paper, keyFor);
    setSheets((old) => [...old, ...read]);
    setView("results");
    toast.success(fill(c.scanRead, { n: fmt.num(read.length), k: fmt.num(read.filter((x) => x.check).length) }));
  }

  async function exportCsv() {
    const head = ["roll", "set", "score", "total", "needs_check", ...questions.map((_, i) => `q${i + 1}`)];
    const rows = sheets.map((x) => [x.roll, x.set, x.score, questions.length, x.check ? "yes" : "no", ...x.marks.map((m) => (m === null ? "" : m === "double" ? "**" : optionLabel(m, "en")))]);
    const csv = [head, ...rows].map((r) => r.join(",")).join("\n");
    await saveFile(new Blob([csv], { type: "text/csv" }), `${paper.title.replace(/[^\w\u0980-\u09FF]+/g, "-")}-results.csv`);
  }

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3" data-no-print>
        <Segmented size="sm" value={set} onChange={setSet} options={paper.sets.map((s) => ({ value: s, label: fill(c.sets, { s }) }))} />
        <Segmented size="sm" value={view} onChange={setView} options={[{ value: "paper", label: c.paperView }, { value: "omr", label: c.omrView }, { value: "key", label: c.keyView }, ...(sheets.length ? [{ value: "results" as const, label: `${c.resultsView} · ${fmt.num(sheets.length)}` }] : [])]} />
        <div className="ml-auto flex gap-2">
          <Button size="lg" className="h-10 rounded-xl" onClick={() => window.print()}>
            <Printer />
            {view === "omr" ? c.printOmr : c.print}
          </Button>
          <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-secondary px-4 text-sm font-medium hover:bg-accent">
            <ScanLine className="size-4" />
            {c.scan}
            <input type="file" accept="image/*,.pdf" multiple className="hidden" onChange={onScan} />
          </label>
        </div>
      </div>
      <p className="mb-4 text-[13px] text-muted-foreground" data-no-print>{c.scanSub}</p>

      {view === "key" ? (
        <article className="mx-auto max-w-[210mm] bg-white p-6 text-[#111] ring-1 ring-black/10 sm:p-8">
          <p className="text-lg font-bold">{org.name}</p>
          <p className="text-[14px]">{paper.title} · {c.keyView}</p>
          <div className="mt-4 grid gap-6 sm:grid-cols-3">
            {paper.sets.map((s) => (
              <div key={s}>
                <p className="mb-2 font-semibold">{fill(c.sets, { s })}</p>
                <ol className="num grid grid-cols-5 gap-x-2 gap-y-1 text-[13px]">
                  {keyFor(s).map((k, i) => (
                    <li key={i}>
                      {fmt.num(i + 1)}. <span className="font-semibold">{optionLabel(k, v)}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </article>
      ) : view === "results" ? (
        <section>
          <p className="mb-3 rounded-xl bg-muted px-3 py-2 text-[13px] text-muted-foreground">{c.scanSimNote}</p>
          <div className="mb-3 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-card p-3 ring-1 ring-border">
              <p className="num text-xl font-semibold">{fmt.num(sheets.length)}</p>
              <p className="text-[12px] text-muted-foreground">{c.sheetsRead}</p>
            </div>
            <div className="rounded-2xl bg-card p-3 ring-1 ring-border">
              <p className="num text-xl font-semibold">{fmt.num(Math.round(avg * 10) / 10)}/{fmt.num(questions.length)}</p>
              <p className="text-[12px] text-muted-foreground">{c.average}</p>
            </div>
            <div className="rounded-2xl bg-card p-3 ring-1 ring-border">
              <p className="num text-xl font-semibold text-coral-ink">{fmt.num(sheets.filter((x) => x.check).length)}</p>
              <p className="text-[12px] text-muted-foreground">{c.needCheck}</p>
            </div>
          </div>
          <div className="overflow-x-auto rounded-2xl bg-card ring-1 ring-border">
            <table className="num w-full text-[13.5px]">
              <thead className="bg-muted/50 text-left text-[12.5px]">
                <tr>
                  <th className="px-3 py-2 font-semibold">{c.roll}</th>
                  <th className="px-3 py-2 font-semibold">{c.setCode}</th>
                  <th className="px-3 py-2 text-right font-semibold">{c.score}</th>
                  <th className="px-3 py-2 font-semibold" />
                </tr>
              </thead>
              <tbody>
                {[...sheets].sort((a, b) => b.score - a.score).map((x, i) => (
                  <tr key={`${x.file}-${i}`} className="border-t">
                    <td className="px-3 py-2">{x.roll}</td>
                    <td className="px-3 py-2">{x.set}</td>
                    <td className="px-3 py-2 text-right font-semibold">
                      {fmt.num(x.score)}/{fmt.num(questions.length)}
                    </td>
                    <td className="px-3 py-2">
                      {x.check && (
                        <Pill tone="coral">
                          <TriangleAlert />
                          {fill(c.doubleMarks, { n: fmt.num(x.marks.filter((m) => m === "double").length) })}
                        </Pill>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button size="lg" className="h-10 rounded-xl" onClick={() => toast.success(fill(c.resultsSent, { n: fmt.num(sheets.length) }))}>
              <Send />
              {c.sendResults}
            </Button>
            <Button size="lg" variant="outline" className="h-10 rounded-xl" onClick={exportCsv}>
              <Download />
              CSV
            </Button>
          </div>
        </section>
      ) : view === "paper" ? (
        <article className="mx-auto max-w-[210mm] bg-white p-8 font-paper text-[#111] shadow-[0_10px_40px_-20px_rgba(0,0,0,.35)] ring-1 ring-black/10 print:shadow-none print:ring-0">
          <header className="border-b-2 border-black pb-3 text-center">
            <p className="text-xl font-bold">{org.name}</p>
            <p className="text-[15px]">{paper.title}</p>
            <div className="mt-2 flex justify-between text-[13px]">
              <span>{bi(subjectById.get(paper.subjectId)?.name)}</span>
              <span>{fill(c.sets, { s: set })}</span>
              <span>{fill(c.timeAllowed, { n: fmt.num(paper.minutes) })}</span>
              <span>{fill(c.fullMarks, { n: fmt.num(questions.length) })}</span>
            </div>
          </header>
          <ol className="mt-5 columns-1 gap-8 text-[14px] leading-relaxed sm:columns-2">
            {ordered.map((q, i) => (
              <li key={q.id} className="mb-4 break-inside-avoid">
                <div className="flex gap-1.5">
                  <span className="font-semibold">{fmt.num(i + 1)}.</span>
                  <div>
                    <MathText text={q.stem} />
                    {q.statements && (
                      <div className="mt-0.5">
                        {q.statements.map((s, k) => (
                          <p key={k}>
                            {romanLabel(k)}. <MathText text={s} />
                          </p>
                        ))}
                      </div>
                    )}
                    <div className="mt-1 grid grid-cols-2 gap-x-3">
                      {q.options.map((o, k) => (
                        <span key={k}>
                          ({optionLabel(k, v)}) <MathText text={o.text} />
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </article>
      ) : (
        <article className="mx-auto max-w-[210mm] bg-white p-8 text-[#111] shadow-[0_10px_40px_-20px_rgba(0,0,0,.35)] ring-1 ring-black/10 print:shadow-none print:ring-0">
          <header className="flex items-start justify-between border-b-2 border-black pb-3">
            <div>
              <p className="text-lg font-bold">{org.name}</p>
              <p className="text-[13px]">{c.omrNote}</p>
            </div>
            <div className="grid grid-cols-[auto_auto] gap-x-3 gap-y-1 text-[12px]">
              <span>{c.roll}</span>
              <span className="flex gap-1">{Array.from({ length: 6 }, (_, i) => <span key={i} className="size-5 border border-black" />)}</span>
              <span>{c.setCode}</span>
              <span className="flex gap-1">{paper.sets.map((s) => <span key={s} className={`grid size-5 place-items-center rounded-full border border-black text-[10px] ${s === set ? "bg-black text-white" : ""}`}>{s}</span>)}</span>
            </div>
          </header>
          <div className="mt-5 grid grid-cols-2 gap-x-8 gap-y-1.5 sm:grid-cols-3">
            {questions.map((q, i) => (
              <div key={q.id} className="flex items-center gap-2 text-[12px]">
                <span className="num w-6 text-right font-semibold">{fmt.num(i + 1)}</span>
                {[0, 1, 2, 3].map((k) => (
                  <span key={k} className="grid size-5 place-items-center rounded-full border border-black text-[9px]">
                    {optionLabel(k, v)}
                  </span>
                ))}
              </div>
            ))}
          </div>
          <footer className="mt-8 flex justify-end">
            <span className="border-t border-black px-6 pt-1 text-[12px]">{c.studentSign}</span>
          </footer>
        </article>
      )}
    </>
  );
}
