"use client";

import { useEffect, useRef, useState } from "react";
import { Download, Frame, Moon } from "lucide-react";
import { charts } from "./starCharts";
import { embeddedArt } from "./Art";
import { activeCompanion, friends } from "./rpg";
import { companionSprite } from "./Adventure";
import { UNIVERSE_BY_ID, type Universe } from "./gameData";
import type { GameSave } from "./gameEngine";
import styles from "./postcard.module.css";

const width = 1536;
const height = 864;
const ground = [712, 744, 708, 700, 672, 716, 684];

async function load(path: string) {
  const img = new Image();
  img.src = embeddedArt.get(path) ?? path;
  await img.decode();
  return img;
}

function sparkle(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.fill(new Path2D("M0 -1L.2 -.2 .8 0 .2 .2 0 1 -.2 .2 -.8 0 -.2 -.2Z"));
  ctx.restore();
}

function inscribe(ctx: CanvasRenderingContext2D, world: Universe) {
  ctx.shadowColor = "transparent";
  const shade = ctx.createLinearGradient(0, 0, 0, height);
  shade.addColorStop(0, "#09151e99");
  shade.addColorStop(0.25, "#09151e00");
  shade.addColorStop(0.7, "#09151e00");
  shade.addColorStop(1, "#071624cc");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
  const gold = ctx.createLinearGradient(0, 614, 0, 729);
  gold.addColorStop(0, "#fffad8");
  gold.addColorStop(0.48, "#ffeaac");
  gold.addColorStop(0.65, "#f7bf62");
  gold.addColorStop(1, "#ffedb7");
  ctx.strokeStyle = ctx.fillStyle = gold;
  ctx.lineWidth = 2;
  ctx.shadowColor = "#031426";
  ctx.shadowBlur = 7;
  ctx.strokeRect(28, 28, width - 56, height - 56);
  for (const x of [28, width - 28]) {
    for (const y of [28, height - 28]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(x === 28 ? 1 : -1, y === 28 ? 1 : -1);
      ctx.stroke(new Path2D("M0 72L19 53V19H53L72 0 M0 40L11 29V11H29L40 0"));
      sparkle(ctx, 19, 19, 12);
      ctx.restore();
    }
  }
  ctx.letterSpacing = "6px";
  ctx.font = "700 35px Cinzel, Georgia, serif";
  ctx.fillText("ÉLYRA", 86, 108);
  ctx.letterSpacing = "0px";
  ctx.font = '600 87px "Lora Variable", Georgia, serif';
  ctx.shadowBlur = 15;
  ctx.fillText(world.name, 85, 695, 810);
  ctx.fillStyle = "#fff1cb";
  ctx.font = '700 39px "Nunito Sans Variable", sans-serif';
  ctx.letterSpacing = "3px";
  sparkle(ctx, 100, 757, 16);
  ctx.fillText(world.routeName, 135, 770, 765);

  // The seven inlaid stones mark the card's position in the collection.
  for (let n = 1; n <= 7; n++) {
    ctx.fillStyle = n === world.order ? world.accent : "#fff3c994";
    sparkle(ctx, 1206 + n * 34, 758, n === world.order ? 18 : 8);
  }
}

