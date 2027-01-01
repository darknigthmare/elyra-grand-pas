"use client";

import { useEffect, useRef } from "react";
import { UNIVERSES, type UniverseId } from "./gameData";
import { artwork } from "./Art";
import { portrait } from "./VillagerArt";
import { seasons, type Village } from "./expansion";
import styles from "./refugeScene.module.css";

type RefugeProps = {
  village: Village;
  level: number;
  observatory: number;
  completed: UniverseId[];
  reducedMotion: boolean;
};

const width = 384;
const height = 192;

// One carved stone per world, drawn in the same order as the atlas.
const stones = [
  ["#f5cb59", "0001000", "0011100", "0110110", "0100010", "0110110", "0111110", "0011100"],
  ["#ff9760", "0001000", "1001001", "1111111", "0111110", "0111110", "0000000", "0111110"],
  ["#3ceaf1", "0001100", "0011000", "0110000", "1111111", "0000110", "0001100", "0011000"],
  ["#aac0ff", "0011100", "0110000", "1100000", "1100000", "1100001", "0111110", "0011100"],
  ["#c989ff", "0000000", "0011101", "0111111", "0111110", "1111110", "1011100", "0000000"],
  ["#83eb95", "0000001", "0000111", "0101110", "0111100", "0011000", "0010000", "0010000"],
  ["#fff4c9", "0001000", "0011100", "0111110", "1101011", "0111110", "0011100", "0001000"],
];

