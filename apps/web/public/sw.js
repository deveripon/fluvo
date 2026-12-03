/*
 * Fluvoc service worker, offline first (Ripon, 2 Dec 2026: "even the network is slow, the app runs
 * very smoothly"; every navigation within 100 ms). Pages are prebuilt, so the worker can keep
 * them: on install it saves every main screen and every script and style they use, and from then
 * on pages and page data are answered from the phone at once and refreshed in the background
 * (stale while revalidate). Only the Talk API needs the network. A new version replaces the old
 * caches when it activates; the refreshed pages show on the next open.
 *
 * A new release (each morning's words, or a fix) is found on the open it appears, not the one
 * after (Ripon, 3 Dec 2026): the app asks the worker to fetch the page in view and compare the
 * release tag in its head. A newer release replaces every saved page, then the app reloads into
 * it, or offers it if the learner is already busy (lib/release.ts, providers/service-worker.tsx).
 */
// Raise this when a release must reach installed phones at once: a new value makes every phone
// install the worker again and fetch fresh pages (v3, 2 Dec 2026: the usage counter).
const VERSION = "fluvo-v3";
const STATIC = `${VERSION}-static`;
const PAGES = `${VERSION}-pages`;
const OFFLINE_URL = "/offline";
const SHELL = [
  "/today",
  "/learn",
  "/practice",
  "/talk",
  "/me",
  "/words",
  "/learn/sentences",
  "/learn/tenses",
  "/learn/verbs",
  "/learn/idioms",
  "/learn/phrases",
  "/learn/mistakes",
  "/study/new",
  "/study/review",
  "/study/day",
  "/study/quick",
  "/study/hard",
  "/study/word",
  "/welcome",
  OFFLINE_URL,
];
const FILES = ["/manifest.webmanifest", "/icons/icon-192.png", "/icons/icon.svg"];
const ASSET = /\/_next\/static\/[^"'\\)\s]+/g;
const DAY_PAGE = /\/learn\/\d{4}-\d{2}-\d{2}(?=["'])/g;
const DAY_PATH = /^\/learn\/\d{4}-\d{2}-\d{2}$/;
/** The release a page belongs to, from the fluvoc-release tag in its head (app/layout.tsx). */
const RELEASE = /<meta name="fluvoc-release" content="([^"]+)"/;
const releaseOf = (html) => (html.match(RELEASE) || [])[1] || null;

/** A page's cache key: its path alone, since pages read their query on the phone. */
const pageKey = (url) => new Request(url.origin + url.pathname);
/** Page data for client navigation (React Server Components), kept apart from the page itself. */
const isData = (request) => request.headers.get("RSC") === "1";
const dataKey = (url) => new Request(url.href + (url.search ? "&" : "?") + "__sw=rsc");

async function savePages(urls, pages, statics) {
  const texts = await Promise.allSettled(
    urls.map(async (u) => {
      const res = await fetch(u, { credentials: "same-origin" });
      if (!res.ok || res.redirected) return "";
      await pages.put(u, res.clone());
      return res.text();
    }),
  );
  const html = texts.map((t) => (t.status === "fulfilled" ? t.value : "")).join("\n");
  const assets = [...new Set(html.match(ASSET) || [])];
  await Promise.allSettled(
    assets.map(async (a) => {
      if (await statics.match(a)) return;
      const res = await fetch(a);
      if (res.ok) await statics.put(a, res);
    }),
  );
  return html;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const pages = await caches.open(PAGES);
      const statics = await caches.open(STATIC);
      await Promise.allSettled(FILES.map((f) => statics.add(f)));
      const html = await savePages(SHELL, pages, statics);
      // Every day page Learn links to, so any earlier day opens offline too.
      const days = [...new Set(html.match(DAY_PAGE) || [])];
      await savePages(days, pages, statics);
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

const isStatic = (url) =>
  url.pathname.startsWith("/_next/static/") ||
  /^\/(3d|covers|schools|icons|brands|figures|avatar)\//.test(url.pathname) ||
  url.hostname === "fonts.gstatic.com";

/** Saves every script and style a page uses that the phone does not have yet. */
async function saveAssetsOf(html) {
  const statics = await caches.open(STATIC);
  const assets = [...new Set(html.match(ASSET) || [])];
  await Promise.allSettled(
    assets.map(async (a) => {
      if (await statics.match(a)) return;
      const res = await fetch(a);
      if (res.ok) await statics.put(a, res);
    }),
  );
}

/**
 * Answers from the phone when it can and refreshes the copy in the background. A refreshed page
 * also brings its scripts and styles, so a page saved after a new release still opens offline.
 */
async function staleWhileRevalidate(event, request, key, isPage) {
  const cache = await caches.open(PAGES);
  const cached = await cache.match(key);
  const network = fetch(request).then((res) => {
    if (res.ok && res.type === "basic" && !res.redirected) {
      const copy = res.clone();
      event.waitUntil(cache.put(key, copy));
      if (isPage) event.waitUntil(res.clone().text().then(saveAssetsOf).catch(() => undefined));
    }
    return res;
  });
  if (cached) {
    event.waitUntil(network.catch(() => undefined));
    return cached;
  }
  try {
    return await network;
  } catch (err) {
    if (isPage) return (await caches.match(OFFLINE_URL)) || Response.error();
    throw err;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin && url.hostname !== "fonts.gstatic.com") return;
  if (url.pathname.startsWith("/api/") || url.pathname === "/sw.js") return;

  // Hashed files never change: the phone's copy first.
  if (isStatic(url)) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              event.waitUntil(caches.open(STATIC).then((c) => c.put(request, copy)));
            }
            return res;
          }),
      ),
    );
    return;
  }

  if (isData(request)) {
    event.respondWith(staleWhileRevalidate(event, request, dataKey(url), false));
    return;
  }
  if (request.mode === "navigate") {
    event.respondWith(staleWhileRevalidate(event, request, pageKey(url), true));
  }
});

