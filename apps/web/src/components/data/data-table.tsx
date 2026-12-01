"use client";

import { useState } from "react";
import { flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type ColumnDef, type SortingState } from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useFormat } from "@/components/providers/prefs-provider";

/**
 * Sortable, filterable table for the portal and studio. Scrolls sideways inside its own box
 * on phones so the page never does.
 */
export function DataTable<T>({ columns, data, filter, pageSize = 12, onRowClick, empty, className }: { columns: ColumnDef<T, unknown>[]; data: T[]; filter?: string; pageSize?: number; onRowClick?: (row: T) => void; empty?: React.ReactNode; className?: string }) {
  const fmt = useFormat();
  const [sorting, setSorting] = useState<SortingState>([]);
  // TanStack Table hands back a mutable instance, so the React Compiler skips memoising this component.
  // eslint-disable-next-line react-hooks/incompatible-library
  const table = useReactTable({
    data,
    columns,
    state: { sorting, globalFilter: filter },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  });
  const rows = table.getRowModel().rows;
  const total = table.getFilteredRowModel().rows.length;
  const page = table.getState().pagination;

  return (
    <div className={cn("overflow-hidden rounded-2xl bg-card ring-1 ring-border", className)}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-[14px]">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id} className="border-b bg-muted/40">
                {hg.headers.map((h) => {
                  const sorted = h.column.getIsSorted();
                  return (
                    <th key={h.id} className="px-4 py-2.5 text-left text-[12.5px] font-medium whitespace-nowrap text-muted-foreground">
                      {h.isPlaceholder ? null : h.column.getCanSort() ? (
                        <button type="button" onClick={h.column.getToggleSortingHandler()} className="inline-flex items-center gap-1 hover:text-foreground">
                          {flexRender(h.column.columnDef.header, h.getContext())}
                          {sorted === "asc" ? <ArrowUp className="size-3" /> : sorted === "desc" ? <ArrowDown className="size-3" /> : null}
                        </button>
                      ) : (
                        flexRender(h.column.columnDef.header, h.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-muted-foreground">
                  {empty ?? "—"}
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} onClick={onRowClick ? () => onRowClick(r.original) : undefined} className={cn("border-b last:border-0", onRowClick && "cursor-pointer hover:bg-muted/40")}>
                  {r.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-2.5 align-middle">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {total > page.pageSize && (
        <div className="flex items-center justify-between border-t px-4 py-2 text-[13px] text-muted-foreground">
          <span className="num">
            {fmt.num(page.pageIndex * page.pageSize + 1)}–{fmt.num(Math.min(total, (page.pageIndex + 1) * page.pageSize))} / {fmt.num(total)}
          </span>
          <span className="flex gap-1">
            <button type="button" className="grid size-8 place-items-center rounded-lg hover:bg-muted disabled:opacity-40" onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()} aria-label="previous">
              <ChevronLeft className="size-4" />
            </button>
            <button type="button" className="grid size-8 place-items-center rounded-lg hover:bg-muted disabled:opacity-40" onClick={() => table.nextPage()} disabled={!table.getCanNextPage()} aria-label="next">
              <ChevronRight className="size-4" />
            </button>
          </span>
        </div>
      )}
    </div>
  );
}
