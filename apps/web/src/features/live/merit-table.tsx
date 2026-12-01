import type { MeritEntry } from "@plusmcq/contracts";
import type { Formatter } from "@/lib/format";
import { UserAvatar } from "@/components/media/user-avatar";
import { SchoolLogo } from "@/components/media/school-logo";
import { schoolById } from "@/data/people";
import { cn } from "@/lib/utils";
import { Emoji3D } from "@/components/media/emoji-3d";

const MEDAL = ["1st-place-medal", "2nd-place-medal", "3rd-place-medal"];

/** Merit list rows (RES-02, SEO-03). Server-renderable: formatting is passed in. */
export function MeritTable({ entries, you, fmt, pick, labels }: { entries: MeritEntry[]; you?: MeritEntry; fmt: Formatter; pick: (b: { bn: string; en: string } | undefined) => string; labels: { you: string; rank: string; name: string; marks: string; time: string } }) {
  const rows = you && !entries.some((e) => e.rank === you.rank) ? [...entries, you] : entries;
  return (
    <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
      <div className="grid grid-cols-[3rem_minmax(0,1fr)_4.5rem_4rem] gap-2 border-b bg-muted/50 px-3 py-2 text-[12px] font-medium text-muted-foreground sm:grid-cols-[3.5rem_minmax(0,1fr)_5rem_5rem]">
        <span>{labels.rank}</span>
        <span>{labels.name}</span>
        <span className="text-right">{labels.marks}</span>
        <span className="text-right">{labels.time}</span>
      </div>
      <ol>
        {rows.map((e, i) => {
          const school = e.schoolId ? schoolById.get(e.schoolId) : undefined;
          const gap = you && e.isYou && i > 0 && rows[i - 1].rank < e.rank - 1;
          return (
            <li key={`${e.rank}-${e.displayName}`}>
              {gap && <div className="py-1 text-center text-muted-foreground" aria-hidden>⋮</div>}
              <div className={cn("grid grid-cols-[3rem_minmax(0,1fr)_4.5rem_4rem] items-center gap-2 border-t px-3 py-2.5 sm:grid-cols-[3.5rem_minmax(0,1fr)_5rem_5rem]", e.isYou && "bg-brand-soft")}>
                <span className="num font-semibold">
                  {e.rank <= 3 ? <Emoji3D name={MEDAL[e.rank - 1]} size={28} label={fmt.num(e.rank)} /> : fmt.num(e.rank)}
                </span>
                <span className="flex min-w-0 items-center gap-2.5">
                  <UserAvatar seed={e.avatarSeed} name={e.displayName} size="sm" />
                  <span className="min-w-0">
                    <span className="block truncate text-[14.5px] font-medium">
                      {e.displayName}
                      {e.isYou && <span className="ml-1.5 text-[12px] text-primary">({labels.you})</span>}
                    </span>
                    {school && (
                      <span className="flex items-center gap-1.5 truncate text-[12px] text-muted-foreground">
                        <SchoolLogo school={school} alt="" size={16} className="rounded" />
                        <span className="truncate">{pick(school.name)}</span>
                      </span>
                    )}
                  </span>
                </span>
                <span className="num text-right font-semibold">{fmt.num(e.score)}</span>
                <span className="num text-right text-[13px] text-muted-foreground">{fmt.clock(e.timeSec)}</span>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
