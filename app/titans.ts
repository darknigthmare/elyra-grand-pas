import type { GameSave } from "./gameEngine";

// Each path is an ordered score. Replaying it drives the previews, validates
// saves and arbitrates turns on the server with exactly the same rules.
export const TITANS = [
  {
    name: "Orme-Lune",
    title: "Le veilleur des sources",
    world: 0,
    glow: "#83f7bd",
    relic: "Graine de lune",
    steps: 500,
    fear: 116,
    story: "Son bois se fend à chaque orage. Faites résonner les racines pour le rassurer.",
    ending:
      "Deux ruisseaux se rejoignent sous ses sabots. Orme-Lune vous confie la dernière graine de sa clairière.",
    pattern: ["wind", "quake", "shell", "rest", "wind", "quake", "wind"],
  },
  {
    name: "Syrme",
    title: "La couronne des brumes",
    world: 3,
    glow: "#cca6ff",
    relic: "Plume de verre",
    steps: 1300,
    fear: 165,
    story: "La nuit s’accroche à ses ailes. Brisez l’armure de brume avant qu’elle ne s’épuise.",
    ending:
      "Syrme s’ébroue. Les étoiles prises dans ses plumes regagnent le ciel, sauf une qui brillera à votre fenêtre.",
    pattern: ["quake", "wind", "shell", "wind", "quake", "shell", "wind", "quake"],
  },
  {
    name: "Azuréon",
    title: "Le passeur d’étoiles",
    world: 6,
    glow: "#7ceaff",
    relic: "Cœur de comète",
    steps: 2400,
    fear: 222,
    story: "Une comète dort sous ses écailles. Accordez votre souffle à ses battements pour la libérer.",
    ending: "Azuréon souffle vers la Porte de l’Aube. Une traînée d’or relie enfin les trois colosses.",
    pattern: ["wind", "shell", "quake", "wind", "shell", "quake", "wind", "shell", "quake"],
  },
] as const;
export const intents = {
  wind: { name: "Rafale", power: 12 },
  quake: { name: "Séisme", power: 34 },
  shell: { name: "Armure", power: 8 },
  rest: { name: "Accalmie", power: 0 },
};
export const SKILLS = {
  A: { name: "Appel", notes: 1, effect: "20 de calme. Après Abri, ajoute 14." },
  B: { name: "Abri", notes: 1, effect: "7 de calme. Bloque toute la riposte." },
  C: { name: "Percée", notes: -1, effect: "30 de calme, 48 contre une armure." },
  D: { name: "Harmonie", notes: -2, effect: "48 de calme. Après Percée, ajoute 22." },
} as const;
export type Skill = keyof typeof SKILLS;
export const moves = Object.keys(SKILLS) as Skill[];
export type Beat = { move: Skill; voice: number };
export type Titans = { won: number; victories: string[]; stage: number; play: string };
export const stamina = 70;
export const turnBonus = 8;
export function isSkill(input: unknown): input is Skill {
  return typeof input === "string" && moves.includes(input as Skill);
}

export function startBattle(stage: number) {
  return {
    stage,
    turn: 0,
    fear: Number(TITANS[stage].fear),
    breath: stamina,
    notes: 0,
    last: null as null | (Beat & { calm: number; recoil: number; combo: boolean; relay: boolean }),
  };
}
export type Battle = ReturnType<typeof startBattle>;
export function status(b: Battle) {
  if (b.fear === 0) return "won";
  return b.breath === 0 || !intent(b) ? "lost" : "live";
}
export function intent(b: Battle) {
  return TITANS[b.stage].pattern[b.turn];
}
export function perform(b: Battle, move: Skill, voice = 0): Battle {
  if (status(b) !== "live" || !isSkill(move)) return b;
  const notes = Math.min(3, b.notes + SKILLS[move].notes);
  if (notes < 0) return b;
  const alarm = intent(b);
  const armor = alarm === "shell";
  const boost = move === "A" && b.last?.move === "B" ? 14 : move === "D" && b.last?.move === "C" ? 22 : 0;
  const relay = !!b.last && b.last.voice !== voice;
  const base = { A: 20, B: 7, C: armor ? 48 : 30, D: 48 }[move] + boost;
  const power = armor && move !== "C" ? Math.floor(base / 2) : base;
  const calm = Math.min(b.fear, power + (relay ? turnBonus : 0));
  const fear = b.fear - calm;
  const recoil = Math.min(b.breath, fear === 0 || move === "B" ? 0 : intents[alarm].power);
  return {
    ...b,
    fear,
    turn: b.turn + 1,
    notes,
    breath: b.breath - recoil,
    last: { move, voice, calm, recoil, combo: boost > 0, relay },
  };
}

function replay(stage: number, path: unknown) {
  if (typeof path !== "string" || path.length > TITANS[stage].pattern.length) return null;
  let b = startBattle(stage);
  for (const move of path) {
    if (!isSkill(move)) return null;
    const after = perform(b, move);
    if (after === b) return null;
    b = after;
  }
  return b;
}
export function normalizeTitans(raw: unknown, totalSteps: number): Titans {
  const state = raw as Partial<Titans> | null;
  const victories: string[] = [];
  if (Array.isArray(state?.victories)) {
    for (let i = 0; i < TITANS.length; i++) {
      const path = state.victories[i];
      if (TITANS[i].steps > totalSteps || replay(i, path)?.fear !== 0) break;
      victories.push(path);
    }
  }
  const won = victories.length;
  const top = Math.min(won, TITANS.length - 1);
  const idx = state?.stage;
  const stage = typeof idx === "number" && Number.isInteger(idx) && idx >= 0 && idx <= top ? idx : top;
  const path = state?.play;
  const battle = totalSteps >= TITANS[stage].steps && replay(stage, path);
  const play = typeof path === "string" && battle && (battle.fear || stage < won) ? path : "";
  return { won, victories, stage, play };
}
export function soloBattle(state: Titans) {
  return replay(state.stage, state.play) ?? startBattle(state.stage);
}
export function setArena(save: GameSave, stage: number): GameSave {
  const t = save.titans;
  if (
    !Number.isInteger(stage) ||
    stage < 0 ||
    stage > t.won ||
    stage >= TITANS.length ||
    (t.play.length && status(soloBattle(t)) === "live")
  )
    return save;
  return { ...save, titans: { ...t, stage, play: "" } };
}
export function playSolo(save: GameSave, move: Skill): GameSave {
  const t = save.titans;
  if (save.totalSteps < TITANS[t.stage].steps) return save;
  const before = soloBattle(t);
  const after = perform(before, move);
  if (after === before) return save;
  const play = t.play + move;
  const first = after.fear === 0 && t.stage === t.won;
  return {
    ...save,
    titans: {
      ...t,
      play,
      won: t.won + Number(first),
      victories: first ? [...t.victories, play] : t.victories,
    },
    leaves: Math.min(Number.MAX_SAFE_INTEGER, save.leaves + (first ? 24 : 0)),
    sparks: Math.min(Number.MAX_SAFE_INTEGER, save.sparks + (first ? 3 : 0)),
  };
}

export const sharedGoal = (stage: number) => TITANS[stage].steps * 2;
export const maxMarch = sharedGoal(TITANS.length - 1);
export type TitanSteps = { motion: number; demo: number };
export type TitanParty = TitanSteps & {
  invite: string;
  discovery: boolean;
  revision: number;
  battle: Battle;
  won: number;
  voice: number;
  members: (TitanSteps & { voice: number; name: string })[];
};
