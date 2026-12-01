"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { BadgeCheck, Bot, Clock, MessageSquareText, ShieldAlert, ThumbsDown, TriangleAlert } from "lucide-react";
import type { CorrectionItem, Question, ReviewItem, StaffMember } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/media/user-avatar";
import { MathText } from "@/components/shared/math-text";
import { Pill } from "@/components/shared/pill";
import { ChipRow } from "@/components/shared/segmented";
import { EmptyState } from "@/components/shared/empty-state";
import { ForwardLink } from "@/components/shared/nav-link";
import { MasterDetail, MasterRow } from "@/components/shared/master-detail";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { cn } from "@/lib/utils";
import { QuestionView } from "@/features/question/question-view";
import { questionCopy } from "@/features/question/copy";
import { studioCopy } from "./copy";
import { useNow } from "@/hooks/use-clock";
import { optionLabel } from "@/lib/format";
import { useReviewQueue } from "@/stores/review-queue";
import { useLocalQueues, type CorrectionRow } from "./local-queues";

const REASON_KEY = { "wrong-key": "reportWrongKey", typo: "reportTypo", figure: "reportFigure", "outside-syllabus": "reportSyllabus", other: "reportOther" } as const;

type Item = ReviewItem & { question: Question };

const STAGE_TONE = { draft: "neutral", "in-review": "lagoon", "changes-requested": "marigold", verified: "brand", retired: "neutral" } as const;

