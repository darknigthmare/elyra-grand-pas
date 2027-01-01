import type { GameSave } from "./gameEngine";
import { UNIVERSE_BY_ID, UNIVERSES } from "./gameData";
import { eventClock, life, sightings } from "./wilds";
import { climateStatus, focusGoal, migrants, passages } from "./climate";
import { stage } from "./oreane";
import { echoStage } from "./echo";
import { scoutGoals, scoutProgress } from "./scouts";
import { friends } from "./rpg";
import { errand } from "./hamlets";
import { ports, sailing } from "./deep";
import { cropGoal, hatchGoal, species, trades } from "./hearth";

type Discovery = { title: string; remaining: number };
export type WidgetSnapshot = {
  day: string;
  steps: number;
  goal: number;
  detected: boolean;
  place: string;
  next: string;
  remaining: number;
};
export function discoveries(s: GameSave) {
  const world = UNIVERSE_BY_ID[s.activeUniverseId];
  const w = world.order - 1;
  const local = s.worldProgress[world.id].steps;
  const list: Discovery[] = [];
  const add = (title: string, remaining: number) => list.push({ title, remaining: Math.max(0, remaining) });
  const { nest, work, beds } = s.hearth;
  if (nest) add("Éclosion de " + species[nest.id].pet, hatchGoal(nest.id) + nest.start - s.totalSteps);
  if (work) add("Mission · " + trades[work.id].name, trades[work.id].goal + work.start - s.totalSteps);
  for (const bed of beds) if (bed) add(species[bed.id].plant, cropGoal(bed.id) + bed.start - s.totalSteps);
  if (s.deep.course !== null) add(ports[s.deep.course].name, sailing(s).remaining);
  const trip = s.scouts.active;
  if (trip) add("Retour de " + friends[trip.friend].name, scoutGoals[trip.route] - scoutProgress(s));
  const carry = errand(s, w);
  if (carry.carrying) add("Livraison du village", carry.goal - carry.progress);
  const { watch } = s.climate;
  if (watch?.world === w) add("Photo · " + migrants[watch.bird].name, focusGoal - watch.steps);
  const path = climateStatus(s);
  if (path.p.branch) add(passages[w].routes[path.p.branch - 1][0], path.goal - path.p.steps);
  if (s.oreane.active && !s.oreane.solved) {
    const sea = stage(s.oreane);
    add(sea.destination, sea.remaining);
  } else if (s.echo.active) {
    const echo = echoStage(s);
    if (!echo.path.sealed) add(echo.story[0], echo.remaining);
  }
  for (const e of world.encounters)
    if (e.at > local && !s.resolvedEncounters.includes(e.id)) add(e.title, e.at - local);
  sightings.forEach((at, i) => {
    if (at > local) add(life[w].animals[i][0], at - local);
  });
  if (path.remaining > 0) add(passages[w].name, path.remaining);
  if (world.routeGoal > local) add(world.landmark, world.routeGoal - local);
  const region = UNIVERSES.find((u) => u.unlockAt > s.totalSteps);
  if (region) add(region.name, region.unlockAt - s.totalSteps);
  add("Imprévu du sentier", eventClock(s.wilds, s.totalSteps).remaining);
  return list.sort((a, b) => a.remaining - b.remaining);
}

export function widgetData(save: GameSave, detected: boolean, next = discoveries(save)[0]): WidgetSnapshot {
  return {
    day: save.dateKey,
    steps: detected ? save.motionStepsToday : save.stepsToday,
    goal: save.activity.goal,
    detected,
    place: save.oreane.active ? "Oréane" : UNIVERSE_BY_ID[save.activeUniverseId].name,
    next: next.title,
    remaining: next.remaining,
  };
}
type Payload = WidgetSnapshot | { clear: true };
type Host = {
  ElyraWidget?: { postMessage: (serialized: string) => void };
  webkit?: { messageHandlers?: { elyraWidget?: { postMessage: (payload: Payload) => void } } };
};
export function hostForWidget(host: Host = typeof window === "undefined" ? {} : (window as unknown as Host)) {
  if (host.ElyraWidget)
    return {
      name: "Android",
      send: (value: Payload) => host.ElyraWidget!.postMessage(JSON.stringify(value)),
    };
  if (host.webkit?.messageHandlers?.elyraWidget)
    return {
      name: "iOS",
      send: (value: Payload) => host.webkit!.messageHandlers!.elyraWidget!.postMessage(value),
    };
  return null;
}