function paint(
  canvas: HTMLCanvasElement,
  world: Universe,
  panorama: HTMLImageElement,
  sprite: HTMLImageElement,
  lume: HTMLImageElement | null,
  aura: string,
  night: boolean,
  frame: boolean,
) {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas");
  ctx.save();
  ctx.drawImage(panorama, 0, 0, width, height);
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, night ? "#101341d9" : "#ffd18814");
  sky.addColorStop(0.55, night ? "#5c3c8738" : "#fffcd400");
  sky.addColorStop(1, night ? "#02162c6b" : "#03352b18");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const x = 1062;
  const y = ground[world.order - 1];
  const glow = (cx: number, cy: number, radius: number, color: string) => {
    const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    halo.addColorStop(0, color);
    halo.addColorStop(1, color.slice(0, 7) + "00");
    ctx.fillStyle = halo;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
  };
  if (frame) glow(284, 774, 695, "#031322eb");
  if (aura) glow(x, y - 140, 246, aura + "cf");
  ctx.fillStyle = "#071820a1";
  ctx.beginPath();
  ctx.ellipse(x, y, 116, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.imageSmoothingEnabled = false;
  ctx.shadowColor = aura || "#14151e";
  ctx.shadowBlur = aura ? 18 : 8;
  ctx.drawImage(sprite, 0, 0, sprite.width / 4, sprite.height, x - 110, y - 382, 220, 440);
  if (lume) {
    glow(x - 138, y - 232, 100, "#ffe672d9");
    ctx.shadowColor = "#ffe08a";
    ctx.drawImage(lume, x - 178, y - 272, 80, 80);
  }
  ctx.fillStyle = "#fff5bb";
  ctx.shadowColor = "#ffe08a";
  ctx.shadowBlur = 12;
  for (let i = 1; i < (night ? 70 : 22); i++) {
    sparkle(ctx, 66 + ((i * 593) % 1400), 75 + ((i * 223) % (night ? 438 : 570)), i % 5 === 0 ? 9 : 3);
  }
  if (frame) inscribe(ctx, world);
  ctx.restore();
}

export function Postcard({ save, twilight }: { save: GameSave; twilight: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sprite = useRef<HTMLSpanElement>(null);
  const [night, setNight] = useState(twilight);
  const [frame, setFrame] = useState(true);
  const [result, setResult] = useState<{ key: string; url: string }>();
  const world = UNIVERSE_BY_ID[save.activeUniverseId];
  const companion = activeCompanion(save);
  const aura = save.aura ? charts[save.aura].color : "";
  const key = [world.id, night, frame, companion, aura].join("-");
  const ready = result?.key === key;
  const url = ready ? result.url : "";

  useEffect(() => {
    let live = true;
    let blobUrl = "";
    async function render() {
      // The portable build inlines the walk cycle in the sprite stylesheet.
      const css = getComputedStyle(sprite.current!).backgroundImage;
      const source = css.match(/^url\(["']?(.*?)["']?\)$/)?.[1] || "/assets/elyra-walk-cycle-v2.webp";
      const [art, hero, lume] = await Promise.all([
        load(world.image),
        load(source),
        companion ? load(companionSprite(companion)) : null,
        document.fonts.ready,
      ]);
      if (!live || !canvas.current) return;
      paint(canvas.current, world, art, hero, lume, aura, night, frame);
      canvas.current.toBlob((blob) => {
        if (!live) return;
        if (blob) blobUrl = URL.createObjectURL(blob);
        setResult({ key, url: blobUrl });
      }, "image/png");
    }
    void render().catch(() => {
      if (live) setResult({ key, url: "" });
    });
    return () => {
      live = false;
      if (blobUrl) URL.revokeObjectURL(blobUrl);
    };
  }, [aura, companion, frame, key, night, world]);

  return (
    <>
      <div className="eyebrow">Souvenir · {world.order} / 7</div>
      <h2>Carte postale</h2>
      <span className={"sprite " + styles.spriteSource} hidden ref={sprite} />
      <canvas
        ref={canvas}
        width={width}
        height={height}
        className={styles.card}
        role="img"
        aria-label={
          world.name +
          " · " +
          world.routeName +
          (companion ? " avec " + friends[companion].name : "") +
          (night ? " au crépuscule" : "")
        }
      />
      <div className={styles.options}>
        <button
          aria-pressed={night}
          onClick={() => {
            setResult(undefined);
            setNight(!night);
          }}
        >
          <Moon />
          Crépuscule
        </button>
        <button
          aria-pressed={frame}
          onClick={() => {
            setResult(undefined);
            setFrame(!frame);
          }}
        >
          <Frame />
          Légende
        </button>
      </div>
      {ready && !url && (
        <p role="alert">Impossible de préparer la carte. Rouvrez cet écran pour réessayer.</p>
      )}
      <a
        className={"gold " + styles.download}
        href={url || undefined}
        aria-disabled={!url}
        download={"elyra-" + world.id + (night ? "-crepuscule" : "") + ".png"}
      >
        <Download />
        {ready ? "Télécharger en PNG" : "Préparation…"}
      </a>
    </>
  );
}
