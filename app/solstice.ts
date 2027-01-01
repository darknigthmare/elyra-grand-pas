import type { GameSave } from "./gameEngine";
import { period } from "./expansion";
import { total, type Tally } from "./worldwide";

export type Solstice = { levels: number[]; sky: number | null };
export type FestivalView = Tally & { month: string; participants: number; mine: number };
export const thresholds = [
  { team: 600, mine: 90, voices: 1 },
  { team: 3600, mine: 450, voices: 2 },
  { team: 18000, mine: 1200, voices: 3 },
] as const;
export const feasts = [
  {
    title: "La couronne polaire",
    story:
      "Le fjord a perdu son étoile du nord. Faites remonter sa lumière des profondeurs et montrez le chemin aux baleines.",
    tones: ["#97f6ff", "#8d84ff"],
    marks: ["Étoile des glaces", "Anneau de givre", "Voile d’aurore"],
  },
  {
    title: "Le grand envol",
    story:
      "Des graines de cerisier dorment dans la lune. Réveillez-les ensemble pour que le verger fleurisse jusque dans le ciel.",
    tones: ["#ffd0e1", "#d470bb"],
    marks: ["Pétales de lune", "Branche fleurie", "Jardin céleste"],
  },
  {
    title: "Les soleils nomades",
    story:
      "Les navigateurs du zénith ont partagé leur soleil en trois. Rassemblez les éclats pour guider leur flotte à travers les brumes.",
    tones: ["#ffe487", "#f08b35"],
    marks: ["Soleil d’or", "Cadran des îles", "Chemin des astres"],
  },
  {
    title: "Le bal des lanternes",
    story:
      "De retour de la forêt, les enfants ont suspendu une lanterne dans le ciel. Aidez les autres lumières à la rejoindre.",
    tones: ["#ffcb8b", "#ff7168"],
    marks: ["Lanterne de cuivre", "Veilleuses du bois", "Cortège de feu"],
  },
] as const;
export function solsticeSave(raw?: unknown): Solstice {
  const prior = raw as Partial<Solstice> | null;
  const levels = feasts.map((_, i) => {
    const level = prior?.levels?.[i];
    return typeof level === "number" && Number.isInteger(level) && level >= 0 && level <= thresholds.length
      ? level
      : 0;
  });
  const sky = prior?.sky;
  return { levels, sky: typeof sky === "number" && Number.isInteger(sky) && levels[sky] > 0 ? sky : null };
}
export function quarter(month: string) {
  const key = period(month),
    index = key % 4;
  const end = Date.UTC(Math.floor(key / 4), 2 + index * 3, 1) - 1;
  return { index, end, ...feasts[index] };
}
export function festivalTier(v: FestivalView, personal: boolean) {
  const n = total(v);
  return thresholds.filter(
    (t) => n >= t.team && v.participants >= t.voices && (!personal || v.mine >= t.mine),
  ).length;
}
export function plantFestival(s: GameSave, v: FestivalView): GameSave {
  const { index } = quarter(v.month);
  const tier = festivalTier(v, true);
  if (tier <= s.solstice.levels[index]) return s;
  const levels = s.solstice.levels.slice();
  levels[index] = tier;
  return { ...s, solstice: { levels, sky: index } };
}
export function displayFestival(s: GameSave, sky: number | null): GameSave {
  if (sky === s.solstice.sky || (sky !== null && (!Number.isInteger(sky) || !s.solstice.levels[sky])))
    return s;
  return { ...s, solstice: { ...s.solstice, sky } };
}
