/* Sangam service worker: registered in production by components/ServiceWorkerRegistrar.tsx.
 *
 * Kept deliberately small. Live data must never come from a cache, so:
 * - /api/* and /auth/* (any origin), non-GET and cross-origin requests are not
 *   intercepted and go straight to the network.
 * - Page navigations are network-first; the cached /offline.html is shown only
 *   when the network fails. Page HTML itself is never cached.
 * - Only content-hashed build assets (/_next/static/*) and the PWA icons are
 *   cached, cache-first.
 *
 * Bump VERSION to drop every cache from older workers.
 */
const VERSION = "v1";
const CACHE_PREFIX = "sangam-";
const STATIC_CACHE = `${CACHE_PREFIX}static-${VERSION}`;
const OFFLINE_URL = "/offline.html";
const PRECACHE_URLS = [
  OFFLINE_URL,
  "/icons/pwa/icon-192.png",
  "/icons/pwa/icon-512.png",
];
const MAX_STATIC_ENTRIES = 200;

const NETWORK_ONLY_PREFIXES = ["/api/", "/auth/"];
const CACHE_FIRST_PREFIXES = ["/_next/static/", "/icons/pwa/"];

function isNetworkOnly(url) {
  return NETWORK_ONLY_PREFIXES.some(
    (prefix) => url.pathname === prefix.slice(0, -1) || url.pathname.startsWith(prefix),
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) => cache.addAll(PRECACHE_URLS.map((url) => new Request(url, { cache: "reload" }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(CACHE_PREFIX) && key !== STATIC_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function trimCache(cache) {
  const keys = await cache.keys();
  const excess = keys.length - MAX_STATIC_ENTRIES;
  for (let i = 0; i < excess; i++) {
    if (!PRECACHE_URLS.includes(new URL(keys[i].url).pathname)) await cache.delete(keys[i]);
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok && response.type === "basic") {
    await cache.put(request, response.clone());
    trimCache(cache);
  }
  return response;
}

async function networkFirstNavigation(request) {
  try {
    return await fetch(request);
  } catch (error) {
    const offline = await caches.match(OFFLINE_URL);
    if (offline) return offline;
    throw error;
  }
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (isNetworkOnly(url)) return;
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstNavigation(request));
    return;
  }

  if (CACHE_FIRST_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) {
    event.respondWith(cacheFirst(request));
  }
});
