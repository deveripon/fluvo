/* Fluvo service worker: fast repeat loads and offline study (the word bank ships inside the app bundle). */
const VERSION = "fluvo-v1";
const STATIC = `${VERSION}-static`;
const PAGES = `${VERSION}-pages`;
const OFFLINE_URL = "/offline";
const PRECACHE = [OFFLINE_URL, "/today", "/learn", "/review", "/words", "/me", "/study/new", "/study/review", "/icons/icon-192.png", "/icons/icon.svg"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(STATIC).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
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

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin && url.hostname !== "fonts.gstatic.com") return;

  // Immutable assets: cache first.
  if (isStatic(url)) {
    event.respondWith(
      caches.match(request).then(
        (hit) =>
          hit ||
          fetch(request).then((res) => {
            if (res.ok) caches.open(STATIC).then((c) => c.put(request, res.clone()));
            return res;
          }),
      ),
    );
    return;
  }

  // Pages: network first, fall back to the last copy, then to the offline screen.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(PAGES).then((c) => c.put(request, copy));
          }
          return res;
        })
        .catch(async () => (await caches.match(request)) || (await caches.match(request, { ignoreSearch: true })) || (await caches.match(OFFLINE_URL))),
    );
  }
});

/*
 * OFF-03: a downloaded chapter caches its practice page and every script and style that page
 * needs, so the set opens with no connection. Replies with the bytes saved.
 */
self.addEventListener("message", (event) => {
  const msg = event.data || {};
  const reply = (data) => event.ports && event.ports[0] && event.ports[0].postMessage(data);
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
  const data = event.data ? event.data.json() : { title: "Fluvo", body: "" };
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
