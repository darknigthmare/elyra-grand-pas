import type { GameSave } from "./gameEngine";

export const mounts = {
  fern: {
    name: "Fougère",
    animal: "Cerf des sources",
    unlock: 600,
    color: "#9affcb",
    world: "vallee-elyra",
    effect: "PV",
    forms: ["Faon des bois", "Cerf d’émeraude", "Roi sylvestre", "Cerf des floraisons"],
    story: "Il connaît les gués secrets de la vallée. Une branche fleurit sur ses bois à chaque passage.",
  },
  ash: {
    name: "Braise",
    animal: "Renard des remparts",
    unlock: 6400,
    color: "#ffb266",
    world: "royaumes-couronne",
    effect: "déferlante",
    forms: ["Renardeau", "Renard ardent", "Flamme à trois queues", "Renard des cinq feux"],
    story: "Les sentinelles d’Auréal suivent ses étincelles pour rentrer au château avant la nuit.",
  },
  mist: {
    name: "Nacre",
    animal: "Griffon des étoiles",
    unlock: 14400,
    color: "#d1b3ff",
    world: "helios-9",
    effect: "dégâts du compagnon",
    forms: ["Oisillon", "Griffon d’opale", "Maître des nuages", "Griffon des aurores"],
    story: "Il suit le sillage des étoiles. Son chant rassure même les compagnons les plus timides.",
  },
} as const;
export type MountId = keyof typeof mounts;
export const mountIds = Object.keys(mounts) as MountId[];
export const bondRanks = [0, 900, 3200, 6400];
const bondCap = bondRanks[bondRanks.length - 1];
export const branches = [
  {
    name: "Lame",
    color: "#ffc273",
    nodes: [
      ["Tranchant", "+1 à chaque frappe"],
      ["Ressac", "+3 à la déferlante"],
      ["Faille", "+6 dégâts sur une brèche avec frappe ou déferlante"],
    ],
  },
  {
    name: "Rempart",
    color: "#91edbd",
    nodes: [
      ["Vitalité", "+4 PV au départ"],
      ["Écorce", "+1 de protection"],
      ["Racines", "Récupérez 2 PV lors d’une garde réussie"],
    ],
  },
  {
    name: "Esprit",
    color: "#bcaaff",
    nodes: [
      ["Symbiose", "L’appel du compagnon rend 4 PV de plus"],
      ["Présage", "Commencez le duel avec 1 ◆"],
      ["Cadence", "La garde rapporte 2 ◆ au lieu de 1"],
    ],
  },
] as const;
export const recipes = {
  blade: {
    name: "Lame forgée",
    effect: "+1 frappe et +2 déferlante par rang",
    leaf: 12,
    spark: 1,
    ore: 3,
    max: 2,
  },
  mail: { name: "Cotte légère", effect: "+3 PV par rang", leaf: 10, spark: 1, ore: 2, max: 2 },
  tonic: { name: "Élixir de vie", effect: "Rend 16 PV et bloque le coup", leaf: 4, spark: 0, ore: 1, max: 5 },
  clarity: {
    name: "Liqueur de lune",
    effect: "Remplit les 3 ◆ et bloque le coup",
    leaf: 6,
    spark: 0,
    ore: 1,
    max: 5,
  },
  ember: { name: "Feu solaire", effect: "+3 à la déferlante", leaf: 18, spark: 2, ore: 4, max: 1 },
  tide: { name: "Marée haute", effect: "+5 PV au départ", leaf: 18, spark: 2, ore: 4, max: 1 },
  echo: {
    name: "Écho du ciel",
    effect: "+4 dégâts à l’appel du compagnon",
    leaf: 18,
    spark: 2,
    ore: 4,
    max: 1,
  },
} as const;
export type Recipe = keyof typeof recipes;
export type Rune = "ember" | "tide" | "echo";
export type Potion = "tonic" | "clarity";
export type Workshop = {
  inventory: Record<Recipe, number>;
  consumed: number;
  rune: Rune | null;
  talents: number[];
  mount: MountId | null;
  bond: Record<MountId, number>;
};
export const metalsEvery = 300;
const firstPoint = 600;
const span = 2400;
export function talentPoints(steps: number) {
  return Math.min(6, steps < firstPoint ? 0 : 1 + Math.floor((steps - firstPoint) / span));
}
export function nextPoint(steps: number) {
  const points = talentPoints(steps);
  return points === 6 ? 0 : firstPoint + span * points - steps;
}
export function spare({ totalSteps, workshop }: GameSave) {
  return talentPoints(totalSteps) - workshop.talents.reduce((n, r) => n + r, 0);
}
export function mountRank(w: Workshop, id: MountId) {
  for (let rank = bondRanks.length - 1; rank > 0; rank--) {
    if (w.bond[id] >= bondRanks[rank]) return rank;
  }
  return 0;
}
export function isMounted({ workshop }: GameSave) {
  return !!workshop.mount;
}
function limit(value: unknown, cap: number) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? Math.min(value, cap) : 0;
}
const items = Object.keys(recipes) as Recipe[];
export function normalizeWorkshop(raw: unknown, { totalSteps }: Pick<GameSave, "totalSteps">): Workshop {
  const w = raw as Partial<Workshop> | undefined;
  const result: Workshop = {
    inventory: { blade: 0, mail: 0, tonic: 0, clarity: 0, ember: 0, tide: 0, echo: 0 },
    consumed: 0,
    rune: null,
    talents: [0, 0, 0],
    mount: null,
    bond: { fern: 0, ash: 0, mist: 0 },
  };
  if (!w || typeof w !== "object") return result;
  let budget = Math.floor(totalSteps / metalsEvery);
  result.consumed = limit(w.consumed, budget);
  budget -= result.consumed;
  for (const id of items) {
    const { ore, max } = recipes[id];
    const qty = limit(w.inventory?.[id], Math.min(max, Math.floor(budget / ore)));
    result.inventory[id] = qty;
    budget -= qty * ore;
  }
  if ((w.rune === "ember" || w.rune === "echo" || w.rune === "tide") && result.inventory[w.rune])
    result.rune = w.rune;
  let points = talentPoints(totalSteps);
  for (let i = 0; i < branches.length; i++) {
    const rank = Array.isArray(w.talents) ? limit(w.talents[i], Math.min(3, points)) : 0;
    result.talents[i] = rank;
    points -= rank;
  }
  let trained = 0;
  for (const id of mountIds) {
    if (mounts[id].unlock > totalSteps) continue;
    if (id === w.mount) result.mount = id;
    const bond = limit(w.bond?.[id], Math.min(bondCap, totalSteps - mounts[id].unlock, totalSteps - trained));
    result.bond[id] = bond;
    trained += bond;
  }
  return result;
}
export function oreAvailable(save: GameSave) {
  const w = save.workshop;
  return (
    Math.floor(save.totalSteps / metalsEvery) -
    w.consumed -
    items.reduce((n, id) => n + w.inventory[id] * recipes[id].ore, 0)
  );
}
function change(save: GameSave, delta: Partial<Workshop>): GameSave {
  return { ...save, workshop: { ...save.workshop, ...delta } };
}
export function tickWorkshop(save: GameSave, delta: number): GameSave {
  const { mount, bond } = save.workshop;
  if (!mount || bond[mount] >= bondCap || !Number.isSafeInteger(delta) || delta <= 0) return save;
  return change(save, { bond: { ...bond, [mount]: Math.min(bondCap, bond[mount] + delta) } });
}
export function ride(save: GameSave, mount: MountId | null): GameSave {
  if (
    save.rpg.battle ||
    (mount !== null && (!mountIds.includes(mount) || mounts[mount].unlock > save.totalSteps))
  )
    return save;
  return change(save, { mount });
}
export function learn(save: GameSave, index: number): GameSave {
  const talents = save.workshop.talents.slice();
  if (
    save.rpg.battle ||
    spare(save) < 1 ||
    !Number.isInteger(index) ||
    !branches[index] ||
    talents[index] === 3
  )
    return save;
  talents[index]++;
  return change(save, { talents });
}
export function respec(save: GameSave): GameSave {
  return save.rpg.battle || !save.workshop.talents.some(Boolean)
    ? save
    : change(save, { talents: [0, 0, 0] });
}
export function enchant(save: GameSave, rune: Rune | null): GameSave {
  if (
    save.rpg.battle ||
    (rune !== null && (!["ember", "tide", "echo"].includes(rune) || !save.workshop.inventory[rune]))
  )
    return save;
  return change(save, { rune });
}
export function canCraft(save: GameSave, id: Recipe) {
  if (save.rpg.battle || !items.includes(id)) return false;
  const { max, ore, leaf, spark } = recipes[id];
  return (
    save.workshop.inventory[id] < max &&
    save.leaves >= leaf &&
    save.sparks >= spark &&
    oreAvailable(save) >= ore
  );
}
export function craft(save: GameSave, id: Recipe): GameSave {
  if (!canCraft(save, id)) return save;
  const { leaf, spark } = recipes[id],
    { inventory } = save.workshop;
  return {
    ...change(save, { inventory: { ...inventory, [id]: inventory[id] + 1 } }),
    leaves: save.leaves - leaf,
    sparks: save.sparks - spark,
  };
}
export function drink(save: GameSave, id: Potion): GameSave {
  const { inventory, consumed } = save.workshop;
  if (!save.rpg.battle || !inventory[id]) return save;
  return change(save, { inventory: { ...inventory, [id]: inventory[id] - 1 }, consumed: consumed + 1 });
}

