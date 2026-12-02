import type { MetadataRoute } from "next";

/** Installable PWA: opens full-screen on the Today tab like a native app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/today",
    name: "Fluvoc",
    short_name: "Fluvoc",
    description: "50 English words a day with flashcards, spaced repetition and Bangla meanings.",
    start_url: "/today?source=pwa",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#f4f7f3",
    theme_color: "#f4f7f3",
    lang: "en",
    dir: "ltr",
    categories: ["education"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Learn new words", short_name: "New words", url: "/study/new", icons: [{ src: "/icons/shortcut-96.png", sizes: "96x96" }] },
      { name: "Today's review", short_name: "Review", url: "/study/review", icons: [{ src: "/icons/shortcut-96.png", sizes: "96x96" }] },
    ],
  };
}
