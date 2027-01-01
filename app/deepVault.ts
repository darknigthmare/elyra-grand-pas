// The maze is a connected, undirected graph. Daily keys are civil dates,
// so changing UTC offset without changing the displayed date preserves it.
export const columns = 6;
export const rooms = columns * 5;
export const entrance = rooms - columns;
export const exit = columns - 1;
export const sigils = ["Soleil", "Lune", "Étoile"];
export type Maze = { links: number[][]; keys: number[]; par: number };
export type Vault = { day: string; path: number[]; best: number[] };

export function collected(keys: number[], path: number[]) {
  return path.reduce((mask, at) => {
    const key = keys.indexOf(at);
    return key < 0 ? mask : mask | (1 << key);
  }, 0);
}

// Breadth first search of (room, collected sigils). A shorter path to a room
// can be worse overall if it skips a branch that holds a sigil.
export function solution(maze: Maze, path: number[]): number[] {
  const { keys, links } = maze;
  const first = path[path.length - 1] * 8 + collected(keys, path);
  const queue = [first],
    parent = new Map<number, number>([[first, first]]);
  for (const state of queue) {
    if (state === exit * 8 + 7) {
      const moves: number[] = [];
      for (let s = state; s !== first; s = parent.get(s)!) moves.push(Math.floor(s / 8));
      return moves.reverse();
    }
    for (const at of links[Math.floor(state / 8)]) {
      const next = at * 8 + ((state & 7) | collected(keys, [at]));
      if (!parent.has(next)) {
        parent.set(next, state);
        queue.push(next);
      }
    }
  }
  return [];
}

let cached: { date: string; maze: Maze } | undefined;
export function mazeFor(date: string): Maze {
  if (cached?.date === date) return cached.maze;
  let seed = Number(date.replaceAll("-", "")) || 1;
  const roll = (n: number) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return Math.floor((seed * n) / 4294967296);
  };
  const links: number[][] = Array.from({ length: rooms }, () => []);
  const sets = links.map((_, i) => i);
  const edges: number[][] = [];
  for (let i = 0; i < rooms; i++) {
    if ((i + 1) % columns) edges.push([i, i + 1]);
    if (i + columns < rooms) edges.push([i, i + columns]);
  }
  // Randomized Kruskal with three optional shortcuts. No disconnected cells.
  let shortcuts = 3;
  while (edges.length) {
    const [a, b] = edges.splice(roll(edges.length), 1)[0];
    const group = sets[b];
    if (sets[a] === group) {
      if (!shortcuts) continue;
      shortcuts--;
    } else {
      for (let i = 0; i < rooms; i++) if (sets[i] === group) sets[i] = sets[a];
    }
    links[a].push(b);
    links[b].push(a);
  }
  const keys: number[] = [];
  // One key on each wing and one in the centre. Neither terminal is a key.
  for (let wing = 0; wing < 3; wing++) {
    const candidates = sets
      .map((_, i) => i)
      .filter((i) => i !== entrance && i !== exit && Math.floor((i % columns) / 2) === wing);
    const corners = candidates.filter((i) => links[i].length === 1);
    const pool = corners.length ? corners : candidates;
    keys.push(pool[roll(pool.length)]);
  }
  const maze = { links, keys, par: 0 };
  maze.par = solution(maze, [entrance]).length;
  cached = { date, maze };
  return maze;
}

export function complete(maze: Maze, path: number[]) {
  return path.at(-1) === exit && collected(maze.keys, path) === 7;
}
export function normalizeVault(raw: unknown, date: string): Vault {
  const v = raw as Partial<Vault> | undefined;
  const fresh = { day: date, path: [entrance], best: [] };
  if (!v || v.day !== date) return fresh;
  const maze = mazeFor(date);
  const valid = (path: unknown): path is number[] => {
    if (!Array.isArray(path) || path.length > rooms * 8 || path[0] !== entrance) return false;
    let mask = 0;
    for (let i = 1; i < path.length; i++) {
      if (!maze.links[path[i - 1]].includes(path[i])) return false;
      mask |= collected(maze.keys, [path[i]]);
      if (mask === 7 && path[i] === exit && i !== path.length - 1) return false;
    }
    return true;
  };
  const best = valid(v.best) && complete(maze, v.best) ? v.best : [];
  const path = valid(v.path) ? v.path : fresh.path;
  if (complete(maze, path) && (!best.length || best.length > path.length)) return fresh;
  return { day: date, path, best };
}
