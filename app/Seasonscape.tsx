import { useEffect, useRef } from "react";
import styles from "./voyages.module.css";
import { thresholds } from "./expansion";
const paints = [
  [
    "#081031",
    "#213470",
    "#55b6cf",
    "#ffdcbb",
    "#516fa2",
    "#26457a",
    "#19365b",
    "#0e1e3c",
    "#82deff",
    "#def6ff",
  ],
  [
    "#3c357c",
    "#bb79ad",
    "#f7ac9a",
    "#ffe8a6",
    "#b68baa",
    "#734781",
    "#513967",
    "#2a244c",
    "#ff729a",
    "#ffd2e6",
  ],
  [
    "#163e94",
    "#198fcc",
    "#55dcea",
    "#fff4b1",
    "#68a8c4",
    "#206aa3",
    "#175577",
    "#07374b",
    "#71de94",
    "#fffaac",
  ],
  [
    "#3c2659",
    "#c04852",
    "#ffa053",
    "#fff69a",
    "#d27455",
    "#924051",
    "#4e304d",
    "#241d38",
    "#f4692d",
    "#ffd258",
  ],
];
function paint(c: CanvasRenderingContext2D, id: number) {
  const [zenith, upper, lower, horizon, far, hill, wood, ink, tint, top] = paints[id];
  const winter = id === 0,
    spring = id === 1,
    sea = id === 2;
  let seed = 281 + id * 538;
  const roll = (n: number) => {
    seed = (seed * 16807) % 2147483647;
    return Math.floor((seed * n) / 2147483647);
  };
  function box(x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
    c.fillStyle = color;
    c.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
  }
  function line(x: number, y: number, u: number, v: number, t: number, color: string) {
    const n = Math.max(Math.abs(x - u), Math.abs(y - v), 1);
    for (let i = 0; i <= n; i++) box(x + ((u - x) * i) / n, y + ((v - y) * i) / n, t, t, color);
  }
  function oval(x: number, y: number, w: number, h: number, color: string) {
    for (let i = -h; i <= h; i++) {
      const r = Math.round(w * Math.sqrt(1 - (i * i) / (h * h)));
      box(x - r, y + i, 2 * r + 1, 1, color);
    }
  }
  function glow(x: number, y: number, r: number, color: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "transparent");
    box(x - r, y - r, 2 * r, 2 * r, g);
  }
  const gradient = c.createLinearGradient(0, 0, 0, 129);
  [zenith, upper, lower, horizon].forEach((col, i) => gradient.addColorStop(i / 3, col));
  box(0, 0, 576, 192, gradient);
  glow(367, 57, 79, top + "cd");
  oval(367, 57, 21, 21, winter ? "#faffed" : "#fff7b2");
  if (winter) oval(360, 52, 19, 19, "#477aa8");
  if (winter)
    for (let x = 0; x < 576; x++) {
      const y = 30 + 13 * Math.sin(x / 47) + 5 * Math.sin(x / 23);
      const light = c.createLinearGradient(x, y - 54, x, y + 12);
      light.addColorStop(0, "#459af600");
      light.addColorStop(0.79, "#47fff084");
      light.addColorStop(1, "#86ffd100");
      c.globalAlpha = 0.6 + roll(40) / 100;
      box(x, y - 54, 1, 66, light);
    }
  c.globalAlpha = 1;
  for (let i = 0; i < 145; i++) {
    const x = roll(576),
      y = roll(85);
    if (winter || i % 4 === 0) box(x, y, 1, 1, top);
    if (i % 6 === 0)
      for (let n = 0; n < 11; n++) box(x + roll(52), y + roll(6), 6 + roll(32), 1 + roll(3), horizon + "35");
  }
  for (let layer = 0; layer < 3; layer++) {
    let jitter = 0;
    for (let x = 0; x < 576; x++) {
      jitter = jitter * 0.88 + roll(5) - 2;
      const wave =
        Math.sin(x / (35 - layer * 6) + layer * 2) * 0.7 +
        Math.sin(x / 12) * 0.17 +
        Math.sin(x / 63 + 3) * 0.65;
      const y = Math.min(128, 85 + layer * 16 + wave * (sea ? 8 : 21) + jitter);
      const col = [far, hill, wood][layer];
      box(x, y, 1, 130 - y, col);
      if (winter && y < 69) box(x, y, 1, Math.min(11, 70 - y) + roll(5), top + "b0");
      if (x % 4 === 0) box(x, y + 3, 1, roll(13), zenith + "30");
      if (layer === 2 && !sea && roll(4) === 1) {
        const t = roll(12) + 4;
        for (let j = 0; j < t; j++) box(x - 0.18 * j, y - t + j + 1, 1 + 0.36 * j, 1, col);
      }
    }
  }
  for (let i = 0; i < 200; i++) box(roll(576), 110 + roll(16), 1 + roll(2), 1, roll(2) ? horizon : wood);
  box(0, 129, 576, 63, hill);
  for (let y = 129; y < 192; y++) {
    const dx = Math.floor(Math.sin(y * 12) * ((y - 129) * 0.13) + roll(3) - 1);
    c.globalAlpha = 0.6;
    c.drawImage(c.canvas, 0, 256 - y, 576, 1, dx, y, 576, 1);
    c.globalAlpha = 1;
    for (let j = 0; j < 20; j++) box(roll(576), y, 1 + roll(16), 1, (roll(3) ? ink : tint) + "40");
    box(353 + roll(44) - (y - 129) * 0.3, y, roll(30), 1, top + "75");
  }
  function rock(x: number, y: number, w: number) {
    oval(x, y + 1, w + 5, 4, ink);
    oval(x, y - 4, w, 7, wood);
    for (let i = 0; i < 2 * w; i++)
      box(x - w + i, y - 7 + roll(3), 1, 4 + roll(8), roll(4) === 0 ? hill : ink);
    for (let i = -w; i < w; i += 3) box(x + i, y - 9 + roll(3), 4, 2 + roll(3), roll(3) ? tint : top);
  }
  function tree(x: number, y: number, h: number) {
    if (winter) {
      box(x - 1, y - h, 3, h, ink);
      for (let j = 0; j < 4; j++)
        for (let r = 0; r < h * 0.3; r++) {
          const d = r * (0.43 + 0.08 * j) + roll(3),
            v = y - h + j * h * 0.16;
          box(x - d, v + r, 2 * d, 1, r < h * 0.14 ? tint : wood);
          box(x - d, v + r, 1 + roll(3), 1, top);
        }
      return;
    }
    const head = x + h * 0.15;
    line(x, y, head, y - h, 4, ink);
    line(x + 1, y, head, y - h, 1, hill);
    if (sea) {
      for (let i = -3; i <= 3; i++)
        for (let j = 0; j < 22; j++) {
          const u = head + i * 0.45 * j,
            v = y - h - 9 * Math.sin(j / 9) + j * (Math.abs(i) * 0.45 - 0.7);
          box(u, v, 4, 3 + roll(5), wood);
          box(u, v, 4, 2, tint);
        }
    } else
      for (let i = 0; i < 14; i++) {
        const u = head + roll(h * 0.99) - h / 2,
          v = y - h + roll(h * 0.6) - h * 0.22;
        line(x + 0.08 * h, y - h / 2, u, v, 2, ink);
        oval(u, v, 10, 7, hill);
        oval(u - 2, v - 3, 10, 6, tint);
        for (let j = 0; j < 28; j++)
          box(u - 12 + roll(19), v - 10 + roll(10), 1 + roll(4), 1 + roll(3), roll(3) ? top : tint);
      }
  }
  function spire(x: number, y: number, w: number, h: number) {
    for (let i = 0; i < h; i++) {
      const a = Math.round((i * w) / h);
      box(x - a, y - h + i, 2 * a + 1, 1, ink);
      box(x - a, y - h + i, a, 1, hill);
      box(x - a, y - h + i, 2, 1, top);
    }
    box(x - w, y, w * 2 + 2, 2, ink);
  }
  rock(451, 132, 76);
  rock(206, 147, 32);
  for (let i = 0; i < 5; i++) tree(471 + i * 11, 123, 24 + roll(36));
  tree(201, 139, 39);
  if (sea) {
    for (let i = 0; i < 47; i++)
      box(419 - i / 10, 77 + i, 14 + i / 5, 1, Math.floor(i / 9) % 2 ? "#e5543e" : "#ffe9a7");
    box(414, 72, 24, 7, ink);
    box(419, 65, 14, 9, top);
    spire(426, 65, 14, 10);
    glow(426, 69, 32, "#fffe8a");
    box(305, 144, 31, 3, wood);
    box(318, 120, 1, 24, ink);
    for (let i = 0; i < 19; i++) box(320, 122 + i, i * 0.8, 1, top);
  } else {
    const count = spring ? 4 : 2;
    for (let n = 0; n < count; n++) {
      const width = 16 - n * 2,
        base = 124 - 14 * n;
      box(426 - width, base - 15, 2 * width, 15, wood);
      for (let k = 0; k < 4; k++) {
        const x = 427 - width + Math.round(k * width * 0.47);
        box(x, base - 11, 4, 8, ink);
        box(x + 1, base - 10, 2, 6, "#ffcd68");
        glow(x + 2, base - 6, 9, "#ffa63191");
      }
      spire(426, base - 15, width + 7, n === count - 1 ? 17 : 11);
      if (spring) box(426 - width - 9, base - 16, width * 2 + 18, 2, top);
    }
    if (id === 3)
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + 0.63;
        line(427, 92, 427 + Math.sin(a) * 31, 92 - Math.cos(a) * 31, 3, ink);
        line(
          427 + Math.sin(a) * 13,
          92 - Math.cos(a) * 13,
          427 + Math.sin(a) * 30,
          92 - Math.cos(a) * 30,
          3,
          top,
        );
      }
  }
  for (const [x, y, w] of [
    [38, 178, 101],
    [564, 182, 76],
  ]) {
    rock(x, y, w);
    for (let n = 0; n < 6; n++) tree(x - w + n * 26, y - 7, 55 + roll(73));
  }
  for (let i = 0; i < 120; i++) {
    const x = roll(576),
      y = 123 + roll(69);
    box(x, y, 1 + roll(2), 1, top);
    if (i % 5 === 0) glow(x, y, 6, top + "93");
  }
}
type Passage = { id: number; quiet: boolean; steps?: number; lit?: number; won?: boolean };