/** RVW-01…04: the two-person review and the student-report correction queue. */
export function ReviewQueue({ items: initial, staff, corrections }: { items: Item[]; staff: StaffMember[]; corrections: (CorrectionItem & { question?: Question })[] }) {
  const c = useCopy(studioCopy);
  const [tab, setTab] = useState<"queue" | "corrections" | "flags" | "votes">("queue");
  const [items, setItems] = useState(() => initial.filter((i) => i.stage !== "verified"));
  const [done, setDone] = useState<string[]>([]);
  const local = useLocalQueues(corrections);
  const fixes = local.rows.filter((r) => !done.includes(r.key));
  const openFlags = local.flags.filter((f) => f.status === "open").length;
  const [activeId, setActiveId] = useState<string | null>(items[0]?.id ?? null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const active = items.find((i) => i.id === activeId) ?? null;
  const people = new Map(staff.map((s) => [s.id, s]));

  const decide = (id: string, approve: boolean) => {
    const idx = items.findIndex((i) => i.id === id);
    const next = items.filter((i) => i.id !== id);
    setItems(next);
    setActiveId(next[Math.min(idx, next.length - 1)]?.id ?? null);
    setSheetOpen(false);
    toast.success(approve ? c.approvedToast : c.changesToast);
  };

  const open = (id: string) => {
    setActiveId(id);
    setSheetOpen(true);
  };

  return (
    <>
      <ChipRow
        value={tab}
        onChange={setTab}
        options={[
          { value: "queue", label: `${c.tabQueue} · ${items.length}` },
          { value: "corrections", label: `${c.tabCorrections} · ${fixes.length}` },
          { value: "flags", label: `${c.tabFlags} · ${openFlags}` },
          { value: "votes", label: `${c.tabVotes} · ${local.votes.length}` },
        ]}
      />

      {tab === "queue" ? (
        items.length === 0 ? (
          <EmptyState art="check-mark-button" title={c.queueEmpty} className="mt-12" />
        ) : (
          <MasterDetail
            className="mt-5"
            title={c.reviewTitle}
            sheetOpen={sheetOpen}
            onSheetOpenChange={setSheetOpen}
            detail={active && <ReviewDetail key={active.id} item={active} people={people} onDecide={decide} />}
            list={
              <ul className="divide-y">
                <AnimatePresence initial={false}>
                  {items.map((i) => (
                    <motion.li key={i.id} layout exit={{ opacity: 0, x: -24, height: 0 }}>
                      <QueueRow item={i} author={people.get(i.authorId)} active={i.id === activeId} onClick={() => open(i.id)} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            }
          />
        )
      ) : tab === "corrections" ? (
        <Corrections items={fixes} onDone={(key) => setDone((d) => [...d, key])} />
      ) : tab === "flags" ? (
        <TutorFlags flags={local.flags} />
      ) : (
        <Votes votes={local.votes} />
      )}
    </>
  );
}

function QueueRow({ item, author, active, onClick }: { item: Item; author?: StaffMember; active: boolean; onClick: () => void }) {
  const now = useNow();
  const c = useCopy(studioCopy);
  const { fmt } = usePrefs();
  const late = Date.parse(item.dueAt) < now;
  return (
    <MasterRow active={active} onClick={onClick} className="flex flex-col gap-1.5">
      <MathText text={item.question.stem} className="line-clamp-2 font-paper text-[14.5px] leading-snug" />
      <span className="flex flex-wrap items-center gap-1.5">
        <Pill tone={STAGE_TONE[item.stage]}>{c[`stage_${item.stage}`]}</Pill>
        {item.source === "ai" && (
          <Pill tone="rose">
            <Bot />
            AI
          </Pill>
        )}
        {item.keyCheck && !item.keyCheck.agrees && (
          <Pill tone="coral">
            <TriangleAlert />
            {c.keyCheck}
          </Pill>
        )}
        <span className={cn("ml-auto inline-flex items-center gap-1 text-[12px]", late ? "font-medium text-coral" : "text-muted-foreground")} suppressHydrationWarning>
          <Clock className="size-3.5" />
          {late ? c.slaLate : fill(c.sla, { t: fmt.relative(item.dueAt) })}
        </span>
      </span>
      {author && <span className="text-[12px] text-muted-foreground">{author.name}</span>}
    </MasterRow>
  );
}

function ReviewDetail({ item, people, onDecide }: { item: Item; people: Map<string, StaffMember>; onDecide: (id: string, approve: boolean) => void }) {
  const c = useCopy(studioCopy);
  const { fmt } = usePrefs();
  const [comment, setComment] = useState("");
  const author = people.get(item.authorId);
  const reviewer = item.reviewerId ? people.get(item.reviewerId) : undefined;
  const k = item.keyCheck;
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[13.5px]">
        {author && <Person label={c.author} person={author} />}
        {reviewer && <Person label={c.reviewer} person={reviewer} />}
        <ForwardLink href={`/cms/questions/${item.questionId}`} className="ml-auto font-mono text-[12.5px] text-primary hover:underline">
          {item.questionId}
        </ForwardLink>
      </div>

      {k && (
        <div className={cn("mt-4 flex items-start gap-2.5 rounded-xl p-3 text-[14px]", k.agrees ? "bg-brand-soft text-brand-ink" : "bg-coral-soft text-coral-ink")}>
          {k.agrees ? <BadgeCheck className="mt-0.5 size-4 shrink-0" /> : <TriangleAlert className="mt-0.5 size-4 shrink-0" />}
          <p>
            <span className="font-semibold">{c.keyCheck}: </span>
            {fill(k.agrees ? c.keyAgrees : c.keyDisagrees, { p: fmt.pct(k.confidence) })}
          </p>
        </div>
      )}

      <div className="mt-5 rounded-2xl bg-paper p-4 ring-1 ring-paper-line">
        <QuestionView question={item.question} number={1} choice={item.question.answer} revealed disabled />
        {item.question.explanation && (
          <div className="mt-4 border-t border-dashed border-paper-line pt-3">
            <p className="text-[12.5px] font-medium text-muted-foreground">{c.explanation}</p>
            <MathText text={item.question.explanation} className="mt-1 block font-paper text-[15px] leading-relaxed" />
          </div>
        )}
      </div>

      {item.comments.length > 0 && (
        <ul className="mt-4 space-y-2">
          {item.comments.map((m, i) => {
            const by = people.get(m.by);
            return (
              <li key={i} className="flex gap-2.5">
                {by && <UserAvatar seed={by.avatarSeed} name={by.name} size="sm" />}
                <div className="rounded-2xl rounded-tl-sm bg-muted px-3 py-2 text-[14px]">
                  <p className="text-[12px] text-muted-foreground" suppressHydrationWarning>
                    {by?.name} · {fmt.relative(m.at)}
                  </p>
                  {m.text}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <label className="mt-4 block">
        <span className="flex items-center gap-1.5 text-sm font-semibold">
          <MessageSquareText className="size-4" />
          {c.comment}
        </span>
        <Textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={2} className="mt-1.5" placeholder={c.commentHint} />
      </label>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button size="xl" variant="outline" disabled={!comment.trim()} onClick={() => onDecide(item.id, false)}>
          {c.requestChanges}
        </Button>
        <Button size="xl" onClick={() => onDecide(item.id, true)}>
          {c.approve}
        </Button>
      </div>
      <p className="mt-2 text-center text-[12.5px] text-muted-foreground">{c.credit}</p>
    </div>
  );
}

function Person({ label, person }: { label: string; person: StaffMember }) {
  return (
    <span className="inline-flex items-center gap-2">
      <UserAvatar seed={person.avatarSeed} name={person.name} size="sm" />
      <span>
        <span className="block text-[11.5px] text-muted-foreground">{label}</span>
        <span className="block font-medium">{person.name}</span>
      </span>
    </span>
  );
}

function Corrections({ items, onDone }: { items: CorrectionRow[]; onDone: (key: string) => void }) {
  const now = useNow();
  const c = useCopy(studioCopy);
  const qc = useCopy(questionCopy);
  const { fmt } = usePrefs();
  const resolve = useReviewQueue((s) => s.resolveCorrection);
  if (!items.length) return <EmptyState art="check-mark-button" title={c.queueEmpty} className="mt-12" />;
  return (
    <>
      <p className="mt-4 text-[13px] text-muted-foreground">{c.jumpsQueue}</p>
      <ul className="mt-3 grid gap-3 lg:grid-cols-2">
        <AnimatePresence initial={false}>
          {items.map((x) => {
            const old = now - Date.parse(x.firstAt) > 48 * 3600_000;
            return (
              <motion.li key={x.key} layout exit={{ opacity: 0, scale: 0.96 }} className={cn("rounded-2xl bg-card p-4 ring-1", x.source === "teacher" ? "ring-lagoon/50" : old ? "ring-coral/40" : "ring-border")}>
                <div className="flex flex-wrap items-center gap-1.5">
                  {x.source === "teacher" ? <Pill tone="lagoon">{fill(c.fromTeacher, { name: x.teacher ?? "", org: x.org ?? "" })}</Pill> : <Pill tone={x.reason === "wrong-key" ? "coral" : "marigold"}>{qc[REASON_KEY[x.reason]]}</Pill>}
                  {x.source !== "teacher" && <Pill>{fill(c.reportsCount, { n: fmt.num(x.reports) })}</Pill>}
                  {x.source === "here" && <Pill tone="brand">{c.fromStudentHere}</Pill>}
                  {old && x.source !== "teacher" && <Pill tone="coral">{c.over48}</Pill>}
                  <span className="ml-auto font-mono text-[12px] text-muted-foreground">{x.questionId}</span>
                </div>
                {x.question && <MathText text={x.question.stem} className="mt-3 line-clamp-2 font-paper text-[15px]" />}
                {x.sample && <blockquote className="mt-3 border-l-2 border-paper-line pl-3 text-[14px] text-muted-foreground">“{x.sample}”</blockquote>}
                {x.question && x.choice !== undefined && x.choice !== null && <p className="mt-2 text-[12.5px] text-muted-foreground">{fill(c.studentAnswered, { l: optionLabel(x.choice, x.question.version) })}</p>}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild size="lg" className="rounded-xl">
                    <ForwardLink href={`/cms/questions/${x.questionId}`}>{c.fix}</ForwardLink>
                  </Button>
                  <Button
                    size="lg"
                    variant="outline"
                    className="rounded-xl"
                    onClick={() => {
                      if (x.correctionId) resolve(x.correctionId, "fixed");
                      onDone(x.key);
                      toast.success(x.source === "teacher" ? fill(c.fixedTeacher, { name: x.teacher ?? "" }) : c.fixedStudent);
                    }}
                  >
                    {c.markFixed}
                  </Button>
                  <Button
                    size="lg"
                    variant="ghost"
                    className="rounded-xl"
                    onClick={() => {
                      if (x.correctionId) resolve(x.correctionId, "rejected");
                      onDone(x.key);
                      toast(c.rejected);
                    }}
                  >
                    {c.reject}
                  </Button>
                </div>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </>
  );
}

/** TUT-05: chats the safety filter refused or where a student seemed upset; upset ones first. */
function TutorFlags({ flags }: { flags: ReturnType<typeof useLocalQueues>["flags"] }) {
  const c = useCopy(studioCopy);
  const { fmt } = usePrefs();
  const resolve = useReviewQueue((s) => s.resolveFlag);
  const sorted = [...flags].sort((a, b) => Number(a.status === "reviewed") - Number(b.status === "reviewed") || Number(b.reason === "upset") - Number(a.reason === "upset") || b.at.localeCompare(a.at));
  return (
    <>
      <p className="mt-4 text-[13px] text-muted-foreground">{c.flagsNote}</p>
      {sorted.length === 0 ? (
        <EmptyState art="check-mark-button" title={c.flagsEmpty} className="mt-10" />
      ) : (
        <ul className="mt-3 grid gap-3 lg:grid-cols-2">
          {sorted.map((f) => (
            <li key={f.id} className={cn("rounded-2xl bg-card p-4 ring-1", f.status === "reviewed" ? "opacity-60 ring-border" : f.reason === "upset" ? "ring-coral/50" : "ring-border")}>
              <div className="flex flex-wrap items-center gap-1.5">
                <Pill tone={f.reason === "upset" ? "coral" : "marigold"}>
                  <ShieldAlert />
                  {c[`flagReason_${f.reason}`]}
                </Pill>
                <span className="ml-auto text-[12px] text-muted-foreground" suppressHydrationWarning>
                  {fmt.relative(f.at)}
                </span>
              </div>
              <blockquote className="mt-3 border-l-2 border-paper-line pl-3 text-[14.5px]">“{f.text}”</blockquote>
              {f.status === "open" ? (
                <Button size="lg" variant="outline" className="mt-3 rounded-xl" onClick={() => resolve(f.id)}>
                  {c.markReviewed}
                </Button>
              ) : (
                <p className="mt-3 text-[12.5px] text-muted-foreground">{c.reviewed}</p>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

/** WRL-06: explanations students marked unhelpful feed the quality queue. */
function Votes({ votes }: { votes: { questionId: string; question?: Question }[] }) {
  const c = useCopy(studioCopy);
  return (
    <>
      <p className="mt-4 text-[13px] text-muted-foreground">{c.votesNote}</p>
      {votes.length === 0 ? (
        <EmptyState art="check-mark-button" title={c.votesEmpty} className="mt-10" />
      ) : (
        <ul className="mt-3 grid gap-3 lg:grid-cols-2">
          {votes.map((v) => (
            <li key={v.questionId} className="rounded-2xl bg-card p-4 ring-1 ring-border">
              <div className="flex items-center gap-1.5">
                <Pill tone="marigold">
                  <ThumbsDown />
                  1
                </Pill>
                <span className="ml-auto font-mono text-[12px] text-muted-foreground">{v.questionId}</span>
              </div>
              {v.question && <MathText text={v.question.stem} className="mt-3 line-clamp-2 font-paper text-[15px]" />}
              {v.question && <MathText text={v.question.explanation} as="div" className="mt-2 line-clamp-3 text-[13.5px] text-muted-foreground" />}
              <Button asChild size="lg" variant="outline" className="mt-3 rounded-xl">
                <ForwardLink href={`/cms/questions/${v.questionId}`}>{c.rewrite}</ForwardLink>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
