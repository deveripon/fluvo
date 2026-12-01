"use client";

import { motion } from "motion/react";
import { useMemo, useState } from "react";
import { TriangleAlert } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import type { CoverageCell, Difficulty, ItemStats, Question, QuestionTag } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Kpi } from "@/components/data/kpi";
import { DataTable } from "@/components/data/data-table";
import { MathText } from "@/components/shared/math-text";
import { Pill } from "@/components/shared/pill";
import { Section } from "@/components/shared/section";
import { ForwardLink } from "@/components/shared/nav-link";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { optionLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import { topicById } from "@/data/syllabus";
import { questionCopy } from "@/features/question/copy";
import { studioCopy } from "./copy";

type Row = ItemStats & { question: Question };

const TAGS: QuestionTag[] = ["conceptual", "formula", "memory", "tricky"];
const DIFF_TONE = { easy: "brand", medium: "marigold", hard: "coral" } as const;

/** QAL-03: difficulty from what students actually got right. */
export function measuredLabel(pCorrect: number): Difficulty {
  return pCorrect >= 0.75 ? "easy" : pCorrect >= 0.5 ? "medium" : "hard";
}

/** QAL-01…04. */
export function QualityView({ rows, coverage }: { rows: Row[]; coverage: CoverageCell[] }) {
  const c = useCopy(studioCopy);
  const qc = useCopy(questionCopy);
  const { fmt } = usePrefs();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Row | null>(null);
  const suspicious = rows.filter((r) => r.suspiciousKey);
  const mismatched = rows.filter((r) => measuredLabel(r.pCorrect) !== r.authorDifficulty);
  const answers = rows.reduce((s, r) => s + r.answers, 0);
  const avgP = rows.reduce((s, r) => s + r.pCorrect * r.answers, 0) / Math.max(1, answers);

  const columns = useMemo<ColumnDef<Row, unknown>[]>(
    () => [
      { accessorKey: "questionId", header: "ID", cell: ({ getValue }) => <span className="font-mono text-[12.5px] whitespace-nowrap text-muted-foreground">{getValue() as string}</span> },
      { id: "stem", accessorFn: (r) => r.question.stem, header: c.stem, cell: ({ getValue }) => <MathText text={getValue() as string} className="line-clamp-1 min-w-[12rem] max-w-[22rem] font-paper" />, enableSorting: false },
      { accessorKey: "answers", header: c.answersN, cell: ({ getValue }) => <span className="num">{fmt.compact(getValue() as number)}</span> },
      {
        accessorKey: "pCorrect",
        header: c.pCorrect,
        cell: ({ getValue }) => {
          const p = getValue() as number;
          return (
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-14 overflow-hidden rounded-full bg-muted">
                <span className={cn("block h-full rounded-full", p < 0.35 ? "bg-coral" : p < 0.6 ? "bg-marigold" : "bg-primary")} style={{ width: `${p * 100}%` }} />
              </span>
              <span className="num">{fmt.pct(p)}</span>
            </span>
          );
        },
      },
      { accessorKey: "discrimination", header: c.discrimination, cell: ({ getValue }) => <span className={cn("num", (getValue() as number) < 0.15 && "font-semibold text-coral")}>{fmt.num(getValue() as number, { minimumFractionDigits: 2 })}</span> },
      {
        id: "difficulty",
        accessorFn: (r) => (measuredLabel(r.pCorrect) === r.authorDifficulty ? 0 : 1),
        header: c.measured,
        cell: ({ row }) => {
          const m = measuredLabel(row.original.pCorrect);
          const same = m === row.original.authorDifficulty;
          return (
            <span className="flex items-center gap-1.5 whitespace-nowrap">
              <Pill tone={DIFF_TONE[m]}>{qc[m]}</Pill>
              {!same && <span className="text-[12px] text-muted-foreground line-through">{qc[row.original.authorDifficulty]}</span>}
            </span>
          );
        },
      },
      { accessorKey: "medianMs", header: c.median, cell: ({ getValue }) => <span className="num">{fmt.duration(Math.round((getValue() as number) / 1000))}</span> },
      { accessorKey: "reports", header: c.reports, cell: ({ getValue }) => ((getValue() as number) > 0 ? <Pill tone="coral">{fmt.num(getValue() as number)}</Pill> : <span className="text-muted-foreground">–</span>) },
    ],
    [c, qc, fmt],
  );

  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label={c.answersN} value={fmt.compact(answers)} sub={fill(c.itemsN, { n: fmt.num(rows.length) })} />
        <Kpi label={c.pCorrect} value={fmt.pct(avgP)} />
        <Kpi label={c.suspicious} value={fmt.num(suspicious.length)} tone="bad" sub={c.checkKey} />
        <Kpi label={c.mismatch} value={fmt.num(mismatched.length)} tone="warn" sub={c.relabel} />
      </div>

      {suspicious.length > 0 && (
        <Section title={c.suspicious} description={c.suspiciousNote}>
          <ul className="grid gap-3 lg:grid-cols-2">
            {suspicious.map((r) => (
              <li key={r.questionId} className="rounded-2xl bg-card p-4 ring-1 ring-coral/35">
                <div className="flex items-center gap-2">
                  <TriangleAlert className="size-4 text-coral" />
                  <span className="font-mono text-[12.5px] text-muted-foreground">{r.questionId}</span>
                  <span className="num ml-auto text-[12.5px] text-muted-foreground">
                    {fmt.compact(r.answers)} {c.answersN}
                  </span>
                </div>
                <MathText text={r.question.stem} className="mt-2 line-clamp-2 font-paper text-[15px]" />
                <OptionShare row={r} className="mt-3" />
                <Button asChild size="lg" className="mt-4 rounded-xl">
                  <ForwardLink href={`/cms/questions/${r.questionId}`}>{c.fixKey}</ForwardLink>
                </Button>
              </li>
            ))}
          </ul>
        </Section>
      )}

      <Section title={c.itemStats}>
        <label className="mb-3 flex h-11 items-center gap-2 rounded-xl bg-card px-3 ring-1 ring-border focus-within:ring-2 focus-within:ring-primary">
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={c.search} className="h-full min-w-0 flex-1 bg-transparent outline-none" />
        </label>
        <DataTable columns={columns} data={rows} filter={q} pageSize={12} onRowClick={setOpen} />
      </Section>

      <Section title={c.coverageTitle} description={c.coverageSub}>
        <CoverageMap cells={coverage} />
      </Section>

      <ResponsiveSheet open={open !== null} onOpenChange={(o) => !o && setOpen(null)} title={open?.questionId ?? ""} className="sm:max-w-xl">
        {open && (
          <>
            <MathText text={open.question.stem} className="block font-paper text-[16px] leading-relaxed" />
            <p className="mt-5 mb-2 text-sm font-semibold">{c.optionShare}</p>
            <OptionShare row={open} />
            <dl className="num mt-5 grid grid-cols-3 gap-3 text-center">
              <Metric label={c.pCorrect} value={fmt.pct(open.pCorrect)} />
              <Metric label={c.discrimination} value={fmt.num(open.discrimination, { minimumFractionDigits: 2 })} />
              <Metric label={c.median} value={fmt.duration(Math.round(open.medianMs / 1000))} />
            </dl>
            <Button asChild size="xl" variant="secondary" className="mt-5 w-full">
              <ForwardLink href={`/cms/questions/${open.questionId}`}>{c.edit}</ForwardLink>
            </Button>
          </>
        )}
      </ResponsiveSheet>
    </>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted/60 p-3">
      <dt className="text-[12px] text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 text-lg font-semibold">{value}</dd>
    </div>
  );
}

