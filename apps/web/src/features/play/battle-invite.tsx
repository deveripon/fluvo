"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Copy, MessageCircle } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/media/user-avatar";
import { Section } from "@/components/shared/section";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { PEERS, FRIENDS } from "@/data/people";
import { battleCopy } from "./copy";
import { useClientValue } from "@/hooks/use-hydrated";

/** BTL-03: invite by link, code, QR or straight to a friend's notifications. */
export function BattleInvite() {
  const c = useCopy(battleCopy);
  const { fmt } = usePrefs();
  const origin = useClientValue(() => window.location.origin, "https://plusmcq.com");
  const code = "PHY-4K7Q";
  const link = `${origin}/battle/match?code=${code}`;
  const friends = PEERS.filter((p) => FRIENDS.includes(p.name));
  const router = useRouter();
  const [entered, setEntered] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      toast.success(c.copied);
    } catch {
      toast(link);
    }
  }
  return (
    <>
      <section className="rounded-3xl bg-card p-6 text-center ring-1 ring-border">
        <p className="text-[13px] text-muted-foreground">{c.code}</p>
        <p className="num display-tight mt-1 text-[2.6rem] font-semibold tracking-wider select-all">{code}</p>
        <div className="mx-auto mt-4 w-fit rounded-2xl bg-white p-3 ring-1 ring-black/5">
          <QRCodeSVG value={link} size={168} fgColor="#0e1c17" bgColor="#ffffff" level="M" />
        </div>
        <p className="mt-3 text-[13px] text-muted-foreground">{c.scan}</p>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          <Button size="xl" variant="secondary" onClick={copy}>
            <Copy />
            {c.copy}
          </Button>
          <Button asChild size="xl" className="bg-[#1fa855] text-white hover:bg-[#1c974c]">
            <a href={`https://wa.me/?text=${encodeURIComponent(link)}`} target="_blank" rel="noreferrer">
              <MessageCircle />
              {c.shareWa}
            </a>
          </Button>
        </div>
      </section>
      {/* BTL-03: join a friend's room with their code. */}
      <Section title={c.haveCode}>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            const v = entered.toUpperCase().replace(/[^A-Z0-9-]/g, "");
            if (/^[A-Z]{3}-[A-Z0-9]{4}$/.test(v)) router.push(`/battle/match?code=${v}`);
            else toast.error(c.badCode);
          }}
        >
          <Input value={entered} onChange={(e) => setEntered(e.target.value.toUpperCase().slice(0, 8))} placeholder="PHY-4K7Q" aria-label={c.enterCode} className="num h-12 flex-1 text-lg tracking-wider uppercase" />
          <Button type="submit" size="xl" disabled={entered.length < 8}>
            {c.join}
          </Button>
        </form>
      </Section>
      <Section title={c.friends}>
        <ul className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
          {friends.map((f, i) => (
            <li key={f.seed} className="flex items-center gap-3 px-4 py-2.5">
              <UserAvatar seed={f.seed} name={f.name} size="md" />
              <span className="flex-1">
                <span className="block font-medium">{f.name}</span>
                <span className="num block text-[12.5px] text-muted-foreground">{fmt.num(1280 + i * 37)}</span>
              </span>
              <Button size="lg" variant="soft" className="rounded-xl" onClick={() => toast.success(fill(c.sent, { name: f.name }))}>
                {c.challenge}
              </Button>
            </li>
          ))}
        </ul>
      </Section>
    </>
  );
}
