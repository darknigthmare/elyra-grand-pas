import { UNIVERSES, UNIVERSE_BY_ID } from "./gameData";
import type { GameSave } from "./gameEngine";
import type { Phase } from "./expansion";
import type { SkyWeather } from "./weather";

export const migrants = [
  {
    name: "Martin de givre",
    tint: "#7af0ff",
    hint: "Un point turquoise file au ras de la rivière.",
    story: "Pour pêcher sous le gel, il guette le cercle de buée laissé par les carpes.",
  },
  {
    name: "Huppe solaire",
    tint: "#ffc658",
    hint: "Une crête d’or dépasse de la cime des arbres.",
    story: "Chaque matin, elle salue la première pierre qui reçoit le soleil.",
  },
  {
    name: "Hirondelle néon",
    tint: "#fc87c2",
    hint: "Une double traînée rose fend le ciel.",
    story: "Quand les enseignes s’éteignent, ses plumes gardent le dernier message de la ville.",
  },
  {
    name: "Grand-duc des voiles",
    tint: "#c4a4ff",
    hint: "Deux aigrettes se découpent sur les nuages.",
    story: "Il suit les cloches de Noctis. Dans le brouillard, elles lui dessinent une carte.",
  },
  {
    name: "Sterne polaire",
    tint: "#e2f6ff",
    hint: "Un bec d’ambre pointe entre les étoiles.",
    story: "Elle se pose sur les panneaux d’Hélios pour y réchauffer ses œufs d’argent.",
  },
  {
    name: "Colibri de jade",
    tint: "#90f3a5",
    hint: "Une tache émeraude reste immobile dans le vent.",
    story: "Il emporte le pollen des ruines jusque dans les jardins les plus hauts du ciel.",
  },
  {
    name: "Oiseau-comète",
    tint: "#ff8960",
    hint: "Trois plumes de feu tracent un arc sur l’horizon.",
    story: "En traversant Ætheria, il allume une à une les balises du chemin du retour.",
  },
] as const;

export const passages = [
  {
    name: "Arc de rosée",
    treasure: "Perle de source",
    tint: "#93efca",
    omen: "Un arc se pose sur la rivière. Sous ses couleurs, deux rives se découvrent.",
    routes: [
      ["Le gué des joncs", "Des têtards s’abritent dans votre ombre. Le dernier bondit vers une perle."],
      [
        "La cascade à rebours",
        "La pluie remonte jusqu’aux nuages. Dans le lit asséché, vous lisez le premier nom du Grand Arbre.",
      ],
    ],
  },
  {
    name: "Soleils jumeaux",
    treasure: "Médaillon du zénith",
    tint: "#ffcf62",
    omen: "Un second soleil se lève derrière le donjon. Les ombres des tours montrent deux portes.",
    routes: [
      [
        "La poterne dorée",
        "Un rayon soulève le loquet. Un enfant du château a laissé un dessin du dragon-nuage.",
      ],
      [
        "Les toits d’Auréal",
        "Du haut du beffroi, vous voyez l’œuf de la tour répondre au chant des deux soleils.",
      ],
    ],
  },
  {
    name: "Éclairs de verre",
    treasure: "Prisme K-47",
    tint: "#6ef2ff",
    omen: "Un éclair se fige entre les immeubles et rallume deux lignes oubliées.",
    routes: [
      ["La voie fantôme", "La rame glisse sans bruit. Une voix annonce la station où fut assemblé Pixel."],
      [
        "La ligne des antennes",
        "Au sommet d’une antenne, le signal de Nyx rejoint les lumières d’une autre cité.",
      ],
    ],
  },
  {
    name: "Colonnes de brume",
    treasure: "Clé de vapeur",
    tint: "#c8afff",
    omen: "La brume se dresse en colonnes. Entre elles, le carillon révèle deux rues.",
    routes: [
      [
        "Le canal muet",
        "Des lanternes flottent jusqu’à la porte d’Agathe. Vous la retrouvez endormie près du feu.",
      ],
      [
        "Le dédale des veilleurs",
        "Le brouillard s’ouvre sur une cour. Des dizaines de cloches y tintent sans épouvante.",
      ],
    ],
  },
  {
    name: "Pluie de météores",
    treasure: "Fragment de lune",
    tint: "#b0c7ff",
    omen: "Des étoiles tombent sans bruit sur le dôme. Deux sillons scintillent dans la poussière.",
    routes: [
      [
        "La faille bleue",
        "Un reflet dans la roche donne sur une serre encore verte, cachée sous la surface.",
      ],
      [
        "Le balcon des orbites",
        "Au-dessus des serres, les étoiles dessinent la silhouette d’une baleine en plein vol.",
      ],
    ],
  },
  {
    name: "Averse de saphir",
    treasure: "Goutte pétrifiée",
    tint: "#75dbff",
    omen: "L’eau des lianes devient bleue. Deux escaliers remontent de la jungle.",
    routes: [
      [
        "Les dalles du bassin",
        "En touchant l’eau, une goutte devient pierre. Un colibri s’y pose et vous salue.",
      ],
      [
        "La canopée des miroirs",
        "Les feuilles se tournent vers la pluie. Chacune reflète une saison différente de la forêt.",
      ],
    ],
  },
  {
    name: "Nuit des aurores",
    treasure: "Aiguille boréale",
    tint: "#a5ffca",
    omen: "Des voiles de lumière flottent au-dessus des récifs. Deux courants relient les îles.",
    routes: [
      [
        "Le courant de nacre",
        "Une raie des nuées vous rejoint. À son passage, le ciel prend la couleur de la mer.",
      ],
      [
        "La crête des sept vents",
        "Les vents portent sept voix. Ensemble, elles fredonnent la berceuse du Grand Arbre.",
      ],
    ],
  },
] as const;