function paint(ctx: CanvasRenderingContext2D, level: number, tower: number, lit: number, village: Village) {
  // A fixed seed keeps the forest in place when the player builds an upgrade.
  let seed = 891;
  function random(n: number) {
    seed = (seed * 16807) % 2147483647;
    return Math.floor((seed / 2147483647) * n);
  }
  function box(x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }
  function line(x: number, y: number, a: number, b: number, color: string, thick = 1) {
    const length = Math.max(Math.abs(x - a), Math.abs(y - b), 1);
    for (let i = 0; i <= length; i++)
      box(x + ((a - x) * i) / length, y + ((b - y) * i) / length, thick, thick, color);
  }
  function oval(x: number, y: number, rx: number, ry: number, color: string) {
    for (let row = -ry; row <= ry; row++) {
      const r = Math.round(Math.sqrt(1 - (row / ry) ** 2) * rx);
      box(x - r, y + row, 2 * r + 1, 1, color);
    }
  }
  function glow(x: number, y: number, radius: number, color: string) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, color.slice(0, 7) + "00");
    box(x - radius, y - radius, radius * 2, radius * 2, gradient);
  }

  const sky = ctx.createLinearGradient(0, 0, 0, 128);
  ["#0f1743", "#334382", "#9467a0", "#fe9870", "#ffc896"].forEach((color, i) =>
    sky.addColorStop(i / 4, color),
  );
  box(0, 0, width, height, sky);
  for (let i = 0; i < 220; i++) {
    const x = random(width),
      y = random(72);
    if (i % 16 === 0) {
      box(x - 1, y, 3, 1, "#abe2ff");
      box(x, y - 2, 1, 5, "#a0c9f8");
      glow(x, y, 6, "#79bfff55");
    }
    box(x, y, 1, 1, i % 2 ? "#fffacb" : "#b9ccff88");
  }
  glow(276, 37, 46, "#ffd69766");
  for (let x = -15; x <= 15; x++) {
    for (let y = -15; y <= 15; y++) {
      const d = x * x + y * y;
      if (d <= 225 && (x + 7) ** 2 + (y + 6) ** 2 > 192) {
        box(276 + x, 37 + y, 1, 1, d > 196 ? "#ffda88" : "#fff6ce");
      }
    }
  }
  for (let i = 0; i < 80; i++) {
    const x = random(width),
      y = 44 + random(51);
    box(x, y, random(52), 1 + random(3), "#e8acde32");
    box(x + 4, y + 3, random(31), 1, "#ffdda559");
  }
  for (let layer = 0; layer < 3; layer++) {
    let edge = 0;
    const shade = ["#9a618d", "#554e83", "#294464"][layer];
    for (let x = 0; x < width; x++) {
      edge = 0.91 * edge + random(3) - 1;
      const ridge =
        88 + 13 * layer + 8 * Math.sin(x / 23 + 3 * layer) - 20 * Math.abs(Math.sin(x / 33 + layer)) + edge;
      box(x, ridge, 1, 142 - ridge, shade);
      if (layer < 2) {
        box(x, ridge, 1, random(8), "#ffc88d36");
        if (x % 5 === 0) line(x, ridge, x - 12, ridge + 16, "#4b417944", 3);
      }
      if (layer === 2 && random(3) === 0) {
        const size = 4 + random(10);
        for (let j = 0; j < size; j++) {
          const r = Math.floor(j / 4);
          box(x - r, ridge - size + j, 2 * r + 1, 2, shade);
        }
      }
    }
  }
  box(0, 124, width, 68, "#256189");
  for (let i = 0; i < 190; i++)
    box(145 + random(210), 124 + random(49), random(17), 1, i % 3 ? "#78d7ca6b" : "#1018575a");

  function cliff(x: number, y: number, w: number, fall: number) {
    box(x, y, w, 124 - y, "#213557");
    for (let i = 0; i < w; i += 3) {
      box(x + i, y, 3, random(122 - y), i % 2 ? "#465480" : "#285368");
      box(x + i, y - random(4), 5, 5, "#286365");
    }
    for (let i = 0; i < 10; i++) {
      box(fall + i, y, 1, 125 - y, ["#55bfd4", "#cefff2", "#7ee6ff"][random(3)]);
      box(fall + i, y + random(118 - y), 1, 6, "#4182ae");
    }
    oval(fall + 5, 124, 11, 2, "#b0f2ed");
    glow(fall + 4, 121, 15, "#69f1ff88");
    box(fall - 10, 128, 27, 1, "#91edec");
  }
  cliff(125, 91, 94, 195);
  cliff(285, 86, 100, 292);

  // The oak grows around the house. Clustered leaves silhouette the near branches.
  function leaves(x: number, y: number, r: number, dark = false) {
    const palette = dark
      ? ["#08172c", "#0b2936", "#104248", "#206859"]
      : ["#0b243c", "#0e444c", "#15705c", "#449565"];
    oval(x, y, r, Math.floor(r * 0.62), palette[0]);
    for (let i = 0; i < r * 2; i++) {
      const dx = random(2 * r) - r;
      const dy = Math.round(Math.sin(Math.acos(dx / r)) * (random(r) - r * 0.65));
      const xx = x + dx,
        yy = y + dy;
      const size = 2 + random(4);
      oval(xx, yy, size + 2, size, palette[dy < 0 ? 1 : 0]);
      box(xx - 2, yy - size, 4, 2, palette[dy < 0 ? 2 : 1]);
      box(xx + 2, yy - size - 1, 2, 1, palette[dy < 0 ? 3 : 2]);
    }
  }
  function branch(x: number, y: number, a: number, b: number, size: number) {
    line(x, y, a, b, "#15162e", size);
    line(x + 2, y + 1, a + 2, b + 1, "#433145", size - 3);
    line(x + size - 4, y + 2, a + size - 4, b + 2, "#754344", 2);
    line(x + 5, y + 3, a + 5, b + 3, "#281e34", 2);
  }
  branch(75, 120, 89, 49, 37);
  branch(89, 53, 56, 14, 26);
  branch(107, 50, 165, 18, 17);
  branch(85, 65, 27, 46, 13);
  branch(114, 100, 176, 75, 10);
  branch(83, 119, 43, 141, 15);
  branch(98, 118, 144, 143, 13);
  for (const [x, y, r] of [
    [4, 61, 43],
    [34, 33, 37],
    [71, 16, 49],
    [122, 7, 51],
    [175, 10, 37],
    [191, 24, 21],
    [0, 0, 46],
  ]) {
    leaves(x, y, r);
  }
  for (const [x, y, r] of [
    [380, 15, 42],
    [350, 4, 29],
    [378, 52, 33],
    [384, 98, 30],
    [5, 101, 44],
    [35, 122, 28],
  ])
    leaves(x, y, r, true);
  leaves(180, 75, 12);
  for (const [x, y, length] of [
    [18, 59, 27],
    [28, 54, 16],
    [171, 28, 12],
    [198, 29, 22],
    [210, 14, 23],
    [341, 7, 24],
    [352, 19, 22],
    [368, 60, 16],
  ]) {
    for (let i = 0; i < length; i++) {
      const dx = x + Math.sin(i / 4) * 2;
      box(dx, y + i, 1, 1, "#103332");
      if (i % 4 === 0) {
        box(dx + (i % 8 ? -3 : 1), y + i, 3, 3, "#146055");
        box(dx + (i % 8 ? -2 : 2), y + i, 2, 1, "#469765");
      }
    }
  }

  const night = "#0e162a";
  const wood = "#4e2631";
  const honey = "#f3a448";
  const light = "#fff6bb";
  function lantern(x: number, y: number, hangingFrom: number) {
    box(x, hangingFrom, 1, y - hangingFrom, night);
    box(x - 3, y - 3, 7, 8, night);
    box(x - 2, y - 2, 5, 6, "#ff852e");
    box(x - 1, y - 2, 3, 5, light);
    box(x, y - 5, 1, 1, honey);
    glow(x, y, 13, "#ffaa247d");
  }
  lantern(36, 78, 40);
  lantern(188, 54, 18);
  lantern(359, 54, 18);

  function bank(x: number, y: number, r: number) {
    oval(x, y + 14, r, 27, "#101d36");
    oval(x, y, r, 12, "#1c5953");
    oval(x, y - 3, r, 10, "#348059");
    for (let i = 0; i < r * 2; i++) {
      const offset = random(2 * r) - r;
      const h = Math.sqrt(1 - (offset / r) ** 2) * 10;
      box(x + offset, y - h - random(4), 2, 5, "#6aaf53");
      box(x + offset, y + h, 2, random(9), "#19434b");
    }
  }
  bank(52, 157, 145);
  bank(357, 144, 75);
  for (let y = 141; y <= 191; y++) {
    const x = 119 + 35 * Math.sin((y - 141) / 17);
    const w = 12 + y - 141;
    box(x - w / 2, y, w, 1, "#87504a");
    box(x - w / 2 + random(6), y, w - 4, 1, y % 4 ? "#d48b5a" : honey);
  }

  function platform(x: number, y: number, w: number) {
    box(x - 1, y - 1, w + 2, 6, night);
    box(x, y, w, 3, "#965044");
    box(x, y, w, 1, "#e29c5f");
    for (let i = x; i < x + w; i += 9) box(i, y, 1, 3, wood);
  }
  function windowAt(x: number, y: number) {
    box(x - 5, y - 7, 11, 15, wood);
    box(x - 3, y - 5, 7, 11, honey);
    box(x - 3, y - 5, 7, 8, light);
    box(x - 3, y - 1, 7, 1, "#b04e23");
    box(x, y - 5, 1, 11, "#b04e23");
    box(x - 6, y + 6, 13, 1, honey);
    glow(x, y, 14, "#ff991086");
  }
  function lodge(x: number, base: number, radius: number, walls: number) {
    const roof = base - walls;
    box(x - radius, roof, radius * 2, walls, wood);
    for (let i = 3; i < radius * 2 - 3; i += 4) {
      box(x - radius + i, roof + 2, 3, walls - 3, i % 3 ? "#ad6142" : "#c47844");
    }
    const peak = roof - radius - 4;
    for (let i = 0; i <= radius + 4; i++) {
      const row = peak + i,
        r = Math.floor((i / (radius + 4)) ** 1.4 * (radius + 6));
      box(x - r - 2, row, r * 2 + 5, 4, wood);
      box(x - r - 1, row, r * 2 + 3, 1, "#ce7531");
      box(x - r, row, r * 2 + 1, 1, i % 4 ? "#17375a" : "#225a75");
      box(x, row, r + 1, 1, i % 4 ? "#287483" : "#45a294");
      if (i % 3 === 0) box(x + r - 1, row, 2, 1, "#a2dea9");
    }
    box(x - radius - 7, roof, 2 * radius + 15, 2, "#382034");
    box(x - radius - 6, roof + 2, 2 * radius + 13, 1, honey);
    oval(x, peak - 2, 2, 2, honey);
    box(x, peak - 5, 1, 6, light);
    if (radius < 19) {
      windowAt(x, roof + 11);
    } else {
      windowAt(x - 15, roof + 13);
      windowAt(x + 15, roof + 13);
      oval(x, roof - 10, 7, 7, wood);
      oval(x, roof - 10, 5, 5, honey);
      oval(x, roof - 11, 4, 4, light);
      box(x, roof - 15, 1, 10, wood);
      box(x - 5, roof - 10, 11, 1, wood);
      oval(x, base - 13, 7, 7, wood);
      box(x - 7, base - 13, 15, 13, wood);
      oval(x, base - 13, 5, 5, honey);
      box(x - 5, base - 13, 11, 13, honey);
      box(x - 4, base - 12, 9, 12, "#873a26");
      box(x - 2, base - 11, 5, 5, light);
      box(x + 3, base - 4, 1, 1, honey);
    }
    platform(x - radius - 5, base, 2 * radius + 11);
  }

  for (let i = 0; i < 13; i++) {
    const x = 119 + Math.sin(i / 2) * 11;
    platform(x - 8, 142 - i * 3, 16);
  }
  if (level >= 2) {
    platform(69, 107, 111);
    branch(72, 111, 92, 131, 7);
    branch(132, 134, 168, 111, 7);
    lantern(74, 120, 110);
    lantern(173, 120, 110);
  }
  if (level >= 3) lodge(83, 106, 13, 21);
  if (level >= 4) {
    branch(69, 95, 55, 75, 8);
    lodge(53, 78, 13, 21);
  }
  if (level >= 5) lodge(164, 107, 16, 23);
  if (level >= 6) {
    lodge(90, 71, 13, 22);
    for (let i = 0; i < 8; i++) {
      const y = 55 + Math.sin((i / 7) * Math.PI) * 10;
      box(61 + i * 5, y, 2, 2, light);
      glow(62 + i * 5, y, 5, "#ffbf3399");
    }
  }
  if (level >= 7) {
    lodge(154, 68, 13, 23);
    line(154, 7, 154, 26, honey);
    for (let i = 0; i < 9; i++) box(155, 7 + i, 16 - i, 1, i === 8 ? honey : "#ee5159");
  }
  lodge(119, 106, 25, 27);
  lantern(91, 94, 81);
  lantern(147, 94, 81);
  glow(119, 94, 41, "#ff970f49");

  if (tower > 0) {
    platform(299, 135, 47);
    if (tower > 1) {
      box(305, 110, 35, 25, "#33243e");
      box(308, 110, 29, 24, "#81515a");
      windowAt(315, 122);
      windowAt(330, 122);
      platform(300, 108, 45);
    }
    if (tower > 2) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(300, 87, 47, 21);
      ctx.clip();
      oval(322, 106, 19, 17, "#16395a");
      oval(326, 105, 14, 15, "#1c7186");
      oval(329, 104, 8, 13, "#3fa7b0");
      box(322, 89, 2, 19, honey);
      ctx.restore();
      platform(299, 108, 48);
    }
    const center = tower === 1 ? 117 : 91;
    line(320, center, 332, center + 16, wood, 3);
    line(320, center, 311, center + 16, honey, 2);
    line(310, center + 4, 336, center - 13, night, 6);
    line(311, center + 5, 337, center - 12, honey, 3);
    line(321, center - 4, 341, center - 17, "#583552", 8);
    line(321, center - 4, 341, center - 17, honey, 3);
    line(339, center - 18, 346, center - 8, "#60ffec", 3);
    glow(344, center - 12, 13, "#59eceeaa");
  }

  // Reset the seed so the foreground doesn't change with the upgrades above.
  seed = 391;
  for (let x = 0; x < width; x++) {
    const edge = Math.floor(154 + Math.sin((x / width) * Math.PI) * 32);
    box(x, edge, 1, height - edge, "#08172c");
  }
  for (let x = -6; x <= width; x += 12 + random(11)) {
    const y = Math.floor(154 + Math.sin((x / width) * Math.PI) * 32);
    leaves(x, y, 14 + random(8), true);
    for (let i = 0; i < 6; i++) {
      const px = x + random(24),
        py = y - 17 + random(12);
      line(px, py, px - 2, py + 7, "#458652");
      box(px - 1, py, 3, 2, ["#ee758c", "#e4c078", "#88bee6"][i % 3]);
      box(px, py, 1, 1, light);
    }
  }
  for (let i = 0; i < 65; i++) {
    const x = random(width),
      y = random(160);
    box(x, y, 1, 1, light);
    glow(x, y, 4, "#ffe95666");
  }
  const paint = ["#d76879", "#18bc99", "#6898ff", "#e89f39"][village.color];
  const dark = "#162038",
    gold = "#ffdd86";
  village.plots.forEach((id, index) => {
    if (id === null) return;
    const x = [42, 207, 350][index],
      y = [145, 149, 151][index];
    for (let i = 0; i < 11; i++) box(x - 24 + i, y + i, 48 - i * 2, 1, i < 3 ? "#39767a" : dark);
    platform(x - 25, y - 3, 50);
    box(x - 25, y - 4, 50, 2, paint);
    if (id === 0) {
      for (let j = 0; j < 7; j++) {
        const u = x - 20 + j * 6,
          v = y - 10 - ((j * 5) % 7);
        box(u, v, 2, y - v - 3, "#a4d964");
        oval(u, v, 4, 3, j % 2 ? paint : "#ff915f");
        box(u - 1, v - 1, 2, 2, gold);
        line(u, v + 5, u - 3, v + 2, "#219776", 2);
      }
    } else {
      const w = id === 4 ? 8 : 16,
        h = id === 4 ? 35 : id === 5 ? 26 : 19;
      if (id === 2) {
        box(x + 7, y - 42, 7, 30, "#8a5465");
        box(x + 6, y - 42, 9, 3, "#e99474");
        for (let i = 0; i < 3; i++) oval(x + 11 + i * 3, y - 46 - i * 4, 2 + i, 2, "#d4d7f870");
      }
      box(x - w, y - h - 5, w * 2, h + 1, dark);
      box(x - w + 2, y - h - 5, w * 2 - 4, h, "#976250");
      for (let n = 0; n < h - 4; n += 4) box(x - w + 2, y - h + n - 4, w * 2 - 4, 1, "#613740");
      if (id === 3) box(x - w + 2, y - h - 5, w * 2 - 4, h, "#3c9492");
      for (let j = 0; j < (id === 3 ? 8 : 14); j++) {
        const a = id === 3 ? w - Math.round((j * j) / 7) : Math.round((w + 4) * (1 - j / 14));
        box(x - a - 1, y - h - 6 - j, a * 2 + 3, 2, dark);
        box(x - a, y - h - 6 - j, a * 2 + 1, 1, id === 3 ? "#8feccc" : paint);
        box(x - a, y - h - 6 - j, 2, 1, gold);
      }
      for (let u = -w + 3; u < w - 2; u += 7) {
        box(x + u, y - h - 2, 5, 7, dark);
        box(x + u + 1, y - h - 1, 3, 5, gold);
      }
      box(x - 4, y - 13, 8, 9, dark);
      box(x + 1, y - 10, 1, 1, gold);
      if (id === 1)
        for (let k = 0; k < 4; k++) {
          const a = k * Math.PI * 0.5 + 0.6;
          line(x, y - 20, x + Math.round(20 * Math.sin(a)), y - 20 - Math.round(20 * Math.cos(a)), gold, 2);
          line(
            x + Math.round(9 * Math.sin(a)),
            y - 20 - Math.round(9 * Math.cos(a)),
            x + Math.round(19 * Math.sin(a)),
            y - 20 - Math.round(19 * Math.cos(a)),
            "#ffc68b",
            4,
          );
        }
      if (id === 4) {
        box(x - 5, y - 39, 11, 9, gold);
        glow(x, y - 35, 24, "#ffca67bc");
      }
      if (id === 5) for (let i = 0; i < 10; i++) box(x - 14 + 3 * i, y - 16, 2, 5, i % 2 ? gold : paint);
      if (id === 2) {
        oval(x, y - 9, 6, 6, dark);
        oval(x, y - 9, 4, 4, "#ff6c31");
        glow(x, y - 9, 13, "#ff9b37ce");
      }
    }
  });
  if (village.effect !== null) {
    const col = seasons[village.effect].color;
    for (let i = 0; i < 85; i++) {
      const x = random(384),
        y = random(146);
      glow(x, y, 6, col + "89");
      box(x, y, 2, 1, col);
      if (i % 3 === 0) box(x + 1, y - 1, 1, 3, col);
    }
    if (village.effect === 0)
      for (let x = 0; x < 384; x++) box(x, 4 + 12 * Math.sin(x / 47), 1, 28, "#4df2ee2a");
  }
  stones.forEach(([color, ...glyph], i) => {
    const x = 192 + (i - 3) * 37,
      y = 175 - (i - 3) ** 2;
    const on = (lit & (1 << i)) !== 0;
    oval(x, y + 2, 10, 11, night);
    oval(x, y, 10, 10, on ? color : "#4d7378");
    oval(x, y, 9, 9, on ? "#18344c" : "#102239");
    if (on) glow(x, y, 23, color + "9e");
    glyph.forEach((row, j) =>
      [...row].forEach((value, k) => {
        if (value === "1") box(x - 6 + k * 2, y - 7 + j * 2, 2, 2, on ? "#fffeea" : "#769da3");
      }),
    );
  });
}

