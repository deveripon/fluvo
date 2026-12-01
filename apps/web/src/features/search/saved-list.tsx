"use client";

import { useEffect, useMemo, useState } from "react";
import { Loader2, NotebookPen, Play, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ForwardLink } from "@/components/shared/nav-link";
import { questionsByIds } from "@/features/question/actions";
import type { Question } from "@plusmcq/contracts";
import { EmptyState } from "@/components/shared/empty-state";
import { MathText } from "@/components/shared/math-text";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useProgress } from "@/stores/progress-store";
import { QuestionMeta } from "@/features/question/question-meta";
import { NoteSheet } from "@/features/question/note-sheet";
import { searchCopy } from "./copy";
import { QuestionSheet } from "./question-sheet";

/** SRC-02 and SRC-03: saved questions with personal notes. */
export function SavedList() {
  const c = useCopy(searchCopy);
  const { fmt } = usePrefs();
  const bookmarks = useProgress((s) => s.bookmarks);
  const toggle = useProgress((s) => s.toggleBookmark);
  const ids = useMemo(() => Object.keys(bookmarks).sort().join(","), [bookmarks]);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  useEffect(() => {
    let live = true;
    void questionsByIds(ids ? ids.split(",") : []).then((qs) => live && setQuestions(qs));
    return () => {
      live = false;
    };
  }, [ids]);
  const byId = useMemo(() => new Map((questions ?? []).map((q) => [q.id, q])), [questions]);
  const [open, setOpen] = useState<Question | undefined>();
  const [noteFor, setNoteFor] = useState<string | null>(null);
  const rows = Object.entries(bookmarks)
    .map(([id, b]) => ({ id, b, q: byId.get(id) }))
    .filter((r) => r.q)
    .sort((a, b) => b.b.savedAt.localeCompare(a.b.savedAt));

  if (!questions)
    return (
      <p className="flex items-center gap-2 py-8 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" />
        {c.searching}
      </p>
    );
  if (!rows.length) return <EmptyState art="bookmark" title={c.noSaved} body={c.noSavedBody} />;
  return (
    <>
      {/* SRC-02: the saved list as a practice set. */}
      <Button asChild size="xl" className="mb-4 w-full">
        <ForwardLink href={`/practice/set?ids=${rows.map((r) => r.id).slice(0, 50).join(",")}&title=${encodeURIComponent(c.savedSet)}&back=/me/saved`}>
          <Play />
          {c.practiseSaved}
        </ForwardLink>
      </Button>
      <ul className="space-y-2.5">
        {rows.map(({ id, b, q }) => (
          <li key={id} className="rounded-2xl bg-card ring-1 ring-border">
            <button type="button" onClick={() => setOpen(q)} className="w-full p-4 pb-2 text-left">
              <QuestionMeta question={q!} />
              <MathText text={q!.stem} className="mt-2 line-clamp-2 font-paper text-[16px] leading-relaxed" />
            </button>
            {b.note && (
              <p className="mx-4 mb-2 rounded-xl bg-marigold-soft px-3 py-2 font-paper text-[14.5px] text-marigold-ink">{b.note}</p>
            )}
            <div className="flex items-center gap-1 px-2 pb-2">
              <span className="num flex-1 px-2 text-[12px] text-muted-foreground" suppressHydrationWarning>
                {fill(c.savedOn, { d: fmt.date(b.savedAt) })}
              </span>
              <button type="button" onClick={() => setNoteFor(id)} className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium hover:bg-muted">
                <NotebookPen className="size-4" />
                {c.editNote}
              </button>
              <button type="button" onClick={() => toggle(id)} className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium text-destructive hover:bg-coral-soft">
                <Trash2 className="size-4" />
                {c.remove}
              </button>
            </div>
          </li>
        ))}
      </ul>
      <QuestionSheet question={open} open={Boolean(open)} onOpenChange={(o) => !o && setOpen(undefined)} />
      {noteFor && <NoteSheet questionId={noteFor} open onOpenChange={(o) => !o && setNoteFor(null)} />}
    </>
  );
}
