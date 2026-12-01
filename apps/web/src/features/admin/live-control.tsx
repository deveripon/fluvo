"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { CalendarPlus, Megaphone, TimerReset, Trophy } from "lucide-react";
import type { IntegrityFlag, LiveControlStats, LiveExam } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Kpi } from "@/components/data/kpi";
import { UserAvatar } from "@/components/media/user-avatar";
import { Pill } from "@/components/shared/pill";
import { Section } from "@/components/shared/section";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { cn } from "@/lib/utils";
import { adminCopy } from "./copy";

type Flag = IntegrityFlag & { state?: "held" | "cleared" };

/** ADM-04: the running exam, its load, its suspicious scores, and what's scheduled next. */
export function LiveControl({ exam, control, flags: initialFlags, upcoming }: { exam: LiveExam; control: LiveControlStats; flags: Flag[]; upcoming: LiveExam[] }) {
  const c = useCopy(adminCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const [stats, setStats] = useState(control);
  const [series, setSeries] = useState(control.timeline.map((t) => t.rps));
  const [flags, setFlags] = useState<Flag[]>(initialFlags);
  const [announce, setAnnounce] = useState(false);
  const [message, setMessage] = useState("");
  const [schedule, setSchedule] = useState(false);
  const [published, setPublished] = useState(false);
  const left = flags.filter((f) => !f.state).length;
  const unreviewed = control.integrityFlags - (flags.length - left);

  useEffect(() => {
    const id = setInterval(() => {
      setStats((s) => {
        const add = 40 + Math.round(Math.random() * 90);
        return { ...s, submitted: Math.min(s.started, s.submitted + add), p95LatencyMs: 160 + Math.round(Math.random() * 50) };
      });
      setSeries((x) => [...x.slice(1), Math.round(x[x.length - 1] * (0.92 + Math.random() * 0.18))]);
    }, 1500);
    return () => clearInterval(id);
  }, []);

  const decide = (id: string, state: "held" | "cleared") => {
    setFlags((f) => f.map((x) => (x.id === id ? { ...x, state } : x)));
    if (state === "held") toast(c.heldToast);
  };

  return (
    <>
      <section className="flex flex-wrap items-center gap-3 rounded-3xl bg-graphite p-5 text-background">
        <span className="relative flex size-3">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-coral opacity-60 motion-reduce:hidden" />
          <span className="relative inline-flex size-3 rounded-full bg-coral" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] opacity-70">{c.liveNow}</p>
          <p className="truncate text-[1.15rem] font-semibold">{bi(exam.title)}</p>
        </div>
        <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
          <Button variant="ghost" className="rounded-xl bg-background/12 text-background hover:bg-background/20 hover:text-background" onClick={() => toast.success(c.extendedTime)}>
            <TimerReset />
            {c.extendTime}
          </Button>
          <Button variant="ghost" className="rounded-xl bg-background/12 text-background hover:bg-background/20 hover:text-background" onClick={() => setAnnounce(true)}>
            <Megaphone />
            {c.announce}
          </Button>
        </div>
      </section>

      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Kpi label={c.online} value={fmt.compact(stats.online)} />
        <Kpi label={c.started} value={fmt.compact(stats.started)} />
        <Kpi label={c.submitted} value={<Ticker value={fmt.num(stats.submitted)} />} tone="good" sub={fmt.pct(stats.submitted / stats.started)} />
        <Kpi label={c.late} value={fmt.num(stats.lateJoins)} />
        <Kpi label={c.p95} value={<Ticker value={fill(c.ms, { n: fmt.num(stats.p95LatencyMs) })} />} tone={stats.p95LatencyMs > 300 ? "bad" : "good"} />
        <Kpi label={c.errors} value={fmt.pct(stats.errorRate, 2)} tone="good" />
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-8">
        <Section title={c.rps}>
          <RpsChart values={series} />
        </Section>

        <Section title={c.flagsTitle} description={fill(c.secondDevice, { n: fmt.num(control.secondDevice) })}>
          <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-border">
            {flags.map((f) => (
              <li key={f.id} className="flex items-center gap-3 px-4 py-3">
                <UserAvatar seed={f.seed} name={f.user} size="sm" />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="truncate font-medium">{f.user}</span>
                    <span className={cn("size-2 shrink-0 rounded-full", f.severity === "high" ? "bg-coral" : f.severity === "medium" ? "bg-marigold" : "bg-muted-foreground/50")} aria-hidden />
                  </span>
                  <span className="block text-[13px] text-muted-foreground">{bi(f.reason)}</span>
                </span>
                <AnimatePresence mode="wait" initial={false}>
                  {f.state ? (
                    <motion.span key="s" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
                      <Pill tone={f.state === "held" ? "coral" : "brand"}>{f.state === "held" ? c.held : c.cleared}</Pill>
                    </motion.span>
                  ) : (
                    <motion.span key="b" className="flex gap-1.5" exit={{ opacity: 0 }}>
                      <Button size="sm" variant="ghost" onClick={() => decide(f.id, "cleared")}>
                        {c.clear}
                      </Button>
                      <Button size="sm" variant="secondary" className="text-coral-ink" onClick={() => decide(f.id, "held")}>
                        {c.hold}
                      </Button>
                    </motion.span>
                  )}
                </AnimatePresence>
              </li>
            ))}
          </ul>
          <Button
            size="xl"
            className="mt-3 w-full"
            disabled={left > 0 || published}
            onClick={() => {
              setPublished(true);
              toast.success(c.published);
            }}
          >
            <Trophy />
            {left > 0 ? fill(c.flagsLeft, { n: fmt.num(left) }) : c.publishMerit}
          </Button>
          {left === 0 && unreviewed > 0 && !published && <p className="mt-2 text-center text-[12.5px] text-muted-foreground">{fill(c.autoCleared, { n: fmt.num(unreviewed) })}</p>}
        </Section>
      </div>

      <Section title={c.upcoming}>
        <ul className="divide-y overflow-hidden rounded-2xl bg-card ring-1 ring-border">
          {upcoming.map((e) => (
            <li key={e.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{bi(e.title)}</span>
                <span className="num block text-[13px] text-muted-foreground" suppressHydrationWarning>
                  {fmt.date(e.startsAt, { weekday: "short", day: "numeric", month: "short" })}, {fmt.time(e.startsAt)} · {fill(c.minN, { n: fmt.num(e.minutes) })} · {fill(c.regN, { n: fmt.compact(e.registered) })}
                </span>
              </span>
              {e.kind === "scholarship" && <Pill tone="marigold">{c.scholarship}</Pill>}
            </li>
          ))}
        </ul>
        <Button size="lg" variant="secondary" className="mt-3 rounded-xl" onClick={() => setSchedule(true)}>
          <CalendarPlus />
          {c.schedule}
        </Button>
      </Section>

      <ResponsiveSheet
        open={announce}
        onOpenChange={setAnnounce}
        title={c.announceTitle}
        footer={
          <Button
            size="xl"
            className="w-full"
            disabled={!message.trim()}
            onClick={() => {
              setAnnounce(false);
              setMessage("");
              toast.success(c.announced);
            }}
          >
            {c.send}
          </Button>
        }
      >
        <Textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={3} placeholder={c.announcePlaceholder} />
      </ResponsiveSheet>

      <ScheduleSheet open={schedule} onOpenChange={setSchedule} />
    </>
  );
}

function Ticker({ value }: { value: string }) {
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span key={value} initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }} className="inline-block">
        {value}
      </motion.span>
    </AnimatePresence>
  );
}

