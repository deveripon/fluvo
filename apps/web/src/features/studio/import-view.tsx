"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ArrowDown, CircleAlert, FileSpreadsheet, FileText, Loader2, ScanLine, TriangleAlert, Upload } from "lucide-react";
import type { ImportIssue, ImportJob } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Formula } from "@/components/shared/math-text";
import { Pill } from "@/components/shared/pill";
import { Section } from "@/components/shared/section";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { BIJOY_SAMPLE } from "@/data/studio";
import { cn } from "@/lib/utils";
import { studioCopy } from "./copy";
import { localId } from "@/lib/id";

const KINDS = [
  { kind: "excel", icon: FileSpreadsheet, accept: ".xlsx,.xls,.csv", tone: "bg-brand-soft text-brand-ink" },
  { kind: "word", icon: FileText, accept: ".docx,.doc", tone: "bg-lagoon-soft text-lagoon-ink" },
  { kind: "scan", icon: ScanLine, accept: ".pdf,image/*", tone: "bg-marigold-soft text-marigold-ink" },
] as const;

const STATUS_TONE = { validating: "neutral", ready: "brand", imported: "lagoon", failed: "coral" } as const;

/** IMP-01…04: upload, a validation report, then import as drafts. */
export function ImportView({ jobs: initial, issues }: { jobs: ImportJob[]; issues: Record<string, ImportIssue[]> }) {
  const c = useCopy(studioCopy);
  const [jobs, setJobs] = useState(initial);
  const [report, setReport] = useState<ImportJob | null>(null);

  const upload = (kind: ImportJob["kind"], file: File) => {
    const id = localId("imp");
    const rows = kind === "scan" ? 25 : kind === "word" ? 60 : 120;
    setJobs((j) => [{ id, kind, fileName: file.name, rows, ok: 0, warnings: 0, errors: 0, status: "validating", createdAt: new Date().toISOString() }, ...j]);
    toast(c.uploaded);
    setTimeout(() => {
      setJobs((j) => j.map((x) => (x.id === id ? { ...x, status: "ready", ok: rows - 3, warnings: 3, errors: 0 } : x)));
    }, 2200);
  };

  const importJob = (id: string) => {
    setJobs((j) => j.map((x) => (x.id === id ? { ...x, status: "imported" } : x)));
    setReport(null);
    toast.success(c.importStarted);
  };

  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-3">
        {KINDS.map((k) => (
          <li key={k.kind}>
            <DropZone {...k} title={c[k.kind]} sub={c[`${k.kind}Sub`]} cta={c.dropHere} onFile={(f) => upload(k.kind, f)} />
          </li>
        ))}
      </ul>

      <div className="grid gap-x-8 lg:grid-cols-2">
        <Section title={c.bijoyDemo}>
          <BijoyDemo />
        </Section>
        <Section title={c.latexDemo}>
          <LatexDemo />
        </Section>
      </div>

      <Section title={c.jobs}>
        <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          <AnimatePresence initial={false}>
            {jobs.map((j) => (
              <motion.li key={j.id} layout initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }}>
                <JobRow job={j} onOpen={() => setReport(j)} onImport={() => importJob(j.id)} />
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </Section>

      <ResponsiveSheet
        open={report !== null}
        onOpenChange={(o) => !o && setReport(null)}
        title={report?.fileName ?? ""}
        description={report ? <ReportSummary job={report} /> : undefined}
        className="sm:max-w-xl"
        footer={
          report?.status === "ready" ? (
            <Button size="xl" className="w-full" onClick={() => importJob(report.id)}>
              {fill(c.importN, { n: String(report.ok) })}
            </Button>
          ) : undefined
        }
      >
        {report && <IssueList issues={issues[report.id] ?? []} />}
      </ResponsiveSheet>
    </>
  );
}

function DropZone({ icon: Icon, accept, tone, title, sub, cta, onFile }: { icon: typeof FileText; accept: string; tone: string; title: string; sub: string; cta: string; onFile: (f: File) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  return (
    <label
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = e.dataTransfer.files[0];
        if (f) onFile(f);
      }}
      className={cn("flex h-full cursor-pointer flex-col rounded-2xl border-2 border-dashed p-4 transition", over ? "border-primary bg-brand-soft/60" : "border-border bg-card hover:border-foreground/25")}
    >
      <span className={cn("grid size-11 place-items-center rounded-xl [&_svg]:size-5", tone)}>
        <Icon />
      </span>
      <span className="mt-3 font-semibold">{title}</span>
      <span className="mt-0.5 text-[13.5px] leading-snug text-muted-foreground">{sub}</span>
      <span className="mt-4 inline-flex items-center gap-1.5 text-[13.5px] font-medium text-primary">
        <Upload className="size-4" />
        {cta}
      </span>
      <input
        ref={input}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = "";
        }}
      />
    </label>
  );
}

