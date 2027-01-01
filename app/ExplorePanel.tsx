"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from "react";
import {
  ArrowDownLeft,
  ArrowUpLeft,
  ArrowDownRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Check,
  LockKeyhole,
  Footprints,
  MapPinned,
  DoorOpen,
  Gem,
  Package,
} from "lucide-react";
import { UNIVERSES, type UniverseId } from "./gameData";
import type { GameSave } from "./gameEngine";
import { fmt, Reward } from "./Art";
import { playCue } from "./soundscape";
import {
  SIDE,
  boardFor,
  route,
  adjacent,
  beaconCosts,
  fees,
  prizes,
  progress,
  has,
  nextBeacon,
  mask,
  remaining,
  accessible,
  visit,
  type Site,
  type Board,
  type Trail,
} from "./explore";
import styles from "./explore.module.css";

export const stories = [
  [
    "Les fougères frémissent. Quelqu’un vient de passer.",
    "Une luciole vous confie le chemin du retour.",
    "Dans l’écorce, vous retrouvez les trois coups de la Porte.",
  ],
  [
    "Le blé se couche vers la citadelle.",
    "Sur le pont, une écaille renvoie l’éclat de votre lanterne.",
    "Un chevalier a suspendu sa bannière à la plus haute tour.",
  ],
  [
    "Un passage secret clignote entre deux enseignes.",
    "Un drone projette votre ombre sur la pluie.",
    "Le dernier écran s’allume et la ville reprend son pouls.",
  ],
  [
    "Une lumière veille derrière la fenêtre condamnée.",
    "Les corbeaux vous guident vers une tombe sans nom.",
    "La cloche résonne une fois. Le brouillard se lève.",
  ],
  [
    "Un bourgeon pousse sous le verre du dôme.",
    "La cabine s’élève au-dessus de l’océan de poussière.",
    "Dans la lunette, la Terre ressemble à une étincelle.",
  ],
  [
    "Sous l’eau claire, la pierre porte encore la marque de Tala.",
    "Deux jaguars de jade s’écartent pour vous laisser passer.",
    "La jungle inspire. Une feuille s’ouvre dans votre paume.",
  ],
  [
    "Votre double vous salue de l’autre côté du ciel.",
    "Le chant grave des baleines traverse les nuages.",
    "Une clef de lumière tourne déjà dans la serrure.",
  ],
];
const halls = [
  ["Les feux du seuil", "Touchez les deux cristaux dans l’ordre de votre choix."],
  ["La galerie des échos", "Allumez les trois cristaux dans l’ordre 1, 2, 3."],
  [
    "Le cercle de minuit",
    "Chaque cristal inverse son état et celui du suivant. Après le 4 vient le 1. Allumez les quatre ensemble.",
  ],
];

// Sky, abyss, shoreline, shadow, path, sunlit edge, plants and fireflies.
const palettes = [
  ["#213d55", "#09283b", "#287a88", "#173f44", "#528957", "#8ab461", "#214d38", "#ffd663"],
  ["#614a55", "#292639", "#955d46", "#493348", "#bd935d", "#ebc477", "#6d3537", "#ffce6d"],
  ["#241e53", "#090f28", "#085275", "#1d2351", "#475685", "#65c4db", "#153260", "#57eafa"],
  ["#2b3850", "#0e1728", "#25485b", "#23304b", "#53667b", "#93a5ae", "#17253e", "#b0ecff"],
  ["#442965", "#16162e", "#593775", "#2c2447", "#89679a", "#cea1ce", "#46316c", "#febc8d"],
  ["#17424b", "#0a2235", "#136258", "#163f48", "#488054", "#97c86b", "#115238", "#68ffb9"],
  ["#4c468a", "#1b214a", "#6a6cba", "#505083", "#9898c2", "#f1d7dd", "#645991", "#ffe7a4"],
  ["#1d334a", "#081327", "#16475a", "#172c49", "#426379", "#63849b", "#33415e", "#65ebff"],
  ["#382d50", "#130e25", "#612d45", "#3a2640", "#7d535e", "#a77870", "#54334a", "#ffbd77"],
  ["#332c67", "#090d23", "#473d7c", "#211e4f", "#5a518d", "#8579c0", "#392d70", "#cbacff"],
];
const W = 536,
  H = 310;
