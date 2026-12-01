"use client";

import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { ArrowUp, MessageCircle, Search } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Emoji3D } from "@/components/media/emoji-3d";
import { UserAvatar } from "@/components/media/user-avatar";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { useBi, useCopy } from "@/i18n/use-copy";
import { HELP_TOPICS } from "@/data/site";
import { cn } from "@/lib/utils";
import { siteCopy } from "./copy";

/** ADM-03: searchable help with a support chat. */
export function HelpCenter() {
  const c = useCopy(siteCopy);
  const bi = useBi();
  const [q, setQ] = useState("");
  const [chat, setChat] = useState(false);
  const [msgs, setMsgs] = useState<{ me: boolean; text: string }[]>([]);
  const [draft, setDraft] = useState("");
  const topics = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return HELP_TOPICS;
    return HELP_TOPICS.map((t) => ({ ...t, articles: t.articles.filter((a) => `${bi(a.q)} ${bi(a.a)}`.toLowerCase().includes(needle)) })).filter((t) => t.articles.length);
  }, [q, bi]);

  return (
    <>
      <label className="mt-6 flex h-14 items-center gap-3 rounded-2xl bg-card px-4 ring-1 ring-border focus-within:ring-2 focus-within:ring-primary">
        <Search className="size-5 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={c.helpSearch} className="h-full flex-1 bg-transparent text-[16px] outline-none" type="search" />
      </label>
      <div className="mt-8 space-y-8">
        {topics.length === 0 && <p className="text-muted-foreground">{c.helpNone}</p>}
        {topics.map((t) => (
          <section key={t.id}>
            <h2 className="mb-2 flex items-center gap-2.5 text-[1.15rem] font-semibold">
              <Emoji3D name={t.art} size={28} />
              {bi(t.title)}
            </h2>
            <Accordion type="single" collapsible className="rounded-2xl bg-card px-4 ring-1 ring-border">
              {t.articles.map((a) => (
                <AccordionItem key={a.q.en} value={a.q.en}>
                  <AccordionTrigger className="text-left text-[15.5px]">{bi(a.q)}</AccordionTrigger>
                  <AccordionContent className="text-[15px] leading-relaxed text-muted-foreground">{bi(a.a)}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        ))}
      </div>
      <div className="mt-10 flex flex-col items-start gap-4 rounded-3xl bg-graphite p-6 text-background sm:flex-row sm:items-center">
        <MessageCircle className="size-10 shrink-0" />
        <div className="flex-1">
          <p className="text-lg font-semibold">{c.helpChat}</p>
          <p className="text-[14px] opacity-75">{c.helpChatSub}</p>
        </div>
        <Button size="xl" variant="marigold" onClick={() => setChat(true)}>
          {c.helpChatStart}
        </Button>
      </div>
      <ResponsiveSheet open={chat} onOpenChange={setChat} title={c.helpChat}>
        <div className="flex min-h-72 flex-col">
          <div className="flex-1 space-y-3">
            <div className="flex gap-2.5">
              <UserAvatar seed="Joy-Barua-staff" name="Joy" size="sm" />
              <p className="max-w-[85%] rounded-2xl rounded-tl-md bg-muted px-3.5 py-2.5 text-[15px]">{c.helpChatHello}</p>
            </div>
            <AnimatePresence>
              {msgs.map((m, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className={cn("flex gap-2.5", m.me && "justify-end")}>
                  {!m.me && <UserAvatar seed="Joy-Barua-staff" name="Joy" size="sm" />}
                  <p className={cn("max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[15px]", m.me ? "rounded-tr-md bg-primary text-primary-foreground" : "rounded-tl-md bg-muted")}>{m.text}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          <form
            className="mt-4 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.trim()) return;
              setMsgs((m) => [...m, { me: true, text: draft.trim() }]);
              setDraft("");
              setTimeout(() => setMsgs((m) => [...m, { me: false, text: c.helpChatAuto }]), 900);
            }}
          >
            <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder={c.helpChatPlaceholder} className="h-12 flex-1 rounded-xl bg-card px-4 ring-1 ring-border outline-none focus:ring-2 focus:ring-primary" />
            <button type="submit" className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground" aria-label="send">
              <ArrowUp className="size-5" />
            </button>
          </form>
        </div>
      </ResponsiveSheet>
    </>
  );
}