/** Requests per second as a filled line; the newest point is on the right. */
function RpsChart({ values }: { values: number[] }) {
  const c = useCopy(adminCopy);
  const { fmt } = usePrefs();
  const w = 600;
  const h = 180;
  const max = Math.max(...values) * 1.15;
  const x = (i: number) => (i / (values.length - 1)) * w;
  const y = (v: number) => h - (v / max) * h;
  const line = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const ticks = [0.25, 0.5, 0.75].map((t) => Math.round((max * t) / 100) * 100);
  return (
    <div className="rounded-2xl bg-card p-4 ring-1 ring-border">
      <div className="flex items-baseline justify-between">
        <p className="num display-tight text-3xl font-semibold">{fmt.num(values[values.length - 1])}</p>
        <p className="text-[12.5px] text-muted-foreground">{c.rpsUnit}</p>
      </div>
      <div className="relative mt-3 h-44">
        <svg viewBox={`0 0 ${w} ${h}`} className="absolute inset-0 h-full w-full" preserveAspectRatio="none" role="img" aria-label={c.rps}>
          {ticks.map((t) => (
            <line key={t} x1={0} x2={w} y1={y(t)} y2={y(t)} className="stroke-border" strokeDasharray="4 6" vectorEffect="non-scaling-stroke" />
          ))}
          <path d={`${line} L${w},${h} L0,${h} Z`} className="fill-primary/12" />
          <path d={line} className="fill-none stroke-primary" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        </svg>
        {ticks.map((t) => (
          <span key={t} className="num absolute left-0 -translate-y-full bg-card pr-1 text-[11px] leading-4 text-muted-foreground" style={{ top: `${(y(t) / h) * 100}%` }}>
            {fmt.num(t)}
          </span>
        ))}
        <span className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary ring-4 ring-primary/20" style={{ left: "100%", top: `${(y(values[values.length - 1]) / h) * 100}%` }} />
      </div>
    </div>
  );
}

function ScheduleSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const c = useCopy(adminCopy);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("20:00");
  const [minutes, setMinutes] = useState("25");
  const [count, setCount] = useState("25");
  const ok = title.trim() && date && time && Number(minutes) > 0 && Number(count) > 0;
  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={onOpenChange}
      title={c.schedule}
      footer={
        <Button
          size="xl"
          className="w-full"
          disabled={!ok}
          onClick={() => {
            onOpenChange(false);
            setTitle("");
            toast.success(c.scheduled);
          }}
        >
          {c.schedule}
        </Button>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block sm:col-span-2">
          <span className="text-sm font-semibold">{c.examTitle}</span>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1.5 h-11" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">{c.date}</span>
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="mt-1.5 h-11" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">{c.timeLabel}</span>
          <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="mt-1.5 h-11" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">{c.minutes}</span>
          <Input type="number" inputMode="numeric" min={5} max={120} value={minutes} onChange={(e) => setMinutes(e.target.value)} className="mt-1.5 h-11" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">{c.qCount}</span>
          <Input type="number" inputMode="numeric" min={5} max={100} value={count} onChange={(e) => setCount(e.target.value)} className="mt-1.5 h-11" />
        </label>
      </div>
    </ResponsiveSheet>
  );
}