function xy(i: number) {
  const x = i % SIDE,
    y = Math.floor(i / SIDE);
  return [W / 2 + (x - y) * 28, 43 + (x + y) * 14];
}
type Ctx = CanvasRenderingContext2D;
function box(c: Ctx, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function diamond(c: Ctx, x: number, y: number, w: number, color: string) {
  for (let dy = -w / 2; dy < w / 2; dy++) {
    const r = w - Math.abs(2 * dy + 1);
    box(c, x - r, y + dy, 2 * r, 1, color);
  }
}
function glow(c: Ctx, x: number, y: number, r: number, color: string) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, 2 * r, 2 * r);
}
function crystal(c: Ctx, x: number, y: number, color: string, h: number) {
  for (let i = 0; i < h; i++) {
    const w = Math.min(i, h - i, h * 0.31);
    box(c, x - w, y - h + i, w + 1, 1, color);
    box(c, x, y - h + i, w, 1, "#1120476e");
  }
  box(c, x - 2, y - h + 5, 2, 4, "#fff9d8");
}
function prop(c: Ctx, x: number, y: number, theme: number, n: number) {
  const [, , , shadow, , edge, leaf, light] = palettes[theme];
  diamond(c, x, y + 1, 10, shadow + "a8");
  if (theme === 1 || theme === 2 || theme === 5) {
    const h = 12 + (n % 9);
    for (let i = 0; i < 3; i++) {
      box(c, x - 7 + i, y - 5 - (i * h) / 3, 14 - 2 * i, 5, shadow);
      box(c, x - 7 + i, y - 6 - (i * h) / 3, 6 - i, 6, leaf);
      box(c, x - 7 + i, y - 6 - (i * h) / 3, 14 - 2 * i, 1, edge);
    }
    box(c, x - 2, y - h, 3, 7, light);
    if (theme === 1) {
      box(c, x, y - h - 8, 1, 11, edge);
      box(c, x + 1, y - h - 8, 8, 4, "#d74d36");
    }
  } else if (theme === 0 || theme === 3) {
    box(c, x - 2, y - 14, 4, 14, "#392943");
    for (let j = 0; j < 3; j++) {
      const width = 10 - j * 2;
      for (let i = 0; i < width + 3; i++) {
        const v = y - 8 - j * 7 - i;
        const r = width - i * 0.76;
        box(c, x - r, v, 2 * r + 1, 1, leaf);
        box(c, x - r, v, r, 1, theme === 0 ? "#367053" : "#34475d");
        if (i % 4 === 0) box(c, x - r, v, 3, 1, edge);
      }
    }
  } else {
    crystal(c, x - 5, y + 1, leaf, 13);
    crystal(c, x, y - 1, theme === 6 ? "#feeac3" : edge, 18);
    crystal(c, x + 5, y + 2, shadow, 10);
  }
}

