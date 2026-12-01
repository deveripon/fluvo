"use client";

import { motion } from "motion/react";
import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Minus } from "lucide-react";
import type { PlanPrice } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/shared/segmented";
import { Section } from "@/components/shared/section";
import { ForwardLink } from "@/components/shared/nav-link";
import { Emoji3D } from "@/components/media/emoji-3d";
import { BrandLogo } from "@/components/media/brand-logo";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { useAccount } from "@/stores/account-store";
import { PLAN_COMPARISON, INSTITUTION_PRICE_PER_STUDENT, TRIAL_DAYS } from "@/data/billing";
import { cn } from "@/lib/utils";
import { commerceCopy } from "./copy";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { buyWithPlay, canUsePlay, inPlayApp, skuFor } from "@/lib/play-billing";

const noop = () => () => {};
const stamp = () => Date.now();

/** PLA-01…06, APB-01, APB-02. */
export function PlansView({ prices, family }: { prices: PlanPrice[]; family: PlanPrice }) {
  const c = useCopy(commerceCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const router = useRouter();
  const startTrial = useAccount((s) => s.startTrial);
  const [who, setWho] = useState<"me" | "family">("me");
  const [months, setMonths] = useState(6);
  const monthly = prices.find((p) => p.months === 1)!.price;
  const chosen = prices.find((p) => p.months === months)!;
  // APB-01: in the Play app the buy button runs Play Billing and nothing links out to web checkout.
  const playApp = useSyncExternalStore(noop, inPlayApp, () => false);
  const activate = useAccount((s) => s.activatePlan);
  const recordPayment = useAccount((s) => s.recordPayment);
  const [simulate, setSimulate] = useState<{ plan: "plus" | "family"; months: number; price: number } | null>(null);
  const finishPlay = (plan: "plus" | "family", m: number, price: number) => {
    activate(plan, m);
    const t = stamp();
    recordPayment({ id: `pay-gp${t.toString(36)}`, trxId: `GPA.${String(t).slice(-10)}`, method: "play", plan, months: m as PlanPrice["months"], amount: price, vat: Math.round((price * 15) / 115), status: "paid", paidAt: new Date().toISOString(), paidBy: "student" });
    toast.success(c.playDone);
    router.push("/today");
  };
  const playBuy = async (plan: "plus" | "family", m: number, price: number) => {
    if (!canUsePlay()) return setSimulate({ plan, months: m, price });
    const r = await buyWithPlay(skuFor(plan, m));
    if (r.status === "purchased") finishPlay(plan, m, price);
    else if (r.status === "cancelled") toast(c.playCancelled);
    else setSimulate({ plan, months: m, price });
  };

  return (
    <>
      <Segmented className="mb-5" value={who} onChange={setWho} options={[{ value: "me", label: c.forMe }, { value: "family", label: c.forFamily }]} />

      {who === "me" ? (
        <>
          <ul className="grid gap-2.5 sm:grid-cols-5" role="radiogroup">
            {prices.map((p) => {
              const on = p.months === months;
              const saving = monthly * p.months - p.price;
              return (
                <li key={p.months} role="none">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => setMonths(p.months)}
                    className={cn("relative flex w-full items-center gap-3 rounded-2xl p-4 text-left ring-1 transition sm:flex-col sm:items-start", on ? "bg-brand-soft ring-2 ring-primary" : "bg-card ring-border hover:ring-foreground/25")}
                  >
                    {p.popular && <span className="absolute -top-2.5 right-3 rounded-full bg-marigold px-2 py-0.5 text-[11px] font-semibold text-[#3d2600]">{c.popular}</span>}
                    <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border-2 sm:hidden", on ? "border-primary bg-primary" : "border-foreground/30")}>{on && <span className="size-2 rounded-full bg-primary-foreground" />}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold">{bi(p.label)}</span>
                      <span className="num block text-[12.5px] text-muted-foreground">{fill(c.perMonth, { p: fmt.taka(Math.round(p.price / p.months)) })}</span>
                    </span>
                    <span className="text-right sm:text-left">
                      <span className="num display-tight block text-[1.5rem] leading-none font-semibold">{fmt.taka(p.price)}</span>
                      {saving > 0 && <span className="num mt-1 block text-[12px] font-medium text-primary">{fill(c.save, { p: fmt.taka(saving) })}</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {playApp ? (
              <Button size="xl" onClick={() => playBuy("plus", chosen.months, chosen.price)}>
                {fill(c.playBuy, { p: fmt.taka(chosen.price) })}
              </Button>
            ) : (
              <Button asChild size="xl">
                <ForwardLink href={`/checkout?plan=plus&months=${chosen.months}`}>{fill(c.continue, { p: fmt.taka(chosen.price) })}</ForwardLink>
              </Button>
            )}
            <Button
              size="xl"
              variant="soft"
              onClick={() => {
                startTrial(TRIAL_DAYS);
                toast.success(c.trialStarted);
                router.push("/today");
              }}
            >
              {c.trial}
            </Button>
          </div>
          <p className="mt-2 text-center text-[12.5px] text-muted-foreground">{c.trialSub}</p>
        </>
      ) : (
        <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl bg-card p-5 ring-1 ring-border">
          <div className="flex items-start gap-4">
            <Emoji3D name="house" size={56} />
            <div className="min-w-0 flex-1">
              <p className="text-[1.2rem] font-semibold">{c.family}</p>
              <p className="text-[14.5px] text-muted-foreground">{c.familySub}</p>
            </div>
          </div>
          <div className="mt-4 flex items-end justify-between gap-3 border-t pt-4">
            <div>
              <p className="num display-tight text-[2rem] leading-none font-semibold">{fmt.taka(family.price)}</p>
              <p className="num text-[13px] text-muted-foreground">{fill(c.familyPer, { p: fmt.taka(Math.ceil(family.price / 36) + 1) })}</p>
            </div>
            {playApp ? (
              <Button size="xl" onClick={() => playBuy("family", 12, family.price)}>
                {fill(c.playBuy, { p: fmt.taka(family.price) })}
              </Button>
            ) : (
              <Button asChild size="xl">
                <ForwardLink href="/checkout?plan=family&months=12">{fill(c.continue, { p: fmt.taka(family.price) })}</ForwardLink>
              </Button>
            )}
          </div>
        </motion.section>
      )}

      <Section title={c.compare}>
        <div className="overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          <div className="grid grid-cols-[minmax(0,1fr)_5.5rem_5.5rem] border-b bg-muted/50 px-4 py-2.5 text-[13px] font-semibold">
            <span />
            <span className="text-center">{c.free}</span>
            <span className="text-center text-primary">{c.plus}</span>
          </div>
          {PLAN_COMPARISON.map((row) => (
            <div key={row.label.en} className="grid grid-cols-[minmax(0,1fr)_5.5rem_5.5rem] items-center border-b px-4 py-3 text-[14px] last:border-0">
              <span>{bi(row.label)}</span>
              {[row.free, row.plus].map((v, i) => (
                <span key={i} className="flex justify-center text-center text-[13px]">
                  {v === true ? <Check className="size-5 text-primary" aria-label={c.yes} /> : v === false ? <Minus className="size-5 text-muted-foreground/50" aria-label={c.no} /> : bi(v)}
                </span>
              ))}
            </div>
          ))}
        </div>
        <p className="mt-2 text-[12.5px] text-muted-foreground">{c.enforced}</p>
      </Section>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <p className="font-semibold">{c.institution}</p>
          <p className="mt-1 text-[14px] text-muted-foreground">{fill(c.institutionSub, { n: fmt.num(INSTITUTION_PRICE_PER_STUDENT) })}</p>
          <Button asChild variant="outline" size="lg" className="mt-3 rounded-xl">
            <ForwardLink href="/org">{c.contact}</ForwardLink>
          </Button>
        </div>
        <div className="flex gap-3 rounded-2xl bg-card p-4 ring-1 ring-border">
          <BrandLogo src="/brands/google-play.webp" name="Google Play" className="w-20" />
          <div>
            <p className="font-semibold">{playApp ? c.playInApp : c.android}</p>
            <p className="mt-1 text-[14px] text-muted-foreground">{playApp ? c.playNote : c.androidSub}</p>
          </div>
        </div>
      </div>
      <ResponsiveSheet
        open={!!simulate}
        onOpenChange={(o) => !o && setSimulate(null)}
        title={c.playSimTitle}
        footer={
          simulate && (
            <Button size="xl" className="w-full" onClick={() => { const x = simulate; setSimulate(null); finishPlay(x.plan, x.months, x.price); }}>
              {c.playSimConfirm}
            </Button>
          )
        }
      >
        {simulate && (
          <div className="space-y-3 pb-2">
            <div className="flex items-center gap-3 rounded-2xl bg-muted/60 p-3">
              <BrandLogo src="/brands/google-play.webp" name="Google Play" className="w-16" />
              <p className="num min-w-0 flex-1 font-semibold">{simulate.plan === "family" ? c.family : "Plus"} · {fmt.taka(simulate.price)}</p>
            </div>
            <p className="text-[14px] text-muted-foreground">{c.playSimBody}</p>
          </div>
        )}
      </ResponsiveSheet>
    </>
  );
}
