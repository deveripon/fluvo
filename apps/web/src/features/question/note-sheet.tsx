"use client";

import { useState } from "react";
import { toast } from "sonner";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useCopy } from "@/i18n/use-copy";
import { useProgress } from "@/stores/progress-store";
import { questionCopy } from "./copy";

/** A private note on a question (SRC-03). Saving a note also bookmarks the question. */
export function NoteSheet({ questionId, open, onOpenChange }: { questionId: string; open: boolean; onOpenChange: (open: boolean) => void }) {
  const c = useCopy(questionCopy);
  const existing = useProgress((s) => s.bookmarks[questionId]?.note ?? "");
  const setNote = useProgress((s) => s.setNote);
  const [draft, setDraft] = useState(existing);
  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={(o) => {
        if (o) setDraft(existing);
        onOpenChange(o);
      }}
      title={c.note}
      footer={
        <Button
          size="xl"
          className="w-full"
          onClick={() => {
            setNote(questionId, draft);
            onOpenChange(false);
            toast.success(c.noteSaved);
          }}
        >
          {c.save}
        </Button>
      }
    >
      <Textarea autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={c.notePlaceholder} className="min-h-32 font-paper text-[16px] leading-relaxed" maxLength={600} />
    </ResponsiveSheet>
  );
}
