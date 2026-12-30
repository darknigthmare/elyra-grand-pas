import type { UniverseId } from "./gameData";

type Star = readonly [number, number];
type Chart = {
  title: string;
  aura: string;
  color: string;
  stars: readonly Star[];
  // A walk defines the lines and starting point. Other solutions are valid.
  walk: readonly number[];
};

export const charts: Record<UniverseId, Chart> = {
  "vallee-elyra": {
    title: "L’aile de Lume",
    aura: "Poussière solaire",
    color: "#ffce62",
    stars: [
      [13, 47],
      [28, 17],
      [54, 25],
      [81, 9],
      [69, 43],
      [45, 55],
    ],
    walk: [0, 1, 2, 3, 4, 2, 5, 0],
  },
  "royaumes-couronne": {
    title: "Le diadème",
    aura: "Feu d’Auréal",
    color: "#ff9761",
    stars: [
      [20, 51],
      [10, 14],
      [34, 34],
      [50, 8],
      [66, 34],
      [90, 14],
      [80, 51],
      [50, 54],
    ],
    walk: [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 4, 6],
  },
  "neo-arcadia": {
    title: "Le relais",
    aura: "Écho ionique",
    color: "#5feaff",
    stars: [
      [12, 31],
      [32, 9],
      [32, 51],
      [55, 31],
      [76, 9],
      [88, 40],
      [61, 54],
    ],
    walk: [0, 1, 3, 2, 0, 3, 4, 5, 6, 3],
  },
  "noctis-hollow": {
    title: "La clef de Corvus",
    aura: "Brume spectrale",
    color: "#b299ff",
    stars: [
      [9, 28],
      [26, 9],
      [44, 28],
      [26, 47],
      [64, 28],
      [88, 28],
      [88, 50],
      [64, 50],
    ],
    walk: [0, 1, 2, 0, 3, 2, 4, 5, 6, 7, 4, 6],
  },
  "helios-9": {
    title: "Les trois soleils",
    aura: "Vent stellaire",
    color: "#a2c6ff",
    stars: [
      [8, 33],
      [24, 12],
      [36, 33],
      [24, 54],
      [51, 8],
      [66, 33],
      [51, 55],
      [79, 12],
      [92, 33],
      [79, 54],
    ],
    walk: [0, 1, 2, 4, 5, 7, 8, 9, 5, 6, 2, 3, 0, 2, 5, 8],
  },
  "xibalba-verte": {
    title: "La fleur de jade",
    aura: "Souffle de jade",
    color: "#64f0a9",
    stars: [
      [10, 31],
      [27, 10],
      [50, 17],
      [73, 10],
      [90, 31],
      [73, 54],
      [50, 47],
      [27, 54],
      [34, 32],
      [66, 32],
    ],
    walk: [0, 1, 2, 3, 4, 5, 6, 7, 0, 8, 2, 9, 6, 8, 9, 4],
  },
  aetheria: {
    title: "La Porte de l’Aube",
    aura: "Aurore boréale",
    color: "#ffaffa",
    stars: [
      [9, 48],
      [18, 16],
      [34, 31],
      [50, 7],
      [66, 31],
      [82, 16],
      [91, 48],
      [67, 54],
      [50, 37],
      [33, 54],
    ],
    walk: [0, 1, 2, 3, 4, 5, 6, 7, 4, 8, 9, 2, 0, 9, 7, 8, 2, 4, 6],
  },
};

export function lines(chart: Chart) {
  return chart.walk.slice(1).map((end, i) => [chart.walk[i], end] as const);
}

function remainingLines(chart: Chart, path: readonly number[]) {
  if (path[0] !== chart.walk[0]) return null;
  const left = lines(chart);
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1],
      b = path[i];
    const index = left.findIndex(([u, v]) => (a === u && b === v) || (a === v && b === u));
    if (index < 0) return null;
    left.splice(index, 1);
  }
  return left;
}

export function accepts(chart: Chart, path: readonly number[]) {
  return remainingLines(chart, path) !== null;
}

export function solved(chart: Chart, path: readonly number[]) {
  return remainingLines(chart, path)?.length === 0;
}

// Euler's trail condition: parity is preserved by each valid prefix. A hint
// must leave every unused line connected to the new starting point.
export function hint(chart: Chart, path: readonly number[]) {
  const edges = remainingLines(chart, path);
  if (!edges?.length) return null;
  const start = path[path.length - 1];
  for (const [a, b] of edges) {
    if (a !== start && b !== start) continue;
    const next = a === start ? b : a;
    const rest = remainingLines(chart, [...path, next])!;
    const seen = new Set([next]);
    for (const vertex of seen) {
      for (const [u, v] of rest) {
        if (vertex === u) seen.add(v);
        if (vertex === v) seen.add(u);
      }
    }
    if (rest.every(([u]) => seen.has(u))) return next;
  }
  return null;
}
