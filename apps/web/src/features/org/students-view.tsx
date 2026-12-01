"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { FileSpreadsheet, Hash, Phone, Search, UserPlus } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import type { Batch } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { DataTable } from "@/components/data/data-table";
import { UserAvatar } from "@/components/media/user-avatar";
import { ChipRow } from "@/components/shared/segmented";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Pill } from "@/components/shared/pill";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { chapterById } from "@/data/syllabus";
import type { OrgStudent } from "@/data/institution";
import { orgCopy } from "./copy";

/** INS-03: the roster, and three ways to enrol. */
export function StudentsView({ students, batches }: { students: OrgStudent[]; batches: Batch[] }) {
  const c = useCopy(orgCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [q, setQ] = useState("");
  const [batch, setBatch] = useState("all");
  const [open, setOpen] = useState(false);
  const [phones, setPhones] = useState("");
  const rows = useMemo(() => students.filter((s) => batch === "all" || s.batchId === batch), [students, batch]);
  const columns = useMemo<ColumnDef<OrgStudent, unknown>[]>(
    () => [
      {
        accessorKey: "name",
        header: c.name,
        cell: ({ row }) => (
          <span className="flex items-center gap-2.5">
            <UserAvatar seed={row.original.seed} name={row.original.name} size="sm" />
            <span>
              <span className="block font-medium whitespace-nowrap">{row.original.name}</span>
              <span className="num block text-[12px] text-muted-foreground">{row.original.phone}</span>
            </span>
          </span>
        ),
        filterFn: (row, _id, value: string) => `${row.original.name} ${row.original.phone}`.toLowerCase().includes(String(value).toLowerCase()),
      },
      { accessorFn: (r) => batches.find((b) => b.id === r.batchId)?.name, id: "batch", header: c.batch, cell: (info) => <span className="whitespace-nowrap">{info.getValue() as string}</span> },
      { accessorKey: "accuracy", header: c.accuracy, cell: ({ getValue }) => <span className="num font-medium">{(getValue() as number) ? fmt.pct(getValue() as number) : "—"}</span> },
      { accessorKey: "answered", header: c.answered, cell: ({ getValue }) => <span className="num">{fmt.num(getValue() as number)}</span> },
      { accessorKey: "streak", header: c.streak, cell: ({ getValue }) => <span className="num">{fmt.num(getValue() as number)}</span> },
      { id: "hw", accessorFn: (r) => r.homeworkDone / r.homeworkTotal, header: c.homeworkShort, cell: ({ row }) => <span className="num">{fmt.num(row.original.homeworkDone)}/{fmt.num(row.original.homeworkTotal)}</span> },
      { id: "weak", accessorFn: (r) => r.weakChapterId, header: c.weakChapter, cell: ({ row }) => <span className="whitespace-nowrap text-muted-foreground">{bi(chapterById.get(row.original.weakChapterId)?.name)}</span>, enableSorting: false },
      { accessorKey: "status", header: c.status, cell: ({ getValue }) => { const v = getValue() as OrgStudent["status"]; return <Pill tone={v === "active" ? "brand" : v === "invited" ? "lagoon" : "neutral"}>{c[v]}</Pill>; } },
    ],
    [c, bi, fmt, batches],
  );

  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl bg-card px-3 ring-1 ring-border focus-within:ring-2 focus-within:ring-primary">
          <Search className="size-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={c.search} className="h-full flex-1 bg-transparent outline-none" />
        </label>
        <Button size="lg" className="h-11 rounded-xl" onClick={() => setOpen(true)}>
          <UserPlus />
          {c.enroll}
        </Button>
      </div>
      <ChipRow className="mb-3" value={batch} onChange={setBatch} options={[{ value: "all", label: c.allBatches }, ...batches.map((b) => ({ value: b.id, label: b.name }))]} />
      <p className="num mb-2 text-[13px] text-muted-foreground">{fill(c.rows, { n: fmt.num(rows.length) })}</p>
      <DataTable columns={columns} data={rows} filter={q} />
      <ResponsiveSheet open={open} onOpenChange={setOpen} title={c.enroll}>
        <div className="space-y-4">
          <div className="rounded-2xl bg-muted/60 p-4">
            <p className="flex items-center gap-2 font-semibold"><Hash className="size-4" />{c.byCode}</p>
            <p className="text-[13px] text-muted-foreground">{c.byCodeSub}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {batches.map((b) => (
                <span key={b.id} className="num rounded-lg bg-card px-3 py-1.5 text-[14px] font-semibold ring-1 ring-border select-all">
                  {b.joinCode}
                </span>
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-muted/60 p-4">
            <p className="flex items-center gap-2 font-semibold"><Phone className="size-4" />{c.byPhone}</p>
            <p className="text-[13px] text-muted-foreground">{c.byPhoneSub}</p>
            <Textarea value={phones} onChange={(e) => setPhones(e.target.value)} className="num mt-3 min-h-24 bg-card" placeholder={"01711000000\n01811000000"} />
            <Button size="lg" className="mt-3 rounded-xl" disabled={!phones.trim()} onClick={() => { const n = phones.trim().split(/\s+/).length; setPhones(""); setOpen(false); toast.success(fill(c.invitesSent, { n: fmt.num(n) })); }}>
              {c.sendInvites}
            </Button>
          </div>
          <div className="rounded-2xl bg-muted/60 p-4">
            <p className="flex items-center gap-2 font-semibold"><FileSpreadsheet className="size-4" />{c.byExcel}</p>
            <p className="text-[13px] text-muted-foreground">{c.byExcelSub}</p>
            <label className="mt-3 inline-flex h-10 cursor-pointer items-center rounded-xl bg-card px-4 text-sm font-medium ring-1 ring-border hover:bg-muted">
              {c.upload}
              <input type="file" accept=".xlsx,.csv" className="hidden" onChange={() => { setOpen(false); toast.success(fill(c.invitesSent, { n: fmt.num(24) })); }} />
            </label>
          </div>
        </div>
      </ResponsiveSheet>
    </>
  );
}
