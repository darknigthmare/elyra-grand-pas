import type { GameSave } from "./gameEngine";
import { UNIVERSES, type UniverseId } from "./gameData";

export const phases = { dawn: "Aube", day: "Jour", dusk: "Crépuscule", night: "Nuit" };
export type Phase = keyof typeof phases;
export type LightMode = Phase | "auto";
export function skyAt(hour: number): Phase {
  return hour < 5 || hour >= 21 ? "night" : hour < 8 ? "dawn" : hour < 18 ? "day" : "dusk";
}

export const seasons = [
  {
    name: "Hiver",
    land: "Le Fjord de verre",
    signals: [
      "Sous la coque, une ombre suit votre barque. Quand vous vous arrêtez, elle attend.",
      "Une écaille de glace se détache du phare. Dans le silence, vous entendez respirer la baleine.",
    ],
    gift: "Aurore boréale",
    ends: "fin février",
    color: "#79f0ff",
    story: "Une baleine attend sous la glace. Pour lui ouvrir la passe, réveillez les trois phares.",
    clue: "Le cor appelle la marée. La lune se lève entre les deux.",
    runes: ["Marée", "Cor", "Lune"],
    order: [1, 2, 0],
    outro: "La glace se fend. Une nageoire dessine un arc de lumière au-dessus du village.",
  },
  {
    name: "Printemps",
    land: "Le Verger suspendu",
    signals: [
      "Une racine trempe dans le lac. Le jardinier y a suspendu un minuscule arrosoir.",
      "Vous versez une goutte. Les fleurs du reflet s’ouvrent avant celles de l’arbre.",
    ],
    gift: "Pluie de pétales",
    ends: "31 mai",
    color: "#ffb8d5",
    story: "Le dernier cerisier du ciel perd ses racines. Son jardinier a gravé une recette sur l’écorce.",
    clue: "D’abord la pluie. La fleur s’ouvre après la graine.",
    runes: ["Fleur", "Graine", "Pluie"],
    order: [2, 1, 0],
    outro: "Le verger refleurit. Les pétales empruntent la brèche qui mène à votre refuge.",
  },
  {
    name: "Été",
    land: "Les Îles du zénith",
    signals: [
      "Un miroir capte le soleil. Depuis le pont, une enfant fait signe vers le large.",
      "Les pêcheurs vous lancent un cordage. Il manque un souffle pour les tirer hors des récifs.",
    ],
    gift: "Lucioles d’ambre",
    ends: "31 août",
    color: "#ffd767",
    story: "Des pêcheurs dérivent dans un archipel sans ombre. Aidez le navire à rejoindre la crique.",
    clue: "L’ancre remonte avant la voile. La brise vient en dernier.",
    runes: ["Ancre", "Brise", "Voile"],
    order: [0, 2, 1],
    outro: "Une volée de lucioles jaillit des voiles comme autant de soleils.",
  },
  {
    name: "Automne",
    land: "Le Bois des braises",
    signals: [
      "Une étincelle tombe dans la barque. Le veilleur vous tend une lanterne vide.",
      "La flamme grandit au rythme de vos pas. Sur l’autre rive, deux lumières lui répondent.",
    ],
    gift: "Feuilles de cuivre",
    ends: "30 novembre",
    color: "#ffac65",
    story: "Les dernières lanternes se sont éteintes. Le veilleur vous confie le secret de leur flamme.",
    clue: "Le vent suit la braise et précède la flamme.",
    runes: ["Vent", "Flamme", "Braise"],
    order: [2, 0, 1],
    outro: "Le bois s’illumine jusqu’au refuge. Chaque feuille porte le reflet du feu.",
  },
] as const;
export const thresholds = [150, 600, 1500];
export const seasonPrize = { leaves: 35, sparks: 5 };
// January and February belong to the same event as the previous December.
export function period(dateKey: string) {
  const year = Number(dateKey.slice(0, 4)),
    month = Number(dateKey.slice(5, 7));
  return year * 4 + Math.floor(month / 3);
}
export type Season = { period: number; steps: number; awards: number[] };
export function newSeason(date: string): Season {
  return { period: period(date), steps: 0, awards: [] };
}
export function seasonSave(raw: Season | undefined, date: string): Season {
  const s = newSeason(date);
  if (!raw) return s;
  if (raw.period === s.period && Number.isSafeInteger(raw.steps))
    s.steps = Math.min(1500, Math.max(0, raw.steps));
  s.awards = Array.isArray(raw.awards)
    ? [...new Set(raw.awards.filter((i) => Number.isSafeInteger(i) && i >= 0 && i < 40004))].slice(-256)
    : [];
  return s;
}
export function earnSeason(save: GameSave, path: number[]): GameSave {
  const { season: s } = save;
  if (
    s.steps < 1500 ||
    s.awards.includes(s.period) ||
    s.period !== period(save.dateKey) ||
    path.length !== 3 ||
    !seasons[s.period % 4].order.every((n, i) => n === path[i])
  )
    return save;
  return {
    ...save,
    season: { ...s, awards: [...s.awards, s.period].slice(-256) },
    leaves: Math.min(Number.MAX_SAFE_INTEGER, save.leaves + seasonPrize.leaves),
    sparks: Math.min(Number.MAX_SAFE_INTEGER, save.sparks + seasonPrize.sparks),
  };
}