// A bird crosses every biome in seven flights, even on one offline afternoon.
// The current sky shifts the flock. Once followed, a bird stays within reach.
const wind = { clear: 0, cloud: 1, fog: 2, rain: 3, snow: 4 };
const drift = { dawn: 0, day: 1, dusk: 2, night: 3 };
const flightSpan = 220;
export const focusGoal = 90;
export const photoReward = { leaves: 4, sparks: 1 };
export const branchRewards = [
  { leaves: 10, sparks: 1 },
  { leaves: 4, sparks: 3 },
] as const;
export type Branch = 1 | 2;
type Path = { branch: 0 | Branch; steps: number; finish: number };
type Watch = { world: number; bird: number; steps: number };
export type Climate = { photos: number[]; places: number[]; paths: Path[]; watch: Watch | null };
export const gateAt = (w: number) => 620 + 80 * w;
export const branchGoal = (w: number, branch: Branch) => (branch === 1 ? 180 : 300) + 20 * w;
const region = (save: GameSave) => UNIVERSE_BY_ID[save.activeUniverseId].order - 1;

export function migration(save: GameSave, phase: Phase, weather?: SkyWeather) {
  const w = region(save);
  const steps = save.worldProgress[save.activeUniverseId].steps;
  const season = save.season.period % 4;
  const air = weather ? wind[weather.ambient] : w;
  const bird = (w + air + season * 2 + drift[phase] + Math.floor(steps / flightSpan)) % migrants.length;
  const remaining = flightSpan - (steps % flightSpan);
  return { bird, remaining, next: (bird + 1) % migrants.length, season };
}

function index(v: unknown, n: number): v is number {
  return typeof v === "number" && Number.isSafeInteger(v) && v >= 0 && v < n;
}

export function climateSave(raw?: unknown): Climate {
  const old = raw as Partial<Climate> | undefined;
  const photos = Array.isArray(old?.photos)
    ? [...new Set(old.photos.filter((i) => index(i, migrants.length)))]
    : [];
  const places = photos
    .map((_, i) => old?.places?.[i])
    .filter((i): i is number => index(i, UNIVERSES.length));
  const paths = UNIVERSES.map((_, w): Path => {
    const p = old?.paths?.[w];
    const finish = p && index(p.finish, 4) ? p.finish : 0;
    const branch = p && (p.branch === 1 || p.branch === 2) && !(finish & p.branch) ? p.branch : 0;
    const steps = p && branch && index(p.steps, branchGoal(w, branch) + 1) ? p.steps : 0;
    return { finish, branch, steps };
  });
  const a = old?.watch;
  const watch =
    a &&
    index(a.world, UNIVERSES.length) &&
    index(a.bird, migrants.length) &&
    !photos.includes(a.bird) &&
    index(a.steps, focusGoal + 1)
      ? { world: a.world, bird: a.bird, steps: a.steps }
      : null;
  return { photos, places, paths, watch };
}