/**
 * Moves the saved pages to a new release. Everything saved belongs to the old one, so it is
 * dropped; the page in view is kept from the network copy with its scripts and styles, so a reload
 * shows the new release at once. The main screens and the day pages that were saved are fetched
 * again in the background, so the app still opens offline.
 */
async function adoptRelease(event, key, res, html) {
  const pages = await caches.open(PAGES);
  const statics = await caches.open(STATIC);
  const saved = await pages.keys();
  const days = [...new Set(saved.map((r) => new URL(r.url).pathname).filter((p) => DAY_PATH.test(p)))];
  await Promise.all(saved.map((r) => pages.delete(r)));
  await pages.put(key, res);
  await saveAssetsOf(html);
  event.waitUntil(
    savePages(SHELL, pages, statics)
      .then(() => savePages(days, pages, statics))
      .catch(() => undefined),
  );
}

/*
 * OFF-03: a downloaded chapter caches its practice page and every script and style that page
 * needs, so the set opens with no connection. Replies with the bytes saved.
 */
self.addEventListener("message", (event) => {
  const msg = event.data || {};
  const reply = (data) => event.ports && event.ports[0] && event.ports[0].postMessage(data);
  /*
   * Is a newer release on the network? Fetches the page in view, past every cache, and compares
   * its release with the one the app runs. Answers "newer" only once the saved pages have moved,
   * "same" when nothing changed (with keepFresh the network copy is saved anyway, for the refresh
   * button), and "offline" when the network could not be reached.
   */
  if (msg.type === "check-release") {
    event.waitUntil(
      (async () => {
        try {
          const url = new URL(msg.url || "/", self.location.origin);
          const res = await fetch(url.pathname + url.search, { cache: "no-cache", credentials: "same-origin" });
          if (!res.ok || res.redirected) return reply({ status: "same" });
          const html = await res.clone().text();
          const fresh = releaseOf(html);
          if (fresh && msg.mine && fresh !== msg.mine) {
            await adoptRelease(event, pageKey(url), res, html);
            return reply({ status: "newer" });
          }
          if (msg.keepFresh) {
            await (await caches.open(PAGES)).put(pageKey(url), res);
            await saveAssetsOf(html);
          }
          reply({ status: "same" });
        } catch (e) {
          reply({ status: "offline" });
        }
      })(),
    );
  }
  if (msg.type === "cache-pages") {
    event.waitUntil(
      (async () => {
        const pages = await caches.open(PAGES);
        const statics = await caches.open(STATIC);
        let bytes = 0;
        for (const url of msg.urls || []) {
          try {
            const res = await fetch(url, { credentials: "include" });
            if (!res.ok) continue;
            const html = await res.clone().text();
            bytes += html.length;
            await pages.put(url, res);
            const assets = [...new Set(html.match(/\/_next\/static\/[^"'\\)\s]+/g) || [])];
            for (const a of assets) {
              if (await statics.match(a)) continue;
              const r = await fetch(a).catch(() => null);
              if (r && r.ok) {
                bytes += Number(r.headers.get("content-length") || 0);
                await statics.put(a, r);
              }
            }
          } catch (e) {
            /* one page failed; the rest still save */
          }
        }
        reply({ ok: true, bytes });
      })(),
    );
  }
  if (msg.type === "drop-pages") {
    event.waitUntil(
      caches.open(PAGES).then((c) => Promise.all((msg.urls || []).map((u) => c.delete(u)))).then(() => reply({ ok: true })),
    );
  }
});

/* Web push for reminders and live exams (NTF-04). */
self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : { title: "Fluvoc", body: "" };
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      data: { href: data.href || "/today" },
      tag: data.tag,
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const href = event.notification.data?.href || "/today";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ("focus" in client) {
          client.navigate(href);
          return client.focus();
        }
      }
      return self.clients.openWindow(href);
    }),
  );
});
