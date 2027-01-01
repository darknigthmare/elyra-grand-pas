import type { GameSave } from "./gameEngine";
import { UNIVERSES } from "./gameData";
import { stories } from "./hearthStories";

// Each trail grants one clutch and one species. The same walk can feed one
// incubator, three garden plots and one workshop. No daily resets or timers.
export const species = [
  {
    pet: "Brindille",
    kind: "Lièvre des fougères",
    plant: "Marguerite d’aube",
    coat: "#8ae8a1",
    shade: "#1f8266",
    flower: "#ffe8a3",
    story: "Sa première course dessine une feuille autour de vos bottes.",
  },
  {
    pet: "Tison",
    kind: "Renardeau de cuivre",
    plant: "Pavot cuivré",
    coat: "#ffb76a",
    shade: "#be492b",
    flower: "#ff7958",
    story: "Au moindre bruit de sabots, sa queue devient flamme.",
  },
  {
    pet: "Pulse",
    kind: "Chaton néon",
    plant: "Orchidée pixel",
    coat: "#79f6fc",
    shade: "#2861c1",
    flower: "#f087ff",
    story: "Ses moustaches ont capté une berceuse oubliée dans les antennes.",
  },
  {
    pet: "Calame",
    kind: "Hibou des veilles",
    plant: "Crocus de minuit",
    coat: "#c4a0ff",
    shade: "#59418b",
    flower: "#bb9fff",
    story: "Ses battements d’ailes marquent les heures que le clocher oublie.",
  },
  {
    pet: "Éclipse",
    kind: "Petit dragon solaire",
    plant: "Soleil orbital",
    coat: "#ffd66b",
    shade: "#c76516",
    flower: "#ffc435",
    story: "Il éternue une pluie d’étoiles, puis s’applique à les rattraper une à une.",
  },
  {
    pet: "Nénu",
    kind: "Loutre de jade",
    plant: "Lys de jade",
    coat: "#71deca",
    shade: "#177971",
    flower: "#70fcd3",
    story: "Sa plus belle pierre attend déjà dans la poche de votre manteau.",
  },
  {
    pet: "Zéphyr",
    kind: "Faon des nuées",
    plant: "Rose des nuages",
    coat: "#e5cfff",
    shade: "#8579c9",
    flower: "#ffacd4",
    story: "Le vent dépose sur son front les deux plus fines branches du Grand Arbre.",
  },
] as const;
export const trades = [
  {
    name: "Pêche",
    gift: "Nacre",
    goal: 120,
    skills: ["Lancer", "Courant", "Pleine eau"],
    items: ["Gardon", "Truite", "Anguille"],
    clues: [
      [
        "Des cercles minuscules apparaissent près des roseaux. Notre poisson vit en banc et mange des graines.",
        "Le gardon se nourrit près de la surface, en groupe.",
      ],
      [
        "Le leurre doit remonter un torrent froid. Une silhouette tachetée bondit dans l’écume.",
        "La truite remonte les rapides.",
      ],
      [
        "Une ombre serpente sur le fond après la tombée du jour. Qui se cache sous la racine ?",
        "L’anguille a un corps long et souple.",
      ],
    ],
  },
  {
    name: "Alchimie",
    gift: "Élixir",
    goal: 150,
    skills: ["Macération", "Infusion", "Distillation"],
    items: ["Menthe", "Ambre", "Givre"],
    clues: [
      [
        "Le chaudron réclame une feuille fraîche qui parfume le thé. Que faut-il y glisser ?",
        "La menthe infuse dans l’eau chaude.",
      ],
      [
        "La potion doit emprisonner un souvenir. Trouvez la résine dorée où dorment les insectes.",
        "L’ambre est une résine ancienne.",
      ],
      [
        "La préparation doit refroidir avant la première bulle. Quelle matière fond dans la fiole ?",
        "Le givre fond et absorbe la chaleur.",
      ],
    ],
  },
  {
    name: "Exploration",
    gift: "Carte",
    goal: 180,
    skills: ["Balisage", "Relevé", "Cartographie"],
    items: ["Nord", "Est", "Ouest"],
    clues: [
      [
        "Le soleil se lève sur votre droite. Vers quel point cardinal regardez-vous ?",
        "Face au nord, l’est se trouve à droite.",
      ],
      [
        "Le camp est à deux pas au nord, puis un à droite. Après les deux premiers pas, quelle direction prendre ?",
        "Tournez à droite en regardant le nord.",
      ],
      [
        "Le chemin suit l’ombre d’une tour au lever du soleil. Quel cap faut-il suivre ?",
        "À l’aube le soleil est à l’est, l’ombre à l’ouest.",
      ],
    ],
  },
  {
    name: "Artisanat",
    gift: "Anneau",
    goal: 210,
    skills: ["Taille", "Assemblage", "Sertissage"],
    items: ["Lime", "Marteau", "Pince"],
    clues: [
      [
        "Un bord coupant accroche le fil de la voile. Quel outil enlève la bavure par frottement ?",
        "La lime lisse les bords.",
      ],
      [
        "Le métal doit s’aplatir sous des coups réguliers sur l’enclume. Quel outil prendre ?",
        "Le marteau frappe sans couper.",
      ],
      [
        "Le fil chaud doit s’enrouler sans toucher vos doigts. Quel outil le saisit par les deux côtés ?",
        "La pince enserre le fil entre deux mâchoires.",
      ],
    ],
  },
] as const;
export type Task = { id: number; start: number };
// Friendship: 0 unknown, 1 met, 2/3 fork, 5/6 the corresponding endings.
export type Hearth = {
  beds: (Task | null)[];
  cuts: number[];
  blooms: number[];
  nest: Task | null;
  born: (number | null)[];
  fed: number;
  lead: number | null;
  work: Task | null;
  jobs: number[];
  friends: number[];
};
export const hatchGoal = (id: number) => 180 + 60 * id;
export const cropGoal = (id: number) => 90 + 30 * id;
export const earlyGoal = (id: number) => (cropGoal(id) * 2) / 3;
export const ageGoal = 300;
const open = (id: number, total: number) =>
  Number.isInteger(id) && !!UNIVERSES[id] && total >= UNIVERSES[id].unlockAt;
