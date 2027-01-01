import { UNIVERSES } from "./gameData";
import type { GameSave } from "./gameEngine";

// A square cell is addressed by row * SIDE + column, before isometric projection.
export const SIDE = 9;
const size = SIDE * SIDE;
export type Site = { kind: "explore" | "dungeon"; index: number };
export type Board = {
  tiles: boolean[];
  start: number;
  beacons: number[];
  gate: number;
  chest: number;
};
export type Trail = { at: number; lit: number; cleared: boolean; treasure: boolean };
export type Exploration = { week: string; baseline: number; isles: Trail[]; halls: Trail[] };
export const fees = [0, 300, 900];
export const beaconCosts = [0, 150, 600];
export const prizes = {
  explore: { leaves: 12, sparks: 2 },
  dungeon: { leaves: 10, sparks: 1 },
  chest: { leaves: 5, sparks: 0 },
};

export function monday(date: string) {
  const d = new Date(date + "T00:00:00Z");
  if (!Number.isFinite(d.getTime())) return "1970-01-05";
  d.setUTCDate(d.getUTCDate() - ((d.getUTCDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}
export function adjacent(cell: number) {
  const x = cell % SIDE;
  return [cell - SIDE, x < SIDE - 1 ? cell + 1 : -1, cell + SIDE, x ? cell - 1 : -1].filter(
    (n) => n >= 0 && n < size,
  );
}

// A shortest path cannot wrap between rows or cross water or chasms.
export function route(board: Board, from: number, to: number) {
  if (!board.tiles[from] || !board.tiles[to]) return [];
  const queue = [from],
    parent = new Map([[from, from]]);
  for (const here of queue) {
    if (here === to) {
      const path = [to];
      while (path[0] !== from) path.unshift(parent.get(path[0])!);
      return path;
    }
    for (const next of adjacent(here)) {
      if (board.tiles[next] && !parent.has(next)) {
        parent.set(next, here);
        queue.push(next);
      }
    }
  }
  return [];
}

function randomInt(seed: number) {
  let state = seed >>> 0;
  return (n: number) => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return Math.floor((state * n) / 4294967296);
  };
}

function island(index: number): Board {
  const roll = randomInt(531 + index * 267),
    corners = [10, 16, 70, 64];
  // The planted paths at 1, 4 and 7 keep every landmark connected.
  const tiles = Array.from({ length: size }, (_, i) => {
    const x = i % SIDE,
      y = Math.floor(i / SIDE);
    if (x === 0 || y === 0 || x === 8 || y === 8) return Math.abs(x - 4) + Math.abs(y - 4) < 7 && roll(4) > 0;
    return [1, 4, 7].includes(x) || [1, 4, 7].includes(y) || roll(4) > 1;
  });
  const gate = corners.splice((index + 2) % 4, 1)[0];
  const board = { tiles, start: 40, beacons: index % 2 ? corners.reverse() : corners, gate, chest: -1 };
  for (let i = 0; i < size; i++) if (tiles[i] && !route(board, 40, i).length) tiles[i] = false;
  return board;
}

function vault(week: string, level: number): Board {
  const seed = Number(week.replaceAll("-", "")) + level * 617;
  const roll = randomInt(seed);
  const start = 72,
    tiles = Array<boolean>(size).fill(false),
    stack = [start];
  tiles[start] = true;
  // Carve a spanning tree between even cells, opening each connecting bridge.
  while (stack.length) {
    const at = stack[stack.length - 1];
    const options = adjacent(at)
      .map((bridge) => bridge * 2 - at)
      .filter((i) => i >= 0 && i < size && Math.abs((i % SIDE) - (at % SIDE)) <= 2 && !tiles[i]);
    if (!options.length) {
      stack.pop();
      continue;
    }
    const to = options[roll(options.length)];
    tiles[to] = tiles[(at + to) / 2] = true;
    stack.push(to);
  }
  // Add escapes between branches. Fewer shortcuts on the deeper floors.
  const walls = tiles.flatMap((open, i) =>
    !open && adjacent(i).filter((c) => tiles[c]).length === 2 ? [i] : [],
  );
  for (let i = 0; i < 5 - level && walls.length; i++) tiles[walls.splice(roll(walls.length), 1)[0]] = true;
  const board: Board = { tiles, start, gate: -1, beacons: [], chest: -1 };
  const spots = tiles.flatMap((open, i) => (open && i !== start ? [i] : []));
  // Maximise separation on the actual graph. The arch is a destination, never a wall.
  const distances = spots.map((i) => route(board, start, i).length);
  function farthest() {
    const max = Math.max(...distances);
    const best = spots.filter((_, i) => distances[i] === max);
    const selected = best[roll(best.length)];
    for (let i = 0; i < spots.length; i++)
      distances[i] = Math.min(distances[i], route(board, selected, spots[i]).length);
    return selected;
  }
  board.gate = farthest();
  for (let i = 0; i < level + 2; i++) board.beacons.push(farthest());
  board.chest = farthest();
  return board;
}

const islands = UNIVERSES.map((_, i) => island(i));
let cachedWeek = "";
let rooms: Board[] = [];
export function boardFor(site: Site, week: string): Board {
  if (site.kind === "explore") return islands[site.index];
  if (week !== cachedWeek) {
    cachedWeek = week;
    rooms = [];
  }
  return (rooms[site.index] ??= vault(week, site.index));
}

export const mask = (board: Board) => (1 << board.beacons.length) - 1;
export const has = (trail: Trail, i: number) => !!(trail.lit & (1 << i));
export function progress(s: Exploration, site: Site) {
  return (site.kind === "explore" ? s.isles : s.halls)[site.index];
}

type Clock = Pick<GameSave, "dateKey" | "totalSteps"> & Partial<Pick<GameSave, "stepsToday">>;
export function normalizeExploration(raw: unknown, save: Clock): Exploration {
  const input = raw as Partial<Exploration> | undefined;
  const week = monday(save.dateKey),
    same = input?.week === week;
  const known = input?.baseline;
  const baseline =
    same && typeof known === "number" && Number.isSafeInteger(known) && known >= 0 && known <= save.totalSteps
      ? known
      : Math.max(0, save.totalSteps - (same || !input ? (save.stepsToday ?? 0) : 0));
  function clean(site: Site, t: Trail | undefined, open: boolean): Trail {
    const b = boardFor(site, week),
      all = mask(b);
    if (!open || !t) return { at: b.start, lit: 0, cleared: false, treasure: false };
    let lit = Number.isInteger(t.lit) && t.lit >= 0 && t.lit <= all ? t.lit : 0;
    if (site.kind === "explore")
      beaconCosts.forEach((cost, i) => {
        if (save.totalSteps < UNIVERSES[site.index].unlockAt + cost) lit &= ~(1 << i);
      });
    if (site.kind === "dungeon" && site.index === 1 && lit & (lit + 1)) lit = 0;
    if (site.kind === "dungeon" && site.index === 2 && ![0, 3, 5, 6, 9, 10, 12, 15].includes(lit)) lit = 0;
    return {
      at: Number.isInteger(t.at) && b.tiles[t.at] ? t.at : b.start,
      lit,
      cleared: t.cleared === true && lit === all,
      treasure: b.chest >= 0 && t.treasure === true,
    };
  }
  const isles = UNIVERSES.map((w, index) =>
    clean({ kind: "explore", index }, input?.isles?.[index], save.totalSteps >= w.unlockAt),
  );
  const halls: Trail[] = [];
  for (let index = 0; index < fees.length; index++) {
    const open = same && save.totalSteps - baseline >= fees[index] && (!index || halls[index - 1].cleared);
    halls.push(clean({ kind: "dungeon", index }, input?.halls?.[index], open));
  }
  return { week, baseline, isles, halls };
}

export function remaining(s: GameSave, site: Site) {
  return Math.max(
    0,
    site.kind === "explore"
      ? UNIVERSES[site.index].unlockAt - s.totalSteps
      : fees[site.index] - (s.totalSteps - s.exploration.baseline),
  );
}
export function accessible(s: GameSave, site: Site) {
  return (
    remaining(s, site) === 0 &&
    (site.kind === "explore" || site.index === 0 || s.exploration.halls[site.index - 1].cleared)
  );
}
export function nextBeacon(board: Board, trail: Trail) {
  return board.beacons.findIndex((_, i) => !has(trail, i));
}

// Resolve a complete walk atomically. Only the chosen destination activates;
// passing through a switch during automatic routing never changes a puzzle.
export function visit(s: GameSave, site: Site, to: number): GameSave {
  const { index, kind } = site,
    ex = s.exploration;
  if (
    !Number.isInteger(index) ||
    index < 0 ||
    index >= (kind === "explore" ? islands.length : fees.length) ||
    !accessible(s, site)
  )
    return s;
  const board = boardFor(site, ex.week),
    before = progress(ex, site);
  if (!Number.isInteger(to) || !route(board, before.at, to).length) return s;
  const after = { ...before, at: to };
  const key = board.beacons.indexOf(to);
  if (!after.cleared && key >= 0) {
    if (kind === "explore") {
      if (s.totalSteps >= UNIVERSES[index].unlockAt + beaconCosts[key]) after.lit |= 1 << key;
    } else if (index === 2) {
      after.lit ^= (1 << key) | (1 << (key + 1) % board.beacons.length);
    } else if (index === 0 || nextBeacon(board, after) === key) after.lit |= 1 << key;
  }
  if (to === board.chest) after.treasure = true;
  if (to === board.gate && after.lit === mask(board)) after.cleared = true;
  const prize =
    !before.cleared && after.cleared
      ? prizes[kind]
      : !before.treasure && after.treasure
        ? prizes.chest
        : null;
  if (!prize && before.at === after.at && before.lit === after.lit) return s;
  const list = kind === "explore" ? "isles" : "halls";
  return {
    ...s,
    leaves: Math.min(Number.MAX_SAFE_INTEGER, s.leaves + (prize?.leaves ?? 0)),
    sparks: Math.min(Number.MAX_SAFE_INTEGER, s.sparks + (prize?.sparks ?? 0)),
    exploration: { ...ex, [list]: ex[list].map((t, i) => (i === index ? after : t)) },
  };
}
