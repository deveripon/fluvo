import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Noto_Serif_Bengali } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { getPrefs } from "@/i18n/prefs";
import { AppProviders } from "@/components/providers/app-providers";
import { PWA_CAPTURE_SCRIPT } from "@/lib/pwa-capture";
import "@/services/session.server";
import "katex/dist/katex.min.css";
import "./globals.css";

/** Interface face: Anek Bangla, a variable Bangla + Latin family with a width axis for compact numerals. */
const anek = Anek_Bangla({
  subsets: ["bengali", "latin"],
  variable: "--font-anek",
  axes: ["wdth"],
  display: "swap",
});

/** Reading face for question papers and explanations: the printed-paper feel of a board question. */
const paper = Noto_Serif_Bengali({
  subsets: ["bengali", "latin"],
  variable: "--font-paper-serif",
  display: "swap",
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

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { locale, prefs } = await getPrefs();
  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${anek.variable} ${paper.variable} h-full`}
      style={{ ["--text-scale" as string]: prefs.textScale }}
      data-dyslexia={prefs.dyslexia}
      data-reduce-motion={prefs.reduceMotion}
      data-data-saver={prefs.dataSaver}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PWA_CAPTURE_SCRIPT }} />
      </head>
      <body className="min-h-full">
        <NextIntlClientProvider>
          <AppProviders prefs={prefs}>{children}</AppProviders>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
