"use client";

import { MotionConfig } from "motion/react";
import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/sonner";
import { PrefsProvider } from "./prefs-provider";
import { ServiceWorker } from "./service-worker";
import { NetworkBanner } from "./network-banner";
import { StoreHydrator } from "@/stores/hydrate";
import { WebVitals } from "./web-vitals";
import { Analytics } from "./analytics";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <PrefsProvider>
        {/* Transforms and layout animations switch off for people who ask the OS for less motion. */}
        <MotionConfig reducedMotion="user">
        <TooltipProvider delayDuration={300}>
          {children}
          <NetworkBanner />
          <Toaster position="top-center" offset={16} mobileOffset={{ top: "calc(var(--safe-top) + 12px)" }} />
          <ServiceWorker />
          <StoreHydrator />
          <WebVitals />
          <Analytics />
        </TooltipProvider>
        </MotionConfig>
      </PrefsProvider>
    </ThemeProvider>
  );
}
