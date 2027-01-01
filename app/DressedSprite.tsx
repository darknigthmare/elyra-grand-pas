"use client";

import { useEffect, useRef, useState } from "react";
import { collection, original, outfitKey, type Wardrobe } from "./wardrobe";

const baseKey = outfitKey(original);
const cache = new Map<string, string>();
const creating = new Map<string, Promise<string>>();
let sheet: HTMLImageElement | undefined;

// The portable app inlines the walk cycle in the sprite stylesheet.
async function walkCycle() {
  if (!sheet) {
    const sample = document.createElement("span");
    sample.className = "sprite";
    sample.style.setProperty("--walker-frame", "0%");
    sample.hidden = true;
    document.body.append(sample);
    const css = getComputedStyle(sample).backgroundImage;
    sample.remove();
    sheet = new Image();
    sheet.src = css.match(/^url\(["']?(.*?)["']?\)$/)?.[1] || "/assets/elyra-walk-cycle-v2.webp";
  }
  await sheet.decode();
  return sheet;
}

function color(hex: string) {
  return [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
}

// Retain the ink, skin, satchel and original cloth shading. The player's
// scarf, jacket and hair each have a distinct palette in the 192 × 384 cells.
function tintClothes(pixels: Uint8ClampedArray, look: Wardrobe) {
  const coat = color(collection.jacket[look.jacket].color);
  const scarf = color(collection.scarf[look.scarf].color);
  const hair = color(collection.hair[look.hair].color);
  for (let y = 64; y <= 218; y++) {
    for (let i = 4 * y * 768; i < 4 * (y + 1) * 768; i += 4) {
      if (pixels[i + 3] < 120) continue;
      const r = pixels[i],
        g = pixels[i + 1],
        b = pixels[i + 2];
      let target;
      let light;
      if (look.jacket && g > r + 6 && b > r + 4 && g > b && y > 128) {
        target = coat;
        light = g / 133;
      } else if (look.scarf && y >= 118 && y <= 158 && r > 60 && r > g * 1.95 && b < g + 5) {
        target = scarf;
        light = r / 230;
      } else if (look.hair && y < 123 && r > 35 && r < 152 && g < 85 && r > g + 8 && b < g + 3) {
        target = hair;
        light = r / 118;
      } else continue;
      for (let j = 0; j < 3; j++) pixels[i + j] = target[j] * light;
    }
  }
}

// Head anchors follow the four hand-drawn poses. Integer steps preserve
// the same seams at walking size and in the enlarged postcard.
function headwear(ctx: CanvasRenderingContext2D, look: Wardrobe) {
  const { hat } = look;
  if (!hat) return;
  const ink = "#221d32",
    gold = "#ffcf59",
    gleam = "#fff4b7",
    band = collection.scarf[look.scarf].color;
  const piece = (fill: string, d: string) => {
    ctx.fillStyle = fill;
    ctx.fill(new Path2D(d));
  };
  [96, 101, 94, 86].forEach((x, i) => {
    ctx.save();
    ctx.translate(x + 192 * i, i === 1 ? 98 : 94);
    ctx.scale(3, 3);
    if (hat === 1) {
      piece(ink, "M-9 -3h6v-1h12v4h-12v1h-5v1h-3v2h-4v-3h3v-2h-2v-3h4v2h1Z");
      piece(band, "M-8 -2h6v-1h10v2h-10v1h-6ZM-11 0h2v1h-2v2h-3v-1h3Z");
      piece(gold, "M-5 -3h2v3h-2Z");
    } else if (hat === 2) {
      piece(ink, "M-12 0v-6h2v-3h4v-2h5v-2h3v2h5v2h3v2h2v4h-3v2h-13v2h-6v-1Z");
      piece("#78233e", "M-11 -1v-5h2v-2h4v-2h11v2h3v2h2v2h-4v1h-12v2Z");
      piece("#d44e65", "M-9 -4v-3h5v-2h10v2h2v2h-13v1Z");
      piece("#ff987b", "M-4 -9h7v1h-7ZM-7 -8h3v1h-3Z");
      piece(gold, "M4 -7h2v2h-2Z");
    } else if (hat === 3) {
      piece(ink, "M-14 -1v-4h3v-3h5v-2h4v-2h5v2h3v2h2v3h3v1h4v3h-10v-1h-10v1h-5v2h-2v-2Z");
      piece("#216353", "M-13 -2v-2h3v-3h5v-2h4v-2h3v2h3v2h2v3h-10v1h-6v1Z");
      piece("#6fd383", "M-10 -5h4v-2h4v-2h4v1h2v2h-7v1Z");
      piece(band, "M-6 -4h4v-1h10v1h2v1h-12v1h-4Z");
      piece(gold, "M-7 -4h2v-4h-2v-2h-2v-2h-3v3h2v2h3Z");
      piece(gleam, "M-11 -11h2v2h-2Z");
    } else if (hat === 4) {
      piece(ink, "M-10 -5h5v-1h13v1h3v5h-8v-1h-7v2h-2v2h-4v-2h-1v-4h1Z");
      piece("#304881", "M-9 -4h5v-1h11v1h3v3h-6v-1h-8v1h-5Z");
      piece("#59d6ff", "M-8 -3h5v-1h9v1h3v1h-4v-1h-8v1h-5ZM-10 -1h4v2h-4Z");
      piece("#fff", "M-8 -1h1v1h-1ZM6 -4h2v1h-2Z");
    } else {
      piece(ink, "M-9 -1v-3h3v-6h2v2h3v1h2v-3h2v-2h2v2h2v3h3v4h-4v2h-4v-2h-6v2Z");
      piece(gold, "M-8 -2v-1h3v-5h1v2h6v-3h1v-2h1v2h1v2h1v1h3v2h-4v2h-2v-2h-7v1h-2v1Z");
      piece("#76f7f5", "M3 -8h1v2h1v2h-2v-2h-1v-1h1Z");
      piece(gleam, "M3 -10h1v2h-1ZM-4 -6h3v1h-3Z");
    }
    ctx.restore();
  });
}

export function HatSample({ hat, scarf }: { hat: number; scarf: number }) {
  const sample = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = sample.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    ctx.translate(-48, -54);
    headwear(ctx, { ...original, hat, scarf });
    ctx.restore();
  }, [hat, scarf]);
  return <canvas aria-hidden="true" ref={sample} width={96} height={54} />;
}

async function render(look: Wardrobe) {
  const sprite = await walkCycle();
  if (outfitKey(look) === baseKey) return sprite.src;
  const canvas = document.createElement("canvas");
  canvas.width = sprite.naturalWidth;
  canvas.height = sprite.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx || canvas.width !== 768 || canvas.height !== 384) return sprite.src;
  ctx.drawImage(sprite, 0, 0);
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  tintClothes(image.data, look);
  ctx.putImageData(image, 0, 0);
  headwear(ctx, look);
  return canvas.toDataURL();
}

// Reuse the generated sheet across the HUD, rider, steps and postcard.
// Bound the cache while trying different looks in the dressing room.
export async function outfitSource(look: Wardrobe) {
  const key = outfitKey(look);
  const ready = cache.get(key);
  if (ready) return ready;
  let job = creating.get(key);
  if (!job) {
    job = render(look)
      .then((url) => {
        if (cache.size >= 6) cache.delete(cache.keys().next().value!);
        cache.set(key, url);
        return url;
      })
      .finally(() => creating.delete(key));
    creating.set(key, job);
  }
  return job;
}

function useOutfit(wardrobe: Wardrobe) {
  const key = outfitKey(wardrobe);
  const [image, display] = useState(() => ({ key, url: cache.get(key) }));
  useEffect(() => {
    if (key === baseKey || (image.key === key && image.url)) return;
    let active = true;
    void outfitSource(wardrobe)
      .then((url) => {
        if (active) display({ key, url });
      })
      .catch(() => {
        /* Original sprite stays visible. */
      });
    return () => {
      active = false;
    };
  }, [key, wardrobe, image]);
  return key === baseKey ? undefined : image.key === key ? image.url : cache.get(key);
}

export function DressedSprite({ wardrobe, impulse = false }: { wardrobe: Wardrobe; impulse?: boolean }) {
  const url = useOutfit(wardrobe);
  return (
    <div
      className={"sprite" + (impulse ? " impulse" : "")}
      style={url ? { backgroundImage: 'url("' + url + '")' } : undefined}
    />
  );
}

export function HeroPortrait({ wardrobe }: { wardrobe: Wardrobe }) {
  const url = useOutfit(wardrobe);
  return (
    <span
      className="profile-art"
      style={
        url
          ? {
              background:
                'url("' + url + '") 4.1% 17% / 548.57% auto no-repeat, radial-gradient(#bd903c, #1e4041)',
              imageRendering: "pixelated",
            }
          : undefined
      }
    />
  );
}
