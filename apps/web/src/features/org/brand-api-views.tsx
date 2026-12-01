"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Check, Copy, KeyRound, Upload } from "lucide-react";
import type { Institution } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Emoji3D } from "@/components/media/emoji-3d";
import { Section } from "@/components/shared/section";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { API_KEYS } from "@/data/institution";
import { orgCopy } from "./copy";

const SWATCHES = ["#1f6f8b", "#0b7a55", "#7c3aed", "#c2410c", "#be123c", "#1d4ed8"];

/** WHL-01, WHL-02: name, logo, colour and custom domain. */
export function BrandView({ org }: { org: Institution }) {
  const c = useCopy(orgCopy);
  const [color, setColor] = useState(org.brandColor ?? SWATCHES[0]);
  const [verified, setVerified] = useState(false);
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-8">
      <div className="space-y-6">
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <p className="font-semibold">{c.logo}</p>
          <p className="text-[13px] text-muted-foreground">{c.logoHint}</p>
          <label className="mt-3 flex h-28 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border text-sm text-muted-foreground hover:bg-muted/50">
            <Upload className="size-5" />
            {c.upload}
            <input type="file" accept="image/png,image/svg+xml" className="hidden" onChange={() => toast.success(c.saved)} />
          </label>
        </div>
        <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
          <p className="mb-3 font-semibold">{c.color}</p>
          <div className="flex flex-wrap gap-2.5">
            {SWATCHES.map((s) => (
              <button key={s} type="button" onClick={() => setColor(s)} className="size-10 rounded-full ring-offset-2 ring-offset-card" style={{ background: s, boxShadow: color === s ? `0 0 0 3px ${s}55` : undefined }} aria-label={s} aria-pressed={color === s} />
            ))}
            <label className="relative size-10 overflow-hidden rounded-full ring-1 ring-border">
              <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="absolute inset-0 size-full cursor-pointer opacity-0" aria-label={c.color} />
              <span className="grid size-full place-items-center text-lg">+</span>
            </label>
          </div>
        </div>
        <Section title={c.domain} description={c.domainSub}>
          <div className="overflow-x-auto rounded-2xl bg-card ring-1 ring-border">
            <table className="w-full min-w-[460px] text-[14px]">
              <thead>
                <tr className="border-b text-left text-[12.5px] text-muted-foreground">
                  <th className="px-4 py-2 font-medium">{c.type}</th>
                  <th className="px-4 py-2 font-medium">{c.host}</th>
                  <th className="px-4 py-2 font-medium">{c.value}</th>
                </tr>
              </thead>
              <tbody className="font-mono text-[13px]">
                <tr>
                  <td className="px-4 py-2.5">CNAME</td>
                  <td className="px-4 py-2.5 select-all">{org.customDomain?.split(".")[0]}</td>
                  <td className="px-4 py-2.5 select-all">orgs.plusmcq.com</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex gap-2">
            <Input defaultValue={org.customDomain} className="h-11" aria-label={c.domain} />
            <Button className="h-11 rounded-xl px-4" onClick={() => { setVerified(true); toast.success(c.dnsOk); }}>
              {c.verifyDns}
            </Button>
          </div>
          {verified && (
            <p className="mt-2 flex items-center gap-1.5 text-[13px] text-primary">
              <Check className="size-3.5 shrink-0" strokeWidth={3} aria-hidden />
              {c.dnsOk}
            </p>
          )}
        </Section>
      </div>
      <aside className="mt-6 lg:mt-0">
        <p className="mb-2 text-sm font-semibold">{c.preview}</p>
        <div className="overflow-hidden rounded-[2rem] bg-background ring-1 ring-border">
          <div className="flex items-center gap-2.5 px-4 py-3 text-white" style={{ background: color }}>
            <Emoji3D name="school" size={28} />
            <span className="font-semibold">{org.name}</span>
          </div>
          <div className="space-y-2 p-4">
            <div className="h-24 rounded-2xl" style={{ background: `${color}1f` }} />
            <div className="h-10 rounded-xl text-center text-sm leading-10 font-semibold text-white" style={{ background: color }}>
              {c.publish}
            </div>
            <div className="h-3 w-2/3 rounded-full bg-muted" />
            <div className="h-3 w-1/2 rounded-full bg-muted" />
          </div>
        </div>
      </aside>
    </div>
  );
}

const SAMPLE = `curl https://api.plusmcq.com/v1/org/results?batch=b-ssc28-a \\
  -H "Authorization: Bearer pk_live_8Fq2…"`;

const RESPONSE = `{
  "items": [
    {
      "student": { "id": "os-1", "name": "Ayaan Rahman", "roll": "2028-014" },
      "exam": { "id": "as-2", "title": "পরমাণুর গঠন — বোর্ড প্রশ্ন" },
      "score": 8, "total": 10, "timeTakenSec": 512,
      "submittedAt": "2026-10-11T15:42:10Z"
    }
  ],
  "nextCursor": "eyJpZCI6Im9zLTIifQ"
}`;

/** WHL-03: results API keys and webhook. */
export function ApiView() {
  const c = useCopy(orgCopy);
  const { fmt } = usePrefs();
  const [keys, setKeys] = useState(API_KEYS);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(c.copied);
    } catch {
      toast(text);
    }
  };
  return (
    <>
      <Section title={c.keys}>
        <ul className="divide-y rounded-2xl bg-card ring-1 ring-border">
          {keys.map((k) => (
            <li key={k.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <KeyRound className="size-5 text-muted-foreground" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{k.label}</span>
                <span className="block font-mono text-[12.5px] text-muted-foreground">{k.prefix}••••••••</span>
                <span className="num block text-[12px] text-muted-foreground" suppressHydrationWarning>
                  {fill(c.created, { d: fmt.date(k.createdAt) })} · {fill(c.used, { d: fmt.relative(k.lastUsed) })} · {k.scopes.join(", ")}
                </span>
              </span>
              <Button variant="destructive" size="lg" className="h-9 rounded-xl" onClick={() => { setKeys((x) => x.filter((y) => y.id !== k.id)); toast(c.revoked); }}>
                {c.revoke}
              </Button>
            </li>
          ))}
        </ul>
        <Button size="lg" className="mt-3 h-10 rounded-xl" onClick={() => toast.success(c.keyCreated)}>
          {c.newKey}
        </Button>
      </Section>
      <Section title={c.example}>
        <div className="relative">
          <pre className="overflow-x-auto rounded-2xl bg-graphite p-4 text-[12.5px] leading-relaxed text-background">{SAMPLE}</pre>
          <button type="button" onClick={() => copy(SAMPLE)} className="absolute top-2 right-2 grid size-8 place-items-center rounded-lg bg-background/10 text-background hover:bg-background/20" aria-label={c.copy}>
            <Copy className="size-4" />
          </button>
        </div>
        <pre className="mt-3 overflow-x-auto rounded-2xl bg-card p-4 text-[12.5px] leading-relaxed ring-1 ring-border">{RESPONSE}</pre>
      </Section>
      <Section title={c.webhook} description={c.webhookSub}>
        <div className="flex gap-2">
          <Input defaultValue="https://pathshala-academy.com/hooks/plusmcq" className="h-11 font-mono text-[13px]" aria-label={c.webhook} />
          <Button className="h-11 rounded-xl px-4" onClick={() => toast.success(c.saved)}>
            {c.save}
          </Button>
        </div>
      </Section>
    </>
  );
}