export function RefugeScene({ level, observatory, completed, reducedMotion, village }: RefugeProps) {
  const view = useRef<HTMLCanvasElement>(null);
  const lit = UNIVERSES.reduce(
    (bits, world, i) => (completed.includes(world.id) ? bits | (1 << i) : bits),
    0,
  );
  useEffect(() => {
    const ctx = view.current?.getContext("2d");
    if (ctx) paint(ctx, level, observatory, lit, village);
  }, [level, observatory, lit, village]);
  return (
    <div className={styles.scene}>
      <canvas
        ref={view}
        width={width}
        height={height}
        role="img"
        aria-label={`Le Nid des Brèches au crépuscule, niveau ${level}. Observatoire niveau ${observatory}. ${completed.length} traces allumées sur sept.`}
      />
      {village.residents.map(
        (id, i) =>
          id && (
            <span
              key={id}
              role="img"
              aria-label={id}
              className={styles.resident}
              style={{
                left: [16, 59, 96][i] + "%",
                bottom: [26, 24, 23][i] + "%",
                backgroundImage: artwork(portrait(id)),
              }}
            />
          ),
      )}
      {!reducedMotion &&
        Array.from({ length: 18 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${(11 + i * 37) % 97}%`,
              top: `${((i * 13) % 66) + 16}%`,
              animationDelay: `-${i * 0.63}s`,
            }}
          />
        ))}
    </div>
  );
}
