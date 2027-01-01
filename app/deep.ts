import type { GameSave } from "./gameEngine";
import { healthDate } from "./health";
import { complete, entrance, mazeFor, normalizeVault, rooms, type Vault } from "./deepVault";

export const ports = [
  {
    name: "L’anse des voiles",
    wind: 0,
    x: 8,
    y: 66,
    view: "Un coquillage claque trois fois contre la coque. La mer connaît le signal du Grand Arbre.",
    token: "Boussole de nacre",
  },
  {
    name: "Le cap des grues",
    wind: 120,
    x: 24,
    y: 41,
    view: "Les grues ont tressé le premier fil de la carte. Il s’enfonce dans la mer au lieu de rejoindre les étoiles.",
    token: "Plume du large",
  },
  {
    name: "Les récifs d’ambre",
    wind: 180,
    x: 27,
    y: 85,
    view: "Des aiguilles d’ambre sortent de l’eau à marée basse. Chacune garde le souvenir d’une voix.",
    token: "Ambre de voix",
  },
  {
    name: "L’île aux orgues",
    wind: 240,
    x: 43,
    y: 63,
    view: "L’écume siffle dans des tuyaux de basalte. Entre deux vagues, un accord monte des profondeurs.",
    token: "Flûte de basalte",
  },
  {
    name: "Le havre suspendu",
    wind: 320,
    x: 58,
    y: 36,
    view: "Des pontons de soie se balancent dans le ciel. Un pêcheur remonte des étoiles tombées à la mer.",
    token: "Filet céleste",
  },
  {
    name: "La baie des lanternes",
    wind: 380,
    x: 62,
    y: 83,
    view: "Sous les coques, des lanternes allumées dérivent à contre-courant. Elles balisent une rue engloutie.",
    token: "Luciole des marées",
  },
  {
    name: "La tour des embruns",
    wind: 460,
    x: 78,
    y: 60,
    view: "La gardienne du feu vous confie une lentille fêlée. À travers elle, les coquillages écrivent leur nom.",
    token: "Œil du phare",
  },
  {
    name: "L’atoll de l’aurore",
    wind: 540,
    x: 91,
    y: 39,
    view: "Au centre du lagon, un escalier de nacre plonge dans l’ombre. Au fond, une cloche vous répond.",
    token: "Cloche d’aurore",
  },
] as const;
export const lanes = [
  [0, 1],
  [0, 2],
  [1, 2],
  [1, 3],
  [2, 3],
  [1, 4],
  [3, 4],
  [3, 5],
  [2, 5],
  [4, 6],
  [5, 6],
  [4, 7],
  [6, 7],
];
export const cloth = [
  ["Ivoire", "#fff0c4"],
  ["Grenadine", "#ff8c83"],
  ["Lagune", "#76f3da"],
  ["Orchidée", "#cfacff"],
];
export const woods = [
  ["Acajou", "#aa4b34"],
  ["Ébène", "#383e65"],
  ["Pin", "#ba9147"],
  ["Émeraude", "#14817a"],
];
export const marks = ["Soleil", "Croissant", "Étoile", "Feuille"];
export const series = [woods, cloth, marks];
export type Boat = [number, number, number];
export type DeepSection = "ocean" | "vault" | "abyss";
export type Deep = {
  boat: Boat;
  ports: number[];
  port: number;
  course: number | null;
  floor: number;
  stones: number;
  puzzle: number[];
  ending: 0 | 1 | null;
  vault: Vault;
};

