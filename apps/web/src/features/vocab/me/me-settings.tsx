"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { ListGroup, ListRow } from "@/components/shared/list";
import { Segmented } from "@/components/shared/segmented";
import { LanguageToggle, ThemeToggle } from "@/components/app/prefs-controls";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { promptInstall, usePwaInstall } from "@/lib/pwa-install";
import { speak } from "@/lib/vocab";
import { englishVoices, onVoicesChanged } from "@/lib/voice";
import { useVocab } from "@/stores/vocab-store";
import { TimesFields } from "@/features/vocab/profile/profile-fields";
import { useSessions } from "@/features/vocab/profile/use-profile";
import { meCopy } from "./copy";

const GOALS = ["30", "50", "80"] as const;

/** The English voices this browser offers, refreshed when it finishes loading them. */
function useEnglishVoices() {
  const [voices, setVoices] = useState<{ uri: string; name: string; lang: string }[]>([]);
  useEffect(() => {
    const read = () => setVoices(englishVoices().map((v) => ({ uri: v.voiceURI, name: v.name, lang: v.lang })));
    read();
    return onVoicesChanged(read);
  }, []);
  return voices;
}

/** Practice settings from the vocab store, then language and theme, then installing the app. */
export function MeSettings() {
  const c = useCopy(meCopy);
  const { fmt } = usePrefs();
  const settings = useVocab((s) => s.settings);
  const setSetting = useVocab((s) => s.setSetting);
  const install = usePwaInstall();
  const voices = useEnglishVoices();
  const sessions = useSessions();
  const hasProfile = useVocab((s) => Boolean(s.profile));
  const updateProfile = useVocab((s) => s.updateProfile);
  const goal = (GOALS as readonly string[]).includes(String(settings.dailyGoal)) ? (String(settings.dailyGoal) as (typeof GOALS)[number]) : "50";
  const rateText = fill(c.rateValue, { n: fmt.num(settings.rate, { minimumFractionDigits: 1, maximumFractionDigits: 2 }) });

  const installSub =
    install.platform === "installed" ? c.installed : install.canPrompt ? c.installReady : install.platform === "ios" ? c.installIos : install.platform === "in-app" ? c.installInApp : install.platform === "desktop" ? c.installDesktop : c.installAndroid;

  return (
    <div className="space-y-6">
      <ListGroup title={c.settings}>
        <ListRow title={c.bnFirst} subtitle={c.bnFirstSub} trailing={<Switch checked={settings.bnFirst} onCheckedChange={(v) => setSetting("bnFirst", v)} aria-label={c.bnFirst} />} />
        <ListRow title={c.autoSpeak} subtitle={c.autoSpeakSub} trailing={<Switch checked={settings.autoSpeak} onCheckedChange={(v) => setSetting("autoSpeak", v)} aria-label={c.autoSpeak} />} />
        <div className="px-4 py-3.5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[15px]">{c.rate}</p>
            <span className="num text-sm text-muted-foreground">{rateText}</span>
          </div>
          <Slider className="mt-4" value={[settings.rate]} min={0.7} max={1.1} step={0.05} onValueChange={([v]) => setSetting("rate", Math.round(v * 100) / 100)} aria-label={c.rate} />
          <div className="mt-2 flex justify-between text-[12px] text-muted-foreground" aria-hidden>
            <span>{c.slower}</span>
            <span>{c.faster}</span>
          </div>
          <Button
            size="lg"
            variant="soft"
            className="mt-3 rounded-xl"
            onClick={() => {
              if (typeof window !== "undefined" && !("speechSynthesis" in window)) {
                toast(c.noVoice);
                return;
              }
              speak(c.testSentence, settings.rate);
            }}
          >
            <Volume2 />
            {c.testVoice}
          </Button>
        </div>
        {voices.length > 0 && (
          <div className="px-4 py-3.5">
            <label htmlFor="fluvo-voice" className="text-[15px]">
              {c.voice}
            </label>
            <select
              id="fluvo-voice"
              value={voices.some((v) => v.uri === settings.voice) ? settings.voice : ""}
              onChange={(e) => {
                setSetting("voice", e.target.value);
                speak(c.testSentence, settings.rate, e.target.value);
              }}
              className="mt-2 h-12 w-full rounded-xl bg-card px-3 text-[16px] ring-1 ring-input outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">{c.voiceAuto}</option>
              {voices.map((v) => (
                <option key={v.uri} value={v.uri}>
                  {`${v.name} (${v.lang})`}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[13px] text-muted-foreground">{c.voiceSub}</p>
          </div>
        )}
        <div className="space-y-3 px-4 py-3.5">
          <div>
            <p className="text-[15px]">{c.goal}</p>
            <p className="text-[13px] text-muted-foreground">{c.goalSub}</p>
          </div>
          <Segmented
            size="sm"
            ariaLabel={c.goal}
            value={goal}
            onChange={(v) => {
              setSetting("dailyGoal", Number(v));
              toast(c.saved, { duration: 1200 });
            }}
            options={GOALS.map((g) => ({ value: g, label: fill(c.goalValue, { n: fmt.num(Number(g)) }) }))}
          />
        </div>
      </ListGroup>

      {hasProfile && (
        <ListGroup title={c.times} footer={c.timesSub}>
          <div className="px-4 py-3.5">
            <TimesFields
              morning={sessions.morning}
              evening={sessions.evening}
              onMorning={(h) => {
                updateProfile({ morning: h });
                toast(c.saved, { duration: 1200 });
              }}
              onEvening={(h) => {
                updateProfile({ evening: h });
                toast(c.saved, { duration: 1200 });
              }}
            />
          </div>
        </ListGroup>
      )}

      <ListGroup title={c.look}>
        <div className="space-y-3 px-4 py-3.5">
          <p className="text-[15px]">{c.appLanguage}</p>
          <LanguageToggle />
        </div>
        <div className="space-y-3 px-4 py-3.5">
          <p className="text-[15px]">{c.theme}</p>
          <ThemeToggle labels={{ light: c.light, dark: c.dark }} />
        </div>
      </ListGroup>

      <ListGroup title={c.app}>
        <ListRow
          title={c.install}
          subtitle={installSub}
          trailing={
            install.canPrompt && install.platform !== "installed" ? (
              <Button
                size="lg"
                className="rounded-xl"
                onClick={async () => {
                  if ((await promptInstall()) === "accepted") toast.success(c.installDone);
                }}
              >
                {c.installCta}
              </Button>
            ) : null
          }
        />
      </ListGroup>
    </div>
  );
}
