import type { GameSave } from "./gameEngine";

export const regalia = [
  {
    name: "Lisière",
    hue: "#39db9a",
    shade: "#155551",
    metal: "#ffe28d",
    items: ["Voile des saules", "Brassard des mousses", "Lame de rosée"],
    cost: 3,
    gate: "Premières foulées",
    story: "Des feuilles de cuivre battent dans le vent du Grand Arbre.",
  },
  {
    name: "Sillage",
    hue: "#51dbff",
    shade: "#204876",
    metal: "#e5feff",
    items: ["Manteau des houles", "Garde de nacre", "Rapière des brumes"],
    cost: 8,
    gate: "Photographier un oiseau migrateur",
    story: "Au bord de l’eau, les lames du tisserand chantent comme une voile tendue.",
  },
  {
    name: "Braise",
    hue: "#ff7248",
    shade: "#7d2244",
    metal: "#ffe38a",
    items: ["Cape de l’âtre", "Poing du forgeron", "Sabre solaire"],
    cost: 14,
    gate: "Atteindre le rang 3 avec un habitant",
    story: "Chaque fil fut trempé dans le premier feu d’un foyer ami.",
  },
  {
    name: "Éclipse",
    hue: "#d694ff",
    shade: "#402b84",
    metal: "#bcffef",
    items: ["Aile de nuit", "Sceau stellaire", "Épée des comètes"],
    cost: 22,
    gate: "Apaiser les trois titans en solo",
    story: "Trois éclats du cœur des titans. Ensemble, ils font trembler les étoiles.",
  },
] as const;
export type Legend = { owned: number[]; worn: number[]; distance: number };
const valid = (n: number) => Number.isInteger(n) && n >= 0 && n < regalia.length * 3;
export const pieceName = (id: number) => regalia[Math.floor(id / 3)].items[id % 3];
export const pieceSet = (n: number) => (n < 0 ? undefined : regalia[Math.floor(n / 3)]);
export function unlockedPiece(s: GameSave, id: number) {
  if (!valid(id) || s.totalSteps < thresholds[id]) return false;
  switch (Math.floor(id / 3)) {
    case 1:
      return s.climate.photos.length > 0;
    case 2:
      return s.hearth.friends.some((n) => n >= 5);
    case 3:
      return s.titans.won === 3;
    default:
      return true;
  }
}
export const thresholds = [350, 650, 900, 1200, 1750, 2500, 3200, 4200, 5000, 6400, 8000, 10000];
export function legendSave(raw?: unknown, s?: GameSave): Legend {
  const data = raw as Partial<Legend> | undefined;
  const owned =
    s && Array.isArray(data?.owned) ? [...new Set(data.owned.filter((n) => unlockedPiece(s, n)))] : [];
  const worn = [0, 1, 2].map((slot) => {
    const id = data?.worn?.[slot];
    return id !== undefined && owned.includes(id) && id % 3 === slot ? id : -1;
  });
  const d = data?.distance;
  const distance =
    s && owned.length && typeof d === "number" && Number.isSafeInteger(d) && d >= 0 && d <= s.totalSteps
      ? d
      : 0;
  return { owned, worn, distance };
}
export function cost(id: number) {
  const set = Math.floor(id / 3);
  return { leaves: regalia[set].cost, sparks: set + 1 };
}
export function smith(s: GameSave, id: number): GameSave {
  if (!unlockedPiece(s, id) || s.legend.owned.includes(id)) return s;
  const { leaves, sparks } = cost(id);
  if (s.leaves < leaves || s.sparks < sparks) return s;
  return {
    ...s,
    leaves: s.leaves - leaves,
    sparks: s.sparks - sparks,
    legend: { ...s.legend, owned: [...s.legend.owned, id] },
  };
}
export function suit(s: GameSave, id: number): GameSave {
  if (!s.legend.owned.includes(id)) return s;
  const worn = s.legend.worn.slice();
  worn[id % 3] = worn[id % 3] === id ? -1 : id;
  return { ...s, legend: { ...s.legend, worn } };
}
export function matched(worn: number[]) {
  return worn[0] >= 0 && worn.every((n, i) => n === worn[0] + i);
}
export function bonus(kit: Legend) {
  const n = kit.worn.filter((i) => i >= 0).length;
  return { leaves: n + (matched(kit.worn) ? 2 : 0), sparks: Number(matched(kit.worn)) };
}
export function tickLegend(s: GameSave, n: number): GameSave {
  const { distance } = s.legend;
  const b = bonus(s.legend);
  if (!b.leaves) return s;
  const next = distance + n;
  const amount = Math.floor(next / 500) - Math.floor(distance / 500);
  return {
    ...s,
    leaves: Math.min(Number.MAX_SAFE_INTEGER, s.leaves + amount * b.leaves),
    sparks: Math.min(Number.MAX_SAFE_INTEGER, s.sparks + amount * b.sparks),
    legend: { ...s.legend, distance: next },
  };
}
