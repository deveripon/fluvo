"use client";

import { toast } from "sonner";
import { Copy, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Emoji3D } from "@/components/media/emoji-3d";
import { UserAvatar } from "@/components/media/user-avatar";
import { Section } from "@/components/shared/section";
import { Stat } from "@/components/shared/stat";
import { Pill } from "@/components/shared/pill";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { REFERRAL, ADULT_REFERRAL } from "@/data/billing";
import { accountCopy } from "./account-copy";

/** REF-02 (students earn days) and REF-03 (adults earn cash). */
export function InviteView() {
  const c = useCopy(accountCopy);
  const { fmt } = usePrefs();
  const link = `https://${REFERRAL.link}`;
  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      toast.success(c.copied);
    } catch {
      toast(link);
    }
  }
  async function share() {
    if (navigator.share) await navigator.share({ url: link, text: c.inviteSub }).catch(() => undefined);
    else copy();
  }
  return (
    <>
      <section className="rounded-3xl bg-rose-soft p-6 text-center text-rose-ink">
        <Emoji3D name="wrapped-gift" size={80} className="mx-auto" />
        <p className="mt-3 text-[13px] opacity-90">{c.yourCode}</p>
        <p className="num display-tight text-[2.4rem] font-semibold tracking-wider select-all">{REFERRAL.code}</p>
        <p className="text-[13px] opacity-90 select-all">{REFERRAL.link}</p>
        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button size="xl" variant="secondary" onClick={copy}>
            <Copy />
            {c.copyLink}
          </Button>
          <Button size="xl" className="bg-rose text-white hover:bg-rose/90" onClick={share}>
            <Share2 />
            {c.share}
          </Button>
        </div>
      </section>
      <div className="mt-3 grid grid-cols-3 gap-3 rounded-2xl bg-card p-4 text-center ring-1 ring-border">
        <Stat value={fmt.num(REFERRAL.invited)} label={c.invited} />
        <Stat value={fmt.num(REFERRAL.joined)} label={c.joinedLabel} />
        <Stat value={`+${fmt.num(REFERRAL.daysEarned)}`} label={c.daysEarned} tone="text-primary" />
      </div>
      <Section title={c.friends}>
        <ul className="overflow-hidden rounded-2xl bg-card ring-1 ring-border [&>li+li]:border-t">
          {REFERRAL.friends.map((f) => (
            <li key={f.seed} className="flex items-center gap-3 px-4 py-3">
              <UserAvatar seed={f.seed} name={f.name} size="md" />
              <span className="flex-1 font-medium">{f.name}</span>
              <Pill tone={f.status === "paid" ? "brand" : f.status === "joined" ? "lagoon" : "neutral"}>{c[`status_${f.status}`]}</Pill>
            </li>
          ))}
        </ul>
      </Section>
      <Section title={c.adults}>
        <p className="text-[15px] text-muted-foreground">{fill(c.adultsBody, { n: fmt.num(ADULT_REFERRAL.perPaidReferral), min: fmt.num(ADULT_REFERRAL.minimumPayout) })}</p>
      </Section>
    </>
  );
}
