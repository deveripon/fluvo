"use client";

import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Emoji3D } from "@/components/media/emoji-3d";
import { ForwardLink } from "@/components/shared/nav-link";
import { useFormat } from "@/components/providers/prefs-provider";
import { defineCopy, fill } from "@/i18n/copy";
import { useCopy } from "@/i18n/use-copy";
import { dayKey } from "@/lib/day";
import { useProgress } from "@/stores/progress-store";
import { useMyControls, type ParentControls } from "@/stores/parent-controls";

const gateCopy = defineCopy({
  offTitle: { bn: "অভিভাবক এটি বন্ধ রেখেছেন", en: "Your parent has turned this off" },
  offBody: { bn: "{what} এখন তোমার অ্যাকাউন্টে বন্ধ। দরকার হলে অভিভাবককে তাঁর অ্যাপের সেটিংস থেকে চালু করতে বলো।", en: "{what} is off for your account. If you need it, ask your parent to turn it on in their app's settings." },
  limitTitle: { bn: "আজকের পড়ার সময় শেষ", en: "That's today's study time" },
  limitBody: { bn: "অভিভাবক দিনে {t} ঠিক করেছেন, আর তুমি আজ {done} পড়েছ। এবার বিশ্রাম নাও, কাল আবার।", en: "Your parent set {t} a day and you've studied {done} today. Time to rest; pick it up tomorrow." },
  limitGo: { bn: "তবুও এই সেটটি শেষ করব", en: "Finish this one anyway" },
  limitNote: { bn: "অভিভাবকের সাপ্তাহিক রিপোর্টে মোট সময় দেখানো হয়।", en: "Your parent's weekly report shows the total time." },
  back: { bn: "ফিরে যাও", en: "Go back" },
  battles: { bn: "ব্যাটল", en: "Battles" },
  tutor: { bn: "AI টিউটর", en: "The AI tutor" },
  photo: { bn: "ছবি তুলে প্রশ্ন", en: "Photo doubts" },
});

type Feature = "practice" | "battles" | "tutor" | "photo";
const SWITCH: Partial<Record<Feature, keyof ParentControls>> = { battles: "battles", tutor: "aiTutor", photo: "photoDoubt" };
const OK_KEY = "plusmcq-limit-ok";
const noop = () => () => {};
function passedToday() {
  try {
    return sessionStorage.getItem(OK_KEY) === dayKey();
  } catch {
    return false;
  }
}

/**
 * PAR-07: what a parent's controls mean in the child's app. A switched-off feature is closed;
 * the daily time limit is a reminder the child can pass once a day, and never stops an exam.
 */
export function useParentGate(feature: Feature): { kind: "off" | "limit"; controls: ParentControls; minutes: number } | null {
  const controls = useMyControls();
  const minutes = useProgress((s) => s.days[dayKey()]?.minutes ?? 0);
  const passed = useSyncExternalStore(noop, passedToday, () => false);
  if (!controls) return null;
  const key = SWITCH[feature];
  if (key && controls[key] === false) return { kind: "off", controls, minutes };
  if ((feature === "practice" || feature === "battles") && !passed && minutes >= controls.dailyLimitMinutes) return { kind: "limit", controls, minutes };
  return null;
}

export function ParentGateScreen({ feature, gate, back, onPass }: { feature: Feature; gate: NonNullable<ReturnType<typeof useParentGate>>; back: string; onPass?: () => void }) {
  const c = useCopy(gateCopy);
  const fmt = useFormat();
  const what = feature === "battles" ? c.battles : feature === "tutor" ? c.tutor : feature === "photo" ? c.photo : "";
  return (
    <div className="mx-auto max-w-sm py-14 text-center" role="status">
      <Emoji3D name={gate.kind === "off" ? "house" : "crescent-moon"} size={84} className="mx-auto" />
      <p className="mt-4 text-xl font-semibold text-balance">{gate.kind === "off" ? c.offTitle : c.limitTitle}</p>
      <p className="mt-2 text-muted-foreground">{gate.kind === "off" ? fill(c.offBody, { what }) : fill(c.limitBody, { t: fmt.duration(gate.controls.dailyLimitMinutes * 60), done: fmt.duration(Math.round(gate.minutes) * 60) })}</p>
      <div className="mt-6 grid gap-2">
        <Button asChild size="xl">
          <ForwardLink href={back}>{c.back}</ForwardLink>
        </Button>
        {gate.kind === "limit" && onPass && (
          <>
            <Button
              size="xl"
              variant="ghost"
              onClick={() => {
                try {
                  sessionStorage.setItem(OK_KEY, dayKey());
                } catch {
                  /* blocked storage: it asks again next set */
                }
                onPass();
              }}
            >
              {c.limitGo}
            </Button>
            <p className="text-[12.5px] text-muted-foreground">{c.limitNote}</p>
          </>
        )}
      </div>
    </div>
  );
}

/** For whole screens (tutor, photo doubts, battles): the screen, or the parent's note in its place. */
export function ParentGate({ feature, back, children }: { feature: Feature; back: string; children: React.ReactNode }) {
  const gate = useParentGate(feature);
  const [passed, setPassed] = useState(false);
  if (gate && !(gate.kind === "limit" && passed)) return <ParentGateScreen feature={feature} gate={gate} back={back} onPass={() => setPassed(true)} />;
  return <>{children}</>;
}
