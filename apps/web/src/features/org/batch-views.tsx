"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CalendarClock, ClipboardList, Plus } from "lucide-react";
import type { Assignment, Batch, Chapter, Subject, Teacher } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { AvatarStack, UserAvatar } from "@/components/media/user-avatar";
import { Pill } from "@/components/shared/pill";
import { Section } from "@/components/shared/section";
import { ForwardLink } from "@/components/shared/nav-link";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { ListGroup, ListRow } from "@/components/shared/list";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { cn } from "@/lib/utils";
import { subjectById } from "@/data/subjects";
import { chapterById } from "@/data/syllabus";
import { ORG_QUESTIONS, ORG_STUDENTS, batchById } from "@/data/institution";
import { subjectsForStudent } from "@/data/subjects";
import { useAccount } from "@/stores/account-store";
import { classLabel } from "@/lib/labels";
import { dateKey } from "@/lib/time";
import type { ClassLevel } from "@plusmcq/contracts";
import { orgCopy } from "./copy";
import { localId } from "@/lib/id";

/** BAT-01: all batches. */
export function BatchList({ batches, teachers }: { batches: Batch[]; teachers: Teacher[] }) {
  const c = useCopy(orgCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  if (batches.length === 0) return <p className="rounded-2xl bg-muted/60 px-4 py-6 text-center text-[14.5px] text-muted-foreground">{c.noBatches}</p>;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {batches.map((b) => (
        <li key={b.id}>
          <ForwardLink href={`/org/batches/${b.id}`} className="block h-full rounded-3xl bg-card p-5 ring-1 ring-border hover:ring-foreground/20">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[1.1rem] font-semibold">{b.name}</p>
                <p className="text-[13.5px] text-muted-foreground">{b.schedule}</p>
              </div>
              <span className="num rounded-lg bg-muted px-2 py-1 text-[12.5px] font-semibold">{b.joinCode}</span>
            </div>
            <p className="mt-3 flex flex-wrap gap-1.5">
              {b.subjectIds.map((s) => (
                <Pill key={s}>{bi(subjectById.get(s)?.name)}</Pill>
              ))}
            </p>
            <div className="mt-4 flex items-center justify-between">
              <AvatarStack people={b.teacherIds.flatMap((id) => teachers.filter((t) => t.id === id)).map((t) => ({ seed: t.avatarSeed, name: t.name }))} />
              <span className="num text-[13.5px] font-medium">{fill(c.studentsCount, { n: fmt.num(b.studentIds.length) })}</span>
            </div>
          </ForwardLink>
        </li>
      ))}
    </ul>
  );
}

