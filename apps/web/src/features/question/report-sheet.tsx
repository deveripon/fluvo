"use client";

import { useState } from "react";
import { toast } from "sonner";
import type { ProblemReportReason } from "@plusmcq/contracts";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useCopy } from "@/i18n/use-copy";
import { useProgress } from "@/stores/progress-store";
import { cn } from "@/lib/utils";
import { questionCopy } from "./copy";

const REASONS: { id: ProblemReportReason; key: "reportWrongKey" | "reportTypo" | "reportFigure" | "reportSyllabus" | "reportOther" }[] = [
  { id: "wrong-key", key: "reportWrongKey" },
  { id: "typo", key: "reportTypo" },
  { id: "figure", key: "reportFigure" },
  { id: "outside-syllabus", key: "reportSyllabus" },
  { id: "other", key: "reportOther" },
];

/** Report a problem with this question (QST-07). Reports land in the correction queue (RVW-02). */
export function ReportSheet({ questionId, open, onOpenChange }: { questionId: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const c = useCopy(questionCopy);
  const report = useProgress((s) => s.report);
  const [reason, setReason] = useState<ProblemReportReason | null>(null);
  const [note, setNote] = useState("");
  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={onOpenChange}
      title={c.reportTitle}
      footer={
        <Button
          size="xl"
          className="w-full"
          disabled={!reason}
          onClick={() => {
            if (!reason) return;
            report(questionId, reason, note);
            onOpenChange(false);
            setReason(null);
            setNote("");
            toast.success(c.reportSent);
          }}
        >
          {c.reportSend}
        </Button>
      }
    >
      <div className="space-y-2" role="radiogroup">
        {REASONS.map((r) => (
          <button
            key={r.id}
            type="button"
            role="radio"
            aria-checked={reason === r.id}
            onClick={() => setReason(r.id)}
            className={cn("flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-[15px] ring-1 transition-colors", reason === r.id ? "bg-brand-soft ring-primary/50" : "ring-border hover:bg-muted")}
          >
            <span className={cn("size-4 rounded-full border-2", reason === r.id ? "border-primary bg-primary shadow-[inset_0_0_0_2px_var(--brand-soft)]" : "border-foreground/30")} />
            {c[r.key]}
          </button>
        ))}
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder={c.reportNote} className="mt-2 min-h-20 text-[15px]" maxLength={400} />
      </div>
    </ResponsiveSheet>
  );
}
