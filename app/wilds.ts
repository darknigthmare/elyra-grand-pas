import type { GameSave } from "./gameEngine";
import { UNIVERSES, UNIVERSE_BY_ID, type UniverseId } from "./gameData";
import { activeCompanion, friends, rankOf } from "./rpg";

export const sightings = [90, 450, 1200];
export const life = [
  {
    habitat: "Clairière des sources",
    plant: "Floraisons",
    tone: "#91ee98",
    animals: [
      [
        "Lièvre de rosée",
        "Ses oreilles se couvrent de gouttes avant que la rivière ne change de lit.",
        "hare",
      ],
      ["Chouette des mousses", "Elle dépose une graine dans chaque nid abandonné.", "owl"],
      [
        "Papillon-lanterne",
        "À la tombée du jour, les nervures de ses ailes dessinent la carte des gués.",
        "moth",
      ],
    ],
    events: [
      [
        "Le ruisseau captif",
        "Un barrage de brindilles retient le courant au pied du Grand Arbre.",
        "Rouvrir le petit bras",
        "Suivre le reflet du gué",
        "Les racines boivent enfin.",
        "Le fond scintille de mica.",
      ],
      [
        "Le nid penché",
        "Une bourrasque a fait basculer le nid d’une chouette.",
        "Tresser une attache",
        "Recueillir son duvet",
        "Un hululement vous remercie.",
        "Un éclat dort entre deux plumes.",
      ],
      [
        "Trois coups sous terre",
        "Des graines cognent contre la pierre au rythme de vos pas.",
        "Fendre la croûte de terre",
        "Relever la cadence",
        "Des pousses soulèvent la pierre.",
        "Le sol répond par trois étincelles.",
      ],
    ],
  },
  {
    habitat: "Vergers de la Couronne",
    plant: "Bosquets royaux",
    tone: "#ffce69",
    animals: [
      ["Hermine royale", "Les guetteurs la suivent dans le dédale des vieux remparts.", "fox"],
      ["Faucon de cuivre", "Ses serres polissent les girouettes du palais.", "owl"],
      ["Drac de poche", "Il réchauffe les noyaux de prune dans sa gorge jusqu’à leur germination.", "drake"],
    ],
    events: [
      [
        "La cloche muette",
        "Une branche de poirier bloque le battant de la tour.",
        "Guider la branche",
        "Tester les harmoniques",
        "Le premier fruit s’ouvre au soleil.",
        "Un accord d’or brille dans l’air.",
      ],
      [
        "La sentinelle",
        "Une armure vide garde un pommier malade.",
        "Greffer un rameau",
        "Déchiffrer le blason",
        "L’armure abaisse son épée.",
        "Une rune se détache du fer.",
      ],
      [
        "Les douves",
        "Les douves asséchées abritent un passage oublié.",
        "Remettre la roue en marche",
        "Explorer la margelle",
        "Un filet d’eau rejoint le verger.",
        "Une pierre de lune roule à vos pieds.",
      ],
    ],
  },
  {
    habitat: "Serres de minuit",
    plant: "Antennes fleuries",
    tone: "#5ee5ff",
    animals: [
      ["Gecko pixel", "Il absorbe les enseignes défectueuses et en restitue la couleur.", "drake"],
      ["Mite à diodes", "Sa lumière passe au vert quand la pluie cesse.", "moth"],
      ["Renard relais", "Il transmet des souvenirs entre les toits grâce à sa queue de verre.", "fox"],
    ],
    events: [
      [
        "Pluie sur la ligne 9",
        "Un toit de verre recueille une eau chargée d’électricité.",
        "Irriguer les jardins",
        "Filtrer le courant",
        "Les fleurs s’allument une à une.",
        "Deux arcs crépitent dans votre main.",
      ],
      [
        "Fenêtre sans ciel",
        "Un volet métallique enferme une forêt miniature.",
        "Soulever le volet",
        "Copier le plan de la serre",
        "Des oiseaux plongent entre les tours.",
        "Le plan révèle un ancien circuit.",
      ],
      [
        "Signal fantôme",
        "Une balise répète le même appel sur une voie condamnée.",
        "Rétablir la liaison",
        "Isoler la fréquence",
        "Une rame ramène les jardiniers.",
        "Le dernier signal devient lumière.",
      ],
    ],
  },
  {
    habitat: "La tourbière aux veilles",
    plant: "Feux follets",
    tone: "#d1acff",
    animals: [
      ["Chat des brumes", "Ses moustaches frémissent à l’approche d’un souvenir perdu.", "cat"],
      ["Effraie de suie", "Elle connaît le nom de toutes les maisons désertes.", "owl"],
      ["Phalène d’argent", "Elle recoud les lambeaux de brume au fil de son vol.", "moth"],
    ],
    events: [
      [
        "La digue fissurée",
        "L’eau sombre monte jusqu’au seuil de la maison aux volets clos.",
        "Consolider la digue",
        "Tendre une sonde",
        "Les pieds du saule sont au sec.",
        "La sonde remonte un reflet violet.",
      ],
      [
        "Deux yeux sous le banc",
        "Un chat veille sur la dernière braise de la veillée.",
        "Rallumer les lanternes",
        "Lire les marques du chat",
        "Des silhouettes retrouvent la route.",
        "Deux éclats marquent une piste.",
      ],
      [
        "La boîte à musique",
        "Une boîte fermée vibre à côté des épilobes.",
        "Délivrer les graines",
        "Accorder le ressort",
        "Les fleurs dérivent sur l’étang.",
        "La brume fait vibrer le métal.",
      ],
    ],
  },
  {
    habitat: "Jardins sous pression",
    plant: "Géodes solaires",
    tone: "#ff9a76",
    animals: [
      ["Lapin orbital", "Chacun de ses bonds mesure la gravité sous le dôme.", "hare"],
      ["Lézard héliotrope", "Sa crête tourne en suivant les miroirs du collecteur.", "drake"],
      ["Raie solaire", "Elle se laisse porter par le vent des étoiles jusqu’à la station.", "ray"],
    ],
    events: [
      [
        "Orbite instable",
        "Un miroir désaxé prive les semis de lumière.",
        "Réorienter le miroir",
        "Mesurer le rayon",
        "Une pousse se tourne vers vous.",
        "Un prisme se détache du cadre.",
      ],
      [
        "Gravité zéro",
        "Des bulbes en suspension ont quitté leur bac.",
        "Les arrimer au sol",
        "Tracer leurs orbites",
        "Des racines percent le sable.",
        "Deux traînées d’or se croisent.",
      ],
      [
        "Le puits de glace",
        "Une fine pellicule de givre couvre le réservoir.",
        "Réchauffer la réserve",
        "Recueillir les cristaux",
        "Les canaux reprennent vie.",
        "Le givre brille encore dans votre poche.",
      ],
    ],
  },
  {
    habitat: "Terrasses de jade",
    plant: "Orchidées",
    tone: "#5ff2c7",
    animals: [
      ["Ocelot de jade", "Ses pas n’impriment que les pierres des temples.", "cat"],
      ["Manta des lianes", "Elle glisse d’une feuille à l’autre quand la jungle respire.", "ray"],
      ["Quetzal de pierre", "Le motif de ses plumes indique la direction de la pluie.", "owl"],
    ],
    events: [
      [
        "Le canal enfoui",
        "Des racines détournent l’eau loin des anciennes terrasses.",
        "Dégager une rigole",
        "Examiner les glyphes",
        "La première piscine déborde.",
        "Un motif vert se grave dans la lumière.",
      ],
      [
        "Le pont suspendu",
        "Une liane cède au passage des petits félins.",
        "Nouer un nouveau pont",
        "Identifier leur piste",
        "La famille rejoint la rive.",
        "Deux cristaux marquent le passage.",
      ],
      [
        "Le gardien de pierre",
        "Un visage couvert de mousse retient la pluie.",
        "Ouvrir les vannes",
        "Étudier son regard",
        "Des fleurs apparaissent sur la statue.",
        "Ses yeux vous laissent un reflet.",
      ],
    ],
  },
  {
    habitat: "Récifs de l’aube",
    plant: "Coraux célestes",
    tone: "#fff1a7",
    animals: [
      ["Raie des nuées", "Elle entraîne les nuages égarés vers le large.", "ray"],
      ["Chat de l’aurore", "Il dort dans les plis de la lumière du matin.", "cat"],
      ["Renard des comètes", "Tous les mille ans, sa queue trace un pont entre les îles.", "fox"],
    ],
    events: [
      [
        "La pluie à rebours",
        "Des gouttes d’eau déposent leur sel dans le ciel.",
        "Arroser les coraux",
        "Observer les gouttes",
        "Les branches se couvrent de bourgeons.",
        "Vous captez deux perles de sel.",
      ],
      [
        "Une voile déchirée",
        "Une barque en feuille dérive près du dernier récif.",
        "Recoudre sa voile",
        "Lire le sillage",
        "Le passeur reprend sa tournée.",
        "Deux étoiles suivent votre doigt.",
      ],
      [
        "Le fil détendu",
        "Une arche de nuages se défait sous vos pieds.",
        "Rattacher la rive",
        "Écouter la vibration",
        "Une île minuscule vient s’amarrer.",
        "La vibration laisse deux notes dorées.",
      ],
    ],
  },
] as const;
export type Shape = (typeof life)[number]["animals"][number][2];
export type Habitat = { seen: number; offered: number; helped: number; studied: number };
export type Wilds = { seed: number; origin: number; regions: Habitat[] };
export const regionIndex = (id: UniverseId) => UNIVERSE_BY_ID[id].order - 1;
export const observed = (h: Habitat, i: number) => !!(h.seen & (1 << i));
export const speciesCount = (h: Habitat) => sightings.filter((_, i) => observed(h, i)).length;
export const pendingEvents = (h: Habitat) => h.offered - h.helped - h.studied;

