"use client";

import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";
import type { AuditEntry } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/data/data-table";
import { ChipRow } from "@/components/shared/segmented";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { saveFile } from "@/lib/save-file";
import { adminCopy } from "./copy";

/** ADM-05: append-only record of every sensitive staff action. */
export function AuditView({ entries }: { entries: AuditEntry[] }) {
  const c = useCopy(adminCopy);
  const { fmt } = usePrefs();
  const scopes = Array.from(new Set(entries.map((e) => e.action.split(".")[0])));
  const [scope, setScope] = useState("all");
  const shown = entries.filter((e) => scope === "all" || e.action.startsWith(`${scope}.`));

  const columns = useMemo<ColumnDef<AuditEntry, unknown>[]>(
    () => [
      { accessorKey: "at", header: c.when, cell: ({ getValue }) => <span className="num whitespace-nowrap" suppressHydrationWarning>{fmt.date(getValue() as string, { day: "numeric", month: "short" })}, {fmt.time(getValue() as string)}</span> },
      { accessorKey: "actor", header: c.actor, cell: ({ getValue }) => <span className="whitespace-nowrap font-medium">{getValue() as string}</span> },
      { accessorKey: "action", header: c.action, cell: ({ getValue }) => <code className="rounded-md bg-muted px-1.5 py-0.5 text-[12.5px]">{getValue() as string}</code> },
      { accessorKey: "target", header: c.target },
      { accessorKey: "ip", header: "IP", cell: ({ getValue }) => <span className="font-mono text-[12.5px] text-muted-foreground">{getValue() as string}</span> },
    ],
    [c, fmt],
  );

  const exportCsv = () => {
    const head = ["at", "actor", "action", "target", "ip"];
    const esc = (v: string) => `"${v.replaceAll('"', '""')}"`;
    const csv = [head.join(","), ...shown.map((e) => head.map((k) => esc(String(e[k as keyof AuditEntry]))).join(","))].join("\n");
    void saveFile(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }), "plusmcq-audit.csv");
  };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <ChipRow value={scope} onChange={setScope} className="min-w-0 flex-1" options={[{ value: "all", label: c.allActions }, ...scopes.map((s) => ({ value: s, label: c[`scope_${s}` as "scope_user"] ?? s }))]} />
        <Button variant="secondary" size="lg" className="h-10 rounded-xl" onClick={exportCsv}>
          <Download />
          {c.export}
        </Button>
      </div>
      <DataTable columns={columns} data={shown} pageSize={20} />
    </>
  );
}