function landscape(c: Ctx, b: Board, theme: number) {
  const [sky, deep, water, shadow, path, edge, leaf, light] = palettes[theme];
  let seed = 8934 + theme;
  const rnd = (n: number) => {
    seed = (seed * 16807) % 2147483647;
    return Math.floor((seed * n) / 2147483647);
  };
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, sky);
  bg.addColorStop(0.52, deep);
  bg.addColorStop(1, water);
  c.fillStyle = bg;
  c.fillRect(0, 0, W, H);
  const dungeon = theme >= 7;
  glow(c, 425, 42, 140, light + "36");
  if (!dungeon) {
    glow(c, 442, 41, 44, light + "70");
    for (let dy = -14; dy <= 14; dy++) {
      const r = Math.sqrt(196 - dy * dy);
      box(c, 442 - r, 41 + dy, 2 * r, 1, light);
    }
    for (let layer = 0; layer < 3; layer++) {
      for (let x = 0; x < W; x += 2) {
        const y = 43 + layer * 16 + 12 * Math.sin(x / 39 + theme + layer * 5) + 6 * Math.cos(x / 17) + rnd(5);
        box(c, x, y, 2, 103 - y, [water, shadow, deep][layer]);
        if (layer === 2 && rnd(6) === 0) box(c, x, y - rnd(9), 2, 12, deep);
      }
    }
  }
  for (let i = 0; i < 520; i++) {
    const x = rnd(W),
      y = rnd(H);
    if (!dungeon && y > 104) box(c, x, y, rnd(12) + 2, 1, rnd(3) ? deep + "49" : edge + "44");
    else box(c, x, y, 1 + rnd(2), 1, light + (rnd(6) ? "39" : "be"));
  }
  // Silhouettes sit outside the diamond so that playable paths remain clear.
  if (dungeon) {
    for (let edgeX = 0; edgeX < W; edgeX += 3) {
      const offset = Math.min(edgeX, W - edgeX);
      if (offset > 175) continue;
      const length = (1 - offset / 175) * (26 + 20 * Math.sin(edgeX / 21) + rnd(20));
      box(c, edgeX, 0, 3, length, deep);
      if (rnd(4) === 1) box(c, edgeX, 0, 2, length + 5, shadow);
    }
    for (const x of [25, 58, W - 31, W - 64]) {
      const y = H - (x < 45 || x > W - 50 ? 29 : 9);
      box(c, x - 11, y, 22, H - y, deep);
      diamond(c, x, y, 11, path);
      diamond(c, x, y, 8, shadow);
      crystal(c, x, y, light, 29);
      glow(c, x, y - 14, 32, light + "75");
    }
  } else {
    for (const x of [50, W - 48]) {
      const y = 271 + rnd(12);
      for (let offset = 16; offset >= 0; offset--) diamond(c, x, y + offset, 38, offset ? deep : path);
      diamond(c, x, y, 35, leaf);
      for (const dx of [-16, 13, 0]) prop(c, x + dx, y + dx * 0.2, theme, rnd(9));
      if (theme === 1 || theme === 2 || theme === 3) {
        for (let i = 0; i < 7; i++) {
          const tx = x + 10 * i - 30,
            h = 18 + rnd(37);
          box(c, tx - 6, 99 - h, 12, h, deep);
          box(c, tx - 6, 99 - h, 12, 2, shadow);
          for (let j = 3; j < h; j += 5) box(c, tx - 3 + (j % 3) * 3, 99 - h + j, 2, 2, light + "ab");
        }
      }
    }
  }
  for (let i = 0; i < SIDE * SIDE; i++) {
    const [x, y] = xy(i);
    if (!b.tiles[i]) {
      if (!dungeon) diamond(c, x, y + 11, 24, water + "53");
      continue;
    }
    for (let dx = -28; dx < 28; dx++) {
      const ty = y + (28 - Math.abs(dx)) * 0.5;
      const h = dungeon ? 20 + rnd(9) : 13 + rnd(4);
      box(c, x + dx, ty, 1, h, dx < 0 ? shadow : deep);
      if (rnd(4) === 0) box(c, x + dx, ty, 1, 3 + rnd(h * 0.6), water);
      box(c, x + dx, ty, 1, 2 + (dungeon ? 0 : rnd(3)), leaf);
    }
    diamond(c, x, y, 28, edge);
    diamond(c, x, y + 1, 27, path);
    diamond(c, x, y, 24, (i % 3 ? shadow : edge) + "24");
    if (dungeon) diamond(c, x, y, 20, path);
    for (let k = 0; k < 12; k++) {
      const dx = rnd(39) - 19,
        dy = rnd(15) - 7;
      if (Math.abs(dx) + Math.abs(dy) * 2 < 22)
        box(c, x + dx, y + dy, rnd(3) + 1, 1, rnd(2) ? edge + "7c" : shadow + "7c");
    }
    const free = !b.beacons.includes(i) && b.gate !== i && b.start !== i && b.chest !== i;
    if (free && !dungeon) {
      const side = rnd(2) ? 1 : -1;
      if (rnd(5) === 0) prop(c, x + side * 13, y + 1, theme, i);
      else
        for (let j = 0; j < 4; j++)
          box(c, x + side * (rnd(8) + 10), y - rnd(7), 2, rnd(5) + 1, rnd(3) ? edge : light);
    }
    if (free && dungeon && rnd(5) === 0) {
      box(c, x + 14, y - 8, 3, 10, deep);
      box(c, x + 13, y - 10, 5, 5, light);
      glow(c, x + 15, y - 9, 15, light + "94");
    }
  }
}
function fixtures(c: Ctx, b: Board, t: Trail, theme: number, total: number) {
  const [, deep, , shadow, , , , light] = palettes[theme];
  const [gx, gy] = xy(b.gate),
    ready = t.lit === mask(b);
  diamond(c, gx, gy, 17, deep);
  for (let i = 0; i < 5; i++) {
    const w = Math.min(i * 3 + 4, 11);
    box(c, gx - w, gy - 28 + i * 2, w * 2, 2, "#fbd08a");
    box(c, gx - w + 2, gy - 27 + i * 2, w * 2 - 4, 2, shadow);
  }
  for (const sign of [-1, 1]) {
    const cx = gx + 10 * sign;
    box(c, cx - 3, gy - 20, 6, 21, deep);
    box(c, cx - 3, gy - 20, 3, 21, "#a3784c");
    for (const z of [0, 19]) box(c, cx - 4, gy - 21 + z, 8, 3, "#ffe19d");
  }
  if (ready) {
    glow(c, gx, gy - 10, 32, "#ffdf67b8");
    box(c, gx - 6, gy - 18, 12, 16, "#fff495");
  } else {
    box(c, gx - 6, gy - 19, 12, 17, deep);
    for (let dx = -4; dx <= 4; dx += 4) box(c, gx + dx, gy - 19, 1, 16, "#936546");
  }
  if (b.chest >= 0) {
    const [x, y] = xy(b.chest);
    diamond(c, x, y, 14, deep);
    box(c, x - 10, y - 13, 20, 14, "#7e412c");
    box(c, x - 10, y - 12, 20, 6, t.treasure ? deep : "#d88038");
    for (const dx of [-8, 5]) box(c, x + dx, y - 13, 3, 13, "#ffcd72");
    box(c, x - 10, y - 7, 20, 2, "#ffe483");
    if (!t.treasure) {
      box(c, x - 2, y - 8, 4, 5, "#f8ff95");
      glow(c, x, y - 10, 19, "#ffaa1577");
    }
  }
  b.beacons.forEach((cell, k) => {
    const [x, y] = xy(cell),
      on = has(t, k),
      locked = theme < 7 && total < UNIVERSES[theme].unlockAt + beaconCosts[k];
    const color = on ? "#7afeca" : locked ? "#b6bac1" : light;
    diamond(c, x, y + 1, 13, deep);
    diamond(c, x, y - 2, 11, color);
    diamond(c, x, y - 3, 9, shadow);
    glow(c, x, y - 12, on ? 25 : 17, color + "aa");
    crystal(c, x, y - 5, color, 20);
    box(c, x - 8, y - 40, 17, 15, deep);
    box(c, x - 7, y - 39, 15, 1, color);
    c.font = "bold 14px monospace";
    c.textAlign = "center";
    c.fillStyle = color;
    c.fillText(String(k + 1), x, y - 28);
  });
}

