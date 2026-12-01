"use client";

import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { ChevronDown, ChevronUp, EyeOff, UserPlus } from "lucide-react";
import type { League, LeagueMember } from "@plusmcq/contracts";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Segmented } from "@/components/shared/segmented";
import { Countdown } from "@/components/shared/countdown";
import { UserAvatar } from "@/components/media/user-avatar";
import { Emoji3D } from "@/components/media/emoji-3d";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useAccount } from "@/stores/account-store";
import { useProgress } from "@/stores/progress-store";
import { useMyControls } from "@/stores/parent-controls";
import { friendCodeOf, peerByCode, PEERS, schoolById } from "@/data/people";
import { hashString } from "@/lib/random";
import { LEAGUE_TIERS } from "@/data/game";
import { cn } from "@/lib/utils";
import { boardCopy } from "./copy";

type Scope = "league" | "class" | "district" | "school" | "friends";
type Board = { you: number; of: number; members: LeagueMember[] };

/** LGE-01…06: weekly league of 30, national/district/school/friends boards, opt-out and top three. */
export function LeaderboardView({ league, boards, top3 }: { league: League; boards: Record<Exclude<Scope, "league">, Board>; top3: LeagueMember[] }) {
  const c = useCopy(boardCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [scope, setScope] = useState<Scope>("league");
  // PAR-07: a parent can keep the child's name off public boards; the child can't switch it back on.
  const parentOff = useMyControls()?.publicLeaderboards === false;
  const consentPending = useAccount((s) => s.consent === "pending");
  const visible = useAccount((s) => s.privacy.showOnLeaderboards) && !parentOff && !consentPending;
  const setPrivacy = useAccount((s) => s.setPrivacy);
  const xpWeek = useProgress((s) => s.xpWeek);
  const tierIndex = LEAGUE_TIERS.findIndex((t) => t.id === league.tier);
  const tier = LEAGUE_TIERS[tierIndex];
  const friends = useAccount((s) => s.friends);
  const me = useAccount((s) => s.profile);
  const friendBoard = useFriendBoard(boards.friends, friends, xpWeek);
  const base = scope === "league" ? league.members : scope === "friends" ? friendBoard.members : boards[scope].members;
  const members = base.map((m) => (m.isYou ? { ...m, xp: xpWeek } : m));
  const rankLine = scope === "friends" ? friendBoard : scope === "league" ? undefined : boards[scope];

  return (
    <>
      <Segmented
        className="mb-5"
        value={scope}
        onChange={setScope}
        options={[
          { value: "league", label: c.league },
          { value: "class", label: c.class },
          { value: "district", label: c.district },
          { value: "school", label: c.school },
          { value: "friends", label: c.friends },
        ]}
      />

      {scope === "league" ? (
        <section className="mb-5 rounded-3xl p-5 text-white" style={{ background: `color-mix(in srgb, ${tier.color} 60%, #0e1c17)` }}>
          <div className="flex items-center gap-4">
            <Emoji3D name="trophy" size={60} />
            <div className="min-w-0 flex-1">
              <p className="text-[1.35rem] font-semibold">{fill(c.leagueName, { name: bi(tier.name) })}</p>
              <p className="text-[13.5px] opacity-90">{fill(c.leagueSub, { p: fmt.num(league.promote), r: fmt.num(league.relegate) })}</p>
            </div>
          </div>
          <ol className="no-scrollbar mt-4 flex gap-1.5 overflow-x-auto" aria-label={c.rivers}>
            {LEAGUE_TIERS.map((t, i) => (
              <li key={t.id} className={cn("shrink-0 rounded-full px-2.5 py-1 text-[12px] font-medium", i === tierIndex ? "bg-white text-[#0e1c17]" : i < tierIndex ? "bg-white/15" : "bg-black/25 text-white/80")}>
                {bi(t.name)}
              </li>
            ))}
          </ol>
          <p className="num mt-4 flex items-center justify-between border-t border-white/25 pt-3 text-sm">
            <span className="opacity-90">{c.endsIn}</span>
            <Countdown to={league.weekEndsAt} className="font-semibold" />
          </p>
        </section>
      ) : (
        rankLine && <p className="num mb-4 text-[15px] font-medium">{fill(c.yourRank, { r: fmt.ordinal(rankLine.you), n: fmt.num(rankLine.of) })}</p>
      )}

      {scope === "friends" && <AddFriend ownCode={friendCodeOf(me.avatarSeed)} />}

      {!visible && (
        <div className="mb-4 flex gap-3 rounded-2xl bg-muted p-4 text-[14px]">
          <EyeOff className="mt-0.5 size-4 shrink-0" aria-hidden />
          <p>{c.hidden}</p>
        </div>
      )}

      {scope === "friends" && members.length <= 1 && <p className="mb-3 text-[14px] text-muted-foreground">{c.noFriends}</p>}

      <ol className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
        {members.map((m, i) => {
          const promoteZone = scope === "league" && m.rank <= league.promote;
          const relegateZone = scope === "league" && m.rank > members.length - league.relegate;
          const showDividerUp = scope === "league" && m.rank === 1;
          const zoneEnd = scope === "league" && m.rank === league.promote + 1;
          const showDividerDown = scope === "league" && m.rank === members.length - league.relegate + 1;
          const school = m.schoolId ? schoolById.get(m.schoolId) : undefined;
          return (
            <li key={`${m.studentId}-${i}`}>
              {showDividerUp && <ZoneLabel tone="up" label={c.promote} />}
              {showDividerDown && <ZoneLabel tone="down" label={c.relegate} />}
              <motion.div layout className={cn("flex items-center gap-3 border-t px-3.5 py-2.5", zoneEnd && "border-t-2 border-dashed border-primary/40", m.isYou && "bg-brand-soft")}>
                <span className={cn("num w-7 text-center text-[15px] font-semibold", promoteZone && "text-primary", relegateZone && "text-coral")}>{fmt.num(m.rank)}</span>
                <UserAvatar seed={m.avatarSeed} name={m.displayName} size="md" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {m.isYou && !visible ? `${m.displayName} (${c.you})` : m.displayName}
                    {m.isYou && visible && <span className="ml-1 text-[12px] text-primary">({c.you})</span>}
                  </span>
                  {school && <span className="block truncate text-[12.5px] text-muted-foreground">{bi(school.name)}</span>}
                </span>
                <span className="num text-right">
                  <span className="block font-semibold">{fmt.num(m.xp)}</span>
                  <span className="block text-[11px] text-muted-foreground">{c.xp}</span>
                </span>
              </motion.div>
            </li>
          );
        })}
      </ol>

      <label className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-card p-4 ring-1 ring-border">
        <span className="text-[15px] font-medium">{c.hideMe}</span>
        <Switch checked={visible} disabled={parentOff || consentPending} onCheckedChange={(v) => setPrivacy({ showOnLeaderboards: v })} />
      </label>
      {parentOff && <p className="mt-2 px-1 text-[13px] text-muted-foreground">{c.parentHidden}</p>}

      <section className="mt-8">
        <h2 className="text-[1.08rem] font-semibold">{c.top3}</h2>
        <p className="mb-4 text-sm text-muted-foreground">{c.top3Sub}</p>
        <div className="grid grid-cols-3 items-end gap-2">
          {[top3[1], top3[0], top3[2]].map((m, i) => {
            const place = i === 1 ? 1 : i === 0 ? 2 : 3;
            return (
              <div key={m.studentId} className="flex flex-col items-center text-center">
                <UserAvatar seed={m.avatarSeed} name={m.displayName} size={place === 1 ? "xl" : "lg"} />
                <p className="mt-1.5 truncate text-[14px] font-semibold">{m.displayName}</p>
                <p className="num text-[12px] text-muted-foreground">{fmt.num(m.xp)} XP</p>
                <div className={cn("mt-2 grid w-full place-items-center rounded-t-2xl", place === 1 ? "h-24 bg-marigold-soft" : place === 2 ? "h-16 bg-muted" : "h-12 bg-coral-soft/70")}>
                  <Emoji3D name={place === 1 ? "1st-place-medal" : place === 2 ? "2nd-place-medal" : "3rd-place-medal"} size={36} />
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}

/**
 * LGE-04: friends added by code join the friends board. Until the backend keeps the weekly totals,
 * a friend's XP this week is drawn from their seed so the board stays the same across visits.
 */
function useFriendBoard(server: Board, added: { code: string; name: string; seed: string }[], xpWeek: number): Board {
  const known = new Set(server.members.map((m) => m.avatarSeed));
  const extra: LeagueMember[] = added
    .filter((f) => !known.has(f.seed))
    .map((f) => {
      const peer = PEERS.find((p) => p.seed === f.seed);
      return { studentId: `stu-${f.seed}`, displayName: f.name, avatarSeed: f.seed, xp: 180 + (hashString(f.seed) % 1400), rank: 0, schoolId: peer?.school, trend: "same" as const };
    });
  const you = server.members.find((m) => m.isYou);
  const meRow = you ?? ({ studentId: "you", displayName: "", avatarSeed: "", xp: xpWeek, rank: 0, isYou: true, trend: "same" } as LeagueMember);
  const list = [...server.members.filter((m) => !m.isYou), ...extra, { ...meRow, xp: xpWeek }].sort((a, b) => b.xp - a.xp).map((m, i) => ({ ...m, rank: i + 1 }));
  return { you: list.findIndex((m) => m.isYou) + 1, of: list.length, members: list };
}

function AddFriend({ ownCode }: { ownCode: string }) {
  const c = useCopy(boardCopy);
  const friends = useAccount((s) => s.friends);
  const addFriend = useAccount((s) => s.addFriend);
  const [code, setCode] = useState("");
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = code.replace(/[^a-z0-9]/gi, "").toUpperCase();
    if (!clean) return;
    if (clean === ownCode) return toast.error(c.friendSelf);
    const peer = peerByCode(clean);
    if (!peer) return toast.error(c.friendBad);
    if (friends.some((f) => f.seed === peer.seed)) return toast(fill(c.friendAlready, { name: peer.name }));
    addFriend({ code: clean, name: peer.name, seed: peer.seed });
    toast.success(fill(c.friendAdded, { name: peer.name }));
    setCode("");
  };
  return (
    <form onSubmit={submit} className="mb-4 rounded-2xl bg-card p-4 ring-1 ring-border">
      <p className="flex items-center gap-2 text-[15px] font-semibold">
        <UserPlus className="size-4" aria-hidden />
        {c.addFriend}
      </p>
      <p className="mt-0.5 text-[13px] text-muted-foreground">{fill(c.addFriendHint, { code: ownCode })}</p>
      <div className="mt-3 flex gap-2">
        <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="TAHSIN2" aria-label={c.friendCode} autoCapitalize="characters" autoComplete="off" className="num h-11 flex-1 uppercase" maxLength={16} />
        <Button type="submit" className="h-11 px-5" disabled={!code.trim()}>
          {c.add}
        </Button>
      </div>
    </form>
  );
}

function ZoneLabel({ tone, label }: { tone: "up" | "down"; label: string }) {
  return (
    <div className={cn("flex items-center gap-1.5 border-t px-3.5 py-1.5 text-[12px] font-medium", tone === "up" ? "bg-brand-soft/60 text-brand-ink" : "bg-coral-soft/60 text-coral-ink")}>
      {tone === "up" ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
      {label}
    </div>
  );
}
