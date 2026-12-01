"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Pencil, Plus, PlayCircle, Search } from "lucide-react";
import type { ConceptCard, Subject } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ChipRow } from "@/components/shared/segmented";
import { Formula, MathText } from "@/components/shared/math-text";
import { Pill } from "@/components/shared/pill";
import { EmptyState } from "@/components/shared/empty-state";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { chapterById, topicById, TOPICS } from "@/data/syllabus";
import { studioCopy } from "./copy";

type Draft = Omit<ConceptCard, "id"> & { id?: string };

const blank = (topicId: string): Draft => ({ topicId, title: { bn: "", en: "" }, body: { bn: "", en: "" }, formula: "" });

/** CMS-05: one card per topic, linked from many questions. */
export function ConceptsView({ concepts: initial, linked, subjects }: { concepts: ConceptCard[]; linked: Record<string, number>; subjects: Subject[] }) {
  const c = useCopy(studioCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [concepts, setConcepts] = useState(initial);
  const [q, setQ] = useState("");
  const [subject, setSubject] = useState("all");
  const [draft, setDraft] = useState<Draft | null>(null);

  const subjectOf = (topicId: string) => chapterById.get(topicById.get(topicId)?.chapterId ?? "")?.subjectId;
  const withConcepts = subjects.filter((s) => concepts.some((x) => subjectOf(x.topicId) === s.id));
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return concepts.filter((x) => (subject === "all" || subjectOf(x.topicId) === subject) && (!needle || `${x.title.bn} ${x.title.en} ${x.body.bn}`.toLowerCase().includes(needle)));
  }, [concepts, q, subject]);

  const save = () => {
    if (!draft) return;
    setConcepts((list) => (draft.id ? list.map((x) => (x.id === draft.id ? ({ ...draft, id: draft.id } as ConceptCard) : x)) : [{ ...draft, id: `cc-new-${list.length}` } as ConceptCard, ...list]));
    toast.success(c.conceptSaved);
    setDraft(null);
  };

  const topicChoices = TOPICS.filter((t) => subjects.some((s) => chapterById.get(t.chapterId)?.subjectId === s.id));

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl bg-card px-3 ring-1 ring-border focus-within:ring-2 focus-within:ring-primary">
          <Search className="size-4 text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={c.conceptSearch} className="h-full min-w-0 flex-1 bg-transparent outline-none" />
        </label>
        <Button size="lg" className="h-11 rounded-xl" onClick={() => setDraft(blank(topicChoices[0]?.id ?? ""))}>
          <Plus />
          {c.newConcept}
        </Button>
      </div>
      <ChipRow value={subject} onChange={setSubject} options={[{ value: "all", label: c.all }, ...withConcepts.map((s) => ({ value: s.id, label: bi(s.name) }))]} />

      {shown.length === 0 ? (
        <EmptyState art="magnifying-glass-tilted-left" title={c.noMatch} className="mt-10" />
      ) : (
        <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((x) => {
            const topic = topicById.get(x.topicId);
            const chapter = chapterById.get(topic?.chapterId ?? "");
            return (
              <li key={x.id} className="flex flex-col rounded-2xl bg-paper p-4 ring-1 ring-paper-line">
                <p className="num text-[12.5px] text-muted-foreground">
                  {chapter ? `${fmt.num(chapter.number)}. ${bi(chapter.name)}` : ""}
                </p>
                <h3 className="mt-0.5 text-[1.05rem] leading-snug font-semibold">{bi(x.title)}</h3>
                <MathText text={bi(x.body)} className="mt-2 line-clamp-4 font-paper text-[14.5px] leading-relaxed text-foreground/85" />
                {x.formula && (
                  <div className="mt-3 overflow-x-auto rounded-lg bg-background/70 px-3 py-2 ring-1 ring-paper-line">
                    <Formula tex={x.formula} />
                  </div>
                )}
                <div className="mt-auto flex items-center gap-2 pt-4">
                  <Pill tone="brand">{fill(c.linkedQs, { n: fmt.num(linked[x.id] ?? 0) })}</Pill>
                  {x.videoMinutes && (
                    <Pill tone="lagoon">
                      <PlayCircle />
                      {fill(c.hasVideo, { n: fmt.num(x.videoMinutes) })}
                    </Pill>
                  )}
                  <Button variant="ghost" size="sm" className="ml-auto" onClick={() => setDraft({ ...x, formula: x.formula ?? "" })}>
                    <Pencil />
                    {c.edit}
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ResponsiveSheet
        open={draft !== null}
        onOpenChange={(o) => !o && setDraft(null)}
        title={draft?.id ? c.edit : c.newConcept}
        className="sm:max-w-xl"
        footer={
          <Button size="xl" className="w-full" disabled={!draft?.title.bn.trim() || !draft?.body.bn.trim()} onClick={save}>
            {c.saveConcept}
          </Button>
        }
      >
        {draft && (
          <div className="space-y-4">
            <label className="block">
              <span className="text-sm font-semibold">{c.topic}</span>
              <Select value={draft.topicId} onValueChange={(v) => setDraft({ ...draft, topicId: v })}>
                <SelectTrigger className="mt-1.5 h-11 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {topicChoices.map((t) => (
                    <SelectItem key={t.id} value={t.id}>
                      {fmt.num(chapterById.get(t.chapterId)?.number ?? 0)}. {bi(t.name)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold">{c.titleBn}</span>
                <Input value={draft.title.bn} onChange={(e) => setDraft({ ...draft, title: { ...draft.title, bn: e.target.value } })} className="mt-1.5 h-11" />
              </label>
              <label className="block">
                <span className="text-sm font-semibold">{c.titleEn}</span>
                <Input value={draft.title.en} onChange={(e) => setDraft({ ...draft, title: { ...draft.title, en: e.target.value } })} className="mt-1.5 h-11" lang="en" />
              </label>
            </div>
            <label className="block">
              <span className="text-sm font-semibold">{c.body}</span>
              <Textarea value={draft.body.bn} onChange={(e) => setDraft({ ...draft, body: { ...draft.body, bn: e.target.value } })} rows={4} className="mt-1.5 font-paper text-[15px]" />
            </label>
            <label className="block">
              <span className="text-sm font-semibold">{c.formula}</span>
              <span className="block text-[12.5px] text-muted-foreground">{c.formulaHint}</span>
              <Input value={draft.formula ?? ""} onChange={(e) => setDraft({ ...draft, formula: e.target.value })} className="mt-1.5 h-11 font-mono text-[13.5px]" spellCheck={false} lang="en" />
            </label>
            {draft.formula && (
              <div className="overflow-x-auto rounded-xl bg-paper px-4 py-3 ring-1 ring-paper-line">
                <Formula tex={draft.formula} />
              </div>
            )}
          </div>
        )}
      </ResponsiveSheet>
    </>
  );
}