const traveler = [
  "....xxxxxxx....",
  "...xhhhlhhhxx..",
  "..xhllhhhhhhx..",
  "..xhhhhhhffffx.",
  "..xhhfhxfffxfx.",
  "...xhffxfffffx.",
  "..xrxfffffffxx.",
  ".xrroxrrrroox..",
  "xxrxxttttttx...",
  "...xbttthttx...",
  "..xhbtxxxtxfx..",
  "..xhbtffxtxxx..",
  "...xxtttttx....",
  "....xbxxxbx....",
  "....xxhxxhhx...",
  "....xxxxxxxx...",
];
const colors: Record<string, string> = {
  x: "#231531",
  f: "#ffd793",
  h: "#8f3c1b",
  l: "#d87c25",
  t: "#4fd3b5",
  b: "#975a36",
  r: "#d74220",
  o: "#ff9323",
};
function hero(c: Ctx, x: number, y: number, walk: number) {
  diamond(c, x, y, 15, "#0715238f");
  const bob = Math.round(Math.abs(Math.sin(walk)) * 3);
  traveler.forEach((row, j) =>
    row.split("").forEach((ch, i) => {
      if (ch !== ".")
        box(
          c,
          x - 14 + 2 * i,
          y - 32 + 2 * j - bob + (j > 12 && i < 8 === Math.sin(walk) > 0 ? bob : 0),
          2,
          2,
          colors[ch],
        );
    }),
  );
  box(c, x + 11, y - 21 - bob, 2, 21, "#f3a347");
  box(c, x + 10, y - 19 - bob, 5, 6, "#fff49b");
  glow(c, x + 12, y - 17 - bob, 13, "#ffa633ba");
  const tip = y - 39 - bob;
  for (let j = 0; j < 6; j++) box(c, x - 6 + j, tip + j, 13 - j * 2, 1, j === 0 ? "#fff7b2" : "#ffb330");
}

