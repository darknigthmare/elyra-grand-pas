import type { GameSave } from "./gameEngine";
import { UNIVERSES } from "./gameData";
import { lumeStory } from "./chronicles";
import { activeCompanion, allies, friends, recruitable, type FriendId } from "./rpg";

type Trail = { world: number; title: string; clue: string; name: string; text: string };
// The order doubles as the permanent collection slot in the save.
export const trails: Record<FriendId, Trail[]> = {
  mousse: [
    {
      world: 0,
      title: "La souche creuse",
      clue: "Des rires sous l’écorce…",
      name: "Dé de glands",
      text: "Les mulots misaient des noisettes. J’ai perdu deux fois et gagné un dé qui ne tombe jamais sur six.",
    },
    {
      world: 0,
      title: "Les ruches hautes",
      clue: "Les abeilles dansent vers la cime.",
      name: "Soleil de cire",
      text: "J’ai montré aux abeilles où trouver des fleurs. Elles m’ont offert assez de soleil pour tout l’hiver.",
    },
    {
      world: 1,
      title: "Le verger du roi",
      clue: "Une racine traverse le rempart.",
      name: "Pépin couronné",
      text: "Le roi voulait couper le pommier pour élargir sa porte. Je lui ai fait goûter une pomme. Il déplace sa porte demain.",
    },
  ],
  lume: [
    {
      world: 0,
      title: "Le coude de la rivière",
      clue: "Les roseaux battent la mesure.",
      name: "Lanterne de jonc",
      text: "Les grenouilles ne voyaient plus leur partition. J’ai éclairé le pupitre jusqu’au dernier refrain.",
    },
    {
      world: 1,
      title: "Les douves de cuivre",
      clue: "Un reflet cligne à contre-courant.",
      name: "Miroir des douves",
      text: "Une fenêtre prisonnière des douves attendait le matin. Je l’ai accrochée au mur pour qu’elle voie le ciel.",
    },
    {
      world: 3,
      title: "Les canaux sans lune",
      clue: "Une mèche fume sous le pont.",
      name: "Chandelle de brume",
      text: "Une vieille barque allumait les réverbères en secret. Ce soir, j’ai pris sa ronde et elle a dormi.",
    },
  ],
  pico: [
    {
      world: 2,
      title: "La passerelle zéro",
      clue: "Un signal se répète sous les dalles.",
      name: "Diode bavarde",
      text: "J’ai décodé le signal. C’était un bonjour. Il attendait une réponse depuis 312 jours.",
    },
    {
      world: 3,
      title: "L’horloge arrêtée",
      clue: "Les aiguilles vibrent au lieu de tourner.",
      name: "Minute en verre",
      text: "Réparation réussie. La minute en trop est pour toi. Dépense-la à regarder les nuages.",
    },
    {
      world: 4,
      title: "Les toits de Kepler",
      clue: "Un satellite dessine des boucles.",
      name: "Boussole orbitale",
      text: "Le satellite cherchait son nord. Je lui ai donné l’adresse de notre refuge. Il tourne plus rond.",
    },
  ],
  nova: [
    {
      world: 4,
      title: "Le quai des comètes",
      clue: "Un sillage violet remonte vers le quai.",
      name: "Nœud de comète",
      text: "J’ai démêlé deux queues de comète. Elles ont laissé un ruban dans mes plumes.",
    },
    {
      world: 5,
      title: "La volière de jade",
      clue: "Un oiseau répond depuis la pierre.",
      name: "Plume de jade",
      text: "La statue d’oiseau chantait le matin. Je l’ai rejointe pour la seconde voix.",
    },
    {
      world: 6,
      title: "Les sept horizons",
      clue: "Sept reflets se rapprochent sur l’eau.",
      name: "Prisme de l’aube",
      text: "D’en haut, les sept sentiers dessinent les nervures d’une feuille. Il y a de la place pour une huitième.",
    },
  ],
};

export const scoutGoals = [180, 520, 1080];
const firstPrizes = [
  { leaves: 5, sparks: 1 },
  { leaves: 8, sparks: 2 },
  { leaves: 12, sparks: 4 },
];
const repeatPrizes = [
  { leaves: 1, sparks: 0 },
  { leaves: 3, sparks: 1 },
  { leaves: 8, sparks: 2 },
];
type Trip = { friend: FriendId; route: number; started: number; rejoin: boolean };
export type Scouts = { active: Trip | null; reports: number[] };

function slot(friend: FriendId, route: number) {
  return allies.indexOf(friend) * scoutGoals.length + route;
}

export function createScouts(): Scouts {
  return { active: null, reports: Array(allies.length * scoutGoals.length).fill(0) };
}

export function canScout(save: GameSave, friend: FriendId) {
  // Lume can report by boat even when she cannot accompany the traveller.
  return friend === "lume" ? !!lumeStory(save.journal) : recruitable(save, friend);
}

