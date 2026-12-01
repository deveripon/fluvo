import { StrictMode, useEffect, useMemo, useSyncExternalStore } from "react";
import { createRoot } from "react-dom/client";
import { AppProviders } from "@/components/providers/app-providers";
import { LogoMark } from "@/components/brand/logo";
import { parsePrefs, PREFS_COOKIE } from "@/i18n/config";
import { NextIntlClientProvider } from "./shims/next-intl";
import { cookieStore, onCookieChange } from "./shims/next-headers";
import { useCurrentLocale } from "./shims/locale";
import { RouterView } from "./runtime/router";
import { routes } from "./.generated/routes";

/**
 * Entry for the static build: the same providers as app/layout.tsx, with language and
 * display preferences read from local storage instead of cookies.
 */
const readPrefs = () => cookieStore().get(PREFS_COOKIE)?.value ?? "";

function Root() {
  const locale = useCurrentLocale();
  const raw = useSyncExternalStore(onCookieChange, readPrefs, readPrefs);
  const prefs = useMemo(() => parsePrefs(raw || undefined, locale), [raw, locale]);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = locale;
    html.classList.add("h-full");
    html.style.setProperty("--text-scale", String(prefs.textScale));
    html.dataset.dyslexia = String(prefs.dyslexia);
    html.dataset.reduceMotion = String(prefs.reduceMotion);
    html.dataset.dataSaver = String(prefs.dataSaver);
    document.body.classList.add("min-h-full");
  }, [locale, prefs]);

  return (
    <NextIntlClientProvider>
      <AppProviders prefs={prefs}>
        <RouterView routes={routes} fallback={<Splash />} />
      </AppProviders>
    </NextIntlClientProvider>
  );
}

function Splash() {
  return (
    <div className="grid min-h-dvh place-items-center">
      <LogoMark className="size-12 animate-pulse" />
    </div>
  );
}

createRoot(document.getElementById("plusmcq-root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
