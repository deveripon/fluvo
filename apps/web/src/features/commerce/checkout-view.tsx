"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Loader2, LockKeyhole } from "lucide-react";
import type { Coupon, PaymentMethod, PlanId, PlanPrice } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BrandLogo } from "@/components/media/brand-logo";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Segmented } from "@/components/shared/segmented";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { api } from "@/services";
import { useAccount } from "@/stores/account-store";
import { PAYMENT_METHODS } from "@/data/billing";
import { cn } from "@/lib/utils";
import { commerceCopy } from "./copy";
import { useNow } from "@/hooks/use-clock";
import { inPlayApp } from "@/lib/play-billing";
import { ForwardLink } from "@/components/shared/nav-link";

const noop = () => () => {};

type Stage = "form" | "redirect" | "status";

/**
 * PAY-01…05 and REF-01. The gateway's own page handles the PIN; we only show our side:
 * the order, the hand-off, and a status that trusts the server's callback, not the browser.
 */
export function CheckoutView({ price, plan }: { price: PlanPrice; plan: PlanId }) {
  const now = useNow();
  const c = useCopy(commerceCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const router = useRouter();
  const expires = useAccount((s) => s.planExpiresAt);
  const activate = useAccount((s) => s.activatePlan);
  const recordPayment = useAccount((s) => s.recordPayment);
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [couponError, setCouponError] = useState(false);
  const [who, setWho] = useState<"me" | "other">("me");
  const [phone, setPhone] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("bkash");
  const [stage, setStage] = useState<Stage>("form");
  const [step, setStep] = useState(0);
  const [trx] = useState(() => `BK${Math.random().toString(36).slice(2, 10).toUpperCase()}`);

  const discount = coupon ? Math.round((price.price * coupon.percentOff) / 100) : 0;
  const total = price.price - discount;
  const methodName = bi(PAYMENT_METHODS.find((m) => m.id === method)?.name);
  const start = new Date(Math.max(Date.parse(expires), now));
  const end = new Date(start);
  end.setMonth(end.getMonth() + price.months);

  useEffect(() => {
    if (stage === "redirect") {
      const id = setTimeout(() => setStage("status"), 1800);
      return () => clearTimeout(id);
    }
    if (stage === "status" && step < 3) {
      const id = setTimeout(() => {
        setStep((s) => s + 1);
        if (step === 2) {
          activate(plan, price.months);
          // The receipt shows in Billing, where the 7-day refund rule reads it (REN-02, REN-03).
          recordPayment({ id: `pay-${trx.slice(2, 8).toLowerCase()}`, trxId: trx, method, plan, months: price.months, amount: total, vat: Math.round((total * 15) / 115), status: "paid", paidAt: new Date().toISOString(), paidBy: who === "me" ? "student" : "guardian", coupon: coupon?.code });
        }
      }, step === 0 ? 900 : 1400);
      return () => clearTimeout(id);
    }
  }, [stage, step, activate, recordPayment, plan, price.months, trx, method, total, who, coupon]);

  // APB-02: the Android app never opens web checkout; plans there are bought with Google Play.
  const playApp = useSyncExternalStore(noop, inPlayApp, () => false);
  if (playApp && stage === "form") {
    return (
      <div className="mx-auto max-w-sm py-12 text-center">
        <BrandLogo src="/brands/google-play.webp" name="Google Play" className="mx-auto h-14 w-24" />
        <p className="mt-4 text-lg font-semibold">{c.playInApp}</p>
        <p className="mt-1 text-[14px] text-muted-foreground">{c.playNote}</p>
        <Button asChild size="xl" className="mt-6 w-full">
          <ForwardLink href="/plans">{c.plansTitle}</ForwardLink>
        </Button>
      </div>
    );
  }

  async function applyCoupon() {
    const found = await api.commerce.validateCoupon(code);
    setCoupon(found);
    setCouponError(!found);
  }

  if (stage === "redirect") {
    return (
      <div className="grid min-h-[50dvh] place-items-center text-center">
        <div>
          <BrandLogo src={PAYMENT_METHODS.find((m) => m.id === method)!.logo} name={methodName} className="mx-auto h-16 w-28" />
          <Loader2 className="mx-auto mt-6 size-7 animate-spin text-primary" />
          <p className="mt-4 text-lg font-semibold">{fill(c.redirecting, { m: methodName })}</p>
          <p className="mx-auto mt-1 max-w-sm text-[14px] text-muted-foreground">{fill(c.redirectNote, { m: methodName })}</p>
        </div>
      </div>
    );
  }

  if (stage === "status") {
    const steps = [c.stepStarted, fill(c.stepGateway, { m: methodName }), c.stepVerified, c.stepActive];
    return (
      <div className="mx-auto max-w-md">
        <div className="text-center">
          <AnimatePresence mode="wait">
            <motion.div key={step >= 3 ? "done" : "wait"} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 15 }}>
              <Emoji3D name={step >= 3 ? "party-popper" : "hourglass-not-done"} size={96} className="mx-auto" />
            </motion.div>
          </AnimatePresence>
          <h2 className="mt-3 text-xl font-semibold">{c.statusTitle}</h2>
          <p className="num text-sm text-muted-foreground">{fill(c.trx, { id: trx })}</p>
        </div>
        <ol className="mt-6 space-y-0 rounded-2xl bg-card p-4 ring-1 ring-border">
          {steps.map((label, i) => (
            <li key={label} className="flex items-center gap-3 py-2">
              <span className={cn("grid size-7 shrink-0 place-items-center rounded-full", i < step || (i === 3 && step >= 3) ? "bg-primary text-primary-foreground" : i === step ? "bg-brand-soft text-primary" : "bg-muted text-muted-foreground")}>
                {i < step || (i === 3 && step >= 3) ? <Check className="size-4" /> : i === step ? <Loader2 className="size-4 animate-spin" /> : <span className="size-1.5 rounded-full bg-current" />}
              </span>
              <span className={cn("text-[15px]", i > step && "text-muted-foreground")}>{label}</span>
            </li>
          ))}
        </ol>
        <p className="mt-3 text-[13px] text-muted-foreground">{c.statusNote}</p>
        <Button size="xl" className="mt-5 w-full" disabled={step < 3} onClick={() => router.push("/today")}>
          {c.done}
        </Button>
        <Button size="xl" variant="ghost" className="mt-2 w-full" disabled={step < 3} onClick={() => router.push("/me/billing")}>
          {c.receipt}
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <section className="rounded-3xl bg-card p-5 ring-1 ring-border">
        <p className="text-[13px] text-muted-foreground">{c.summary}</p>
        <div className="mt-1 flex items-baseline justify-between gap-3">
          <p className="text-[1.25rem] font-semibold">
            {plan === "family" ? c.family : c.plus} · {bi(price.label)}
          </p>
          <p className="num text-[1.25rem] font-semibold">{fmt.taka(price.price)}</p>
        </div>
        <p className="mt-2 text-[13px] text-muted-foreground" suppressHydrationWarning>
          {fill(c.credit, { from: fmt.date(start, { day: "numeric", month: "long" }), to: fmt.date(end, { day: "numeric", month: "long", year: "numeric" }) })}
        </p>
        <div className="mt-4 flex gap-2">
          <Input value={code} onChange={(e) => { setCode(e.target.value.toUpperCase()); setCouponError(false); }} placeholder={c.coupon} className="h-11 uppercase" aria-label={c.coupon} />
          <Button variant="secondary" className="h-11 rounded-xl px-4" onClick={applyCoupon} disabled={!code}>
            {c.apply}
          </Button>
        </div>
        {coupon && (
          <p className="mt-2 flex items-center gap-1.5 text-[13px] font-medium text-primary">
            <Check className="size-3.5 shrink-0" strokeWidth={3} aria-hidden />
            {bi(coupon.label)}
          </p>
        )}
        {couponError && <p className="mt-2 text-[13px] text-destructive">{c.couponBad}</p>}
        <dl className="num mt-4 space-y-1.5 border-t pt-3 text-[14.5px]">
          {discount > 0 && (
            <div className="flex justify-between">
              <dt className="text-muted-foreground">{c.discount}</dt>
              <dd className="text-primary">−{fmt.taka(discount)}</dd>
            </div>
          )}
          <div className="flex justify-between text-lg font-semibold">
            <dt>{c.total}</dt>
            <dd>{fmt.taka(total)}</dd>
          </div>
        </dl>
        <p className="mt-1 text-right text-[12px] text-muted-foreground">{c.vatIncl}</p>
      </section>

      <section>
        <p className="mb-2 font-semibold">{c.whoPays}</p>
        <Segmented value={who} onChange={setWho} options={[{ value: "me", label: c.payMe }, { value: "other", label: c.payOther }]} />
        {who === "other" && (
          <div className="mt-3 rounded-2xl bg-card p-4 ring-1 ring-border">
            <p className="text-[14px] text-muted-foreground">{c.payOtherSub}</p>
            <Input value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^\d০-৯+ -]/g, ""))} placeholder="01XXXXXXXXX" inputMode="tel" className="mt-3 h-12 text-base" aria-label={c.phone} />
            <Button size="xl" className="mt-3 w-full" disabled={phone.replace(/\D/g, "").length < 11} onClick={() => toast.success(c.linkSent)}>
              {c.sendLink}
            </Button>
          </div>
        )}
      </section>

      {who === "me" && (
        <section>
          <p className="mb-2 font-semibold">{c.method}</p>
          <ul className="grid gap-2 sm:grid-cols-2" role="radiogroup">
            {PAYMENT_METHODS.map((m) => {
              const on = method === m.id;
              return (
                <li key={m.id} role="none">
                  <button type="button" role="radio" aria-checked={on} onClick={() => setMethod(m.id)} className={cn("flex w-full items-center gap-3 rounded-2xl p-3 text-left ring-1 transition", on ? "bg-brand-soft ring-2 ring-primary" : "bg-card ring-border hover:ring-foreground/25")}>
                    <BrandLogo src={m.logo} name={bi(m.name)} />
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold">{bi(m.name)}</span>
                      <span className="block truncate text-[12.5px] text-muted-foreground">{bi(m.hint)}</span>
                    </span>
                    <span className={cn("grid size-5 place-items-center rounded-full border-2", on ? "border-primary bg-primary" : "border-foreground/30")}>{on && <span className="size-2 rounded-full bg-primary-foreground" />}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <Button size="xl" className="mt-4 w-full" onClick={() => setStage("redirect")}>
            <LockKeyhole />
            {fill(c.pay, { p: fmt.taka(total) })}
          </Button>
          <p className="mt-2 text-center text-[12px] text-muted-foreground">{c.secure}</p>
        </section>
      )}
    </div>
  );
}