// Paint the hills and reflections only when the season changes. The boat,
// signal fires and weather share a small foreground pass at 15 fps.
function crossing(c: CanvasRenderingContext2D, { id, steps, lit = 0, won }: Passage, seconds: number) {
  const [, , , , , , , ink, tint, top] = paints[id];
  const pixel = (x: number, y: number, w: number, h: number, color: string) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const sparkle = (x: number, y: number, color: string) => {
    pixel(x - 2, y, 5, 1, color);
    pixel(x, y - 2, 1, 5, color);
    pixel(x, y, 1, 1, "#fff");
  };
  if (steps !== undefined) {
    const stations = [178, 280, 407];
    stations.forEach((x, i) => {
      const active = won || !!(lit & (1 << i));
      const unlocked = won || steps >= thresholds[i];
      const y = 151 + Math.sin(seconds * 2 + i);
      pixel(x - 6, y + 4, 13, 3, ink);
      pixel(x - 3, y - 3, 7, 8, ink);
      pixel(x - 4, y - 4, 9, 2, ink);
      pixel(x - 2, y - 2, 5, 5, active ? "#ffed86" : unlocked ? top : "#485578");
      if (unlocked) {
        c.save();
        c.globalCompositeOperation = "lighter";
        const r = active ? 26 : 10;
        const light = c.createRadialGradient(x, y, 0, x, y, r);
        light.addColorStop(0, active ? "#ff8920b0" : tint + "83");
        light.addColorStop(1, "transparent");
        c.fillStyle = light;
        c.fillRect(x - r, y - r, r * 2, r * 2);
        for (let j = 0; j < 6; j++)
          pixel(
            x - 3 + Math.sin(j * 3 + seconds) * 3,
            y + 8 + j * 2,
            6 - j,
            1,
            active ? "#ffb4388c" : top + "44",
          );
        c.restore();
        if (active) sparkle(x, y - 12 + Math.sin(seconds * 3) * 2, "#fff78b");
      }
    });
    const x = 134 + steps * 0.183,
      y = 176 + Math.sin(seconds * 2.7) * 1.5;
    for (let i = 0; i < 5; i++)
      pixel(x - i * 6 - 18, y + 3 + Math.cos(i + seconds * 4) * 2, 6, 1, top + "bd");
    pixel(x - 14, y + 4, 31, 2, ink);
    pixel(x - 10, y + 6, 23, 2, tint + "7a");
    pixel(x - 6, y - 12, 9, 12, ink);
    pixel(x - 5, y - 9, 6, 7, "#52beb6");
    pixel(x - 6, y - 18, 9, 9, "#693026");
    pixel(x - 3, y - 15, 7, 5, "#ffd693");
    pixel(x + 2, y - 14, 1, 2, ink);
    pixel(x - 7, y - 10, 9, 3, "#ff7b32");
    pixel(x - 13, y - 9, 8, 2, "#e05422");
    pixel(x + 10, y - 15, 2, 15, ink);
    pixel(x + 9, y - 14, 4, 5, "#ffdd82");
    for (let j = 0; j < 6; j++) pixel(x - 18 + j * 2, y - 2 + j, 38 - j * 4, 1, j === 1 ? "#ffb458" : ink);
    if (won && id === 0) {
      // The whale lifts its flukes in the open channel.
      const h = 7 + Math.sin(seconds * 1.35) * 5;
      for (let j = 0; j < 13; j++) {
        pixel(348 - j / 3, 145 - h - j, Math.round(6 + j * 0.4), Math.ceil(h + j), ink);
        for (const side of [-1, 1]) {
          pixel(350 + side * j * 1.4, 137 - h - j * 0.8, 6, Math.round(10 - j * 0.68), ink);
          pixel(351 + side * j * 1.4, 137 - h - j * 0.8, 4, 1, top);
        }
      }
      pixel(333, 145, 35, 1, top);
    }
  }
  const count = won ? 110 : 52;
  for (let i = 0; i < count; i++) {
    const drift = [8, 17, 3, 24][id];
    const x = (i * 173 + seconds * drift + Math.cos(i + seconds) * 5 + 576) % 576;
    const y =
      id === 2
        ? 125 + Math.sin(seconds * 1.4 + i * 33) * 17 + 17 * Math.cos(i)
        : (i * 37 + seconds * (9 + (i % 9))) % 190;
    if (won && i % 7 === 0) sparkle(x, y, top);
    else pixel(x, y, id === 0 ? 1 : 2 + (i % 2), 1 + (i % 2), (i % 3 ? top : tint) + "bf");
  }
}

export function Seasonscape({ id, quiet, steps, lit, won }: Passage) {
  const ref = useRef<HTMLCanvasElement>(null);
  const background = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    const still = document.createElement("canvas");
    still.width = 576;
    still.height = 192;
    const c = still.getContext("2d");
    if (!c) return;
    c.imageSmoothingEnabled = false;
    paint(c, id);
    background.current = still;
  }, [id]);
  useEffect(() => {
    const c = ref.current?.getContext("2d"),
      base = background.current;
    if (!c || !base) return;
    function draw() {
      if (!c || !base) return;
      c.drawImage(base, 0, 0);
      crossing(c, { id, quiet, steps, lit, won }, quiet ? 0 : performance.now() / 1000);
    }
    draw();
    if (quiet) return;
    const timer = setInterval(() => {
      if (!document.hidden) draw();
    }, 1000 / 15);
    return () => clearInterval(timer);
  }, [id, quiet, steps, lit, won]);
  return <canvas aria-hidden="true" ref={ref} className={styles.panorama} width={576} height={192} />;
}
