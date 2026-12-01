"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import type { Guardian, Student } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserAvatar } from "@/components/media/user-avatar";
import { ForwardLink } from "@/components/shared/nav-link";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { classLabel } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { CHILD_WEEKS, PAY_REQUESTS } from "@/data/parent";
import { ME, SIBLING } from "@/data/people";
import { linkCodeFor } from "@/lib/session";
import { useAccount } from "@/stores/account-store";
import { parentCopy } from "./copy";
import { ChildSummary } from "./child-summary";

/** PAR-01, PAR-05: every linked child, one tap apart. */
export function ParentHome({ guardian, kids }: { guardian: Guardian; kids: Student[] }) {
  const c = useCopy(parentCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [active, setActive] = useState(kids[0].id);
  const [addOpen, setAddOpen] = useState(false);
  const [code, setCode] = useState("");
  const linkChild = useAccount((s) => s.linkChild);
  /** PAR-01: the 6-digit code from the child's Me page links the account; the server pages follow. */
  function link() {
    const found = [ME, SIBLING].find((s) => linkCodeFor(s.id) === code);
    if (!found) return void toast.error(c.codeUnknown);
    if (kids.some((k) => k.id === found.id)) return void toast(fill(c.alreadyLinked, { name: found.displayName }));
    linkChild(found.id);
    setAddOpen(false);
    setCode("");
    toast.success(fill(c.linkedName, { name: found.displayName }));
  }
  const child = kids.find((k) => k.id === active)!;
  const req = PAY_REQUESTS[0];
  const requester = kids.find((k) => k.id === req?.from);

  return (
    <>
      <header className="pt-3 pb-5 sm:pt-6">
        <h1 className="display-tight text-[1.75rem] leading-tight font-semibold sm:text-[2rem]">{fill(c.hello, { name: guardian.name.split(" ")[0] })}</h1>
        <p className="mt-1 text-muted-foreground">{c.helloSub}</p>
      </header>

      {requester && (
        <div className="mb-4 flex items-center gap-3 rounded-2xl bg-marigold-soft p-3.5 text-marigold-ink">
          <UserAvatar seed={requester.avatarSeed} name={requester.displayName} size="md" />
          <p className="flex-1 text-[14.5px] font-medium">{fill(c.payRequest, { name: requester.displayName, p: fmt.taka(req.amount) })}</p>
          <Button asChild size="lg" variant="marigold" className="rounded-xl">
            <ForwardLink href="/parent/pay">{c.payNow}</ForwardLink>
          </Button>
        </div>
      )}

      <div className="no-scrollbar -mx-4 mb-5 flex gap-2.5 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="flex gap-2.5" role="tablist" aria-label={c.children}>
        {kids.map((k) => (
          <button
            key={k.id}
            type="button"
            role="tab"
            aria-selected={active === k.id}
            onClick={() => setActive(k.id)}
            className={cn("flex shrink-0 items-center gap-3 rounded-2xl py-2 pr-4 pl-2 ring-1 transition", active === k.id ? "bg-graphite text-background ring-graphite" : "bg-card ring-border hover:ring-foreground/25")}
          >
            <UserAvatar seed={k.avatarSeed} name={k.displayName} size="md" />
            <span className="text-left">
              <span className="block font-semibold">{k.displayName}</span>
              <span className="block text-[12px] opacity-70">{bi(classLabel(k.classLevel))}</span>
            </span>
          </button>
        ))}
        </div>
        <button type="button" onClick={() => setAddOpen(true)} className="flex shrink-0 items-center gap-2 rounded-2xl px-4 text-sm font-medium text-muted-foreground ring-1 ring-dashed ring-border hover:bg-muted">
          <Plus className="size-4" />
          {c.addChild}
        </button>
      </div>

      <ChildSummary child={child} week={CHILD_WEEKS[child.id]} />

      <ResponsiveSheet
        open={addOpen}
        onOpenChange={setAddOpen}
        title={c.addChild}
        description={c.addChildBody}
        footer={
          <Button size="xl" className="w-full" disabled={code.length < 6} onClick={link}>
            {c.link}
          </Button>
        }
      >
        <Input value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="000000" inputMode="numeric" className="num h-14 text-center text-2xl tracking-[0.5em]" aria-label={c.linkCode} />
      </ResponsiveSheet>
    </>
  );
}
