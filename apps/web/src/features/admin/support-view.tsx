"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { CheckCheck, Info, SendHorizontal } from "lucide-react";
import type { SupportMacro, SupportTicket } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MasterDetail, MasterRow } from "@/components/shared/master-detail";
import { ForwardLink } from "@/components/shared/nav-link";
import { Pill } from "@/components/shared/pill";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { cn } from "@/lib/utils";
import { adminCopy } from "./copy";

type Message = SupportTicket["messages"][number];
const STATUS_TONE = { open: "coral", waiting: "marigold", solved: "brand" } as const;

/** ADM-03, the agent's side: tickets from the help centre, WhatsApp and Messenger in one inbox. */
export function SupportView({ tickets: initial, macros }: { tickets: SupportTicket[]; macros: SupportMacro[] }) {
  const c = useCopy(adminCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [tickets, setTickets] = useState(initial);
  const [selected, setSelected] = useState<string | null>(initial[0]?.id ?? null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const ticket = tickets.find((t) => t.id === selected) ?? null;
  const open = tickets.filter((t) => t.status === "open").length;

  const reply = (id: string, text: string) => {
    const message: Message = { from: "agent", text, at: new Date().toISOString() };
    setTickets((t) => t.map((x) => (x.id === id ? { ...x, messages: [...x.messages, message], status: x.status === "open" ? "waiting" : x.status } : x)));
    toast.success(c.replied);
  };
  const solve = (id: string) => {
    setTickets((t) => t.map((x) => (x.id === id ? { ...x, status: "solved" } : x)));
    toast.success(c.solvedToast);
  };

  return (
    <>
      <p className="mb-4 flex items-center gap-2 text-[14px] text-muted-foreground">
        <Pill tone="coral">{fill(c.ticketsOpen, { n: fmt.num(open) })}</Pill>
        {c.channels}
      </p>
      <MasterDetail
        title={ticket?.id ?? ""}
        sheetOpen={sheetOpen}
        onSheetOpenChange={setSheetOpen}
        placeholder={c.chooseTicket}
        detail={ticket && <Thread key={ticket.id} ticket={ticket} macros={macros} onReply={(t) => reply(ticket.id, t)} onSolve={() => solve(ticket.id)} />}
        list={
          <ul className="divide-y">
            {tickets.map((t) => (
              <li key={t.id}>
                <MasterRow
                  active={t.id === selected}
                  onClick={() => {
                    setSelected(t.id);
                    setSheetOpen(true);
                  }}
                >
                  <span className="flex items-center gap-2">
                    <span className="font-mono text-[12.5px] text-muted-foreground">{t.id}</span>
                    <Pill tone={STATUS_TONE[t.status]} className="ml-auto">
                      {c[t.status]}
                    </Pill>
                  </span>
                  <span className="mt-1 block truncate font-medium">{bi(t.subject)}</span>
                  <span className="num block text-[12.5px] text-muted-foreground" suppressHydrationWarning>
                    {t.user} · {fmt.relative(t.at)}
                  </span>
                </MasterRow>
              </li>
            ))}
          </ul>
        }
      />
    </>
  );
}

function Thread({ ticket, macros, onReply, onSolve }: { ticket: SupportTicket; macros: SupportMacro[]; onReply: (text: string) => void; onSolve: () => void }) {
  const c = useCopy(adminCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [text, setText] = useState("");
  const text$ = (m: Message) => (typeof m.text === "string" ? m.text : bi(m.text));
  return (
    <div className="flex h-full flex-col">
      <div className="flex flex-wrap items-start gap-3 border-b pb-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold">{bi(ticket.subject)}</h2>
          <p className="text-[13px] text-muted-foreground">
            {ticket.user} · <span className="font-mono">{ticket.id}</span>
          </p>
        </div>
        <ForwardLink href="/admin/users" className="text-[13.5px] font-medium text-primary hover:underline">
          {c.openUser}
        </ForwardLink>
      </div>

      <ol className="flex-1 space-y-3 py-4">
        <AnimatePresence initial={false}>
          {ticket.messages.map((m, i) =>
            m.from === "system" ? (
              <motion.li key={i} layout className="flex items-start gap-2 rounded-xl bg-lagoon-soft px-3 py-2 text-[13.5px] text-lagoon-ink">
                <Info className="mt-0.5 size-4 shrink-0" />
                <span>
                  <span className="font-semibold">{c.systemNote}: </span>
                  {text$(m)}
                </span>
              </motion.li>
            ) : (
              <motion.li key={i} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn("flex", m.from === "agent" && "justify-end")}>
                <div className={cn("max-w-[85%] rounded-2xl px-3.5 py-2 text-[14.5px]", m.from === "agent" ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm bg-muted")}>
                  {text$(m)}
                  <span className={cn("num mt-0.5 block text-right text-[11px]", m.from === "agent" ? "text-primary-foreground/70" : "text-muted-foreground")} suppressHydrationWarning>
                    {fmt.time(m.at)}
                  </span>
                </div>
              </motion.li>
            ),
          )}
        </AnimatePresence>
      </ol>

      {ticket.status !== "solved" && (
        <div className="border-t pt-3">
          <p className="mb-2 text-[12.5px] font-medium text-muted-foreground">{c.macros}</p>
          <div className="no-scrollbar -mx-1 mb-3 flex gap-2 overflow-x-auto px-1">
            {macros.map((m) => (
              <button key={m.id} type="button" onClick={() => setText(bi(m.text))} className="shrink-0 rounded-full bg-muted px-3 py-1.5 text-[13px] font-medium hover:bg-muted/70">
                {bi(m.label)}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!text.trim()) return;
              onReply(text.trim());
              setText("");
            }}
          >
            <Textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder={c.replyPlaceholder} />
            <div className="mt-2 flex gap-2">
              <Button type="button" variant="ghost" className="rounded-xl" onClick={onSolve}>
                <CheckCheck />
                {c.markSolved}
              </Button>
              <Button type="submit" className="ml-auto rounded-xl" disabled={!text.trim()}>
                <SendHorizontal />
                {c.reply}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
