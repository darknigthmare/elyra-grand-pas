import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const file = (name) => fileURLToPath(new URL(name, import.meta.url));
const game = file("../outputs/elyra.html");
const source = await readFile(game, "utf8");
if (
  !["elyra-step-result", "elyra-resume", "elyraWidget", "ElyraWidget"].every((name) => source.includes(name))
) {
  throw new Error("Générez le jeu à jour avec npm run build:portable avant de préparer les applications.");
}
const icon = file("../public/icon-512.png");
// Keep the native build local. The game loads artwork from its embedded
// bundle and reads object URLs when exporting a postcard or a save.
const policy = [
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  "connect-src blob:",
  "font-src data:",
  "img-src data: blob:",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");
const offline = source.replace(
  "<head>",
  '<head><meta http-equiv="Content-Security-Policy" content="' + policy + '">',
);
if (source === offline) throw new Error("Document de jeu incomplet.");
const androidResources = file("android/app/src/main/res/drawable-nodpi/");
await mkdir(androidResources, { recursive: true });
await mkdir(file("generated/"), { recursive: true });
await Promise.all([
  writeFile(file("generated/elyra.html"), offline),
  copyFile(icon, file("android/app/src/main/res/drawable-nodpi/elyra_icon.png")),
  sharp(icon)
    .resize(1024, 1024, { kernel: "nearest" })
    .png()
    .toFile(file("ios/Elyra/Assets.xcassets/AppIcon.appiconset/Icon-1024.png")),
]);
console.log("Jeu et icônes prêts pour Android et iOS.");
