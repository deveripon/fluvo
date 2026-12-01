"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, LogOut, MessageCircle, Send, X } from "lucide-react";
import { useRouter } from "next/navigation";
import type { Guardian, PlanPrice, Student } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { UserAvatar } from "@/components/media/user-avatar";
import { Segmented } from "@/components/shared/segmented";
import { Section } from "@/components/shared/section";
import { ListGroup, ListRow } from "@/components/shared/list";
import { ForwardLink } from "@/components/shared/nav-link";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { cn } from "@/lib/utils";
import { useAccount } from "@/stores/account-store";
import { CHILD_WEEKS, REPORT_HISTORY } from "@/data/parent";
import { controlsFor, useParentControls, type ParentControls } from "@/stores/parent-controls";
import { parentCopy } from "./copy";

/** PAR-03: the weekly SMS or WhatsApp report. */
export function ParentReports({ kids, guardian }: { kids: Student[]; guardian: Guardian }) {
  const c = useCopy(parentCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [channel, setChannel] = useState<"whatsapp" | "sms" | "none">(guardian.reportChannel);
  const lines = kids.map((k) => {
    const w = CHILD_WEEKS[k.id];
    return bi({
      bn: `${k.displayName}: ${fmt.num(w.questions)}টি প্রশ্ন, নির্ভুলতা ${fmt.pct(w.accuracy)}, ${fmt.num(w.activeDays.filter(Boolean).length)} দিন অনুশীলন। ${bi(w.weak[0] ?? { bn: "", en: "" })}`,
      en: `${k.displayName}: ${fmt.num(w.questions)} questions, ${fmt.pct(w.accuracy)} accuracy, practised ${fmt.num(w.activeDays.filter(Boolean).length)} days. ${bi(w.weak[0] ?? { bn: "", en: "" })}`,
    });
  });
  return (
    <>
      <p className="mb-2 text-sm font-medium">{c.channel}</p>
      <Segmented value={channel} onChange={(v) => { setChannel(v); toast(c.saved, { duration: 1200 }); }} options={[{ value: "whatsapp", label: c.whatsapp }, { value: "sms", label: c.sms }, { value: "none", label: c.none }]} />
      <Section title={c.preview}>
        <div className={cn("rounded-3xl p-4", channel === "whatsapp" ? "bg-[#e7f3e1] dark:bg-[#16261c]" : "bg-muted")}>
          <div className="max-w-[92%] rounded-2xl rounded-tl-md bg-card p-3.5 text-[14.5px] leading-relaxed shadow-sm">
            <p className="font-semibold">PLUS-MCQ</p>
            {lines.map((l) => (
              <p key={l} className="mt-1.5">{l}</p>
            ))}
            <p className="mt-1.5 text-primary">plusmcq.com/r/w42</p>
          </div>
        </div>
        <Button size="xl" variant="secondary" className="mt-3 w-full" disabled={channel === "none"} onClick={() => toast.success(c.sent)}>
          {channel === "whatsapp" ? <MessageCircle /> : <Send />}
          {c.sendNow}
        </Button>
      </Section>
      <Section title={c.history}>
        <ul className="divide-y rounded-2xl bg-card ring-1 ring-border">
          {REPORT_HISTORY.map((r) => (
            <li key={r.weekOf} className="flex items-center gap-3 px-4 py-3">
              <span className={cn("grid size-8 place-items-center rounded-full", r.delivered ? "bg-brand-soft text-primary" : "bg-marigold-soft text-marigold-ink")}>{r.delivered ? <Check className="size-4" /> : <X className="size-4" />}</span>
              <span className="flex-1">
                <span className="num block font-medium">{fmt.date(r.weekOf, { day: "numeric", month: "long" })}</span>
                <span className="block text-[12.5px] text-muted-foreground">
                  {r.channel === "whatsapp" ? c.whatsapp : c.sms} · {r.delivered ? c.delivered : c.failed}
                </span>
              </span>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}

/** PAR-06: a guardian pays for a child or the whole family. */
export function ParentPay({ kids, prices, family }: { kids: Student[]; prices: PlanPrice[]; family: PlanPrice }) {
  const c = useCopy(parentCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [child, setChild] = useState(kids[1]?.id ?? kids[0].id);
  const [months, setMonths] = useState(3);
  const price = prices.find((p) => p.months === months)!;
  return (
    <>
      <p className="mb-2 text-sm font-medium">{c.forChild}</p>
      <div className="grid grid-cols-2 gap-2">
        {kids.map((k) => (
          <button key={k.id} type="button" aria-pressed={child === k.id} onClick={() => setChild(k.id)} className={cn("flex items-center gap-3 rounded-2xl p-3 ring-1", child === k.id ? "bg-brand-soft ring-2 ring-primary" : "bg-card ring-border")}>
            <UserAvatar seed={k.avatarSeed} name={k.displayName} size="md" />
            <span className="text-left">
              <span className="block font-semibold">{k.displayName}</span>
              <span className="block text-[12px] text-muted-foreground">{CHILD_WEEKS[k.id].plan.paidBy === "none" ? c.planFree : "Plus"}</span>
            </span>
          </button>
        ))}
      </div>
      <ul className="mt-5 grid gap-2 sm:grid-cols-3">
        {prices.filter((p) => p.months <= 12).map((p) => (
          <li key={p.months}>
            <button type="button" aria-pressed={months === p.months} onClick={() => setMonths(p.months)} className={cn("flex w-full items-baseline justify-between rounded-2xl p-4 ring-1", months === p.months ? "bg-brand-soft ring-2 ring-primary" : "bg-card ring-border")}>
              <span className="font-semibold">{bi(p.label)}</span>
              <span className="num text-lg font-semibold">{fmt.taka(p.price)}</span>
            </button>
          </li>
        ))}
      </ul>
      <Button asChild size="xl" className="mt-4 w-full">
        <ForwardLink href={`/checkout?plan=plus&months=${months}`}>{fill(c.choose, { p: fmt.taka(price.price) })}</ForwardLink>
      </Button>
      <div className="mt-6 rounded-3xl bg-card p-5 ring-1 ring-border">
        <p className="font-semibold">{c.family}</p>
        <p className="num text-[14px] text-muted-foreground">{fill(c.familySub, { p: fmt.taka(family.price) })}</p>
        <Button asChild size="xl" variant="secondary" className="mt-3 w-full">
          <ForwardLink href="/checkout?plan=family&months=12">{fill(c.choose, { p: fmt.taka(family.price) })}</ForwardLink>
        </Button>
      </div>
    </>
  );
}

/** PAR-07: controls a child can't change; they take effect in that child's app. */
export function ParentSettings({ guardian, kids }: { guardian: Guardian; kids: Student[] }) {
  const c = useCopy(parentCopy);
  const { fmt } = usePrefs();
  const [childId, setChildId] = useState(kids[0]?.id ?? "");
  const byChild = useParentControls((s) => s.byChild);
  const setFor = useParentControls((s) => s.setFor);
  const ctl = controlsFor(byChild, childId);
  const [limit, setLimit] = useState<number | null>(null);
  const router = useRouter();
  const signOut = useAccount((s) => s.signOut);
  const set = (patch: Partial<ParentControls>) => {
    setFor(childId, patch);
    toast(c.saved, { duration: 1200 });
  };
  const child = kids.find((k) => k.id === childId);
  return (
    <div className="space-y-6">
      {kids.length > 1 && <Segmented value={childId} onChange={(v) => { setChildId(v); setLimit(null); }} options={kids.map((k) => ({ value: k.id, label: k.displayName }))} />}
      {child && <p className="-mt-3 text-[13.5px] text-muted-foreground">{fill(c.controlsFor, { name: child.displayName })}</p>}
      <ListGroup>
        <div className="px-4 py-3.5">
          <div className="flex items-baseline justify-between">
            <p className="text-[15px]">{c.dailyLimit}</p>
            <span className="num text-sm font-semibold">{fmt.duration((limit ?? ctl.dailyLimitMinutes) * 60)}</span>
          </div>
          <p className="text-[13px] text-muted-foreground">{c.dailyLimitSub}</p>
          <Slider className="mt-4" value={[limit ?? ctl.dailyLimitMinutes]} min={30} max={240} step={15} onValueChange={([v]) => setLimit(v)} onValueCommit={([v]) => { set({ dailyLimitMinutes: v }); setLimit(null); }} aria-label={c.dailyLimit} />
        </div>
        <ListRow title={c.bedtime} subtitle={fill(c.bedtimeSub, { from: ctl.bedtime.from, to: ctl.bedtime.to })} trailing={<Switch checked={ctl.bedtimeOn} onCheckedChange={(v) => set({ bedtimeOn: v })} aria-label={c.bedtime} />} />
        <ListRow title={c.battles} trailing={<Switch checked={ctl.battles} onCheckedChange={(v) => set({ battles: v })} aria-label={c.battles} />} />
        <ListRow title={c.boards} trailing={<Switch checked={ctl.publicLeaderboards} onCheckedChange={(v) => set({ publicLeaderboards: v })} aria-label={c.boards} />} />
        <ListRow title={c.tutor} trailing={<Switch checked={ctl.aiTutor} onCheckedChange={(v) => set({ aiTutor: v })} aria-label={c.tutor} />} />
        <ListRow title={c.photo} trailing={<Switch checked={ctl.photoDoubt} onCheckedChange={(v) => set({ photoDoubt: v })} aria-label={c.photo} />} />
      </ListGroup>
      <ListGroup title={c.consent}>
        <ListRow title={<span suppressHydrationWarning>{fill(c.consentGiven, { d: fmt.date(guardian.consentAt, { day: "numeric", month: "long", year: "numeric" }) })}</span>} />
        <AlertDialog>
          <AlertDialogTrigger className="flex min-h-14 w-full items-center px-4 text-left text-[15px] text-destructive hover:bg-muted/60">{c.withdraw}</AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>{c.withdraw}</AlertDialogTitle>
              <AlertDialogDescription>{c.withdrawBody}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>{c.cancel}</AlertDialogCancel>
              <AlertDialogAction className="bg-destructive text-white hover:bg-destructive/90" onClick={() => toast(c.saved)}>
                {c.withdraw}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </ListGroup>
      <Button
        variant="destructive"
        size="xl"
        className="w-full"
        onClick={() => {
          signOut();
          router.push("/login");
        }}
      >
        <LogOut />
        {c.signOut}
      </Button>
    </div>
  );
}
