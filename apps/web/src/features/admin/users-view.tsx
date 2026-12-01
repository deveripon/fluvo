"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CalendarPlus, Eye, KeyRound, Search } from "lucide-react";
import type { AdminUser, ClassLevel } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { UserAvatar } from "@/components/media/user-avatar";
import { BrandLogo } from "@/components/media/brand-logo";
import { MasterDetail, MasterRow } from "@/components/shared/master-detail";
import { Pill } from "@/components/shared/pill";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { classLabel } from "@/lib/labels";
import { PAYMENT_METHODS, PAYMENTS } from "@/data/billing";
import { adminCopy } from "./copy";

const PLAN_LABEL: Record<NonNullable<AdminUser["plan"]>, "planPlus" | "planFree" | "planInstitution"> = { plus: "planPlus", free: "planFree", institution: "planInstitution" };

/** ADM-01: find anyone by phone, name or ID; every sensitive look is logged. */
export function UsersView({ users }: { users: AdminUser[] }) {
  const c = useCopy(adminCopy);
  const [q, setQ] = useState("");
  const [selected, setSelected] = useState<string | null>(users[0]?.id ?? null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const shown = useMemo(() => {
    const needle = q.replace(/[\s-]/g, "").toLowerCase();
    return users.filter((u) => !needle || `${u.name}${u.id}${u.phone}`.replace(/[\s-]/g, "").toLowerCase().includes(needle));
  }, [users, q]);
  const user = users.find((u) => u.id === selected) ?? null;

  return (
    <>
      <label className="mb-4 flex h-12 items-center gap-2 rounded-xl bg-card px-3 ring-1 ring-border focus-within:ring-2 focus-within:ring-primary lg:max-w-md">
        <Search className="size-4 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="01XXX-XX XX XX" inputMode="search" className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none" aria-label={c.search} />
      </label>
      <MasterDetail
        title={user?.name ?? ""}
        sheetOpen={sheetOpen}
        onSheetOpenChange={setSheetOpen}
        detail={user && <UserDetail key={user.id} user={user} />}
        list={
          shown.length ? (
            <ul className="divide-y">
              {shown.map((u) => (
                <li key={u.id}>
                  <MasterRow
                    active={u.id === selected}
                    onClick={() => {
                      setSelected(u.id);
                      setSheetOpen(true);
                    }}
                    className="flex items-center gap-3"
                  >
                    <UserAvatar seed={u.seed} name={u.name} size="md" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{u.name}</span>
                      <span className="block truncate font-mono text-[12px] text-muted-foreground">{u.id}</span>
                    </span>
                    <RolePill role={u.role} />
                  </MasterRow>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-10 text-center text-muted-foreground">{c.noUsers}</p>
          )
        }
      />
    </>
  );
}

/** Hides every digit but the last four, keeping the spacing people recognise. */
function maskPhone(phone: string) {
  let keep = 4;
  return [...phone].reverse().map((ch) => (/\d/.test(ch) ? (keep-- > 0 ? ch : "•") : ch)).reverse().join("");
}

function RolePill({ role }: { role: AdminUser["role"] }) {
  const c = useCopy(adminCopy);
  return <Pill tone={role === "student" ? "brand" : role === "guardian" ? "lagoon" : "marigold"}>{c[role]}</Pill>;
}

function UserDetail({ user }: { user: AdminUser }) {
  const c = useCopy(adminCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [showPhone, setShowPhone] = useState(false);
  const [note, setNote] = useState("");
  const activity = user.activity;
  const payments = user.role === "guardian" || user.id === "stu-nusrat" ? PAYMENTS : [];
  const masked = maskPhone(user.phone);

  const act = (msg: string) => {
    toast.success(msg);
    setNote("");
  };

  return (
    <div>
      <div className="flex items-center gap-4">
        <UserAvatar seed={user.seed} name={user.name} size="xl" />
        <div className="min-w-0">
          <h2 className="text-xl font-semibold">{user.name}</h2>
          <p className="flex flex-wrap items-center gap-1.5 text-[13px] text-muted-foreground">
            <RolePill role={user.role} />
            {user.classLevel && <span>{bi(classLabel(user.classLevel as ClassLevel))}</span>}
            {user.flags.map((f) => (
              <Pill key={f} tone="coral">
                {c[f]}
              </Pill>
            ))}
          </p>
        </div>
      </div>

      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 rounded-2xl bg-muted/50 p-4 text-[14px] sm:grid-cols-4">
        <div className="col-span-2">
          <dt className="text-[12px] text-muted-foreground">{c.phone}</dt>
          <dd className="flex items-center gap-2 font-mono">
            {showPhone ? user.phone : masked}
            {!showPhone && (
              <button
                type="button"
                onClick={() => {
                  setShowPhone(true);
                  toast(c.piiLogged);
                }}
                className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-sans text-[12.5px] font-medium text-primary hover:bg-brand-soft"
              >
                <Eye className="size-3.5" />
                {c.pii}
              </button>
            )}
          </dd>
        </div>
        <div>
          <dt className="text-[12px] text-muted-foreground">{c.plan}</dt>
          <dd className="font-medium">{user.plan ? c[PLAN_LABEL[user.plan]] : "—"}</dd>
        </div>
        <div>
          <dt className="text-[12px] text-muted-foreground">{c.joined}</dt>
          <dd className="num" suppressHydrationWarning>
            {fmt.date(user.joined, { day: "numeric", month: "short", year: "numeric" })}
          </dd>
        </div>
        <div className="col-span-2 sm:col-span-4">
          <dt className="text-[12px] text-muted-foreground">{c.last}</dt>
          <dd className="num" suppressHydrationWarning>
            {fmt.relative(user.lastActive)}
          </dd>
        </div>
      </dl>

      {payments.length > 0 && (
        <section className="mt-5">
          <h3 className="mb-2 text-sm font-semibold">{c.payments}</h3>
          <ul className="divide-y rounded-2xl ring-1 ring-border">
            {payments.map((p) => {
              const m = PAYMENT_METHODS.find((x) => x.id === p.method)!;
              return (
                <li key={p.id} className="flex items-center gap-3 px-3 py-2.5 text-[14px]">
                  <BrandLogo src={m.logo} name={bi(m.name)} className="h-7 w-12" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-[12.5px]">{p.trxId}</span>
                    <span className="num block text-[12px] text-muted-foreground" suppressHydrationWarning>
                      {fmt.date(p.paidAt, { day: "numeric", month: "short" })}
                    </span>
                  </span>
                  <span className="num font-medium">{fmt.taka(p.amount)}</span>
                  <Pill tone={p.status === "paid" ? "brand" : "neutral"}>{p.status === "paid" ? c.paid : c.refundedLabel}</Pill>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      <section className="mt-5">
        <h3 className="mb-2 text-sm font-semibold">{c.activity}</h3>
        {activity.length ? (
          <ol className="relative space-y-3 border-l-2 border-border pl-4">
            {activity.map((a, i) => (
              <li key={i} className="text-[14px]">
                <span className="absolute -left-[5px] mt-1.5 size-2 rounded-full bg-primary" />
                {bi(a.text)}
                <span className="num block text-[12px] text-muted-foreground" suppressHydrationWarning>
                  {fmt.relative(a.at)}
                </span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-[14px] text-muted-foreground">{c.noActivity}</p>
        )}
      </section>

      <section className="mt-6 rounded-2xl bg-surface-2 p-4 ring-1 ring-border">
        <h3 className="text-sm font-semibold">{c.actions}</h3>
        <label className="mt-2 block">
          <span className="text-[12.5px] text-muted-foreground">{c.note}</span>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} placeholder={c.notePlaceholder} className="mt-1 bg-card" />
        </label>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="secondary" className="rounded-xl" disabled={!note.trim() || user.role === "guardian"} onClick={() => act(c.extended)}>
            <CalendarPlus />
            {c.extend}
          </Button>
          <Button variant="secondary" className="rounded-xl" disabled={!note.trim()} onClick={() => act(c.resetDone)}>
            <KeyRound />
            {c.reset}
          </Button>
        </div>
      </section>
    </div>
  );
}
