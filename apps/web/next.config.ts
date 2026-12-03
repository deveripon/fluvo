import { execSync } from "node:child_process";
import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

/**
 * The release this build is: the commit Vercel builds, or the local commit for a local build. Every
 * page carries it in a meta tag, and the service worker compares it with the network copy, so a
 * phone moves to a new release (a new day's words) on the open it appears (Ripon, 3 Dec 2026).
 */
const release = (process.env.VERCEL_GIT_COMMIT_SHA || execSync("git rev-parse HEAD").toString().trim()).slice(0, 12);

const withNextIntl = createNextIntlPlugin({
  requestConfig: "./src/i18n/request.ts",
  experimental: {
    // Generates a type declaration so every t("…") key is checked at build time.
    createMessagesDeclaration: "./messages/en.json",
  },
});

const nextConfig: NextConfig = {
  // Shared DTOs are TypeScript source; Next compiles them with the app.
  transpilePackages: ["@plusmcq/contracts"],
  reactStrictMode: true,
  devIndicators: false,
  poweredByHeader: false,
  env: { FLUVOC_RELEASE: release },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75, 85],
  },
  experimental: {
    optimizePackageImports: ["lucide-react", "recharts", "motion"],
  },
  // Usage counts go to PostHog's US region through the app's own address (lib/analytics.ts), so
  // the browser makes no third-party request and the service worker, which skips /api/, never
  // caches them. The client posts without a trailing slash; PostHog's batch endpoint takes one.
  // The sentence-structure chapter moved into the grammar chapters on 4 Dec 2026, a day after it shipped.
  async redirects() {
    return [{ source: "/learn/structure", destination: "/learn/grammar/structure", permanent: false }];
  },
  async rewrites() {
    return [{ source: "/api/ingest/batch", destination: "https://us.i.posthog.com/batch/" }];
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