/** BAT-01: a new batch gets its join code at once, so students can join the same day. */
export function NewBatchButton({ demo }: { demo: boolean }) {
  const c = useCopy(orgCopy);
  const bi = useBi();
  const router = useRouter();
  const org = useAccount((s) => s.org);
  const addOrgBatch = useAccount((s) => s.addOrgBatch);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [cls, setCls] = useState<ClassLevel>(9);
  const [group, setGroup] = useState<"science" | "business" | "humanities">("science");
  const [subjects, setSubjects] = useState<string[]>([]);
  const [schedule, setSchedule] = useState("");
  const list = subjectsForStudent(cls, cls >= 9 ? group : "general");
  const pickClass = (n: ClassLevel) => {
    setCls(n);
    setSubjects([]);
  };
  const create = () => {
    if (demo || !org) {
      toast.success(c.batchCreatedDemo);
      setOpen(false);
      return;
    }
    const prefix = (org.name.match(/[A-Za-z]/g) ?? ["P", "M"]).slice(0, 3).join("").toUpperCase() || "PMQ";
    const code = `${prefix}-${cls}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
    const id = localId("b");
    addOrgBatch({ id, name: name.trim(), cls, subjects, schedule: schedule.trim() || c.scheduleLater, code, start: dateKey(0) });
    toast.success(fill(c.batchCreated, { code }));
    setOpen(false);
    setName("");
    setSubjects([]);
    setSchedule("");
    // The session cookie updates a moment later; then the server lists the new batch.
    setTimeout(() => router.push(`/org/batches/${id}`), 700);
  };
  return (
    <>
      <Button size="lg" className="h-10 rounded-xl" onClick={() => setOpen(true)}>
        <Plus />
        {c.newBatch}
      </Button>
      <ResponsiveSheet
        open={open}
        onOpenChange={setOpen}
        title={c.newBatch}
        footer={
          <Button size="xl" className="w-full" disabled={!name.trim() || subjects.length === 0} onClick={create}>
            {c.createBatchCta}
          </Button>
        }
      >
        <div className="space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-[14px] font-medium">{c.batchName}</span>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="SSC 2028 Science — A" className="h-12 text-base" maxLength={48} />
          </label>
          <div>
            <p className="mb-1.5 text-[14px] font-medium">{c.batchClassLabel}</p>
            <div className="flex flex-wrap gap-1.5">
              {([5, 6, 7, 8, 9, 10, 11, 12] as ClassLevel[]).map((n) => (
                <button key={n} type="button" aria-pressed={cls === n} onClick={() => pickClass(n)} className={cn("h-9 rounded-full px-3.5 text-[13.5px] ring-1", cls === n ? "bg-graphite text-background ring-graphite" : "bg-card ring-border")}>
                  {bi(classLabel(n))}
                </button>
              ))}
            </div>
          </div>
          {cls >= 9 && (
            <div className="flex flex-wrap gap-1.5">
              {(["science", "business", "humanities"] as const).map((g) => (
                <button key={g} type="button" aria-pressed={group === g} onClick={() => { setGroup(g); setSubjects([]); }} className={cn("h-9 rounded-full px-3.5 text-[13.5px] ring-1", group === g ? "bg-brand-soft text-brand-ink ring-primary/40" : "bg-card ring-border")}>
                  {c[`group_${g}`]}
                </button>
              ))}
            </div>
          )}
          <div>
            <p className="mb-1.5 text-[14px] font-medium">{c.batchSubjects}</p>
            <div className="flex flex-wrap gap-1.5">
              {list.map((sub) => {
                const on = subjects.includes(sub.id);
                return (
                  <button key={sub.id} type="button" aria-pressed={on} onClick={() => setSubjects(on ? subjects.filter((x) => x !== sub.id) : [...subjects, sub.id])} className={cn("h-9 rounded-full px-3.5 text-[13.5px] ring-1", on ? "bg-graphite text-background ring-graphite" : "bg-card ring-border")}>
                    {bi(sub.name)}
                  </button>
                );
              })}
            </div>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-[14px] font-medium">{c.batchSchedule}</span>
            <Input value={schedule} onChange={(e) => setSchedule(e.target.value)} placeholder="Sat · Mon · Wed, 4:00 pm" className="h-12 text-base" maxLength={40} />
          </label>
        </div>
      </ResponsiveSheet>
    </>
  );
}

/** BAT-04 and the batch hub. */
export function BatchDetail({ batch, assignments }: { batch: Batch; assignments: Assignment[] }) {
  const c = useCopy(orgCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [open, setOpen] = useState(false);
  // A new workspace's batch starts without the demo centre's own questions.
  const [own, setOwn] = useState(batchById.has(batch.id) ? ORG_QUESTIONS : []);
  const [draft, setDraft] = useState({ stem: "", answer: "" });
  const students = ORG_STUDENTS.filter((s) => s.batchId === batch.id);
  return (
    <>
      <div className="grid gap-2 sm:grid-cols-2">
        <Button asChild size="xl">
          <ForwardLink href={`/org/batches/${batch.id}/assign`}>
            <ClipboardList />
            {c.assign}
          </ForwardLink>
        </Button>
        <Button asChild size="xl" variant="secondary">
          <ForwardLink href={`/org/batches/${batch.id}/exam`}>
            <CalendarClock />
            {c.batchExam}
          </ForwardLink>
        </Button>
      </div>
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
        <Section title={c.assignments}>
          {assignments.length === 0 && <p className="rounded-2xl bg-muted/60 px-4 py-3 text-[14px] text-muted-foreground">{c.noAssignments}</p>}
          <ul className={cn("divide-y rounded-2xl bg-card ring-1 ring-border", assignments.length === 0 && "hidden")}>
            {assignments.map((a) => (
              <li key={a.id} className="flex items-center gap-3 px-4 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{a.title}</span>
                  <span className="num block text-[12.5px] text-muted-foreground" suppressHydrationWarning>
                    {fill(c.due, { d: fmt.date(a.dueAt, { day: "numeric", month: "short" }) })} · {fill(c.submitted, { n: fmt.num(a.submitted), t: fmt.num(batch.studentIds.length) })}
                  </span>
                </span>
                {a.averageScore !== undefined ? <Pill tone={a.averageScore >= 0.7 ? "brand" : "marigold"}>{fill(c.avgScore, { p: fmt.pct(a.averageScore) })}</Pill> : <Pill tone={a.kind === "exam" ? "lagoon" : "neutral"}>{a.kind === "exam" ? c.batchExam : c.homeworkShort}</Pill>}
              </li>
            ))}
          </ul>
        </Section>
        <Section title={c.ownQuestions} description={c.ownQuestionsSub}>
          <ul className={cn("divide-y rounded-2xl bg-card ring-1 ring-border", own.length === 0 && "hidden")}>
            {own.map((q) => (
              <li key={q.id} className="px-4 py-3">
                <p className="font-paper text-[15px]">{q.stem}</p>
                <p className="mt-1 text-[12.5px] text-muted-foreground">
                  {c.correctAnswer}: <span className="text-primary">{q.answer}</span> · {bi(chapterById.get(q.chapterId)?.name)} · {fill(c.usedIn, { n: fmt.num(q.usedIn) })}
                </p>
              </li>
            ))}
          </ul>
          <Button size="lg" variant="outline" className="mt-3 h-10 rounded-xl" onClick={() => setOpen(true)}>
            <Plus />
            {c.addQuestion}
          </Button>
        </Section>
      </div>
      <Section title={c.students}>
        {students.length === 0 && <p className="rounded-2xl bg-muted/60 px-4 py-3 text-[14px] text-muted-foreground">{fill(c.noBatchStudents, { code: batch.joinCode })}</p>}
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {students.map((s) => (
            <li key={s.id} className="flex items-center gap-2.5 rounded-xl bg-card px-3 py-2 ring-1 ring-border">
              <UserAvatar seed={s.seed} name={s.name} size="sm" />
              <span className="min-w-0 flex-1 truncate text-[14px]">{s.name}</span>
              <span className={cn("num text-[13px] font-semibold", s.accuracy >= 0.7 ? "text-primary" : s.accuracy > 0 ? "text-marigold-ink" : "text-muted-foreground")}>{s.accuracy ? fmt.pct(s.accuracy) : "—"}</span>
            </li>
          ))}
        </ul>
      </Section>
      <ResponsiveSheet
        open={open}
        onOpenChange={setOpen}
        title={c.addQuestion}
        footer={
          <Button
            size="xl"
            className="w-full"
            disabled={!draft.stem.trim() || !draft.answer.trim()}
            onClick={() => {
              setOwn((o) => [{ id: localId("oq"), stem: draft.stem, answer: draft.answer, chapterId: "c910-physics-ch2", author: "t-rahim", usedIn: 0 }, ...o]);
              setDraft({ stem: "", answer: "" });
              setOpen(false);
              toast.success(c.questionSaved);
            }}
          >
            {c.save}
          </Button>
        }
      >
        <div className="space-y-3">
          <Input value={draft.stem} onChange={(e) => setDraft((d) => ({ ...d, stem: e.target.value }))} placeholder={c.stem} className="h-12 font-paper text-base" />
          <Input value={draft.answer} onChange={(e) => setDraft((d) => ({ ...d, answer: e.target.value }))} placeholder={c.correctAnswer} className="h-12 text-base" />
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((n) => (
              <Input key={n} placeholder={`${c.options} ${fmt.num(n)}`} className="h-11" />
            ))}
          </div>
        </div>
      </ResponsiveSheet>
    </>
  );
}

/** BAT-02: assign homework from the bank. */
export function AssignForm({ batch, chapters, subjects }: { batch: Batch; chapters: Chapter[]; subjects: Subject[] }) {
  const c = useCopy(orgCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [count, setCount] = useState(15);
  const [notify, setNotify] = useState(true);
  return (
    <div className="space-y-6">
      <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={c.title} className="h-12 text-base" />
      {subjects.map((s) => (
        <fieldset key={s.id}>
          <legend className="mb-2 text-sm font-semibold">{bi(s.name)}</legend>
          <div className="flex flex-wrap gap-2">
            {chapters.filter((ch) => ch.subjectId === s.id).map((ch) => {
              const on = picked.includes(ch.id);
              return (
                <button key={ch.id} type="button" aria-pressed={on} onClick={() => setPicked(on ? picked.filter((x) => x !== ch.id) : [...picked, ch.id])} className={cn("h-9 rounded-full px-3.5 text-[13.5px] ring-1", on ? "bg-graphite text-background ring-graphite" : "bg-card ring-border")}>
                  {fmt.num(ch.number)}. {bi(ch.name)}
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
      <div>
        <div className="mb-3 flex justify-between">
          <span className="text-sm font-semibold">{c.count}</span>
          <span className="num font-semibold">{fmt.num(count)}</span>
        </div>
        <Slider value={[count]} min={5} max={40} step={5} onValueChange={([v]) => setCount(v)} aria-label={c.count} />
      </div>
      <label className="block">
        <span className="text-sm font-semibold">{c.dueDate}</span>
        <Input type="datetime-local" className="mt-1.5 h-12" defaultValue="" />
      </label>
      <ListGroup>
        <ListRow title={c.notifyGuardians} trailing={<Switch checked={notify} onCheckedChange={setNotify} aria-label={c.notifyGuardians} />} />
      </ListGroup>
      <Button size="xl" className="w-full" disabled={!title.trim() || !picked.length} onClick={() => { toast.success(fill(c.published, { n: fmt.num(batch.studentIds.length) })); router.push(`/org/batches/${batch.id}`); }}>
        {c.publish}
      </Button>
    </div>
  );
}

/** BAT-03: a scheduled exam for one batch, run with live-test rules. */
export function BatchExamForm({ batch }: { batch: Batch }) {
  const c = useCopy(orgCopy);
  const { fmt } = usePrefs();
  const router = useRouter();
  const [minutes, setMinutes] = useState(25);
  const [shuffle, setShuffle] = useState(true);
  const [negative, setNegative] = useState(false);
  const [instant, setInstant] = useState(true);
  return (
    <div className="space-y-6">
      <Input placeholder={c.title} className="h-12 text-base" />
      <label className="block">
        <span className="text-sm font-semibold">{c.date}</span>
        <Input type="datetime-local" className="mt-1.5 h-12" />
      </label>
      <div>
        <div className="mb-3 flex justify-between">
          <span className="text-sm font-semibold">{c.duration}</span>
          <span className="num font-semibold">{fill(c.minutes, { n: fmt.num(minutes) })}</span>
        </div>
        <Slider value={[minutes]} min={10} max={90} step={5} onValueChange={([v]) => setMinutes(v)} aria-label={c.duration} />
      </div>
      <ListGroup>
        <ListRow title={c.shuffle} trailing={<Switch checked={shuffle} onCheckedChange={setShuffle} aria-label={c.shuffle} />} />
        <ListRow title={c.negative} trailing={<Switch checked={negative} onCheckedChange={setNegative} aria-label={c.negative} />} />
        <ListRow title={c.showResult} trailing={<Switch checked={instant} onCheckedChange={setInstant} aria-label={c.showResult} />} />
      </ListGroup>
      <Button size="xl" className="w-full" onClick={() => { toast.success(c.scheduled); router.push(`/org/batches/${batch.id}`); }}>
        {c.schedule}
      </Button>
    </div>
  );
}