// Each completed branch consumes a distinct stretch of steps. A photo may
// overlap that walk, but two photos may never use the same stretch.
export function validClimate(save: GameSave) {
  const { watch, photos, places, paths } = save.climate;
  if (places.length !== photos.length) return false;
  if (photos.length * focusGoal + (watch?.steps ?? 0) > save.totalSteps) return false;
  return UNIVERSES.every(({ id, unlockAt }, w) => {
    const p = paths[w],
      local = save.worldProgress[id].steps;
    const used =
      places.filter((place) => place === w).length * focusGoal + (watch?.world === w ? watch.steps : 0);
    if (used > local || ((used || watch?.world === w) && save.totalSteps < unlockAt)) return false;
    if (!p.branch && !p.finish) return true;
    const paid = (p.finish & 1 ? branchGoal(w, 1) : 0) + (p.finish & 2 ? branchGoal(w, 2) : 0);
    return save.totalSteps >= unlockAt && local >= gateAt(w) + paid + p.steps;
  });
}

export function climateStatus(save: GameSave) {
  const w = region(save);
  const p = save.climate.paths[w];
  const since = save.worldProgress[save.activeUniverseId].steps - gateAt(w);
  const remaining = Math.max(0, -since);
  // The sky clears after a flight. Its two paths stay open indefinitely.
  const visible = !!p.branch || (!p.finish && since >= 0 && since < flightSpan);
  const goal = p.branch ? branchGoal(w, p.branch) : 0;
  return { w, p, remaining, visible, goal, ready: goal > 0 && p.steps === goal };
}

export function climateAlert(save: GameSave) {
  const { p, remaining, ready, w } = climateStatus(save);
  const a = save.climate.watch;
  return ready || (!p.branch && !remaining && !p.finish) || (a?.world === w && a.steps === focusGoal);
}

export function tickClimate(save: GameSave, amount: number): GameSave {
  const { w, p, goal } = climateStatus(save);
  const { watch, paths } = save.climate;
  if (!Number.isSafeInteger(amount) || amount <= 0 || (!p.branch && watch?.world !== w)) return save;
  const next = { ...save.climate };
  if (watch?.world === w) next.watch = { ...watch, steps: Math.min(focusGoal, watch.steps + amount) };
  if (p.branch) {
    next.paths = paths.slice();
    next.paths[w] = { ...p, steps: Math.min(goal, p.steps + amount) };
  }
  return { ...save, climate: next };
}

export function followBird(save: GameSave, phase: Phase, weather?: SkyWeather): GameSave {
  const { bird } = migration(save, phase, weather);
  if (save.climate.watch || save.climate.photos.includes(bird)) return save;
  return { ...save, climate: { ...save.climate, watch: { world: region(save), bird, steps: 0 } } };
}

function reward(save: GameSave, climate: Climate, prize: { leaves: number; sparks: number }): GameSave {
  return {
    ...save,
    climate,
    leaves: Math.min(Number.MAX_SAFE_INTEGER, save.leaves + prize.leaves),
    sparks: Math.min(Number.MAX_SAFE_INTEGER, save.sparks + prize.sparks),
  };
}

export function takePhoto(save: GameSave): GameSave {
  const { watch, photos } = save.climate;
  if (!watch || watch.world !== region(save) || watch.steps !== focusGoal || photos.includes(watch.bird))
    return save;
  return reward(
    save,
    {
      ...save.climate,
      watch: null,
      photos: [...photos, watch.bird],
      places: [...save.climate.places, watch.world],
    },
    photoReward,
  );
}

export function choosePath(save: GameSave, branch: Branch): GameSave {
  const { w, p, remaining } = climateStatus(save);
  if (remaining || p.branch || (branch !== 1 && branch !== 2) || p.finish & branch) return save;
  const paths = save.climate.paths.slice();
  paths[w] = { ...p, branch, steps: 0 };
  return { ...save, climate: { ...save.climate, paths } };
}

export function finishPath(save: GameSave): GameSave {
  const { w, p, ready } = climateStatus(save);
  if (!ready || !p.branch || p.finish & p.branch) return save;
  const paths = save.climate.paths.slice();
  paths[w] = { branch: 0, steps: 0, finish: p.finish | p.branch };
  return reward(save, { ...save.climate, paths }, branchRewards[p.branch - 1]);
}
