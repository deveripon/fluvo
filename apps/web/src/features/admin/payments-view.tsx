"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import type { ColumnDef } from "@tanstack/react-table";
import type { ReconRow } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Kpi } from "@/components/data/kpi";
import { DataTable } from "@/components/data/data-table";
import { BrandLogo } from "@/components/media/brand-logo";
import { Pill } from "@/components/shared/pill";
import { Segmented } from "@/components/shared/segmented";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { PAYMENT_METHODS } from "@/data/billing";
import { adminCopy } from "./copy";

type Row = ReconRow;
const STATUS_TONE = { matched: "brand", "missing-order": "coral", "pending-callback": "marigold", "amount-mismatch": "coral" } as const;

/** ADM-02: the gateway's settlement beside our orders; a fix needs an audit note. */
export function PaymentsView({ rows: initial }: { rows: Row[] }) {
  const c = useCopy(adminCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [rows, setRows] = useState<Row[]>(initial);
  const [fixing, setFixing] = useState<Row | null>(null);
  const [action, setAction] = useState<"activate" | "refund">("activate");
  const [note, setNote] = useState("");
  const open = rows.filter((r) => r.status !== "matched");
  const settled = rows.reduce((s, r) => s + r.gateway, 0);

  const columns = useMemo<ColumnDef<Row, unknown>[]>(
    () => [
      {
        accessorKey: "method",
        header: c.method,
        cell: ({ getValue }) => {
          const m = PAYMENT_METHODS.find((x) => x.id === getValue())!;
          return <BrandLogo src={m.logo} name={bi(m.name)} className="h-7 w-12" />;
        },
      },
      { accessorKey: "trxId", header: "TrxID", cell: ({ getValue }) => <span className="font-mono text-[12.5px]">{getValue() as string}</span> },
      { accessorKey: "user", header: c.user, cell: ({ getValue }) => <span className="whitespace-nowrap">{getValue() as string}</span> },
      { accessorKey: "gateway", header: c.gateway, cell: ({ getValue }) => <span className="num">{fmt.taka(getValue() as number)}</span> },
      {
        accessorKey: "ours",
        header: c.ours,
        cell: ({ row }) => {
          const v = row.original.ours;
          const off = v !== null && v !== row.original.gateway;
          return <span className={off ? "num font-semibold text-coral" : "num"}>{v === null ? "—" : fmt.taka(v)}</span>;
        },
      },
      { accessorKey: "status", header: c.status, cell: ({ getValue }) => <Pill tone={STATUS_TONE[getValue() as Row["status"]]}>{c[getValue() as Row["status"]]}</Pill> },
      {
        id: "act",
        header: "",
        enableSorting: false,
        cell: ({ row }) =>
          row.original.status !== "matched" ? (
            <Button
              size="sm"
              variant="secondary"
              onClick={(e) => {
                e.stopPropagation();
                setFixing(row.original);
                setAction(row.original.status === "amount-mismatch" ? "refund" : "activate");
              }}
            >
              {c.resolve}
            </Button>
          ) : null,
      },
    ],
    [c, bi, fmt],
  );

  const resolve = () => {
    if (!fixing) return;
    setRows((r) => r.map((x) => (x.trxId === fixing.trxId ? { ...x, status: "matched", ours: x.gateway } : x)));
    toast.success(action === "refund" ? c.refunded : c.resolved);
    setFixing(null);
    setNote("");
  };

  return (
    <>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <Kpi label={c.settled} value={fmt.taka(settled)} sub={fill(c.matchedN, { n: fmt.num(rows.length - open.length) })} tone="good" />
        <Kpi label={c.toFix} value={fmt.num(open.length)} tone={open.length ? "bad" : "good"} sub={open.length ? c[open[0].status] : c.matched} />
        <Kpi label={c.transactions} value={fmt.num(rows.length)} sub={c.fourGateways} className="col-span-2 lg:col-span-1" />
      </div>
      <DataTable className="mt-5" columns={columns} data={rows} pageSize={20} />

      <ResponsiveSheet
        open={fixing !== null}
        onOpenChange={(o) => !o && setFixing(null)}
        title={fixing ? fill(c.resolveTitle, { id: fixing.trxId }) : ""}
        description={fixing ? fill(c.resolveBody, { g: fmt.taka(fixing.gateway), o: fixing.ours === null ? "—" : fmt.taka(fixing.ours) }) : undefined}
        footer={
          <Button size="xl" className="w-full" disabled={!note.trim()} onClick={resolve}>
            {action === "refund" ? c.refund : c.activate}
          </Button>
        }
      >
        <Segmented value={action} onChange={setAction} options={[{ value: "activate", label: c.activate }, { value: "refund", label: c.refund }]} />
        <label className="mt-4 block">
          <span className="text-sm font-semibold">{c.note}</span>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} placeholder={c.notePlaceholder} className="mt-1.5" />
        </label>
      </ResponsiveSheet>
    </>
  );
}