// A pair always spans 2000 steps. Count even multi-day imports in constant time,
// with both gaps in the 500–1500 range. The seed belongs to this save.
function offset(seed: number, pair: number) {
  let value = Math.imul(seed ^ Math.imul(pair, 0x9e3779b1), 0x45d9f3b);
  value = Math.imul(value ^ (value >>> 16), 0x45d9f3b);
  return 500 + (((value ^ (value >>> 16)) >>> 0) % 1001);
}
export function eventClock(wilds: Pick<Wilds, "seed" | "origin">, total: number) {
  const distance = Math.max(0, total - wilds.origin);
  const pair = Math.floor(distance / 2000),
    progress = distance % 2000;
  const threshold = offset(wilds.seed, pair);
  return {
    earned: 2 * pair + Number(progress >= threshold),
    remaining: (progress >= threshold ? 2000 : threshold) - progress,
  };
}
const count = (n: unknown, max: number) =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= 0 ? Math.min(n, max) : 0;
export function normalizeWilds(
  raw: unknown,
  save: Pick<GameSave, "totalSteps" | "worldProgress" | "dateKey">,
): Wilds {
  const value = raw as Partial<Wilds> | undefined;
  const seed =
    typeof value?.seed === "number" && Number.isSafeInteger(value.seed) && value.seed >= 0 && value.seed < 1e9
      ? value.seed
      : Number(save.dateKey.replaceAll("-", "")) || 1;
  const origin = value ? count(value.origin, save.totalSteps) : save.totalSteps;
  let budget = eventClock({ seed, origin }, save.totalSteps).earned;
  const regions = UNIVERSES.map((world, w) => {
    const h = value?.regions?.[w],
      steps = save.worldProgress[world.id].steps;
    const seen = count(h?.seen, 7) & ((1 << sightings.filter((t) => steps >= t).length) - 1);
    const offered = count(h?.offered, Math.min(budget, steps));
    budget -= offered;
    const helped = count(h?.helped, offered);
    return { seen, offered, helped, studied: count(h?.studied, offered - helped) };
  });
  return { seed, origin, regions };
}
function write(save: GameSave, w: number, h: Habitat) {
  const regions = save.wilds.regions.slice();
  regions[w] = h;
  return { ...save, wilds: { ...save.wilds, regions } };
}
export function tickWilds(save: GameSave, delta: number) {
  const difference =
    eventClock(save.wilds, save.totalSteps).earned - eventClock(save.wilds, save.totalSteps - delta).earned;
  if (!difference) return save;
  const w = regionIndex(save.activeUniverseId),
    h = save.wilds.regions[w];
  return write(save, w, { ...h, offered: h.offered + difference });
}
export function available(save: GameSave, w: number) {
  const steps = save.worldProgress[UNIVERSES[w].id].steps;
  return sightings.findIndex((t, i) => steps >= t && !observed(save.wilds.regions[w], i));
}
export function habitat(save: GameSave, w: number) {
  const h = save.wilds.regions[w];
  const points = speciesCount(h) + h.helped * 2 + h.studied + Number(save.exploration.isles[w].cleared);
  const tier = points >= 6 ? 3 : points >= 3 ? 2 : points ? 1 : 0;
  return {
    points,
    tier,
    next: [1, 3, 6, 6][tier],
    name: ["En sommeil", "Éveil", "Essor", "Sanctuaire"][tier],
    luminous: h.studied > h.helped,
  };
}
export function recordAnimal(save: GameSave, w: number, i: number) {
  if (!Number.isInteger(w) || !UNIVERSES[w] || !Number.isInteger(i) || i < 0 || i > 2) return save;
  const world = UNIVERSES[w],
    h = save.wilds.regions[w];
  if (save.totalSteps < world.unlockAt || save.worldProgress[world.id].steps < sightings[i] || observed(h, i))
    return save;
  return write(save, w, { ...h, seen: h.seen | (1 << i) });
}
export function sighting(save: GameSave, w: number) {
  const i = available(save, w);
  if (i >= 0) return i;
  const steps = save.worldProgress[UNIVERSES[w].id].steps;
  const known = sightings.filter((t) => steps >= t).length;
  return known ? Math.floor(steps / 180) % known : -1;
}
export function incident(save: GameSave, w: number) {
  const h = save.wilds.regions[w],
    serial = h.studied + h.helped;
  // Deal all three stories once before reshuffling. The last story of a set
  // cannot match the next opener, even when crossing several sets offline.
  const block = Math.floor(serial / 3);
  const pivot = (save.wilds.seed + w) % 3;
  const direction = offset(save.wilds.seed + w, block) % 2 ? 1 : 2;
  const index = (pivot + direction * (serial % 3)) % 3;
  return { serial, index, lines: life[w].events[index] };
}
export function resolveIncident(save: GameSave, w: number, serial: number, restore: boolean) {
  if (!Number.isInteger(w) || !UNIVERSES[w]) return save;
  const h = save.wilds.regions[w];
  if (!pendingEvents(h) || h.studied + h.helped !== serial) return save;
  const grown = write(save, w, {
    ...h,
    helped: h.helped + Number(restore),
    studied: h.studied + Number(!restore),
  });
  return {
    ...grown,
    leaves: Math.min(Number.MAX_SAFE_INTEGER, save.leaves + (restore ? 6 : 0)),
    sparks: Math.min(Number.MAX_SAFE_INTEGER, save.sparks + (restore ? 0 : 2)),
  };
}
export function companionAdvice(s: GameSave, w: number) {
  const id = activeCompanion(s);
  if (!id) return null;
  const h = s.wilds.regions[w],
    i = available(s, w),
    rank = rankOf(s.rpg.bonds[id]);
  const mood = i >= 0 ? "spot" : pendingEvents(h) ? "help" : habitat(s, w).tier === 3 ? "home" : "scout";
  const cue = {
    mousse: {
      spot: "Chut, la terre tremble tout près.",
      help: "Je peux préparer un lit de mousse.",
      home: "Je reconnais chaque feuille, ici.",
      scout: "Je garde le museau au sol.",
    },
    lume: {
      spot: "Une petite ombre traverse ma lumière !",
      help: "Je peux éclairer le passage.",
      home: "On voit notre abri de l’autre rive.",
      scout: "Je compte les reflets pour toi.",
    },
    pico: {
      spot: "Présence détectée. Mouvements réguliers.",
      help: "Deux solutions trouvées.",
      home: "Équilibre du milieu confirmé.",
      scout: "Analyse des pistes en cours.",
    },
    nova: {
      spot: "Une constellation vient de bouger.",
      help: "Mon étoile indique une bifurcation.",
      home: "On a fait naître un ciel ici.",
      scout: "Les nuages me montrent la voie.",
    },
  }[id][mood];
  const steps = s.worldProgress[UNIVERSES[w].id].steps;
  const next = sightings.find((t) => t > steps);
  // Only suggest a diversion when this habitat has no immediate action left.
  const lead =
    i < 0 && !pendingEvents(h) && !next
      ? UNIVERSES.flatMap((world, j) => {
          if (world.unlockAt > s.totalSteps || j === w) return [];
          const t = sightings.findIndex((_, k) => !observed(s.wilds.regions[j], k));
          return t < 0
            ? []
            : [{ world: j, remaining: Math.max(0, sightings[t] - s.worldProgress[world.id].steps) }];
        }).sort((a, b) => a.remaining - b.remaining)[0]
      : undefined;
  const protect = habitat(s, w).tier < 3 || s.sparks >= 10;
  const tip =
    i >= 0
      ? "À portée de vue · " + life[w].animals[i][0] + "."
      : pendingEvents(h)
        ? habitat(s, w).tier < 3
          ? "Aidons cet habitat à grandir."
          : s.sparks < 10
            ? "Étudions la piste pour ses étincelles."
            : "Protégeons ce refuge pour ses feuilles."
        : next
          ? "Encore " + (next - steps) + " pas ici pour une nouvelle piste."
          : lead
            ? (lead.remaining ? "Une espèce à " + lead.remaining + " pas" : "Une espèce à observer") +
              " · " +
              life[lead.world].habitat +
              "."
            : "Prochain imprévu dans " + eventClock(s.wilds, s.totalSteps).remaining + " pas.";
  return { id, mood, rank, lead, protect, name: friends[id].name, text: cue + " " + tip };
}