function MapView({
  board,
  trail,
  theme,
  steps,
  quiet,
  move,
  walk,
  open,
}: {
  board: Board;
  trail: Trail;
  theme: number;
  steps: number;
  quiet: boolean;
  move: (cell: number) => void;
  walk: (event: KeyboardEvent) => void;
  open: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    base = useRef<HTMLCanvasElement | null>(null),
    prev = useRef(trail.at);
  useEffect(() => {
    const still = document.createElement("canvas");
    still.width = W;
    still.height = H;
    const c = still.getContext("2d");
    if (c) landscape(c, board, theme);
    base.current = still;
  }, [board, theme]);
  useEffect(() => {
    const c = ref.current?.getContext("2d"),
      ground = base.current;
    if (!c || !ground) return;
    const path = route(board, prev.current, trail.at);
    prev.current = trail.at;
    const start = performance.now(),
      duration = quiet ? 0 : Math.min(1150, 93 * (path.length - 1));
    let id = 0;
    const draw = (now: number) => {
      const p = duration > 0 ? Math.max(0, Math.min(1, (now - start) / duration)) : 1;
      c.drawImage(ground, 0, 0);
      fixtures(c, board, trail, theme, steps);
      const f = p * (path.length - 1),
        i = Math.floor(f),
        frac = f - i;
      for (let j = i + 1; j < path.length; j++) {
        const [x, y] = xy(path[j]);
        diamond(c, x, y, 4, "#fffab9");
      }
      const [x, y] = xy(path[i]),
        [u, v] = xy(path[i + 1] ?? trail.at);
      // Stand beside destination objects. Blend in that offset while arriving
      // or leaving to avoid a snap on the last rendered frame.
      const offset = (cell: number) =>
        board.beacons.includes(cell) || board.gate === cell || board.chest === cell ? 1 : 0;
      const side =
        path.length === 1
          ? offset(trail.at)
          : offset(path[0]) * Math.max(0, 1 - f) + offset(trail.at) * Math.max(0, 1 + f - (path.length - 1));
      hero(c, x + (u - x) * frac + 16 * side, y + (v - y) * frac + 7 * side, p === 1 ? 0 : f * 2.7);
      if (p < 1) id = requestAnimationFrame(draw);
    };
    draw(start);
    return () => cancelAnimationFrame(id);
  }, [board, trail, theme, steps, quiet]);
  function click(e: MouseEvent<HTMLButtonElement>) {
    if (e.detail === 0) {
      move(trail.at);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) * W) / rect.width,
      y = ((e.clientY - rect.top) * H) / rect.height;
    const feature = [...board.beacons, board.gate, board.chest].find((k) => {
      if (k < 0) return false;
      const [px, py] = xy(k);
      return (
        Math.abs(x - px) < 13 &&
        y < py + 5 &&
        y > py - (board.beacons.includes(k) ? 39 : k === board.gate ? 28 : 13)
      );
    });
    const col = Math.round((x - W / 2) / 56 + (y - 43) / 28),
      row = Math.round((y - 43) / 28 - (x - W / 2) / 56);
    move(feature ?? (col >= 0 && col < SIDE && row >= 0 && row < SIDE ? row * SIDE + col : -1));
  }
  return (
    <button
      className={styles.board}
      aria-label="Carte isométrique. Flèches pour marcher, Entrée pour agir sur la case."
      disabled={!open}
      onKeyDown={walk}
      onClick={click}
    >
      <canvas width={W} height={H} ref={ref} aria-hidden="true" />
    </button>
  );
}

