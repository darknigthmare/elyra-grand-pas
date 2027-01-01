import type { GameSave } from "./gameEngine";
import { UNIVERSES } from "./gameData";

type Village = { favors: number; started: number | null; delivered: boolean };
export type Hamlets = { day: string; villages: Village[] };

export const favorReward = { leaves: 8, sparks: 1 };

export function normalizeHamlets(raw: unknown, day: string): Hamlets {
  const prior = raw as Partial<Hamlets> | undefined;
  const villages = UNIVERSES.map((_, i): Village => {
    const v = prior?.villages?.[i];
    const favors = v && Number.isInteger(v.favors) ? Math.min(3, Math.max(0, v.favors)) : 0;
    const valid = prior?.day === day && v;
    const delivered = !!valid && favors > 0 && v.delivered === true;
    const started =
      valid && !delivered && v.started !== null && Number.isSafeInteger(v.started) && v.started >= 0
        ? v.started
        : null;
    return { favors, started, delivered };
  });
  return { day, villages };
}

export function errand(save: GameSave, i: number) {
  const world = UNIVERSES[i];
  const village = save.hamlets.villages[i];
  const steps = save.worldProgress[world.id].dailySteps;
  // Calendar days, independent of DST or the time when the panel was opened.
  const rotation = Date.parse(save.dateKey + "T00:00:00Z") / 86400000 + i;
  const sender = Math.abs(rotation % 2);
  const goal = 100 + 50 * Math.abs(rotation % 3);
  const done = village.delivered;
  const carrying = village.started !== null;
  const progress = done ? goal : Math.min(goal, Math.max(0, steps - (village.started ?? steps)));
  const ready = carrying && progress === goal;
  const contact = ready || done ? 1 - sender : sender;
  return { sender, contact, goal, done, carrying, progress, ready };
}

export function deliver(save: GameSave, i: number, resident: number): GameSave {
  const world = UNIVERSES[i];
  if (!world || save.totalSteps < world.unlockAt || save.dateKey !== save.hamlets.day) return save;
  const { done, carrying, ready, contact } = errand(save, i);
  if (done || contact !== resident || (carrying && !ready)) return save;
  const villages = save.hamlets.villages.slice();
  const current = villages[i];
  villages[i] = ready
    ? { favors: Math.min(3, current.favors + 1), started: null, delivered: true }
    : { ...current, started: save.worldProgress[world.id].dailySteps };
  return {
    ...save,
    hamlets: { ...save.hamlets, villages },
    leaves: Math.min(Number.MAX_SAFE_INTEGER, save.leaves + (ready ? favorReward.leaves : 0)),
    sparks: Math.min(Number.MAX_SAFE_INTEGER, save.sparks + (ready ? favorReward.sparks : 0)),
  };
}
