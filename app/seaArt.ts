// The four paintings share a 600 × 300 pixel grid. Only redraw when
// the player changes the landscape at a fork, never on a camera frame.
const width = 600;
export function paintSea(route: string, lit: boolean): string[] {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = 300;
  const ctx = canvas.getContext("2d");
  if (!ctx) return [];
  const c = ctx;
  c.imageSmoothingEnabled = false;
  const out: string[] = [];
  let seed = 414;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const roll = (max: number) => Math.floor(random() * max);
  function rect(x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
    c.fillStyle = color;
    const left = ((Math.round(x) % width) + width) % width;
    const size = Math.round(w);
    c.fillRect(left, Math.round(y), size, Math.round(h));
    if (left + size > width) c.fillRect(left - width, Math.round(y), size, Math.round(h));
  }
  function disc(x: number, y: number, r: number, color: string, flat = 1) {
    for (let j = -r; j <= r; j++) {
      const h = Math.round(Math.sqrt(r * r - j * j) * flat);
      rect(x - h, y + j, 2 * h + 1, 1, color);
    }
  }
  function glow(x: number, y: number, r: number, col: string) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, col.slice(0, 7) + "00");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }
  function gradient(top: number, bottom: number, colors: string[]) {
    const g = c.createLinearGradient(0, top, 0, bottom);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function finish() {
    out.push(canvas.toDataURL());
    c.clearRect(0, 0, width, 300);
  }
  const gold = "#ffdf91",
    ice = "#affff6",
    blue = "#66dacf";
  const blossom = route[0] === "1" ? ["#a24377", "#ed7197", "#ffb5ad"] : ["#454092", "#9561c6", "#f596e2"];
  const lights = lit ? "#fff1a7" : route[2] === "1" ? "#cba5ff" : ice;
  function star(x: number, y: number, size: number, tint: string) {
    rect(x, y - size, 1, 1 + 2 * size, tint);
    rect(x - size, y, 2 * size + 1, 1, tint);
    rect(x, y, 1, 1, "#fff");
  }
  // Moonlight, clouds, distant ridges and their reflections
  rect(
    0,
    0,
    width,
    300,
    gradient(
      0,
      185,
      lit
        ? ["#182048", "#3f6396", "#f17ba4", "#ffce84", "#fff1c8"]
        : ["#0c1338", "#24356a", "#604999", "#fa91ab", "#ffe5b6"],
    ),
  );
  for (let x = 0; x < width; x++) {
    const arc = Math.sin((x * Math.PI) / 150);
    const y = 55 + arc * 17 + 10 * Math.sin((x * Math.PI) / 60);
    rect(x, y - 25 - roll(18), 1, 50, "#37ffdc0c");
    rect(x, y, 1, 3 + roll(4), "#9bfbe326");
    rect(x, y - 16 - roll(16), 1, 34, "#92fff316");
  }
  for (let i = 0; i < 530; i++) {
    const x = roll(600),
      y = roll(120);
    if (i % 27 === 0) star(x, y, 1 + roll(2), ice);
    else rect(x, y, 1, 1, i % 3 ? "#fffae678" : "#d4e4ffb4");
  }
  glow(362, 95, 93, "#ffa8b9b9");
  glow(362, 95, 55, "#ffd79698");
  disc(362, 95, 31, "#ffebc1");
  disc(362, 95, 29, "#fff1cf");
  for (let i = 0; i < 60; i++) {
    const x = roll(46) - 23,
      y = roll(42) - 21;
    if (x * x + y * y < 530) rect(362 + x, 95 + y, 1 + roll(6), 1 + roll(3), "#fbb2a047");
  }
  for (let i = 0; i < 100; i++) {
    const x = roll(600),
      y = 64 + roll(92),
      len = 5 + roll(48);
    rect(x, y, len, 1, "#fff4d866");
    if (i % 2) rect(x + 5, y - 2, len * 0.5, 2, "#fdc8ca4a");
  }
  for (let i = 0; i < 3; i++) {
    for (let x = 0; x < 600; x++) {
      const y =
        133 +
        i * 16 +
        12 * Math.sin((x * Math.PI) / 60 + i * 2) +
        7 * Math.cos((x * Math.PI) / 15 + 2 * i) +
        3 * Math.cos((x * Math.PI) / 6) +
        roll(3);
      rect(x, y, 1, 192 - y, ["#bd78a0", "#825e98", "#544d87"][i]);
      rect(x, y, 1, roll(2) + 1, "#ffd6936f");
    }
  }
  rect(0, 182, 600, 118, gradient(182, 241, ["#f7b19e", "#8976bd", "#4e6297", "#13426b"]));
  for (let i = 0; i < 700; i++) {
    const x = roll(600),
      y = 182 + roll(57);
    rect(x, y, 1 + roll(15), 1, Math.abs(355 - x) < (y - 175) * 0.7 + roll(21) ? "#fff1bbac" : "#a8e7ff50");
  }
  finish();
  // Suspended citadels and plum trees
  function tower(x: number, y: number, h: number, w: number, litTop = false) {
    const crown = y - h;
    rect(x - w, crown, w * 2, h, "#372d66");
    rect(x - w + 1, crown, w - 1, h, "#68549a");
    for (let i = 2; i < h; i += 7)
      for (let j = -w + 2; j < w - 1; j += 4) {
        rect(x + j, crown + i, 2, 4, "#231f4d");
        rect(x + j, crown + i, 1, 3, roll(4) === 1 ? "#bb91ce" : lights);
      }
    for (let i = 0; i < w + 3; i++) {
      rect(x - i, crown - 2 * (w + 3 - i), 2 * i + 1, 2, "#1f355a");
      rect(x - i, crown - 2 * (w + 3 - i), i + 1, 2, "#3ba9a6");
    }
    rect(x - w - 3, crown - 2, 2 * w + 7, 2, gold);
    const peak = crown - 2 * (w + 3);
    rect(x, peak - 7, 1, 8, gold);
    star(x, peak - 7, litTop ? 5 : 2, lights);
    if (litTop) glow(x, peak - 7, 21, "#fff49db4");
  }
  function tree(x: number, y: number, h: number) {
    rect(x - 1, y - h, 3, h, "#302248");
    for (let i = 0; i < 29; i++) {
      const xx = x + roll(h) - h / 2,
        yy = y - h + roll(h * 0.48) - h / 4 + Math.abs(xx - x) * 0.35;
      const r = 2 + roll(Math.floor(h / 5));
      disc(xx, yy, r, blossom[0], 1.3);
      disc(xx - 1, yy - 2, r - 1, blossom[1], 1.3);
      rect(xx - 2, yy - r - 1, r, 1, blossom[2]);
      if (i % 3 === 0) rect(xx, yy + 1, 1, roll(h * 0.75), blossom[1]);
    }
  }
  for (const [x, y, size] of [
    [60, 150, 48],
    [183, 103, 34],
    [295, 169, 57],
    [445, 143, 65],
    [541, 94, 23],
  ]) {
    for (let i = 0; i < 2 * size; i++) {
      const u = i / size - 1,
        h = (1 - u * u) * size * 0.62 + roll(7);
      rect(x - size + i, y, 1, h + roll(8), "#262456");
      rect(x - size + i, y, 1, h * 0.7 + roll(5), i % 7 === 0 ? "#7365af" : "#494083");
      rect(x - size + i, y - 1, 1, 3 + roll(6), "#2b8a88");
      rect(x - size + i, y - 2, 1, 2 + roll(2), "#7eebca");
    }
    for (let j = 0; j < size / 7; j++) {
      const xx = x - size * 0.7 + roll(size * 1.4);
      tower(xx, y - 1, 10 + roll(size * 0.45), 3 + roll(4));
    }
    if (size > 45) tower(x, y - 1, size - 1, 8, lit);
    tree(x - size * 0.74, y - 2, 14 + roll(12));
    tree(x + size * 0.7, y - 1, 15 + roll(10));
    const edge = x - size * 0.42;
    for (let i = 0; i < 8; i++) {
      rect(edge + i, y, 1, 216 - y, ["#b9fff8b0", "#4eeedd99", "#a6ffff55"][i % 3]);
      for (let j = 0; j < 8; j++) rect(edge + i, y + roll(213 - y), 1, 2 + roll(4), "#eaffff99");
    }
    for (let i = 0; i < 34; i++) rect(edge - 8 + roll(18), 211 + roll(7), 2 + roll(12), 1, "#acfff7bc");
  }
  if (route[1] !== undefined) {
    for (let j = 0; j < 13; j++) {
      const x = 30 + roll(540),
        y = 30 + roll(86);
      for (let i = -5; i < 6; i++)
        rect(x + i, y - Math.min(2, Math.abs(i)), 1, 1, route[1] === "1" ? gold : ice);
    }
  }
  finish();
  // Interlocking pieces of the causeway share both outer edges
  rect(0, 227, 600, 73, gradient(225, 266, ["#7874b6", "#283660", "#100e2c"]));
  for (let x = 0; x < 600; x += 20) {
    rect(x, 225, 19, 6, ["#96b4d2", "#8ab9c5", "#99a7c7"][roll(3)]);
    rect(x, 225, 19, 1, ice);
    rect(x, 231, 20, 1, "#243964");
    rect(x + 1, 234, 18, 8, "#474479");
    rect(x + 2, 235, 17, 1, "#6261a0");
    if (x % 60 === 0) star(x + 10, 238, 2, lights);
    for (let j = 0; j < 12; j++) rect(x + roll(19), 226 + roll(4), 2, 1, "#dde8d88c");
  }
  for (let x = 0; x < 600; x += 75) {
    rect(x, 210, 6, 15, "#393468");
    rect(x - 1, 209, 8, 2, "#edb08a");
    rect(x, 212, 1, 12, "#92829f");
    if (x % 150 === 0) {
      rect(x, 200, 6, 9, lights);
      rect(x - 1, 198, 8, 3, "#222446");
      rect(x + 1, 195, 4, 3, "#474566");
      star(x + 3, 204, 3, "#fffaca");
      glow(x + 3, 204, 17, "#9afff699");
    }
    for (let k = 0; k < 75; k++) {
      const y = 212 + Math.round(Math.sin((k * Math.PI) / 75) * 6);
      rect(x + 4 + k, y, 1, 1, "#433459");
      if (k % 8 === 0) rect(x + 4 + k, y + 1, 1, 3, gold);
    }
  }
  for (let i = 0; i < 610; i++) {
    const x = roll(600),
      y = 245 + roll(7);
    rect(x, y - 5, 1, roll(18), i % 2 ? "#31877f" : "#245075");
    if (i % 4 === 0) rect(x, y + 3, 2, 2, blossom[2]);
  }
  finish();
  // Foreground moss, glowing rock crystals and hanging vines
  for (let x = 0; x < 600; x++) {
    const y = 268 + Math.sin((x * Math.PI) / 60) * 9 + Math.cos((x * Math.PI) / 20) * 4 + roll(7);
    rect(x, y, 1, 300 - y, "#11182f");
    rect(x, y - 3, 1, roll(9), "#225065");
    if (x % 6 === 0) rect(x, y - 5, 3, 2, blossom[1]);
    if (x % 73 === 0) {
      for (let j = 0; j < 11; j++)
        rect(x - Math.min(3, j), y - 13 + j * 2, Math.min(9, 1 + j), 2, j < 6 ? lights : blue);
      glow(x, y - 8, 20, "#3bf0f891");
    }
  }
  finish();
  return out;
}
