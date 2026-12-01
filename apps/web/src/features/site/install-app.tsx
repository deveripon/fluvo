"use client";

import Image from "next/image";
import { useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";
import { Copy, Download, EllipsisVertical, Home, RefreshCw, Share, SquarePlus, Store, WifiOff, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResponsiveSheet } from "@/components/shared/responsive-sheet";
import { TabLink } from "@/components/shared/nav-link";
import { useCopy } from "@/i18n/use-copy";
import { cn } from "@/lib/utils";
import { promptInstall, usePwaInstall, type InstallPlatform } from "@/lib/pwa-install";
import { siteCopy } from "./copy";

const noop = () => () => {};
const pageLink = () => `${location.origin}/#get-app`;

/**
 * OFF-04: one button for installing the web app. Where the browser offers its own install dialog
 * (Chrome, Edge, Samsung Internet on Android) the button opens it; elsewhere it shows the steps for
 * that phone, or a QR code on a computer so the page can be opened on the phone.
 */
export function InstallButton({ className, variant = "default", size = "xl", label }: { className?: string; variant?: "default" | "outline" | "ghost" | "secondary" | "inverse"; size?: "default" | "lg" | "xl"; label?: string }) {
  const c = useCopy(siteCopy);
  const { platform, canPrompt } = usePwaInstall();
  const [open, setOpen] = useState(false);

  if (platform === "installed")
    return (
      <Button asChild variant={variant} size={size} className={className}>
        <TabLink href="/today">{c.openApp}</TabLink>
      </Button>
    );

  async function install() {
    if (canPrompt) {
      const r = await promptInstall();
      if (r === "accepted") toast.success(c.installing);
      if (r !== "unavailable") return;
    }
    setOpen(true);
  }

  return (
    <>
      <Button variant={variant} size={size} className={className} onClick={install}>
        <Download />
        {label ?? c.installCta}
      </Button>
      <InstallSheet open={open} onOpenChange={setOpen} platform={platform} />
    </>
  );
}

function InstallSheet({ open, onOpenChange, platform }: { open: boolean; onOpenChange: (o: boolean) => void; platform: InstallPlatform }) {
  const c = useCopy(siteCopy);
  const link = useSyncExternalStore(noop, pageLink, () => "");
  const title = platform === "ios" ? c.iosTitle : platform === "in-app" ? c.inAppTitle : platform === "desktop" ? c.desktopTitle : c.androidTitle;
  const steps: { icon: React.ReactNode; text: string }[] =
    platform === "ios"
      ? [
          { icon: <Share />, text: c.ios1 },
          { icon: <SquarePlus />, text: c.ios2 },
          { icon: <Home />, text: c.ios3 },
        ]
      : platform === "in-app"
        ? [
            { icon: <EllipsisVertical />, text: c.inApp1 },
            { icon: <Share />, text: c.inApp2 },
            { icon: <Download />, text: c.inApp3 },
          ]
        : [
            { icon: <EllipsisVertical />, text: c.android1 },
            { icon: <SquarePlus />, text: c.android2 },
            { icon: <Home />, text: c.android3 },
          ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      toast.success(c.linkCopied);
    } catch {
      toast(link);
    }
  }

  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={onOpenChange}
      title={title}
      description={platform === "in-app" ? c.inAppSub : undefined}
      footer={
        platform === "in-app" ? (
          <Button size="xl" className="w-full" onClick={copy}>
            <Copy />
            {c.copyLink}
          </Button>
        ) : (
          <Button size="xl" variant="secondary" className="w-full" onClick={() => onOpenChange(false)}>
            {c.close}
          </Button>
        )
      }
    >
      {platform === "desktop" ? (
        <div className="pb-2 text-center">
          {link && (
            <div className="mx-auto w-fit rounded-2xl bg-white p-3 ring-1 ring-black/5">
              <QRCodeSVG value={link} size={176} fgColor="#0e1c17" bgColor="#ffffff" level="M" />
            </div>
          )}
          <p className="mt-4 font-semibold">{c.scanTitle}</p>
          <p className="mt-1 text-[14px] text-muted-foreground">{c.scanSub}</p>
          <p className="mt-5 border-t pt-4 text-[13px] text-muted-foreground">{c.desktopTip}</p>
        </div>
      ) : (
        <>
          <ol className="space-y-3 pb-1">
            {steps.map((s, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="num grid size-8 shrink-0 place-items-center rounded-full bg-brand-soft text-[14px] font-semibold text-brand-ink">{i + 1}</span>
                <span className="flex min-w-0 flex-1 items-start gap-2 pt-1 text-[15px] leading-snug">
                  <span className="mt-0.5 text-muted-foreground [&>svg]:size-4" aria-hidden>
                    {s.icon}
                  </span>
                  {s.text}
                </span>
              </li>
            ))}
          </ol>
          {platform === "android" && <p className="mt-3 text-[13px] text-muted-foreground">{c.androidNote}</p>}
        </>
      )}
    </ResponsiveSheet>
  );
}

