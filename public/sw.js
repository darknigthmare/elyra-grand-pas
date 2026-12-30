const prefix = "elyra-game-";
const cacheName = prefix + "v1-" + new URL(self.location.href).searchParams.get("build");
const worlds = ["vallee-elyra", "royaumes-couronne", "neo-arcadia", "noctis-hollow", "helios-9", "xibalba-verte", "aetheria"];
const portraits = ["lume", "milo", "brann", "wylla", "pixel", "nyx", "agathe", "corvus", "io", "sagan", "tala", "olm", "ael", "orion"];
const artwork = new Set([
  "/manifest.webmanifest", "/favicon.svg", "/icon-192.png", "/icon-512.png",
  "/assets/elyra-avatar.png", "/assets/elyra-walk-cycle-v2.webp",
  ...worlds.flatMap((id) => ["/worlds/" + id + ".webp", "/worlds/layers/" + id + "-layers.webp"]),
  ...portraits.map((id) => "/portraits/" + id + ".svg"),
]);

// Keep a complete, anonymous snapshot. A failed install leaves the working version active.
async function installGame() {
  const options = { cache: "reload", credentials: "omit", redirect: "error" };
  const page = await fetch("/", options);
  if (!page.ok || /private|no-store/i.test(page.headers.get("cache-control"))) throw new Error("No public game page");
  const html = await page.clone().text();
  const chunks = new Set(Array.from(
    html.matchAll(/(?:src|href)="(\/_next\/static\/chunks\/[^"]+\.(?:js|css)(?:\?[^"]*)?)"/g),
    (match) => match[1].replaceAll("&amp;", "&"),
  ));
  const styles = [...chunks].filter((path) => path.split("?")[0].endsWith(".css"));
  if (!styles.length || ![...chunks].some((path) => path.split("?")[0].endsWith(".js"))) {
    throw new Error("No production bundle");
  }

  const cache = await caches.open(cacheName);
  const fonts = new Set();
  for (const style of styles) {
    const response = await fetch(style, options);
    if (!response.ok) throw new Error("Stylesheet unavailable");
    const css = await response.clone().text();
    for (const match of css.matchAll(/url\(["']?([^"')]+\.woff2(?:\?[^"')]*)?)["']?\)/g)) {
      const font = new URL(match[1], response.url);
      if (font.origin === self.location.origin && font.pathname.startsWith("/_next/static/media/")) fonts.add(font.href);
    }
    await cache.put(style, response);
    chunks.delete(style);
  }
  await cache.addAll([...artwork, ...chunks, ...fonts].map((path) => new Request(path, options)));
  await cache.put("/", page);
  await self.skipWaiting();
}

self.addEventListener("install", (event) => event.waitUntil(installGame()));
self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const old = (await caches.keys()).filter((key) => key.startsWith(prefix) && key !== cacheName);
    await Promise.all(old.map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  const home = request.mode === "navigate" && url.pathname === "/" && !url.search;
  const asset = artwork.has(url.pathname) && !url.search;
  const bundle = url.pathname.startsWith("/_next/static/");
  if (!home && !asset && !bundle) return;

  event.respondWith((async () => {
    const cached = await caches.match(request, { cacheName, ignoreVary: true });
    if (cached && bundle) return cached;
    try {
      return await fetch(request);
    } catch (error) {
      if (cached) return cached;
      throw error;
    }
  })());
});
