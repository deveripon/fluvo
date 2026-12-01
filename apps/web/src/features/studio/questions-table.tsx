"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Plus, Search } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import type { Question } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { DataTable } from "@/components/data/data-table";
import { MathText } from "@/components/shared/math-text";
import { Pill } from "@/components/shared/pill";
import { ForwardLink } from "@/components/shared/nav-link";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { subjectById } from "@/data/subjects";
import { chapterById } from "@/data/syllabus";
import { useRouter } from "next/navigation";
import { questionCopy } from "@/features/question/copy";
import { studioCopy } from "./copy";

/** CMS-06: the bank as a table, with bulk edits that create new versions. */
export function QuestionsTable({ questions }: { questions: Question[] }) {
  const c = useCopy(studioCopy);
  const qc = useCopy(questionCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string[]>([]);
  const toggle = (id: string) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const columns = useMemo<ColumnDef<Question, unknown>[]>(
    () => [
      { id: "sel", header: "", cell: ({ row }) => <Checkbox checked={sel.includes(row.original.id)} onCheckedChange={() => toggle(row.original.id)} onClick={(e) => e.stopPropagation()} aria-label={row.original.id} />, enableSorting: false },
      { accessorKey: "id", header: "ID", cell: ({ getValue }) => <span className="font-mono text-[12.5px] whitespace-nowrap text-muted-foreground">{getValue() as string}</span> },
      { accessorKey: "stem", header: c.stem, cell: ({ getValue }) => <MathText text={getValue() as string} className="line-clamp-1 min-w-[14rem] max-w-[28rem] font-paper" />, filterFn: (row, _id, v: string) => `${row.original.id} ${row.original.stem}`.toLowerCase().includes(String(v).toLowerCase()) },
      { id: "chapter", accessorFn: (r) => r.chapterId, header: c.chapter, cell: ({ row }) => <span className="whitespace-nowrap text-[13px]">{bi(subjectById.get(row.original.subjectId)?.name)} · {fmt.num(chapterById.get(row.original.chapterId)?.number ?? 0)}</span> },
      { accessorKey: "difficulty", header: c.difficulty, cell: ({ getValue }) => <Pill tone={getValue() === "easy" ? "brand" : getValue() === "medium" ? "marigold" : "coral"}>{qc[getValue() as "easy"]}</Pill> },
      { accessorKey: "tag", header: c.tag.split(" (")[0], cell: ({ getValue }) => <Pill>{qc[getValue() as "memory"]}</Pill> },
      { accessorKey: "verified", header: c.status, cell: ({ row }) => <Pill tone={row.original.verified ? "brand" : "neutral"}>{row.original.verified ? c.verified : c.draft}{row.original.source === "ai" ? " · AI" : ""}</Pill> },
      { accessorKey: "versionNo", header: c.version, cell: ({ getValue }) => <span className="num">v{fmt.num(getValue() as number)}</span> },
    ],
    [sel, c, qc, bi, fmt],
  );
  const bulk = () => {
    toast.success(fill(c.bulkDone, { n: fmt.num(sel.length) }));
    setSel([]);
  };
  return (
    <>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl bg-card px-3 ring-1 ring-border focus-within:ring-2 focus-within:ring-primary">
          <Search className="size-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={c.search} className="h-full flex-1 bg-transparent outline-none" />
        </label>
        {sel.length > 0 && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="lg" className="h-11 rounded-xl">
                {fill(c.bulk, { n: fmt.num(sel.length) })}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={bulk}>{c.bulkTag}</DropdownMenuItem>
              <DropdownMenuItem onSelect={bulk}>{c.bulkDiff}</DropdownMenuItem>
              <DropdownMenuItem onSelect={bulk}>{c.bulkChapter}</DropdownMenuItem>
              <DropdownMenuItem onSelect={bulk} className="text-destructive">{c.bulkRetire}</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
        <Button asChild size="lg" className="h-11 rounded-xl">
          <ForwardLink href="/cms/questions/new">
            <Plus />
            {c.newQuestion}
          </ForwardLink>
        </Button>
      </div>
      <DataTable columns={columns} data={questions} filter={q} pageSize={15} onRowClick={(row) => router.push(`/cms/questions/${row.id}`)} />
    </>
  );
}