export const caverns = [
  {
    name: "La voûte des marées",
    meters: 35,
    steps: 0,
    crystal: "Aigue-marine",
    tone: "#6ffdea",
    puzzle: [2, 2, 0],
    text: "Trois éclats flottent dans une cloche de verre. Quand vous effleurez le premier, sa voisine tourne aussi.",
    memory:
      "Les Nacréens plongeaient pour écouter les racines. Leur premier alphabet n’avait que trois signes.",
  },
  {
    name: "Le verger de verre",
    meters: 140,
    steps: 900,
    crystal: "Citrine",
    tone: "#ffcf64",
    puzzle: [2, 2, 1],
    text: "Les fleurs de cristal s’ouvrent à la chaleur de vos mains. Derrière elles, des ombres d’enfants jouent aux cerceaux.",
    memory:
      "Les enfants plantaient un éclat pour chaque voyageur disparu. Le verger dessine une carte des départs.",
  },
  {
    name: "Les thermes de brume",
    meters: 380,
    steps: 1750,
    crystal: "Améthyste",
    tone: "#e3a9ff",
    puzzle: [2, 0, 1],
    text: "De la vapeur violette s’échappe de deux vasques. Un visage apparaît à leur surface. « Je suis Iri. Qui marche là-haut ? »",
    memory: "Iri était passeuse. Son peuple s’est réfugié dans la pierre pour survivre à la montée des eaux.",
  },
  {
    name: "Le théâtre des échos",
    meters: 660,
    steps: 2500,
    crystal: "Grenat",
    tone: "#ff9296",
    puzzle: [2, 1, 1],
    text: "Des centaines de sièges font face à une scène vide. Une voix récite vos pas depuis votre départ.",
    memory:
      "« Nous nous souvenons des vagues, mais avons oublié le vent. » Dans le silence, vous entendez respirer la ville.",
  },
  {
    name: "La bibliothèque vive",
    meters: 970,
    steps: 3400,
    crystal: "Jade",
    tone: "#bdfa8f",
    puzzle: [0, 2, 0],
    text: "Des rayonnages poussent sur les parois. Le dernier livre contient une clé et votre nom écrit à l’encre de mer.",
    memory:
      "Iri revient. « La porte s’ouvrira des deux côtés. À vous de choisir où aura lieu la première rencontre. »",
  },
  {
    name: "Nacréa retrouvée",
    meters: 1240,
    steps: 4480,
    crystal: "Nacre",
    tone: "#ffe8a4",
    puzzle: [],
    text: "Les cinq cristaux résonnent à l’unisson. La cité attend depuis mille ans de rencontrer ses voisins de la surface.",
    memory: "",
  },
] as const;
export const outcomes = [
  [
    "Un jardin sous la mer",
    "Inviter le ciel",
    "Vous ouvrez la verrière. Des milliers de graines d’Élyra tombent lentement à travers l’eau. Les enfants de Nacréa sortent de la pierre pour cueillir leur première fleur.",
  ],
  [
    "La flottille des retrouvailles",
    "Remonter avec Iri",
    "La cloche regagne l’air libre. Iri déploie une carte et les barques de cristal la rejoignent une à une. Au port, quelqu’un frappe trois petits coups.",
  ],
] as const;
const isChoice = (n: unknown, max: number): n is number =>
  typeof n === "number" && Number.isInteger(n) && n >= 0 && n < max;
export function connected(a: number, b: number) {
  return a !== b && lanes.some((pair) => pair.includes(a) && pair.includes(b));
}
const usedWind = (seen: number[]) => seen.reduce((n, i) => n + ports[i].wind, 0);
export function sailing(s: GameSave, destination = s.deep.course) {
  const { port, ports: seen } = s.deep;
  const wind = s.totalSteps - usedWind(seen);
  const valid = destination !== null && connected(port, destination);
  const visited = valid && seen.includes(destination);
  const cost = valid && !visited ? ports[destination].wind : 0;
  const remaining = Math.max(0, cost - wind);
  return { wind, valid, visited, cost, remaining };
}
export function underOpen(s: GameSave) {
  return s.deep.ports.length >= 4;
}
const initialPuzzle = (level: number) => [...caverns[level].puzzle];
export function deepSave(raw: unknown, totalSteps: number, dateKey: string): Deep {
  const v = raw as Partial<Deep> | undefined;
  const visited = [0];
  if (Array.isArray(v?.ports)) {
    for (const id of v.ports.slice(1, ports.length)) {
      if (
        !isChoice(id, ports.length) ||
        visited.includes(id) ||
        !visited.some((x) => connected(x, id)) ||
        usedWind(visited) + ports[id].wind > totalSteps
      )
        break;
      visited.push(id);
    }
  }
  const port = v?.port !== undefined && visited.includes(v.port) ? v.port : 0;
  const course = v?.course != null && connected(port, v.course) ? v.course : null;
  const boat: Boat = [0, 0, 0];
  for (const [i, options] of series.entries()) {
    const n = v?.boat?.[i];
    if (isChoice(n, options.length)) boat[i] = n;
  }
  const reached = visited.length < 4 ? 0 : caverns.filter((c) => c.steps <= totalSteps).length;
  const stones = isChoice(v?.stones, Math.min(5, reached) + 1) ? v.stones : 0;
  const floor = isChoice(v?.floor, Math.min(reached, stones + 1)) ? v.floor : 0;
  const puzzle =
    visited.length >= 4 &&
    stones < 5 &&
    Array.isArray(v?.puzzle) &&
    v.puzzle.length === 3 &&
    v.puzzle.every((n) => isChoice(n, 3)) &&
    v.puzzle.some((n) => n)
      ? v.puzzle
      : initialPuzzle(stones);
  const ending = stones === 5 && reached === 6 && (v?.ending === 0 || v?.ending === 1) ? v.ending : null;
  // Keep the latest maze through a temporary backwards clock adjustment.
  const stamp = v?.vault?.day;
  const vault = normalizeVault(v?.vault, healthDate(stamp) && stamp > dateKey ? stamp : dateKey);
  return { boat, port, ports: visited, course, floor, stones, puzzle, ending, vault };
}
function change(s: GameSave, delta: Partial<Deep>, leaves = 0, sparks = 0): GameSave {
  return {
    ...s,
    deep: { ...s.deep, ...delta },
    leaves: Math.min(Number.MAX_SAFE_INTEGER, s.leaves + leaves),
    sparks: Math.min(Number.MAX_SAFE_INTEGER, s.sparks + sparks),
  };
}
export function dressShip(s: GameSave, part: number, option: number) {
  if (
    !isChoice(part, series.length) ||
    !isChoice(option, series[part].length) ||
    s.deep.boat[part] === option
  )
    return s;
  const boat: Boat = [...s.deep.boat];
  boat[part] = option;
  return change(s, { boat });
}
export function plotCourse(s: GameSave, next: number | null) {
  if (next === s.deep.course || (next !== null && !connected(s.deep.port, next))) return s;
  return change(s, { course: next });
}
export function dock(s: GameSave) {
  const { course, ports: visited } = s.deep;
  const { valid, remaining, visited: known } = sailing(s);
  if (course === null || !valid || remaining) return s;
  return change(
    s,
    { port: course, course: null, ports: known ? visited : [...visited, course] },
    known ? 0 : 8,
    known ? 0 : 1,
  );
}

