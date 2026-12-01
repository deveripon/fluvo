"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertTriangle, ImagePlus } from "lucide-react";
import type { Board, Chapter, Difficulty, Question, QuestionFormat, QuestionTag, Subject, Topic } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Segmented } from "@/components/shared/segmented";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { optionLabel, romanLabel } from "@/lib/format";
import { cn } from "@/lib/utils";
import { BOARDS } from "@/data/exams";
import { MEDIA } from "@/data/studio";
import { QuestionView } from "@/features/question/question-view";
import { questionCopy } from "@/features/question/copy";
import { studioCopy } from "./copy";

const MC_BN = ["i ও ii", "i ও iii", "ii ও iii", "i, ii ও iii"];

function similarity(a: string, b: string) {
  const ta = new Set(a.toLowerCase().split(/\s+/).filter((w) => w.length > 1));
  const tb = new Set(b.toLowerCase().split(/\s+/).filter((w) => w.length > 1));
  if (!ta.size || !tb.size) return 0;
  let inter = 0;
  ta.forEach((w) => tb.has(w) && inter++);
  return inter / Math.min(ta.size, tb.size);
}

/** CMS-01…04, MED-02, MED-03: every field of the MCQ model with a live student preview. */
export function QuestionEditor({ initial, passage: initialPassage, subjects, chapters, topics, bank }: { initial?: Question; passage?: string; subjects: Subject[]; chapters: Chapter[]; topics: Topic[]; bank: Pick<Question, "id" | "stem">[] }) {
  const c = useCopy(studioCopy);
  const qc = useCopy(questionCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const router = useRouter();
  const [format, setFormat] = useState<QuestionFormat>(initial?.format ?? "single");
  const [stem, setStem] = useState(initial?.stem ?? "");
  const [passage, setPassage] = useState(initialPassage ?? "");
  const [statements, setStatements] = useState<string[]>(initial?.statements ?? ["", "", ""]);
  const [options, setOptions] = useState<string[]>(initial?.options.map((o) => o.text) ?? ["", "", "", ""]);
  const [notes, setNotes] = useState<string[]>(initial?.options.map((o) => o.note ?? "") ?? ["", "", "", ""]);
  const [answer, setAnswer] = useState<number>(initial?.answer ?? 0);
  const [explanation, setExplanation] = useState(initial?.explanation ?? "");
  const [simpler, setSimpler] = useState(initial?.simpler ?? "");
  const [hint, setHint] = useState(initial?.hint ?? "");
  const [trap, setTrap] = useState(initial?.trap ?? "");
  const [subjectId, setSubjectId] = useState(initial?.subjectId ?? subjects[0]?.id ?? "");
  const [chapterId, setChapterId] = useState(initial?.chapterId ?? "");
  const [topicId, setTopicId] = useState(initial?.topicId ?? "");
  const [difficulty, setDifficulty] = useState<Difficulty>(initial?.difficulty ?? "medium");
  const [tag, setTag] = useState<QuestionTag>(initial?.tag ?? "conceptual");
  const [board, setBoard] = useState(initial?.board ? `${initial.board.board}-${initial.board.year}` : "none");
  const [figure, setFigure] = useState<string | undefined>(initial?.figure);
  const [mediaOpen, setMediaOpen] = useState(false);

  const opts = format === "multiple-completion" ? MC_BN : options;
  const dup = useMemo(() => {
    if (stem.length < 12) return null;
    let best: { id: string; s: number } | null = null;
    for (const b of bank) {
      if (b.id === initial?.id) continue;
      const s = similarity(stem, b.stem);
      if (s > 0.6 && (!best || s > best.s)) best = { id: b.id, s };
    }
    return best;
  }, [stem, bank, initial?.id]);

  const preview: Question = {
    id: initial?.id ?? "preview",
    topicId,
    chapterId,
    subjectId,
    version: "bn",
    format,
    stem: stem || "…",
    statements: format === "multiple-completion" ? statements : undefined,
    options: opts.map((t, i) => ({ text: t || "…", note: notes[i] || undefined })) as Question["options"],
    answer: answer as Question["answer"],
    explanation,
    difficulty,
    tag,
    source: initial?.source ?? "manual",
    verified: false,
    figure,
    versionNo: (initial?.versionNo ?? 0) + 1,
    board: board !== "none" ? { board: board.split("-")[0] as Board, year: Number(board.split("-")[1]) } : undefined,
  };

  const field = (label: string, value: string, set: (v: string) => void, opts2?: { rows?: number; hint?: string }) => (
    <label className="block">
      <span className="text-sm font-semibold">{label}</span>
      {opts2?.hint && <span className="block text-[12.5px] text-muted-foreground">{opts2.hint}</span>}
      <Textarea value={value} onChange={(e) => set(e.target.value)} className="mt-1.5 font-paper text-[15px]" rows={opts2?.rows ?? 2} />
    </label>
  );

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-8">
      <div className="space-y-6 pb-28">
        <div>
          <p className="mb-2 text-sm font-semibold">{c.format}</p>
          <Segmented value={format} onChange={setFormat} options={[{ value: "single", label: c.single }, { value: "multiple-completion", label: c.multi }, { value: "stem", label: c.stemBased }]} />
        </div>
        {format === "stem" && field(c.passage, passage, setPassage, { rows: 4, hint: c.passageHint })}
        {field(c.stem, stem, setStem, { rows: 3, hint: c.stemHint })}
        {dup && (
          <div className="flex gap-2.5 rounded-xl bg-marigold-soft p-3 text-[14px] text-marigold-ink">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" />
            <p>
              <span className="font-semibold">{c.duplicate}: </span>
              {fill(c.duplicateBody, { p: fmt.pct(dup.s), id: dup.id })}
            </p>
          </div>
        )}
        {format === "multiple-completion" && (
          <div>
            <p className="mb-2 text-sm font-semibold">{c.statements}</p>
            <div className="space-y-2">
              {statements.map((s, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="w-6 text-right text-muted-foreground italic">{romanLabel(i)}.</span>
                  <Input value={s} onChange={(e) => setStatements((x) => x.map((y, j) => (j === i ? e.target.value : y)))} className="font-paper" />
                </div>
              ))}
            </div>
          </div>
        )}
        <div>
          <p className="mb-2 text-sm font-semibold">{c.options}</p>
          <div className="space-y-2.5">
            {opts.map((o, i) => (
              <div key={i} className={cn("rounded-xl p-2.5 ring-1", answer === i ? "bg-brand-soft ring-primary/50" : "ring-border")}>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setAnswer(i)} aria-pressed={answer === i} aria-label={c.markCorrect} className={cn("grid size-8 shrink-0 place-items-center rounded-full border-[1.5px] text-sm font-semibold", answer === i ? "border-primary bg-primary text-primary-foreground" : "border-foreground/30")}>
                    {optionLabel(i, "bn")}
                  </button>
                  {format === "multiple-completion" ? <span className="px-2 font-paper">{o}</span> : <Input value={o} onChange={(e) => setOptions((x) => x.map((y, j) => (j === i ? e.target.value : y)))} className="font-paper" />}
                </div>
                {answer !== i && <Input value={notes[i]} onChange={(e) => setNotes((x) => x.map((y, j) => (j === i ? e.target.value : y)))} placeholder={c.whyWrong} className="mt-2 h-9 text-[13.5px]" />}
              </div>
            ))}
          </div>
        </div>
        {field(c.explanation, explanation, setExplanation, { rows: 4 })}
        <div className="grid gap-4 sm:grid-cols-2">
          {field(c.simpler, simpler, setSimpler)}
          {field(c.hint, hint, setHint)}
        </div>
        {field(c.trap, trap, setTrap)}

        <div>
          <p className="mb-2 text-sm font-semibold">{c.figure}</p>
          <Button variant="outline" size="lg" className="h-10 rounded-xl" onClick={() => setMediaOpen(true)}>
            <ImagePlus />
            {figure ? figure.split("/").pop() : c.addFigure}
          </Button>
        </div>

        <fieldset className="space-y-4 rounded-2xl bg-card p-4 ring-1 ring-border">
          <legend className="px-1 text-sm font-semibold">{c.metadata}</legend>
          <div className="grid gap-3 sm:grid-cols-3">
            <Select value={subjectId} onValueChange={(v) => { setSubjectId(v); setChapterId(""); setTopicId(""); }}>
              <SelectTrigger className="h-11 w-full" aria-label={c.subject}><SelectValue placeholder={c.subject} /></SelectTrigger>
              <SelectContent>{subjects.map((s) => <SelectItem key={s.id} value={s.id}>{bi(s.name)}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={chapterId} onValueChange={(v) => { setChapterId(v); setTopicId(""); }}>
              <SelectTrigger className="h-11 w-full" aria-label={c.chapter}><SelectValue placeholder={c.chapter} /></SelectTrigger>
              <SelectContent>{chapters.filter((ch) => ch.subjectId === subjectId).map((ch) => <SelectItem key={ch.id} value={ch.id}>{fmt.num(ch.number)}. {bi(ch.name)}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={topicId} onValueChange={setTopicId}>
              <SelectTrigger className="h-11 w-full" aria-label={c.topic}><SelectValue placeholder={c.topic} /></SelectTrigger>
              <SelectContent>{topics.filter((t) => t.chapterId === chapterId).map((t) => <SelectItem key={t.id} value={t.id}>{bi(t.name)}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <p className="mb-1.5 text-[13px] text-muted-foreground">{c.difficulty}</p>
            <Segmented size="sm" value={difficulty} onChange={setDifficulty} options={[{ value: "easy", label: qc.easy }, { value: "medium", label: qc.medium }, { value: "hard", label: qc.hard }]} />
          </div>
          <div>
            <p className="mb-1.5 text-[13px] font-medium text-marigold-ink">{c.tag}</p>
            <Segmented size="sm" value={tag} onChange={setTag} options={[{ value: "conceptual", label: qc.conceptual }, { value: "formula", label: qc.formula }, { value: "memory", label: qc.memory }, { value: "tricky", label: qc.tricky }]} />
          </div>
          <Select value={board} onValueChange={setBoard}>
            <SelectTrigger className="h-11 w-full" aria-label={c.board}><SelectValue placeholder={c.board} /></SelectTrigger>
            <SelectContent>
              <SelectItem value="none">—</SelectItem>
              {BOARDS.flatMap((b) => [2025, 2024, 2023].map((y) => <SelectItem key={`${b.id}-${y}`} value={`${b.id}-${y}`}>{bi(b.name)} {fmt.num(y, { useGrouping: false })}</SelectItem>))}
            </SelectContent>
          </Select>
          <p className="text-[12.5px] text-muted-foreground">{c.renderedAt}</p>
        </fieldset>
      </div>

      <aside className="hidden lg:block">
        <div className="sticky top-20">
          <p className="mb-2 text-sm font-semibold">{c.preview}</p>
          <div className="rounded-3xl bg-paper p-5 ring-1 ring-paper-line">
            <QuestionView question={preview} number={1} choice={null} revealed stemSet={format === "stem" ? { id: "preview", passage: passage || "…", questionIds: [preview.id] } : undefined} />
          </div>
        </div>
      </aside>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t bg-background px-4 py-3 pb-safe lg:left-64">
        <div className="mx-auto flex max-w-6xl justify-end gap-2">
          <Button variant="secondary" size="xl" onClick={() => toast.success(c.savedDraft)}>
            {c.saveDraft}
          </Button>
          <Button size="xl" disabled={!stem.trim() || !explanation.trim()} onClick={() => { toast.success(c.sentReview); router.push("/cms/review"); }}>
            {c.submitReview}
          </Button>
        </div>
      </div>

      <ResponsiveSheet open={mediaOpen} onOpenChange={setMediaOpen} title={c.addFigure}>
        <ul className="grid grid-cols-2 gap-3">
          {MEDIA.filter((m) => m.kind === "figure").map((m) => (
            <li key={m.id}>
              <button type="button" onClick={() => { setFigure(m.src); setMediaOpen(false); }} className="block w-full overflow-hidden rounded-xl bg-white ring-1 ring-border hover:ring-primary">
                {/* eslint-disable-next-line @next/next/no-img-element -- local SVG figure */}
                <img src={m.src} alt={m.name} className="aspect-video w-full object-contain p-2" />
                <span className="block border-t px-2 py-1.5 text-left text-[12px] text-muted-foreground">{m.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </ResponsiveSheet>
    </div>
  );
}
