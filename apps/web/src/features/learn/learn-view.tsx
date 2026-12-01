"use client";

import { useWeakHref } from "@/features/today/use-weak-href";
import { useLiveCoverage } from "./use-live-chapters";
import { toast } from "sonner";
import { Search, ScrollText, Target, Puzzle } from "lucide-react";
import type { QuestionTag, Subject } from "@plusmcq/contracts";
import { BookCover } from "@/components/media/book-cover";
import { Meter } from "@/components/shared/progress-ring";
import { ForwardLink } from "@/components/shared/nav-link";
import { Section } from "@/components/shared/section";
import { Segmented } from "@/components/shared/segmented";
import { IconTile, ListGroup, ListRow } from "@/components/shared/list";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { VERSION_LABEL } from "@/lib/labels";
import { useAccount } from "@/stores/account-store";
import { questionCopy } from "@/features/question/copy";
import { learnCopy } from "./copy";
import { useVersionedHref } from "./use-version";
import { Emoji3D } from "@/components/media/emoji-3d";

const TYPE_ART: Record<QuestionTag, string> = { conceptual: "light-bulb", formula: "triangular-ruler", memory: "brain", tricky: "face-with-monocle" };

/** SYL-01, SYL-05: the class → subject → chapter → topic tree, filtered to the student's group. */
export function LearnView({ subjects, progress: server, typeAccuracy }: { subjects: Subject[]; progress: Record<string, { coverage: number; answered: number }>; typeAccuracy: { tag: QuestionTag; accuracy: number }[] }) {
  const progress = useLiveCoverage(subjects.map((s) => s.id), server);
  // SYL-05: the 4th subject is listed last and marked.
  const optional = useAccount((s) => s.profile.optionalSubjectId);
  const ordered = optional ? [...subjects.filter((s) => s.id !== optional), ...subjects.filter((s) => s.id === optional)] : subjects;
  const c = useCopy(learnCopy);
  const qc = useCopy(questionCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const version = useAccount((s) => s.profile.version);
  const setProfile = useAccount((s) => s.setProfile);
  const vhref = useVersionedHref();
  const weakHref = useWeakHref();

  return (
    <>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{c.version}</p>
        <Segmented
          size="sm"
          className="w-full sm:w-auto"
          value={version}
          onChange={(v) => {
            setProfile({ version: v });
            toast.success(fill(c.versionChanged, { v: bi(VERSION_LABEL[v]) }));
          }}
          options={[
            { value: "bn", label: bi(VERSION_LABEL.bn) },
            { value: "en", label: bi(VERSION_LABEL.en) },
          ]}
        />
      </div>

      <Section title={c.subjects}>
        <ul className="grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4 lg:grid-cols-6">
          {ordered.map((s, i) => {
            const p = progress[s.id];
            return (
              <li key={s.id}>
                <ForwardLink href={`/learn/${s.slug}`} className="group block">
                  <BookCover subject={s} version={version} alt={bi(s.name)} className="w-full transition-transform duration-300 group-hover:-translate-y-1 group-active:scale-[0.97]" sizes="(max-width: 640px) 30vw, 160px" priority={i < 6} />
                  <p className="mt-2 line-clamp-2 text-[13.5px] leading-snug font-medium">{bi(s.name)}</p>
                  {s.id === optional && <p className="text-[11.5px] font-medium text-primary">{c.fourth}</p>}
                  {p && p.coverage > 0 && (
                    <div className="mt-1.5 flex items-center gap-2">
                      <Meter value={p.coverage} className="h-1 flex-1" />
                      <span className="num text-[11px] text-muted-foreground">{fmt.pct(p.coverage)}</span>
                    </div>
                  )}
                </ForwardLink>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section title={c.byType} description={c.byTypeNote}>
        <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
          {typeAccuracy.map((t) => (
            <li key={t.tag}>
              <ForwardLink href={vhref(`/practice/tag/${t.tag}`)} className="pressable flex items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-border hover:ring-foreground/20">
                <Emoji3D name={TYPE_ART[t.tag]} size={36} />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{qc[t.tag]}</span>
                  <span className="num block text-[12.5px] text-muted-foreground">
                    {c.accuracy} {fmt.pct(t.accuracy)}
                  </span>
                </span>
              </ForwardLink>
            </li>
          ))}
        </ul>
      </Section>

      <Section title={c.more}>
        <ListGroup>
          <ListRow href={vhref("/practice/board")} leading={<IconTile className="bg-lagoon-soft text-lagoon-ink"><ScrollText /></IconTile>} title={c.board} subtitle={c.boardSub} />
          <ListRow href={vhref(weakHref)} leading={<IconTile className="bg-coral-soft text-coral-ink"><Target /></IconTile>} title={c.weak} subtitle={c.weakSub} />
          <ListRow href="/practice/custom" leading={<IconTile className="bg-marigold-soft text-marigold-ink"><Puzzle /></IconTile>} title={c.custom} subtitle={c.customSub} />
          <ListRow href="/search" leading={<IconTile><Search /></IconTile>} title={c.search} subtitle={c.searchSub} />
        </ListGroup>
      </Section>
    </>
  );
}