export function trailUnlock(friend: FriendId, route: number) {
  return Math.max(friends[friend].steps, UNIVERSES[trails[friend][route].world].unlockAt);
}

// Allocate the newest unlocks first. No two expeditions can spend the same steps.
const routes = allies
  .flatMap((friend) =>
    scoutGoals.map((distance, route) => ({
      friend,
      distance,
      index: slot(friend, route),
      unlock: trailUnlock(friend, route),
    })),
  )
  .sort((a, b) => b.unlock - a.unlock);
export function normalizeScouts(raw: unknown, save: GameSave): Scouts {
  const clean = createScouts();
  const data = raw as Partial<Scouts> | null;
  if (!Array.isArray(data?.reports)) return clean;
  const trip = data.active;
  if (
    trip &&
    allies.includes(trip.friend) &&
    canScout(save, trip.friend) &&
    Number.isInteger(trip.route) &&
    scoutGoals[trip.route] &&
    Number.isSafeInteger(trip.started) &&
    trip.started >= trailUnlock(trip.friend, trip.route) &&
    trip.started <= save.totalSteps &&
    typeof trip.rejoin === "boolean" &&
    (!trip.rejoin || recruitable(save, trip.friend)) &&
    activeCompanion(save) !== trip.friend &&
    save.rpg.battle?.friend !== trip.friend
  ) {
    const { friend, route, started, rejoin } = trip;
    clean.active = { friend, route, started, rejoin };
  }
  let before = clean.active?.started ?? save.totalSteps;
  for (const { friend, distance, index, unlock } of routes) {
    const count = data.reports[index];
    if (
      !Number.isSafeInteger(count) ||
      count <= 0 ||
      !canScout(save, friend) ||
      count > Math.floor((before - unlock) / distance)
    )
      continue;
    clean.reports[index] = count;
    before -= count * distance;
  }
  return clean;
}

export function scoutProgress(save: GameSave) {
  const trip = save.scouts.active;
  return trip ? Math.min(scoutGoals[trip.route], save.totalSteps - trip.started) : 0;
}

export function scoutReady(save: GameSave) {
  return !!save.scouts.active && scoutProgress(save) === scoutGoals[save.scouts.active.route];
}

export function scoutHint(save: GameSave) {
  const { active, reports } = save.scouts;
  if (!active) return reports.filter(Boolean).length + " / " + reports.length + " souvenirs";
  const name = friends[active.friend].name;
  if (scoutReady(save)) return name + " est de retour";
  return (
    name + " · encore " + (scoutGoals[active.route] - scoutProgress(save)).toLocaleString("fr-FR") + " pas"
  );
}

export function scoutSouvenirs(save: GameSave) {
  return allies.flatMap((friend) =>
    trails[friend].map((trail, route) => ({
      id: "scout-" + friend + "-" + route,
      name: trail.name,
      color: friends[friend].color,
      hint: "Dans Éclaireurs, envoyer " + friends[friend].name + " sur la piste « " + trail.title + " ».",
      text: friends[friend].name + " · " + trail.title + " — « " + trail.text + " »",
      found: save.scouts.reports[slot(friend, route)] > 0,
    })),
  );
}

export function scoutReport(save: GameSave, friend: FriendId, route: number) {
  const count = save.scouts.reports[slot(friend, route)];
  return { count, prize: (count ? repeatPrizes : firstPrizes)[route] };
}

export function dispatchScout(save: GameSave, friend: FriendId, route: number): GameSave {
  if (
    save.scouts.active ||
    save.rpg.battle ||
    !allies.includes(friend) ||
    !canScout(save, friend) ||
    !Number.isInteger(route) ||
    !scoutGoals[route] ||
    save.totalSteps < trailUnlock(friend, route) ||
    save.totalSteps > Number.MAX_SAFE_INTEGER - scoutGoals[route]
  )
    return save;
  const rejoin = activeCompanion(save) === friend;
  return {
    ...save,
    rpg: rejoin ? { ...save.rpg, companion: null } : save.rpg,
    scouts: { ...save.scouts, active: { friend, route, started: save.totalSteps, rejoin } },
  };
}

export function welcomeScout(save: GameSave, recall = false): GameSave {
  const trip = save.scouts.active;
  if (!trip || (recall ? scoutReady(save) : !scoutReady(save))) return save;
  const { friend, route, rejoin } = trip;
  const reports = save.scouts.reports.slice();
  const { prize } = scoutReport(save, friend, route);
  if (!recall) reports[slot(friend, route)]++;
  return {
    ...save,
    scouts: { active: null, reports },
    leaves: Math.min(Number.MAX_SAFE_INTEGER, save.leaves + (recall ? 0 : prize.leaves)),
    sparks: Math.min(Number.MAX_SAFE_INTEGER, save.sparks + (recall ? 0 : prize.sparks)),
    rpg: rejoin && !save.rpg.battle && !activeCompanion(save) ? { ...save.rpg, companion: friend } : save.rpg,
  };
}
