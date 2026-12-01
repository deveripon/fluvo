"use client";

import { Hourglass, ShieldCheck } from "lucide-react";
import type { Exam, ExamResult, MeritEntry, Question } from "@plusmcq/contracts";
import { Section } from "@/components/shared/section";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useAccount } from "@/stores/account-store";
import { ResultView } from "@/features/exam/result-view";
import { liveCopy } from "./copy";
import { MeritTable } from "./merit-table";

/** RES-02 and INT-04 around the shared result view. */
export function LiveResult({ exam, questions, saved, merit, published }: { exam: Exam; questions: Question[]; saved?: ExamResult; merit: { entries: MeritEntry[]; you?: MeritEntry; participants: number }; published: boolean }) {
  const c = useCopy(liveCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const showOnBoards = useAccount((s) => s.privacy.showOnLeaderboards);
  return (
    <>
      <ResultView
        exam={exam}
        questions={questions}
        mode="live"
        saved={saved}
        retakeHref={`/exam/${exam.id}`}
        rankSlot={(result) =>
          published && result.rank ? (
            <div className="mt-3 rounded-2xl bg-brand-soft p-4 text-brand-ink">
              <div className="grid grid-cols-3 gap-3 text-center">
                {(
                  [
                    [c.rankNational, result.rank.national],
                    [c.rankDistrict, result.rank.district],
                    [c.rankSchool, result.rank.school],
                  ] as const
                ).map(([label, r]) => (
                  <div key={label}>
                    <p className="num display-tight text-[1.7rem] leading-none font-semibold">#{fmt.num(r)}</p>
                    <p className="mt-1 text-[12.5px] opacity-90">{label}</p>
                  </div>
                ))}
              </div>
              {result.percentile && <p className="num mt-3 border-t border-primary/20 pt-3 text-center text-[14px] font-medium">{fill(c.percentile, { p: fmt.pct(result.percentile, 1) })}</p>}
            </div>
          ) : (
            <div className="mt-3 flex gap-3 rounded-2xl bg-lagoon-soft p-4 text-lagoon-ink">
              <Hourglass className="mt-0.5 size-5 shrink-0" aria-hidden />
              <div>
                <p className="font-semibold">{c.scoring}</p>
                <p className="text-[14px] opacity-90">{c.scoringBody}</p>
                <p className="mt-2 flex items-start gap-1.5 text-[13px] opacity-90">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
                  {c.reviewNote}
                </p>
              </div>
            </div>
          )
        }
      />
      {published && (
        <Section title={c.merit} description={fill(c.meritSub, { n: fmt.num(merit.participants) })}>
          <MeritTable entries={merit.entries.slice(0, 20)} you={merit.you} fmt={fmt} pick={bi} labels={{ you: c.you, rank: c.rank, name: c.name, marks: c.marks, time: c.time }} />
          {!showOnBoards && <p className="mt-2 text-[12.5px] text-muted-foreground">{c.hiddenYou}</p>}
        </Section>
      )}
    </>
  );
}