const valid = (n: unknown): n is number => typeof n === "number" && Number.isSafeInteger(n) && n >= 0;
const rank = (n: number) => (n >= 5 ? 3 : n >= 2 ? 2 : n === 1 ? 1 : 0);
export const friendRank = rank;
export function isFed(h: Hearth, id: number) {
  return !!(h.fed & (1 << id));
}
export function grown(s: GameSave, id: number) {
  const born = s.hearth.born[id];
  return born != null && isFed(s.hearth, id) && s.totalSteps - born >= ageGoal;
}
export function petals(h: Hearth) {
  const flowers = h.blooms.reduce((n, x, i) => n + 2 * x + h.cuts[i], 0);
  return flowers - h.born.filter((_, i) => isFed(h, i)).length - h.friends.filter((c) => c >= 2).length;
}
export function gifts(h: Hearth, trade: number) {
  // The third successful job grants an extra gift then one every three.
  const used = h.friends.filter((c, i) => c >= 5 && stories[i][c === 5 ? 1 : 2][1] === trade).length;
  return h.jobs[trade] + Math.floor(h.jobs[trade] / 3) - used;
}
function fresh(): Hearth {
  return {
    beds: [null, null, null],
    cuts: species.map(() => 0),
    blooms: species.map(() => 0),
    nest: null,
    born: species.map(() => null),
    fed: 0,
    lead: null,
    work: null,
    jobs: trades.map(() => 0),
    friends: stories.map(() => 0),
  };
}
export function normalizeHearth(raw: unknown, totalSteps: number): Hearth {
  const h = fresh(),
    input = raw as Partial<Hearth> | undefined;
  if (!input) return h;
  const task = (v?: Task | null, work = false): Task | null => {
    if (!v || !valid(v.id) || !valid(v.start) || v.start > totalSteps) return null;
    if (work ? !trades[v.id] : !open(v.id, v.start)) return null;
    return { id: v.id, start: v.start };
  };
  h.work = task(input.work, true);
  h.jobs = trades.map((_, i) => {
    const n = input.jobs?.[i];
    return valid(n) ? n : 0;
  });
  // Only one job may have been running at a time.
  if (h.jobs.reduce((n, x, i) => n + x * trades[i].goal, 0) > (h.work?.start ?? totalSteps)) return fresh();
  h.nest = task(input.nest);
  h.beds = h.beds.map((_, i) => task(input.beds?.[i]));
  let previous = 0;
  const order: number[] = [];
  for (let i = 0; i < species.length; i++) {
    const born = input.born?.[i];
    if (valid(born) && open(i, born - hatchGoal(i)) && born <= totalSteps) {
      h.born[i] = born;
      order.push(i);
      if (valid(input.fed) && input.fed & (1 << i)) h.fed |= 1 << i;
    }
  }
  // Reconstruct the minimum feasible interval for each egg by birth order.
  order.sort((a, b) => h.born[a]! - h.born[b]!);
  for (const id of order) {
    if (h.born[id]! < previous + hatchGoal(id)) return fresh();
    previous = h.born[id]!;
  }
  if (h.nest && (h.nest.start < previous || h.born[h.nest.id] !== null)) return fresh();
  if (valid(input.lead) && h.born[input.lead] != null) h.lead = input.lead;
  for (let i = 0; i < h.friends.length; i++) {
    const n = input.friends?.[i];
    if (valid(n) && [1, 2, 3, 5, 6].includes(n) && open(Math.floor(i / 2), totalSteps)) h.friends[i] = n;
  }
  // Overlapping garden plots share a bound of three plot-steps per step.
  // Reserve unfinished work, starting with the latest unlocked species.
  let used = 0,
    harvested = 0,
    matured = 0;
  for (let i = species.length - 1; i >= 0; i--) {
    const cuts = input.cuts?.[i],
      blooms = input.blooms?.[i];
    if (valid(cuts)) h.cuts[i] = cuts;
    if (valid(blooms)) h.blooms[i] = blooms;
    used += h.cuts[i] * earlyGoal(i) + h.blooms[i] * cropGoal(i);
    harvested += h.cuts[i] + h.blooms[i];
    matured += h.blooms[i];
    // A single plant cannot borrow growth time from neighbouring plots.
    const windows = h.beds.map((p) => Math.max(0, (p?.start ?? totalSteps) - UNIVERSES[i].unlockAt));
    const capacity = (duration: number) => windows.reduce((n, steps) => n + Math.floor(steps / duration), 0);
    if (used > capacity(1) || harvested > capacity(earlyGoal(i)) || matured > capacity(cropGoal(i)))
      return fresh();
  }
  if (petals(h) < 0 || trades.some((_, i) => gifts(h, i) < 0)) return fresh();
  return h;
}
function change(s: GameSave, h: Partial<Hearth>, leaves = 0, sparks = 0): GameSave {
  return {
    ...s,
    hearth: { ...s.hearth, ...h },
    leaves: Math.min(Number.MAX_SAFE_INTEGER, s.leaves + leaves),
    sparks: Math.min(Number.MAX_SAFE_INTEGER, s.sparks + sparks),
  };
}
function put<T>(a: T[], i: number, n: T) {
  const next = a.slice();
  next[i] = n;
  return next;
}
export function sow(s: GameSave, plot: number, id: number): GameSave {
  if (
    !valid(plot) ||
    s.hearth.beds[plot] !== null ||
    !open(id, s.totalSteps) ||
    s.totalSteps > Number.MAX_SAFE_INTEGER - cropGoal(id)
  )
    return s;
  return change(s, { beds: put(s.hearth.beds, plot, { id, start: s.totalSteps }) });
}
export function harvest(s: GameSave, plot: number): GameSave {
  const h = s.hearth,
    t = h.beds[plot];
  if (!t || s.totalSteps - t.start < earlyGoal(t.id)) return s;
  const ripe = s.totalSteps - t.start >= cropGoal(t.id);
  const key = ripe ? "blooms" : "cuts";
  const buddy = ripe && h.lead !== null && grown(s, h.lead);
  return change(
    s,
    { beds: put(h.beds, plot, null), [key]: put(h[key], t.id, h[key][t.id] + 1) },
    ripe ? 2 + t.id + Number(buddy) : 0,
  );
}
export function incubate(s: GameSave, id: number): GameSave {
  if (
    s.hearth.nest ||
    s.hearth.born[id] !== null ||
    !open(id, s.totalSteps) ||
    s.totalSteps > Number.MAX_SAFE_INTEGER - hatchGoal(id)
  )
    return s;
  return change(s, { nest: { id, start: s.totalSteps } });
}
export function hatch(s: GameSave): GameSave {
  const h = s.hearth,
    t = h.nest;
  if (!t || s.totalSteps - t.start < hatchGoal(t.id)) return s;
  return change(s, { nest: null, lead: t.id, born: put(h.born, t.id, s.totalSteps) });
}
export function feed(s: GameSave, id: number): GameSave {
  const h = s.hearth;
  if (!valid(id) || h.born[id] == null || isFed(h, id) || petals(h) < 1) return s;
  return change(s, { fed: h.fed | (1 << id) });
}
export function follow(s: GameSave, id: number | null): GameSave {
  if (id !== null && (!valid(id) || s.hearth.born[id] == null)) return s;
  return change(s, { lead: id });
}
export function acceptJob(s: GameSave, id: number): GameSave {
  if (s.hearth.work || !valid(id) || !trades[id] || s.totalSteps > Number.MAX_SAFE_INTEGER - trades[id].goal)
    return s;
  return change(s, { work: { id, start: s.totalSteps } });
}
export function jobQuestion(h: Hearth, id: number) {
  const skill = h.jobs[id] % 3,
    answer = (skill * 2 + Math.floor(h.jobs[id] / 3) + id + 1) % 3;
  const trade = trades[id];
  const items = trade.items.map((_, i) => trade.items[(i + skill + 3 - answer) % 3]);
  return { answer, items, clue: trade.clues[skill][0], hint: trade.clues[skill][1] };
}
export function finishJob(s: GameSave, answer: number): GameSave {
  const h = s.hearth,
    t = h.work;
  if (!t || s.totalSteps - t.start < trades[t.id].goal || jobQuestion(h, t.id).answer !== answer) return s;
  const n = h.jobs[t.id] + 1;
  return change(s, { work: null, jobs: put(h.jobs, t.id, n) }, 4 + Math.min(n, 3), n === 3 ? 3 : 1);
}
export function befriend(s: GameSave, id: number, action: "talk" | "left" | "right" | "give"): GameSave {
  const h = s.hearth,
    old = h.friends[id];
  if (!valid(id) || old === undefined || !open(Math.floor(id / 2), s.totalSteps)) return s;
  let next: number;
  if (old === 0 && action === "talk") next = 1;
  else if (old === 1 && (action === "left" || action === "right") && petals(h) > 0)
    next = action === "left" ? 2 : 3;
  else if ((old === 2 || old === 3) && action === "give" && gifts(h, stories[id][old === 2 ? 1 : 2][1]) > 0)
    next = old + 3;
  else return s;
  return change(s, { friends: put(h.friends, id, next) }, next >= 5 ? 10 : 0, next >= 5 ? 2 : 0);
}
export function hearthReady(s: GameSave) {
  const { work, nest, beds } = s.hearth;
  return !!(
    (work && s.totalSteps - work.start >= trades[work.id].goal) ||
    (nest && s.totalSteps - nest.start >= hatchGoal(nest.id)) ||
    beds.some((t) => t && s.totalSteps - t.start >= cropGoal(t.id))
  );
}
