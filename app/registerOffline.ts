export function registerOffline() {
  if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

  // Next changes the filenames on deployment. Trigger a new worker installation
  // only when the production bundle changes, even when sw.js itself did not.
  const chunks = Array.from(
    document.querySelectorAll('script[src^="/_next/static/"],link[rel="stylesheet"][href^="/_next/static/"]'),
    (tag) => tag.getAttribute("src") || tag.getAttribute("href"),
  ).sort();
  if (!chunks.length) return;
  const bundle = new TextEncoder().encode(chunks.join("\n"));
  void crypto.subtle.digest("SHA-256", bundle).then((digest) => {
    const version = Array.from(new Uint8Array(digest, 0, 12), (n) => n.toString(16).padStart(2, "0")).join("");
    return navigator.serviceWorker.register("/sw.js?build=" + version, { updateViaCache: "none" });
  }).catch(() => {
    // Private browsing or a weak connection may prevent installation. Play online.
  });
}