export const buildings = [
  { name: "Potager", cost: 6, leaves: 3, sparks: 0, description: "La menthe a poussé entre les pierres." },
  {
    name: "Moulin",
    cost: 14,
    leaves: 5,
    sparks: 0,
    description: "Le premier sac de farine est pour les marcheurs.",
  },
  {
    name: "Forge",
    cost: 25,
    leaves: 0,
    sparks: 1,
    description: "Les outils sont prêts pour le prochain départ.",
  },
  {
    name: "Serre",
    cost: 36,
    leaves: 7,
    sparks: 0,
    description: "Les orchidées de jade viennent de fleurir.",
  },
  {
    name: "Phare",
    cost: 48,
    leaves: 4,
    sparks: 1,
    description: "La lanterne a guidé trois barques cette nuit.",
  },
  {
    name: "Bibliothèque",
    cost: 64,
    leaves: 0,
    sparks: 2,
    description: "Une étoile s’est glissée entre deux pages.",
  },
] as const;
export const plotNames = ["Le promontoire", "La passerelle", "La rive"];
export const palettes = ["Bois de rose", "Émeraude", "Saphir", "Miel"];
export type Village = {
  owned: number[];
  plots: (number | null)[];
  residents: (string | null)[];
  color: number;
  effect: number | null;
  collected: string;
};
export function villageSave(raw?: Village, people: string[] = [], season?: Season): Village {
  const owned = Array.isArray(raw?.owned)
    ? [...new Set(raw.owned.filter((i) => Number.isInteger(i) && !!buildings[i]))]
    : [];
  const plots: (number | null)[] = [],
    residents: (string | null)[] = [];
  for (let i = 0; i < 3; i++) {
    const lot = raw?.plots?.[i],
      guest = raw?.residents?.[i];
    plots.push(typeof lot === "number" && owned.includes(lot) && !plots.includes(lot) ? lot : null);
    residents.push(
      plots[i] !== null && guest && people.includes(guest) && !residents.includes(guest) ? guest : null,
    );
  }
  const effect = raw?.effect,
    color = raw?.color;
  return {
    owned,
    plots,
    residents,
    color: typeof color === "number" && Number.isInteger(color) && palettes[color] ? color : 0,
    effect: typeof effect === "number" && season?.awards.some((a) => a % 4 === effect) ? effect : null,
    collected:
      typeof raw?.collected === "string" && /^\d{4}-\d\d-\d\d$/.test(raw.collected) ? raw.collected : "",
  };
}
export function decorate(s: GameSave, change: Partial<Pick<Village, "color" | "effect">>): GameSave {
  return { ...s, village: villageSave({ ...s.village, ...change }, s.resolvedEncounters, s.season) };
}
function validPlot(i: number) {
  return Number.isInteger(i) && i >= 0 && i < 3;
}
export function place(s: GameSave, slot: number, id: number | null): GameSave {
  if (!validPlot(slot) || (id !== null && (!Number.isInteger(id) || !buildings[id]))) return s;
  const v = s.village,
    plots = v.plots.slice(),
    residents = v.residents.slice();
  const price = id !== null && !v.owned.includes(id) ? buildings[id].cost : 0;
  if (s.leaves < price || plots[slot] === id) return s;
  const previous = plots[slot];
  if (id !== null && plots.includes(id)) {
    const source = plots.indexOf(id);
    plots[source] = previous;
    [residents[source], residents[slot]] = [residents[slot], residents[source]];
  }
  if (id === null) residents[slot] = null;
  plots[slot] = id;
  return {
    ...s,
    leaves: s.leaves - price,
    village: { ...v, plots, residents, owned: id !== null && price ? [...v.owned, id] : v.owned },
  };
}
export function host(s: GameSave, slot: number, id: string | null): GameSave {
  if (
    !validPlot(slot) ||
    s.village.plots[slot] === null ||
    (id !== null && !s.resolvedEncounters.includes(id))
  )
    return s;
  const residents = s.village.residents.map((r) => (r === id ? null : r));
  residents[slot] = id;
  return { ...s, village: { ...s.village, residents } };
}
export function harvestValue(s: GameSave) {
  let leaves = 0,
    sparks = 0;
  s.village.plots.forEach((id, i) => {
    if (id !== null && s.village.residents[i]) {
      leaves += buildings[id].leaves;
      sparks += buildings[id].sparks;
    }
  });
  return { leaves, sparks };
}
export function harvest(s: GameSave): GameSave {
  const v = s.village;
  if (v.collected >= s.dateKey || !v.residents.some(Boolean)) return s;
  const value = harvestValue(s);
  return {
    ...s,
    village: { ...v, collected: s.dateKey },
    leaves: Math.min(Number.MAX_SAFE_INTEGER, s.leaves + value.leaves),
    sparks: Math.min(Number.MAX_SAFE_INTEGER, s.sparks + value.sparks),
  };
}
export function seenMovies(ids?: UniverseId[]) {
  return UNIVERSES.filter((w) => Array.isArray(ids) && ids.includes(w.id)).map((w) => w.id);
}