function JobRow({ job, onOpen, onImport }: { job: ImportJob; onOpen: () => void; onImport: () => void }) {
  const c = useCopy(studioCopy);
  const { fmt } = usePrefs();
  const Kind = KINDS.find((k) => k.kind === job.kind)!;
  const statusLabel = { validating: c.validating, ready: c.readyImport, imported: c.imported, failed: c.failed }[job.status];
  return (
    <div className="flex flex-wrap items-center gap-3 px-4 py-3">
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl [&_svg]:size-5", Kind.tone)}>
        <Kind.icon />
      </span>
      <button type="button" onClick={onOpen} disabled={job.status === "validating"} className="min-w-0 flex-1 text-left">
        <span className="block truncate font-medium">{job.fileName}</span>
        <span className="num block text-[12.5px] text-muted-foreground" suppressHydrationWarning>
          {fill(c.rows, { n: fmt.num(job.rows) })} · {fmt.relative(job.createdAt)}
        </span>
      </button>
      {job.status !== "validating" && (
        <span className="num flex gap-1.5">
          <Pill tone="brand">{fill(c.ok, { n: fmt.num(job.ok) })}</Pill>
          {job.warnings > 0 && <Pill tone="marigold">{fill(c.warnings, { n: fmt.num(job.warnings) })}</Pill>}
          {job.errors > 0 && <Pill tone="coral">{fill(c.errors, { n: fmt.num(job.errors) })}</Pill>}
        </span>
      )}
      <Pill tone={STATUS_TONE[job.status]}>
        {job.status === "validating" && <Loader2 className="animate-spin" />}
        {statusLabel}
      </Pill>
      {job.status === "ready" && (
        <Button size="sm" onClick={onImport}>
          {c.importNow}
        </Button>
      )}
    </div>
  );
}

function ReportSummary({ job }: { job: ImportJob }) {
  const c = useCopy(studioCopy);
  const { fmt } = usePrefs();
  return (
    <span className="num">
      {fill(c.rows, { n: fmt.num(job.rows) })} · {fill(c.ok, { n: fmt.num(job.ok) })} · {fill(c.warnings, { n: fmt.num(job.warnings) })} · {fill(c.errors, { n: fmt.num(job.errors) })}
    </span>
  );
}

function IssueList({ issues }: { issues: ImportIssue[] }) {
  const c = useCopy(studioCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  if (!issues.length) return <p className="py-6 text-center text-muted-foreground">{c.noIssues}</p>;
  return (
    <ul className="divide-y rounded-xl ring-1 ring-border">
      {issues.map((i) => (
        <li key={i.row} className="flex gap-3 px-3 py-2.5">
          {i.level === "error" ? <CircleAlert className="mt-0.5 size-4 shrink-0 text-coral" /> : <TriangleAlert className="mt-0.5 size-4 shrink-0 text-marigold-ink" />}
          <div className="min-w-0 flex-1">
            <p className="text-[14px]">
              <span className="num font-semibold">{fill(c.rowN, { n: fmt.num(i.row) })}</span> · {bi(i.text)}
            </p>
            {i.latex && (
              <div className="mt-1.5 flex flex-wrap items-center gap-3 rounded-lg bg-muted/60 px-3 py-1.5">
                <code className="text-[12.5px]">{i.latex}</code>
                <Formula tex={i.latex} className="text-[0.95em]" />
              </div>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

/** IMP-02: SutonnyMJ keystrokes become Unicode Bangla. */
function BijoyDemo() {
  const c = useCopy(studioCopy);
  const [done, setDone] = useState(false);
  return (
    <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
      <p className="text-[12.5px] font-medium text-muted-foreground">SutonnyMJ (Bijoy)</p>
      <p className="mt-1 rounded-lg bg-muted/60 px-3 py-2 font-mono text-[14px] break-all" lang="en">
        {BIJOY_SAMPLE.bijoy}
      </p>
      <div className="my-2 flex justify-center text-muted-foreground">
        <ArrowDown className="size-4" />
      </div>
      <p className="text-[12.5px] font-medium text-muted-foreground">Unicode</p>
      <div className="mt-1 min-h-11 rounded-lg bg-paper px-3 py-2 ring-1 ring-paper-line">
        <AnimatePresence mode="wait">
          {done ? (
            <motion.p key="u" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="font-paper text-[1.05rem]">
              {BIJOY_SAMPLE.unicode}
            </motion.p>
          ) : (
            <motion.p key="e" className="text-[14px] text-muted-foreground">
              …
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <Button variant="secondary" className="mt-3 w-full rounded-xl" onClick={() => setDone((d) => !d)}>
        {done ? c.reset : c.convert}
      </Button>
    </div>
  );
}

/** IMP-04: an OCR'd formula is turned into LaTeX and rendered. */
function LatexDemo() {
  const c = useCopy(studioCopy);
  const tex = "v^2 = u^2 + 2as";
  const [stage, setStage] = useState(0);
  useEffect(() => {
    if (stage === 1) {
      const id = setTimeout(() => setStage(2), 1100);
      return () => clearTimeout(id);
    }
  }, [stage]);
  return (
    <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
      <p className="text-[12.5px] font-medium text-muted-foreground">{c.scanned}</p>
      <div className="mt-1 rounded-lg bg-[repeating-linear-gradient(0deg,transparent_0_23px,var(--paper-line)_23px_24px)] bg-paper px-3 py-3 ring-1 ring-paper-line">
        <p className="-rotate-1 font-paper text-[1.35rem] tracking-wide text-foreground/80 italic blur-[0.3px]">v² = u² + 2as</p>
      </div>
      <div className="my-2 flex justify-center text-muted-foreground">
        <ArrowDown className="size-4" />
      </div>
      <div className="min-h-[5.5rem] rounded-lg bg-muted/50 px-3 py-2">
        {stage === 0 && <p className="py-6 text-center text-[14px] text-muted-foreground">…</p>}
        {stage === 1 && (
          <p className="flex items-center justify-center gap-2 py-6 text-[14px] text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            {c.reading}
          </p>
        )}
        {stage === 2 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <code className="block text-[13px]" lang="en">
              {tex}
            </code>
            <Formula tex={tex} />
          </motion.div>
        )}
      </div>
      <Button variant="secondary" className="mt-3 w-full rounded-xl" onClick={() => setStage((s) => (s === 2 ? 0 : 1))} disabled={stage === 1}>
        {stage === 2 ? c.reset : c.convert}
      </Button>
    </div>
  );
}