export function lift(s: GameSave, to: number) {
  if (
    !underOpen(s) ||
    !isChoice(to, caverns.length) ||
    to === s.deep.floor ||
    to > s.deep.stones ||
    caverns[to].steps > s.totalSteps
  )
    return s;
  return change(s, { floor: to });
}
// The three dials rotate cyclically. Pressing any dial turns it and the
// clockwise neighbour, giving a unique solution modulo three.
function turn(puzzle: number[], index: number) {
  return puzzle.map((value, i) => (i === index || i === (index + 1) % 3 ? (value + 1) % 3 : value));
}
export function harmonize(s: GameSave, index: number) {
  const { floor, stones, puzzle } = s.deep;
  if (!underOpen(s) || floor !== stones || floor >= 5 || !isChoice(index, 3)) return s;
  const next = turn(puzzle, index);
  if (next.some((n) => n)) return change(s, { puzzle: next });
  return change(s, { stones: stones + 1, puzzle: initialPuzzle(stones + 1) }, 10, 2);
}
export function tuneHint(puzzle: number[]) {
  // Press counts solve a+c=-x, a+b=-y, b+c=-z over Z/3Z.
  const [x, y, z] = puzzle;
  const a = (x + y - z + 3) % 3;
  const b = (6 - y - a) % 3;
  const c = (6 - z - b) % 3;
  return { index: [a, b, c].findIndex((n) => n > 0), distance: a + b + c };
}
export function resetDials(s: GameSave) {
  const { floor, stones } = s.deep;
  return underOpen(s) && floor === stones && floor < 5 ? change(s, { puzzle: initialPuzzle(floor) }) : s;
}
export function finishDepths(s: GameSave, ending: 0 | 1) {
  if (s.deep.ending !== null || s.deep.floor !== 5 || !isChoice(ending, 2)) return s;
  return change(s, { ending }, 70, 8);
}

export function tryDoor(s: GameSave, at: number) {
  const { day, path, best } = s.deep.vault;
  if (day !== s.dateKey || !isChoice(at, rooms) || path.length >= rooms * 8) return s;
  const maze = mazeFor(day);
  if (!maze.links[path.at(-1)!].includes(at) || complete(maze, path)) return s;
  const next = [...path, at];
  const done = complete(maze, next);
  const improve = done && (!best.length || next.length < best.length);
  const first = done && !best.length;
  const perfect = improve && next.length === maze.par + 1;
  return change(
    s,
    { vault: { day, path: next, best: improve ? next : best } },
    first ? 10 : 0,
    Number(first) + Number(perfect),
  );
}
export function resetVault(s: GameSave) {
  const { vault } = s.deep;
  return vault.day === s.dateKey ? change(s, { vault: { ...vault, path: [entrance] } }) : s;
}
export function deepHint(s: GameSave, section: DeepSection) {
  const d = s.deep;
  if (section === "vault")
    return d.vault.best.length
      ? "Record · " + (d.vault.best.length - 1) + " coups"
      : "Trois sceaux à trouver";
  if (section === "abyss")
    return !underOpen(s)
      ? d.ports.length + " / 4 ports"
      : d.ending !== null
        ? "Nacréa éveillée"
        : d.stones + " / 5 cristaux";
  if (d.course !== null && !sailing(s).remaining) return "Accostage disponible";
  return d.ports.length + " / 8 ports";
}
