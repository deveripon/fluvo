"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Send } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import type { Batch } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data/data-table";
import { UserAvatar } from "@/components/media/user-avatar";
import { ChipRow } from "@/components/shared/segmented";
import { Section } from "@/components/shared/section";
import { ForwardLink } from "@/components/shared/nav-link";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { cn } from "@/lib/utils";
import { topicById, chapterById } from "@/data/syllabus";
import { BATCH_WEAK_TOPICS, type OrgStudent } from "@/data/institution";
import { EmptyState } from "@/components/shared/empty-state";
import { orgCopy } from "./copy";

/** IAN-01, IAN-02, IAN-03. */
export function AnalyticsView({ batches, students }: { batches: Batch[]; students: OrgStudent[] }) {
  const c = useCopy(orgCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [batch, setBatch] = useState(batches[0]?.id ?? "");
  const weak = BATCH_WEAK_TOPICS[batch] ?? BATCH_WEAK_TOPICS["b-ssc28-a"];
  const rows = useMemo(() => students.filter((s) => s.batchId === batch && s.status !== "invited"), [students, batch]);
  const columns = useMemo<ColumnDef<OrgStudent, unknown>[]>(
    () => [
      { accessorKey: "name", header: c.name, cell: ({ row }) => <span className="flex items-center gap-2"><UserAvatar seed={row.original.seed} name={row.original.name} size="xs" /><span className="whitespace-nowrap">{row.original.name}</span></span> },
      { accessorKey: "accuracy", header: c.accuracy, cell: ({ getValue }) => { const v = getValue() as number; return <span className={cn("num font-semibold", v >= 0.75 ? "text-primary" : v >= 0.6 ? "text-marigold-ink" : "text-coral")}>{fmt.pct(v)}</span>; } },
      { accessorKey: "answered", header: c.answered, cell: ({ getValue }) => <span className="num">{fmt.num(getValue() as number)}</span> },
      { id: "hw", accessorFn: (r) => r.homeworkDone / r.homeworkTotal, header: c.homeworkShort, cell: ({ getValue }) => <span className="num">{fmt.pct(getValue() as number)}</span> },
      { accessorKey: "streak", header: c.streak, cell: ({ getValue }) => <span className="num">{fmt.num(getValue() as number)}</span> },
      { id: "weak", header: c.weakChapter, cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{bi(chapterById.get(row.original.weakChapterId)?.name)}</span> },
      { id: "last", accessorKey: "lastActive", header: c.lastActive, cell: ({ getValue }) => <span className="num whitespace-nowrap text-muted-foreground" suppressHydrationWarning>{getValue() ? fmt.relative(getValue() as string) : "—"}</span> },
    ],
    [c, bi, fmt],
  );
  if (!batches.length) return <EmptyState art="bar-chart" title={c.noStudents} body={c.noBatchesAnalytics} className="rounded-2xl bg-card ring-1 ring-border" />;
  return (
    <>
      <ChipRow value={batch} onChange={setBatch} options={batches.map((b) => ({ value: b.id, label: b.name }))} />
      <Section title={c.weakTopics}>
        <ul className="space-y-3">
          {weak.map((w) => {
            const t = topicById.get(w.topicId);
            return (
              <li key={w.topicId} className="rounded-2xl bg-card p-4 ring-1 ring-border">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-medium">{bi(t?.name)}</p>
                    <p className="text-[12.5px] text-muted-foreground">{bi(t ? chapterById.get(t.chapterId)?.name : undefined)}</p>
                  </div>
                  <Button asChild size="lg" variant="outline" className="h-9 rounded-xl">
                    <ForwardLink href={`/org/batches/${batch}/assign`}>{c.practiseTopic}</ForwardLink>
                  </Button>
                </div>
                <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-brand-soft">
                  <span className="h-full bg-coral" style={{ width: `${w.below60 * 100}%` }} />
                </div>
                <p className="num mt-1 text-[12.5px] text-coral-ink">{fill(c.below60, { p: fmt.pct(w.below60) })}</p>
              </li>
            );
          })}
        </ul>
      </Section>
      <Section title={c.progressTable}>
        <DataTable columns={columns} data={rows} />
        <Button size="xl" className="mt-4" onClick={() => toast.success(fill(c.reportsSent, { n: fmt.num(rows.length) }))}>
          <Send />
          {c.sendReports}
        </Button>
      </Section>
    </>
  );
}