export function benefits(w: Workshop, rank?: number) {
  const {
    rune,
    inventory,
    mount,
    talents: [sword, shield, mind],
  } = w;
  const bond = mount ? 2 * ((rank ?? mountRank(w, mount)) + 1) : 0;
  return {
    strike: inventory.blade + (sword >= 1 ? 1 : 0),
    burst:
      2 * inventory.blade + (sword >= 2 ? 3 : 0) + (rune === "ember" ? 3 : 0) + (mount === "ash" ? bond : 0),
    life:
      3 * inventory.mail + (shield >= 1 ? 4 : 0) + (rune === "tide" ? 5 : 0) + (mount === "fern" ? bond : 0),
    defense: shield >= 2 ? 1 : 0,
    breach: sword === 3 ? 6 : 0,
    guardHeal: shield === 3 ? 2 : 0,
    assistHeal: mind >= 1 ? 4 : 0,
    initial: mind >= 2 ? 1 : 0,
    guardFocus: mind === 3 ? 2 : 1,
    assistHit: (rune === "echo" ? 4 : 0) + (mount === "mist" ? bond : 0),
  };
}
export type Benefits = ReturnType<typeof benefits>;
// A duel may stay open while the active mount gains a rank. Only a
// previously earned rank of the equipped mount is valid on restoration.
export function validBenefits(w: Workshop, value: unknown) {
  if (!value || typeof value !== "object") return;
  for (let rank = w.mount ? mountRank(w, w.mount) : 0; rank >= 0; rank--) {
    const snapshot = benefits(w, rank);
    if (Object.entries(snapshot).every(([key, v]) => (value as Record<string, unknown>)[key] === v))
      return snapshot;
  }
}
