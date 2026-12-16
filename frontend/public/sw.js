const CACHE_PREFIX = "smart-gate-";
const CACHE_NAME = "smart-gate-v1";

const OFFLINE_URL = "/offline.html";

const STATIC_ASSETS = [
  OFFLINE_URL,
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_ASSETS))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) =>
                key.startsWith(CACHE_PREFIX) &&
                key !== CACHE_NAME,
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  // Never intercept mutations.
  if (request.method !== "GET") {
    return;
  }

  // Ignore external resources.
  if (url.origin !== self.location.origin) {
    return;
  }

  // Never cache authenticated API responses.
  if (url.pathname.startsWith("/api/")) {
    return;
  }

  // Navigation: always request fresh content.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cache = await caches.open(CACHE_NAME);
        const fallback = await cache.match(OFFLINE_URL);

        return fallback || Response.error();
      }),
    );

    return;
  }

  // Only cache explicitly approved public assets.
  const isPublicAsset = STATIC_ASSETS.includes(
    url.pathname,
  );

  const isProductionStaticAsset =
    self.location.search.includes("mode=production") &&
    url.pathname.startsWith("/_next/static/");

  if (!isPublicAsset && !isProductionStaticAsset) {
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE_NAME);

      const cached = await cache.match(request);

      if (cached) {
        return cached;
      }

      const response = await fetch(request);

      const cacheControl =
        response.headers.get("cache-control") || "";

      if (
        response.ok &&
        response.type === "basic" &&
        !/no-store|private/i.test(cacheControl)
      ) {
        await cache.put(request, response.clone());
      }

      return response;
    })(),
  );
});