function AppIcon({ size = 56, className }: { size?: number; className?: string }) {
  return <Image src="/icons/icon-192.png" alt="" width={size} height={size} className={cn("shrink-0 rounded-[22%] shadow-[0_6px_16px_-8px_rgba(0,0,0,.45)]", className)} />;
}

/** Under the hero on phones: the app's own icon and one button, like a store listing. */
export function HeroInstallStrip({ className }: { className?: string }) {
  const c = useCopy(siteCopy);
  const { platform } = usePwaInstall();
  if (platform === "installed") return null;
  return (
    <div className={cn("flex items-center gap-3 rounded-2xl bg-card p-3 ring-1 ring-border sm:max-w-md", className)}>
      <AppIcon size={48} />
      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-tight">{c.appName}</p>
        <p className="truncate text-[12.5px] text-muted-foreground">{c.stripNote}</p>
      </div>
      <InstallButton size="lg" className="h-10 rounded-xl px-4" label={c.getApp} />
    </div>
  );
}

/** The home page's "Get the app" section; the QR code shows on wider screens. */
export function GetAppSection() {
  const c = useCopy(siteCopy);
  const link = useSyncExternalStore(noop, pageLink, () => "");
  const points = [
    { icon: <Store />, text: c.appPoint1 },
    { icon: <WifiOff />, text: c.appPoint2 },
    { icon: <RefreshCw />, text: c.appPoint3 },
    { icon: <Zap />, text: c.appPoint4 },
  ];
  return (
    <section id="get-app" className="scroll-mt-20 border-y bg-surface-2">
      <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.2fr_1fr]">
        <div className="min-w-0">
          <h2 className="display-tight text-[1.8rem] leading-tight font-semibold text-balance sm:text-[2.2rem]">{c.appTitle}</h2>
          <p className="mt-3 max-w-xl text-muted-foreground">{c.appSub}</p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {points.map((p) => (
              <li key={p.text} className="flex items-start gap-3 text-[15px]">
                <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand-ink [&>svg]:size-4" aria-hidden>
                  {p.icon}
                </span>
                <span className="pt-1">{p.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-3xl bg-card p-5 ring-1 ring-border sm:p-6">
          <div className="flex items-center gap-4">
            <AppIcon size={64} />
            <div className="min-w-0">
              <p className="text-[1.2rem] leading-tight font-semibold">{c.appName}</p>
              <p className="text-[13.5px] text-muted-foreground">{c.appTag}</p>
            </div>
          </div>
          <InstallButton className="mt-5 w-full" />
          {link && (
            <div className="mt-6 hidden items-center gap-4 border-t pt-5 md:flex">
              <div className="rounded-xl bg-white p-2 ring-1 ring-black/5">
                <QRCodeSVG value={link} size={104} fgColor="#0e1c17" bgColor="#ffffff" level="M" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold">{c.scanTitle}</p>
                <p className="mt-1 text-[13.5px] text-muted-foreground">{c.scanSub}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
