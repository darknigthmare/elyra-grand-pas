import { build } from "esbuild";
import { glob, mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

// A single file that can be copied to another computer, without a web server.
// Use the same game, styles and data as the PWA. Blob URLs keep the atlas
// payload out of React's inline styles on each step.
const images = {};
for await (const path of glob(["worlds/**/*.webp", "portraits/*.svg"], { cwd: "public" })) {
  images["/" + path.replaceAll("\\", "/")] = await readFile(resolve("public", path), "base64");
}

const { outputFiles } = await build({
  stdin: {
    resolveDir: process.cwd(),
    loader: "tsx",
    contents: `
      import { createRoot } from "react-dom/client";
      import { GrandPasGameV2 } from "./app/GrandPasGameV2";
      import { embeddedArt } from "./app/Art";
      import "@fontsource-variable/lora";
      import "@fontsource-variable/nunito-sans";
      import "@fontsource/cinzel/latin-700.css";
      import "./app/globals.css";
      import "./app/v2.css";

      const art = document.getElementById("art");
      for (const [path, data] of Object.entries(JSON.parse(art.textContent))) {
        const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
        const type = path.endsWith(".svg") ? "image/svg+xml" : "image/webp";
        embeddedArt.set(path, URL.createObjectURL(new Blob([bytes], {type})));
      }
      art.remove();
      createRoot(document.getElementById("game")).render(<GrandPasGameV2/>);
    `,
  },
  bundle: true,
  minify: true,
  write: false,
  jsx: "automatic",
  outfile: "elyra.js",
  define: { "process.env.NODE_ENV": '"production"' },
  loader: { ".woff2": "dataurl", ".webp": "dataurl", ".png": "dataurl" },
  plugins: [{
    name: "public-sprites",
    setup(builder) {
      builder.onResolve({ filter: /^\/assets\// }, ({ path }) => ({ path: resolve("public", path.slice(1)) }));
    },
  }],
});

const licenses = await Promise.all([
  "react", "react-dom", "scheduler", "lucide-react",
  "@fontsource-variable/lora", "@fontsource-variable/nunito-sans", "@fontsource/cinzel",
].map(async name => name + "\n" + await readFile(resolve("node_modules", name, "LICENSE"), "utf8")));

const css = outputFiles.find(file => file.path.endsWith(".css")).text;
const js = outputFiles.find(file => file.path.endsWith(".js")).text;
const html = `<!doctype html>
<html lang="fr"><head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Élyra — Chroniques du Grand Pas</title>
<style>${css}</style></head>
<body><div id="game"></div>
<script id="art" type="application/json">${JSON.stringify(images)}</script>
<script type="text/plain" id="licenses">${licenses.join("\n\n")}</script>
<script>${js}</script>
</body></html>`;
await mkdir("outputs", { recursive: true });
await writeFile("outputs/elyra.html", html);
console.log("outputs/elyra.html", (Buffer.byteLength(html) / 1e6).toFixed(1), "Mo");
