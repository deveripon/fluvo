import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Noto_Serif_Bengali } from "next/font/google";
import { getTranslations } from "next-intl/server";
import { defaultLocale } from "@/i18n/config";
import { PREFS_HEAD_SCRIPT } from "@/i18n/client-prefs";
import { AppProviders } from "@/components/providers/app-providers";
import { PWA_CAPTURE_SCRIPT } from "@/lib/pwa-capture";
import "./globals.css";

/** Interface face: Anek Bangla, a variable Bangla + Latin family with a width axis for compact numerals. */
const anek = Anek_Bangla({
  subsets: ["bengali", "latin"],
  variable: "--font-anek",
  axes: ["wdth"],
  display: "swap",
});

/**
 * Reading face for idioms, phrases and examples: the printed-paper feel of a board question. Not
 * preloaded: it is about 190 KB and only a few screens use it, so the browser fetches it when one
 * of them shows text in it (2 Dec 2026).
 */
const paper = Noto_Serif_Bengali({
  subsets: ["bengali", "latin"],
  variable: "--font-paper-serif",
  display: "swap",
  preload: false,
});

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("brand");
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: { default: t("title"), template: `%s · ${t("name")}` },
    description: t("description"),
    applicationName: t("name"),
    manifest: "/manifest.webmanifest",
    appleWebApp: { capable: true, title: t("name"), statusBarStyle: "default" },
    formatDetection: { telephone: false, email: false, address: false },
    icons: {
      icon: [
        { url: "/icons/icon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/icons/icon.svg", type: "image/svg+xml" },
      ],
      apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
    },
    other: { "mobile-web-app-capable": "yes" },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f7f3" },
    { media: "(prefers-color-scheme: dark)", color: "#0a1310" },
  ],
};

/**
 * The root reads no cookies or headers, so every page is built once and served as a file from the
 * nearest edge, and the service worker can keep it for offline use (Ripon, 2 Dec 2026: offline
 * first, every navigation within 100 ms). The phone's language and display settings are applied
 * by the head script before the first paint, then by PrefsProvider.
 */
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={defaultLocale} suppressHydrationWarning className={`${anek.variable} ${paper.variable} h-full`}>
      <head>
        {/* Which release this page belongs to; public/sw.js and lib/release.ts compare it with the network copy. */}
        <meta name="fluvoc-release" content={process.env.FLUVOC_RELEASE} />
        <script dangerouslySetInnerHTML={{ __html: PREFS_HEAD_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: PWA_CAPTURE_SCRIPT }} />
      </head>
      <body className="min-h-full">
        <AppProviders>{children}</AppProviders>
      </body>
    </html>
  );
}
