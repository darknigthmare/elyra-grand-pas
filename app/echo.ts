import type { GameSave } from "./gameEngine";
import { UNIVERSES, UNIVERSE_BY_ID, type UniverseId } from "./gameData";

export const crossings = [
  [
    "Le lit du fleuve",
    "Lume a trouvé deux traces de pas qui commencent au milieu de l’eau.",
    "Traverser à gué",
    "Remonter la cascade",
    "Sous la cascade, Milo tend une paire de bottes à son reflet. Il vous sourit pour la première fois sans baisser la tête.",
  ],
  [
    "Le rempart creux",
    "Brann frappe la muraille. Une voix répond avec un temps de retard.",
    "Longer les remparts",
    "Descendre dans la citerne",
    "Les enfants de la ville y répètent l’hymne du couronnement à l’envers. Au dernier mot, une porte invisible s’entrouvre.",
  ],
  [
    "Le quartier zéro",
    "Toutes les horloges de la gare affichent le nom de Nyx.",
    "Prendre le viaduc",
    "Suivre le dernier tramway",
    "À bord, Pixel projette le tout premier plan de la ville. Le quartier effacé a exactement la forme d’une feuille.",
  ],
  [
    "Le miroir de brume",
    "Agathe laisse sur le rebord de la fenêtre un billet pour demain.",
    "Gagner les quais",
    "Passer par le cimetière",
    "Dans les racines d’un if, Corvus a caché les lettres que personne n’osait envoyer. La première porte votre nom.",
  ],
  [
    "La mer sans air",
    "Un battement de cœur résonne sur la fréquence de secours.",
    "Couper par le dôme",
    "Longer la face obscure",
    "Une minuscule serre tourne seule autour de la lune. Sur la vitre, Sagan a écrit les noms de sept jardins.",
  ],
  [
    "Les jardins d’argile",
    "Sur les marches du temple, des empreintes fraîches remontent le temps.",
    "Rejoindre la canopée",
    "Laisser passer la pluie",
    "La pluie donne forme à une huitième statue. Elle vous salue avant de redevenir terre.",
  ],
  [
    "La huitième arche",
    "Orion tient un fil qui plonge au travers du ciel.",
    "Franchir le seuil",
    "Dérouler le fil",
    "Au bout du fil se balance la lanterne de votre première nuit. Une main d’enfant vient de la rallumer.",
  ],
] as const;
export type Coda = "bridge" | "dawn" | "child";
export const codas = {
  bridge: [
    "Le pont des veilleurs",
    "Vous tendez les sept fils entre les mondes. Dès demain, ceux qui marchent seuls verront une autre silhouette les accompagner sur le pont.",
  ],
  dawn: [
    "L’aube en partage",
    "Vous détachez chaque lumière et la confiez à un voyageur. Ce matin-là, sept soleils se lèvent, chacun à l’heure d’un premier pas.",
  ],
  child: [
    "Le huitième voyageur",
    "La petite main serre la vôtre. Vous reconnaissez l’enfant que vous étiez, un matin où le monde semblait trop grand. Ensemble, vous faites le premier pas.",
  ],
} as const;
type Path = { steps: number; choice: null | "direct" | "secret"; sealed: boolean };
export type Echo = { active: boolean; paths: Path[]; ending: Coda | null };
export const distance = (i: number, choice: Path["choice"]) =>
  1000 + 200 * i + (choice === "secret" ? 400 : 0);
export const fork = (i: number) => distance(i, null) / 2;
export function normalizeEcho(raw: unknown, unlocked: boolean): Echo {
  const e = unlocked ? (raw as Partial<Echo> | undefined) : undefined;
  const paths = UNIVERSES.map((_, i): Path => {
    const p = e?.paths?.[i];
    const steps =
      p && Number.isSafeInteger(p.steps) ? Math.min(distance(i, "secret"), Math.max(0, p.steps)) : 0;
    const choice = steps >= fork(i) && (p?.choice === "direct" || p?.choice === "secret") ? p.choice : null;
    return { steps, choice, sealed: !!choice && steps >= distance(i, choice) && p?.sealed === true };
  });
  const coda = e?.ending;
  const ending =
    paths.every((p) => p.sealed) &&
    (coda === "bridge" || coda === "dawn" || (coda === "child" && paths.every((p) => p.choice === "secret")))
      ? coda
      : null;
  return { active: !ending && e?.active === true, paths, ending };
}
export function echoStage(s: GameSave, id: UniverseId = s.activeUniverseId) {
  const i = UNIVERSE_BY_ID[id].order - 1;
  const path = s.echo.paths[i];
  const goal = distance(i, path.choice);
  const next = path.choice ? goal : fork(i);
  return { i, path, goal, next, remaining: Math.max(0, next - path.steps), story: crossings[i] };
}
export function startEcho(s: GameSave): GameSave {
  return s.ending && !s.echo.ending
    ? { ...s, oreane: { ...s.oreane, active: false }, echo: { ...s.echo, active: !s.echo.active } }
    : s;
}
function replace(s: GameSave, i: number, p: Path): GameSave {
  const paths = s.echo.paths.slice();
  paths[i] = p;
  return { ...s, echo: { ...s.echo, paths } };
}
export function tickEcho(s: GameSave, n: number): GameSave {
  if (!s.echo.active || !Number.isSafeInteger(n) || n <= 0) return s;
  const { i, path } = echoStage(s);
  if (path.sealed || path.steps === distance(i, "secret")) return s;
  // Reserve overflow for a later choice when steps arrive in one health import.
  return replace(s, i, { ...path, steps: Math.min(distance(i, "secret"), path.steps + n) });
}
export function branchEcho(s: GameSave, choice: "direct" | "secret"): GameSave {
  const { i, path } = echoStage(s);
  if (!s.echo.active || path.choice || path.steps < fork(i)) return s;
  return replace(s, i, { ...path, choice });
}
export function sealEcho(s: GameSave): GameSave {
  const { i, path, remaining } = echoStage(s);
  if (!s.echo.active || !path.choice || path.sealed || remaining) return s;
  return {
    ...replace(s, i, { ...path, sealed: true }),
    leaves: Math.min(Number.MAX_SAFE_INTEGER, s.leaves + 20),
    sparks: Math.min(Number.MAX_SAFE_INTEGER, s.sparks + (path.choice === "secret" ? 4 : 2)),
  };
}
export function finishEcho(s: GameSave, ending: Coda): GameSave {
  if (!s.echo.active || s.echo.ending || !normalizeEcho({ ...s.echo, ending }, true).ending) return s;
  return { ...s, echo: { ...s.echo, active: false, ending } };
}
