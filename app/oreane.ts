import type { GameSave } from "./gameEngine";
import { UNIVERSES } from "./gameData";
import { habitat } from "./wilds";

export const gates = [
  {
    name: "L’embarcadère",
    story:
      "Sous vos semelles, un océan tient en l’air. Une barque s’est amarrée à l’envers. Sur la coque, Lume a gravé une lune.",
    choices: [
      [
        "Dénouer l’amarre",
        "En reprenant la mer, la barque découvre un croissant d’or. La Lune ouvre la marche.",
      ],
      [
        "Explorer la cale",
        "Une enfant y a caché son oreiller pour rêver plus près des étoiles. La Lune attend que tous les autres soient passés.",
      ],
    ],
  },
  {
    name: "La volière de verre",
    story:
      "Les oiseaux s’arrêtent devant une verrière qui reflète un ciel sans fond. Un seul bat encore des ailes.",
    choices: [
      ["Ouvrir les fenêtres", "Une plume se pose sur une lampe éteinte. La Plume vient avant la Flamme."],
      [
        "Grimper jusqu’au faîte",
        "Une veilleuse troue la brume. Les oiseaux s’engouffrent dans son sillage. La Flamme vient avant la Plume.",
      ],
    ],
  },
  {
    name: "Les jardins renversés",
    story:
      "Sept racines pendent au-dessus des vagues. À leur pointe, une flamme si petite que vous la cachez dans vos mains.",
    choices: [
      [
        "Éclairer les racines",
        "Chaque racine s’éveille au souvenir de son monde. Dans la sève, vous voyez le chemin du retour.",
      ],
      [
        "Descendre aux sources",
        "Un banc de poissons nage dans la lumière de votre main. À votre approche, la mer se retourne, les étoiles à vos pieds.",
      ],
    ],
  },
] as const;
export const symbols = ["Lune", "Plume", "Flamme"] as const;
export const finales = [
  [
    "Le phare des racines",
    "La lumière remonte vers les sept sanctuaires. Au matin, chaque voyageur découvre une petite étoile sous sa première empreinte. Les racines du Grand Arbre ont appris à marcher.",
  ],
  [
    "La huitième marée",
    "Les poissons se dispersent parmi les constellations. Un huitième courant rejoint les sept mondes. Lume y engage sa barque, à l’endroit cette fois. Elle vous a gardé une place.",
  ],
] as const;
export type Oreane = { active: boolean; steps: number; choices: number[]; solved: boolean };
export function restoredCount(save: GameSave) {
  return UNIVERSES.filter((w, i) => save.totalSteps >= w.unlockAt && habitat(save, i).tier === 3).length;
}
export function normalizeOreane(raw?: unknown, save?: GameSave): Oreane {
  const o = raw as Partial<Oreane> | undefined;
  const result: Oreane = { active: false, steps: 0, choices: [], solved: false };
  if (!o || !save || restoredCount(save) !== 7) return result;
  result.active = o.active === true;
  if (typeof o.steps === "number" && Number.isSafeInteger(o.steps) && o.steps > 0)
    result.steps = Math.min(o.steps, Math.max(0, save.totalSteps - UNIVERSES[6].unlockAt));
  if (Array.isArray(o.choices))
    for (const c of o.choices) {
      if ((c !== 0 && c !== 1) || result.choices.length >= 3 || stage(result).remaining) break;
      result.choices.push(c);
    }
  result.solved = o.solved === true && result.choices.length === 3 && stage(result).remaining === 0;
  return result;
}
export function stage(o: Oreane) {
  const index = o.choices.length;
  const milestones = [0, 360, 960, 1800, 2800].map(
    (n, i) => n + 200 * o.choices.slice(0, Math.max(0, i - 1)).reduce((a, b) => a + b, 0),
  );
  const goal = milestones[4];
  const remaining = Math.max(0, milestones[index + 1] - o.steps);
  const destination = gates[index]?.name ?? "Le phare des marées";
  const middle = o.choices[1] ? [2, 1] : [1, 2];
  const order = o.choices[0] ? [...middle, 0] : [0, ...middle];
  return { index, goal, milestones, remaining, destination, order };
}
export function visitSea(save: GameSave, active: boolean): GameSave {
  if (active === save.oreane.active || (active && restoredCount(save) !== 7)) return save;
  return {
    ...save,
    oreane: { ...save.oreane, active },
    echo: active ? { ...save.echo, active: false } : save.echo,
  };
}
export function choosePassage(s: GameSave, index: number, c: number): GameSave {
  const o = s.oreane;
  if (!o.active || o.choices.length !== index || index >= 3 || stage(o).remaining || !(c === 0 || c === 1))
    return s;
  return { ...s, oreane: { ...o, choices: [...o.choices, c] } };
}
export function lightBeacon(s: GameSave, answer: number[]): GameSave {
  const o = s.oreane;
  const { index, order, remaining } = stage(o);
  if (
    !o.active ||
    index !== 3 ||
    o.solved ||
    remaining ||
    answer.length !== 3 ||
    order.some((n, i) => answer[i] !== n)
  )
    return s;
  return {
    ...s,
    oreane: { ...o, solved: true },
    leaves: Math.min(Number.MAX_SAFE_INTEGER, s.leaves + 120),
    sparks: Math.min(Number.MAX_SAFE_INTEGER, s.sparks + 12),
  };
}