const controls = [
  { d: -1, key: "ArrowUp", letters: "zw", label: "Haut gauche", Icon: ArrowUpLeft },
  { d: -SIDE, key: "ArrowRight", letters: "d", label: "Haut droite", Icon: ArrowUpRight },
  { d: SIDE, key: "ArrowLeft", letters: "qa", label: "Bas gauche", Icon: ArrowDownLeft },
  { d: 1, key: "ArrowDown", letters: "s", label: "Bas droite", Icon: ArrowDownRight },
];
type Props = {
  save: GameSave;
  commit: (s: GameSave) => void;
  quiet: boolean;
  section: Site["kind"];
  choose: (id: UniverseId) => void;
};
export function Explore(props: Props) {
  const { save, section } = props,
    weekly = section === "dungeon",
    ex = save.exploration;
  const current = UNIVERSES.findIndex((w) => w.id === save.activeUniverseId);
  const nextFloor = ex.halls.findIndex((t) => !t.cleared);
  const [index, select] = useState(weekly ? (nextFloor < 0 ? fees.length - 1 : nextFloor) : current);
  const count = weekly ? fees.length : UNIVERSES.length;
  const nextDate = new Date(ex.week);
  nextDate.setUTCDate(nextDate.getUTCDate() + 7);
  return (
    <section className={styles.wrap}>
      <header>
        <div className="eyebrow">
          {weekly ? "Donjon · étage" : "Îles libres ·"} {index + 1} / {count}
        </div>
        <h2>{weekly ? halls[index][0] : UNIVERSES[index].name}</h2>
      </header>
      <div className={styles.bar}>
        <button
          onClick={() => select((index + count - 1) % count)}
          aria-label={weekly ? "Étage précédent" : "Île précédente"}
        >
          <ChevronLeft size={18} />
        </button>
        <span>
          {weekly
            ? "Renouvelé le " +
              nextDate.toLocaleDateString("fr-FR", { timeZone: "UTC", day: "numeric", month: "long" })
            : UNIVERSES[index].routeName}
        </span>
        <button
          onClick={() => select((index + 1) % count)}
          aria-label={weekly ? "Étage suivant" : "Île suivante"}
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <Journey
        key={section + index + ex.week}
        {...props}
        index={index}
        next={() => select((index + 1) % count)}
      />
    </section>
  );
}
function Journey({
  save,
  commit,
  quiet,
  section: kind,
  choose,
  index,
  next,
}: Props & { index: number; next: () => void }) {
  const site = { kind, index },
    ex = save.exploration,
    dungeon = kind === "dungeon",
    theme = dungeon ? index + 7 : index;
  const b = boardFor(site, ex.week),
    t = progress(ex, site),
    world = UNIVERSES[index],
    open = accessible(save, site);
  const [note, announce] = useState("");
  const count = b.beacons.filter((_, k) => has(t, k)).length;
  const ready = t.lit === mask(b);
  const missing = remaining(save, site);
  function cost(k: number) {
    return dungeon ? 0 : Math.max(0, world.unlockAt + beaconCosts[k] - save.totalSteps);
  }
  function move(to: number) {
    if (!open) return;
    if (!b.tiles[to]) {
      announce(
        dungeon
          ? "La faille bloque le passage. Touchez une dalle."
          : "L’eau est trop profonde. Choisissez une case de terre.",
      );
      playCue("error");
      return;
    }
    const value = visit(save, site, to),
      after = progress(value.exploration, site),
      key = b.beacons.indexOf(to);
    if (value !== save) commit(value);
    playCue(
      after.cleared !== t.cleared || after.treasure !== t.treasure
        ? "reward"
        : after.lit !== t.lit
          ? "star"
          : "step",
    );
    if (to === b.gate)
      announce(
        after.cleared
          ? t.cleared
            ? "Passage déjà ouvert."
            : dungeon
              ? "L’arche libère son trésor."
              : "Les trois récits se rejoignent sous l’arche."
          : "Allumez tous les cristaux pour ouvrir l’arche.",
      );
    else if (to === b.chest)
      announce(t.treasure ? "Vous avez déjà pris ce trésor." : "Coffre ouvert. Vous obtenez 5 feuilles.");
    else if (key >= 0) {
      if (!dungeon)
        announce(
          cost(key)
            ? world.milestones[key + 1] + " · Encore " + fmt(cost(key)) + " pas en voyage."
            : stories[index][key],
        );
      else if (after.lit === mask(b)) announce("Les cristaux brillent ensemble. Rejoignez l’arche dorée.");
      else if (index === 1 && !has(after, key))
        announce("Allumez d’abord le cristal " + (nextBeacon(b, after) + 1) + ".");
      else if (index === 2)
        announce("État inversé pour les cristaux " + (key + 1) + " et " + (((key + 1) % 4) + 1) + ".");
      else announce("Le cristal " + (key + 1) + " rayonne.");
    } else announce("");
  }
  function direction(d: number) {
    const to = t.at + d;
    return adjacent(t.at).includes(to) && b.tiles[to] ? to : -1;
  }
  function walk(e: KeyboardEvent) {
    if (!open || e.altKey || e.ctrlKey || e.metaKey) return;
    const control = controls.find((c) => c.key === e.key || c.letters.includes(e.key.toLowerCase()));
    if (control) {
      e.preventDefault();
      move(direction(control.d));
    }
  }
  const done = t.cleared,
    rule = dungeon
      ? halls[index][1]
      : "Rallumez trois cristaux, puis gagnez l’arche dorée. La marche en voyage réveille les lieux endormis.";
  const objective = done
    ? dungeon
      ? "Étage franchi"
      : "Île explorée"
    : ready
      ? "Rejoindre l’arche"
      : "Cristaux · " + count + " / " + b.beacons.length;
  const locked =
    dungeon && index > 0 && !ex.halls[index - 1].cleared
      ? "Franchissez d’abord l’étage " + index + "."
      : "Encore " + fmt(missing) + " pas " + (dungeon ? "cette semaine." : "pour découvrir cette île.");
  return (
    <div className={styles.layout} role="group" aria-label="Déplacements">
      <div className={styles.field}>
        <div className={styles.scene}>
          <MapView
            board={b}
            trail={t}
            theme={theme}
            steps={save.totalSteps}
            quiet={quiet}
            move={move}
            walk={walk}
            open={open}
          />
          {!open && (
            <div className={styles.lock}>
              <LockKeyhole />
              <strong>{locked}</strong>
            </div>
          )}
        </div>
        {open && (
          <div className={styles.controls}>
            {[controls[0], controls[2], controls[3], controls[1]].map(({ d, label, Icon }) => (
              <button
                key={d}
                disabled={direction(d) < 0}
                aria-label={label}
                onClick={() => move(direction(d))}
              >
                <Icon size={20} />
              </button>
            ))}
          </div>
        )}
        <div className={styles.caption}>
          {open ? "À l’arrêt, touchez une case ou utilisez les flèches." : "Aperçu du parcours"}
        </div>
      </div>
      <div className={styles.info}>
        <div className={styles.goal}>
          <strong>{objective}</strong>
          <Reward {...prizes[kind]} />
        </div>
        <div className={styles.rule}>{rule}</div>
        {open && (
          <>
            <div className={styles.targets}>
              {b.beacons.map((cell, i) => (
                <button
                  key={cell}
                  data-lit={has(t, i)}
                  onClick={() => move(cell)}
                  aria-label={
                    "Cristal " +
                    (i + 1) +
                    (has(t, i) ? ", allumé" : cost(i) ? ", encore " + cost(i) + " pas" : ", éteint")
                  }
                >
                  {has(t, i) ? <Check size={17} /> : cost(i) ? <LockKeyhole size={15} /> : <Gem size={15} />}
                  {i + 1}
                </button>
              ))}
              {dungeon && (
                <button
                  data-lit={t.treasure}
                  onClick={() => move(b.chest)}
                  aria-label={t.treasure ? "Coffre ouvert" : "Coffre bonus"}
                >
                  <Package size={18} />
                </button>
              )}
              <button data-lit={ready} onClick={() => move(b.gate)} aria-label="Arche dorée">
                <DoorOpen size={19} />
              </button>
            </div>
            <div className={styles.report} role="status">
              <MapPinned size={18} />
              <span>
                <b>
                  Case {String.fromCharCode(65 + (t.at % SIDE))}
                  {Math.floor(t.at / SIDE) + 1}
                </b>
                {note ||
                  (dungeon
                    ? "Le coffre rapporte 5 feuilles une seule fois."
                    : "Touchez un cristal pour lire son récit.")}
              </span>
            </div>
            {dungeon && index === 2 && !ready && (
              <details>
                <summary>Indice</summary>Deux cristaux opposés suffisent au départ. Touchez à nouveau un
                cristal pour annuler son effet.
              </details>
            )}
          </>
        )}
        {dungeon && (
          <div className={styles.total}>
            <Footprints size={15} />
            {fmt(save.totalSteps - ex.baseline)} pas cette semaine
          </div>
        )}
        {dungeon && done && index < 2 ? (
          <button className="gold" onClick={next}>
            Descendre à l’étage {index + 2} <ChevronRight size={17} />
          </button>
        ) : (
          <button
            className={styles.travel}
            onClick={() => choose(!dungeon && open ? world.id : save.activeUniverseId)}
          >
            <Footprints size={17} />
            {!dungeon && open && world.id !== save.activeUniverseId
              ? "Marcher sur cette île"
              : "Reprendre le voyage"}
          </button>
        )}
      </div>
    </div>
  );
}
