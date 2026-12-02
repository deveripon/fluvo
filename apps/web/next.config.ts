import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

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
