"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { ChevronRight, Lightbulb, Plus } from "lucide-react";
import type { Chapter, Subject, SyllabusEdition, Topic } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { BookCover } from "@/components/media/book-cover";
import { ChipRow } from "@/components/shared/segmented";
import { Pill } from "@/components/shared/pill";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { classLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { studioCopy } from "./copy";

/** VER-01…03: the class → subject → chapter → topic tree, by edition, with the short-syllabus overlay. */
export function SyllabusView({ subjects, chapters: initialChapters, topics: initialTopics, editions }: { subjects: Subject[]; chapters: Chapter[]; topics: Topic[]; editions: SyllabusEdition[] }) {
  const c = useCopy(studioCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [edition, setEdition] = useState(editions[0].id);
  const [subjectId, setSubjectId] = useState(subjects[0].id);
  const [chapters, setChapters] = useState(initialChapters);
  const [topics, setTopics] = useState(initialTopics);
  const [short, setShort] = useState(() => new Set(initialChapters.filter((ch) => ch.number % 4 !== 0).map((ch) => ch.id)));
  const [open, setOpen] = useState<string | null>(null);
  const [newChapter, setNewChapter] = useState("");
  const ed = editions.find((e) => e.id === edition)!;
  const subject = subjects.find((s) => s.id === subjectId)!;
  const list = chapters.filter((ch) => ch.subjectId === subjectId);
  const inShort = list.filter((ch) => short.has(ch.id)).length;
  /** Two subjects can share a name across classes (Physics 9–10 and 11–12); add the classes then. */
  const subjectChipLabel = (s: Subject) => {
    const name = bi(s.name);
    const twin = subjects.some((o) => o.id !== s.id && bi(o.name) === name);
    return twin ? `${name} ${fmt.num(Math.min(...s.classes))}–${fmt.num(Math.max(...s.classes))}` : name;
  };

  const addChapter = () => {
    const name = newChapter.trim();
    if (!name) return;
    const number = (list.at(-1)?.number ?? 0) + 1;
    setChapters((x) => [...x, { id: `${subjectId}-new${number}`, subjectId, number, name: { bn: name, en: name } }]);
    setNewChapter("");
    toast.success(c.chapterAdded);
  };

  return (
    <>
      <ul className="grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label={c.editions}>
        {editions.map((e) => {
          const on = e.id === edition;
          return (
            <li key={e.id} role="none">
              <button type="button" role="radio" aria-checked={on} onClick={() => setEdition(e.id)} className={cn("flex h-full w-full flex-col items-start justify-start rounded-2xl p-4 text-left ring-1 transition", on ? "bg-brand-soft ring-2 ring-primary" : "bg-card ring-border hover:ring-foreground/25")}>
                {(e.current || e.short) && (
                  <span className="mb-2 flex flex-wrap items-center gap-1.5">
                    {e.current && <Pill tone="brand">{c.current}</Pill>}
                    {e.short && <Pill tone="marigold">{c.shortOverlay}</Pill>}
                  </span>
                )}
                <span className="block font-semibold">{bi(e.name)}</span>
                <span className="num block text-[12.5px] text-muted-foreground">
                  {fill(c.validFrom, { d: fmt.date(e.validFrom, { day: "numeric", month: "short", year: "numeric" }) })} · {fill(c.qN, { n: fmt.num(e.questions) })}
                </span>
                {e.moved && (
                  <span className="num mt-1.5 block text-[12.5px] text-muted-foreground">{fill(c.migrated, { m: fmt.num(e.moved), r: fmt.num(e.retired ?? 0) })}</span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-6">
        <ChipRow value={subjectId} onChange={(v) => { setSubjectId(v); setOpen(null); }} options={subjects.map((s) => ({ value: s.id, label: subjectChipLabel(s) }))} />
      </div>

      <div className="mt-5 lg:grid lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-8">
        <aside className="mb-5 flex items-center gap-4 lg:sticky lg:top-20 lg:mb-0 lg:block lg:self-start">
          <BookCover subject={subject} alt={bi(subject.name)} className="w-20 lg:w-full" sizes="(min-width: 1024px) 220px, 80px" priority />
          <div className="lg:mt-3">
            <p className="font-semibold">{bi(subject.name)}</p>
            <p className="num text-[13px] text-muted-foreground">
              {subject.classes.map((k) => bi(classLabel(k))).join(", ")}
            </p>
            <p className="num mt-1 text-[13px] text-muted-foreground">
              {fill(c.chaptersN, { n: fmt.num(list.length) })}
              {ed.short && ` · ${fill(c.shortCount, { n: fmt.num(inShort) })}`}
            </p>
          </div>
        </aside>

        <div>
          {ed.short && <p className="mb-3 rounded-xl bg-marigold-soft px-3 py-2.5 text-[14px] text-marigold-ink">{c.shortOverlaySub}</p>}
          <ol className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-border">
            {list.map((ch) => {
              const expanded = open === ch.id;
              const kids = topics.filter((t) => t.chapterId === ch.id);
              const included = short.has(ch.id);
              return (
                <li key={ch.id} className={cn(ed.short && !included && "bg-muted/40")}>
                  <div className="flex items-center gap-3 px-3 py-2.5 sm:px-4">
                    <button type="button" onClick={() => setOpen(expanded ? null : ch.id)} aria-expanded={expanded} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                      <span className="num grid size-9 shrink-0 place-items-center rounded-lg bg-muted font-semibold">{fmt.num(ch.number)}</span>
                      <span className="min-w-0 flex-1">
                        <span className={cn("block truncate font-medium", ed.short && !included && "text-muted-foreground line-through decoration-foreground/30")}>{bi(ch.name)}</span>
                        <span className="num block text-[12.5px] text-muted-foreground">{fill(c.topicsN, { n: fmt.num(kids.length) })}</span>
                      </span>
                      <ChevronRight className={cn("size-4 shrink-0 text-muted-foreground transition-transform", expanded && "rotate-90")} />
                    </button>
                    {ed.short && (
                      <Switch
                        checked={included}
                        onCheckedChange={(v) =>
                          setShort((s) => {
                            const n = new Set(s);
                            if (v) n.add(ch.id);
                            else n.delete(ch.id);
                            return n;
                          })
                        }
                        aria-label={`${c.inShort}: ${bi(ch.name)}`}
                      />
                    )}
                  </div>
                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                        <TopicList chapter={ch} topics={kids} onAdd={(name) => setTopics((t) => [...t, { id: `${ch.id}-t${t.length}`, chapterId: ch.id, name: { bn: name, en: name } }])} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ol>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              addChapter();
            }}
          >
            <Input value={newChapter} onChange={(e) => setNewChapter(e.target.value)} placeholder={fill(c.chapterPlaceholder, { n: fmt.num((list.at(-1)?.number ?? 0) + 1) })} className="h-11" />
            <Button type="submit" size="lg" variant="secondary" className="h-11 rounded-xl" disabled={!newChapter.trim()}>
              <Plus />
              {c.addChapter}
            </Button>
          </form>
        </div>
      </div>
    </>
  );
}

function TopicList({ chapter, topics, onAdd }: { chapter: Chapter; topics: Topic[]; onAdd: (name: string) => void }) {
  const c = useCopy(studioCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [name, setName] = useState("");
  return (
    <div className="border-t border-dashed bg-surface-2 px-4 py-3 sm:pl-16">
      <ul className="space-y-1.5">
        {topics.map((t, i) => (
          <li key={t.id} className="flex items-center gap-2 text-[14.5px]">
            <span className="num w-8 shrink-0 text-[12.5px] text-muted-foreground">
              {fmt.num(chapter.number)}.{fmt.num(i + 1)}
            </span>
            <span className="min-w-0 flex-1 truncate">{bi(t.name)}</span>
            {t.conceptCardId && (
              <span className="inline-flex items-center gap-1 text-[12px] text-marigold-ink">
                <Lightbulb className="size-3.5" />
                {c.concept}
              </span>
            )}
          </li>
        ))}
      </ul>
      <form
        className="mt-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          onAdd(name.trim());
          setName("");
        }}
      >
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder={c.topicPlaceholder} className="h-10 bg-card" />
        <Button type="submit" size="lg" variant="ghost" className="h-10 rounded-xl" disabled={!name.trim()}>
          <Plus />
          {c.addTopic}
        </Button>
      </form>
    </div>
  );
}