/** Share of students choosing each option; the key is outlined, a more popular distractor is red. */
function OptionShare({ row, className }: { row: Row; className?: string }) {
  const c = useCopy(studioCopy);
  const { fmt } = usePrefs();
  const max = Math.max(...row.optionShare);
  return (
    <ul className={cn("space-y-1.5", className)}>
      {row.optionShare.map((share, i) => {
        const key = i === row.question.answer;
        const beatsKey = !key && share > row.optionShare[row.question.answer];
        return (
          <li key={i} className="flex items-center gap-2.5 text-[13.5px]">
            <span className={cn("grid size-6 shrink-0 place-items-center rounded-full font-paper text-[12px]", key ? "bg-primary text-primary-foreground" : "bg-muted")}>{optionLabel(i, row.question.version)}</span>
            <span className="relative h-6 flex-1 overflow-hidden rounded-md bg-muted/60">
              <motion.span
                initial={{ width: 0 }}
                animate={{ width: `${(share / max) * 100}%` }}
                transition={{ duration: 0.6, delay: i * 0.05 }}
                className={cn("absolute inset-y-0 left-0 rounded-md", key ? "bg-primary/80" : beatsKey ? "bg-coral/80" : "bg-foreground/15")}
              />
              <span className="num relative z-10 flex h-full items-center px-2 font-medium">{fmt.pct(share)}</span>
            </span>
            {key && <span className="w-14 text-[11.5px] text-primary">{c.keyShort}</span>}
            {!key && <span className="w-14" />}
          </li>
        );
      })}
    </ul>
  );
}

/** QAL-04: topic × type grid, coloured against the target. */
function CoverageMap({ cells }: { cells: CoverageCell[] }) {
  const qc = useCopy(questionCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const topics = Array.from(new Set(cells.map((x) => x.topicId)));
  const at = (t: string, tag: QuestionTag) => cells.find((x) => x.topicId === t && x.tag === tag);
  const shade = (r: number) => (r >= 1 ? "bg-primary text-primary-foreground" : r >= 0.6 ? "bg-primary/45" : r >= 0.3 ? "bg-marigold/55" : "bg-coral/70 text-white");
  return (
    <div className="overflow-x-auto rounded-2xl bg-card ring-1 ring-border">
      <table className="w-full min-w-[560px] text-[13px]">
        <thead>
          <tr className="border-b bg-muted/40">
            <th className="px-3 py-2 text-left font-medium text-muted-foreground" />
            {TAGS.map((t) => (
              <th key={t} className="px-2 py-2 text-center font-medium text-muted-foreground">
                {qc[t]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {topics.map((t) => (
            <tr key={t} className="border-b last:border-0">
              <th scope="row" className="max-w-[16rem] truncate px-3 py-1.5 text-left font-normal">
                {bi(topicById.get(t)?.name)}
              </th>
              {TAGS.map((tag) => {
                const cell = at(t, tag);
                const r = cell ? cell.count / cell.target : 0;
                return (
                  <td key={tag} className="p-1">
                    <span className={cn("num grid h-8 place-items-center rounded-md font-medium", shade(r))} title={`${cell?.count ?? 0}/${cell?.target ?? 0}`}>
                      {fmt.num(cell?.count ?? 0)}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
