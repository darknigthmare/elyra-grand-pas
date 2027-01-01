import type { GameSave } from "./gameEngine";
import { UNIVERSES } from "./gameData";
import { climateAlert } from "./climate";
import { scoutReady } from "./scouts";
import { sightings } from "./wilds";
import { stage } from "./oreane";
import { mountRank } from "./forge";

const patterns = { discovery: [22], success: [24, 55, 42], gate: [42, 50, 18, 50, 42] };
type Signal = keyof typeof patterns;
type Bridges = {
  ElyraHaptics?: { postMessage: (json: string) => void };
  webkit?: { messageHandlers?: { elyraHaptics?: { postMessage: (body: { kind: Signal }) => void } } };
};
export function vibrate(kind: Signal) {
  if (typeof window === "undefined" || document.hidden) return false;
  const native = window as unknown as Bridges;
  try {
    if (native.ElyraHaptics) native.ElyraHaptics.postMessage(JSON.stringify({ kind }));
    else if (native.webkit?.messageHandlers?.elyraHaptics)
      native.webkit.messageHandlers.elyraHaptics.postMessage({ kind });
    else return navigator.vibrate?.(patterns[kind]) ?? false;
    return true;
  } catch {
    return false;
  }
}
// A large import can cross several thresholds at once. Only the strongest plays.
export function signal(a: GameSave, b: GameSave): Signal | undefined {
  if (
    (b.oreane.solved && !a.oreane.solved) ||
    b.titans.won > a.titans.won ||
    b.rpg.victories.length > a.rpg.victories.length ||
    (b.ending && !a.ending)
  )
    return "gate";
  if (
    b.constellations.length > a.constellations.length ||
    b.climate.photos.length > a.climate.photos.length ||
    b.oreane.choices.length > a.oreane.choices.length ||
    b.wilds.regions.some((r, i) => r.seen !== a.wilds.regions[i].seen) ||
    b.climate.paths.some((p, i) => p.finish !== a.climate.paths[i].finish)
  )
    return "success";
  if (b.totalSteps <= a.totalSteps) return;
  if (
    (a.stepsToday < b.activity.goal && b.stepsToday >= b.activity.goal) ||
    (b.oreane.active && stage(a.oreane).remaining && !stage(b.oreane).remaining)
  )
    return "gate";
  const mount = b.workshop.mount;
  if (
    (scoutReady(b) && !scoutReady(a)) ||
    (mount && mountRank(a.workshop, mount) < mountRank(b.workshop, mount))
  )
    return "success";
  const w = UNIVERSES.find((u) => u.id === b.activeUniverseId)!;
  const prev = a.worldProgress[w.id].steps;
  const now = b.worldProgress[w.id].steps;
  if (
    b.pendingEncounters.length > a.pendingEncounters.length ||
    (!climateAlert(a) && climateAlert(b)) ||
    [...sightings, w.routeGoal].some((n) => prev < n && now >= n) ||
    a.wilds.regions[w.order - 1].offered < b.wilds.regions[w.order - 1].offered
  )
    return "discovery";
}
