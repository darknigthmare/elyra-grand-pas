import type { GameSave } from "./gameEngine";
import { UNIVERSES, UNIVERSE_BY_ID, type UniverseId } from "./gameData";
import { benefits, validBenefits, drink, type Benefits } from "./forge";
import { lumeStory } from "./chronicles";

export const COST = 300;
export const RESERVE = COST * 12;
export const MAX_TURNS = 16;
export const PRIZE = { leaves: 24, sparks: 3 } as const;

export const friends = {
  mousse: {
    name: "Mousse",
    color: "#a6f18e",
    steps: 0,
    skill: "Baume",
    forms: ["Pousse", "Lutin du bois", "Esprit du chêne"],
    lines: [
      "Une sieste sous les fougères et on repart. Je veille sur toi.",
      "Les champignons me saluent. Tu crois qu’ils ont vu ma couronne ?",
      "Te souviens-tu de notre première sieste ? Une forêt a poussé là-bas.",
    ],
  },
  lume: {
    name: "Lume",
    color: "#ffce63",
    steps: 2000,
    skill: "Flamboiement",
    forms: ["Flammèche", "Lanterne", "Soleil des bois"],
    lines: [
      "Tu m’as donné un nom. À moi de te donner du courage.",
      "J’avais peur du noir. Hier soir, c’est lui qui a eu peur de moi !",
      "Regarde derrière toi. On a laissé une traînée de soleils.",
    ],
  },
  pico: {
    name: "Pico",
    color: "#59e3ff",
    steps: 6000,
    skill: "Court-circuit",
    forms: ["Puce", "Automate", "Satellite"],
    lines: [
      "D’après mes calculs, on s’en sortira. J’ai arrondi.",
      "J’ai compté tous nos pas. Je cherche encore comment compter les rires.",
      "Tu sais ce qu’on voit de là-haut ? Le toit du refuge. Mon point préféré.",
    ],
  },
  nova: {
    name: "Nova",
    color: "#e9acff",
    steps: 20000,
    skill: "Comète",
    forms: ["Poussière", "Étoile", "Phénix"],
    lines: [
      "J’ai plié le ciel pour te rejoindre. À toi de déployer tes ailes.",
      "Ce qui brille sur tes épaules, ce sont mes plumes de demain.",
      "Même si mon étoile s’éteint, je saurai retrouver tes pas.",
    ],
  },
};
export type FriendId = keyof typeof friends;
export const allies = Object.keys(friends) as FriendId[];
export const stages = [0, 600, 2400];

export const slots = ["weapon", "armor", "skin"] as const;
export type Slot = (typeof slots)[number];

type Intent = "swipe" | "smash" | "exposed" | "wall" | "drain" | "pierce" | "frost";

type Guardian = {
  name: string;
  color: string;
  shade: string;
  call: string;
  release: string;
  life: number;
  cycle: Intent[];
  weapon: string;
  armor: string;
  skin: string;
  power: number;
  burst: number;
  vitality: number;
  defense: number;
};

export const guardians: Record<UniverseId, Guardian> = {
  "vallee-elyra": {
    name: "Cerf des lucioles",
    color: "#bafa9c",
    shade: "#318265",
    call: "Un cerf frappe trois fois le sol. Vous reconnaissez l’appel du Grand Arbre.",
    release: "Les bois du cerf fleurissent. Les lucioles reprennent leur ronde.",
    life: 44,
    cycle: ["swipe", "smash", "exposed", "swipe"],
    weapon: "Ronce vive",
    armor: "Écorce",
    skin: "Frondaison",
    power: 2,
    burst: 1,
    vitality: 6,
    defense: 0,
  },
  "royaumes-couronne": {
    name: "Dragon des remparts",
    color: "#ffbf72",
    shade: "#ca4b37",
    call: "Le dragon-nuage ouvre une aile. Sept tours brillent sous ses écailles.",
    release: "D’un seul souffle, le dragon rallume les moulins d’Auréal.",
    life: 56,
    cycle: ["wall", "smash", "exposed", "swipe", "swipe"],
    weapon: "Crocs d’Auréal",
    armor: "Tour d’acier",
    skin: "Blason royal",
    power: 1,
    burst: 5,
    vitality: 2,
    defense: 1,
  },
  "neo-arcadia": {
    name: "Veilleur K-47",
    color: "#70ffff",
    shade: "#217cd5",
    call: "Un drone a perdu le rythme du quartier. Coupez son signal pour le resynchroniser.",
    release: "Sur les toits, la pluie retrouve sa cadence. Le drone bat la mesure.",
    life: 63,
    cycle: ["swipe", "wall", "pierce", "exposed", "smash"],
    weapon: "Arc de néon",
    armor: "Onde de choc",
    skin: "Signal libre",
    power: 3,
    burst: 0,
    vitality: 10,
    defense: 0,
  },
  "noctis-hollow": {
    name: "Dame de verre",
    color: "#d5b9ff",
    shade: "#8340b9",
    call: "La gardienne de la Cathédrale tend sa cloche. Chaque son lui rend un souvenir.",
    release: "Une dernière note résonne. Derrière le voile, vous devinez un sourire.",
    life: 72,
    cycle: ["drain", "swipe", "smash", "drain", "exposed"],
    weapon: "Silence",
    armor: "Vitrail",
    skin: "Lune voilée",
    power: 0,
    burst: 10,
    vitality: 0,
    defense: 2,
  },
  "helios-9": {
    name: "Titan de Kepler",
    color: "#ff9fb8",
    shade: "#b03975",
    call: "Sous le dôme, une sentinelle a gelé la carte du ciel. Préservez votre concentration.",
    release: "Le givre fond. Un chemin d’étoiles relie la colonie à la Terre.",
    life: 82,
    cycle: ["frost", "swipe", "smash", "frost", "pierce", "exposed"],
    weapon: "Ion solaire",
    armor: "Givre orbital",
    skin: "Soleil rose",
    power: 2,
    burst: 6,
    vitality: 7,
    defense: 1,
  },
  "xibalba-verte": {
    name: "Jaguar de jade",
    color: "#74ffcd",
    shade: "#038d84",
    call: "Les yeux de la statue s’allument. Le jaguar bondit au rythme du temple.",
    release: "Le jaguar regagne son socle. Une source jaillit entre ses pattes.",
    life: 94,
    cycle: ["smash", "drain", "pierce", "wall", "smash", "exposed"],
    weapon: "Griffe de jade",
    armor: "Dalle sacrée",
    skin: "Canopée",
    power: 4,
    burst: 2,
    vitality: 15,
    defense: 0,
  },
  aetheria: {
    name: "Sphinx de l’Aube",
    color: "#fff0ae",
    shade: "#ab70d5",
    call: "Au-dessus des îles, le sphinx vous invite à rejouer les six épreuves du voyage.",
    release: "Le sphinx déploie ses ailes. Les six autres gardiens saluent votre passage.",
    life: 106,
    cycle: ["wall", "frost", "pierce", "drain", "smash", "exposed", "swipe"],
    weapon: "Astre double",
    armor: "Ailes de l’aube",
    skin: "Sept cieux",
    power: 4,
    burst: 6,
    vitality: 10,
    defense: 2,
  },
};

export type Action = "strike" | "guard" | "burst" | "assist" | "tonic" | "clarity";
// Keep a bounded log of choices. Health, moves and damage are reconstructed
// from this log, so a reload cannot heal the hero or reset the ally's spell.
type Battle = {
  id: UniverseId;
  friend: FriendId | null;
  rank: number;
  actions: Action[];
  rematch: boolean;
  kit?: Benefits;
};
export type RpgState = {
  charge: number;
  companion: FriendId | "auto" | null;
  bonds: Record<FriendId, number>;
  victories: UniverseId[];
  battle: Battle | null;
} & Record<Slot, UniverseId | null>;

export function createRpg(): RpgState {
  return {
    charge: 0,
    companion: "auto",
    bonds: { lume: 0, mousse: 0, pico: 0, nova: 0 },
    victories: [],
    battle: null,
    weapon: null,
    armor: null,
    skin: null,
  };
}

export function recruitable(save: GameSave, id: FriendId) {
  return id === "lume" ? !!lumeStory(save.journal)?.companion : save.totalSteps >= friends[id].steps;
}

export function activeCompanion(save: GameSave): FriendId | null {
  const who = save.rpg.companion;
  return who === "auto" ? (recruitable(save, "lume") ? "lume" : null) : who;
}

export function rankOf(bond: number) {
  return bond >= stages[2] ? 2 : bond >= stages[1] ? 1 : 0;
}

export function canChallenge(save: GameSave, id: UniverseId) {
  const world = UNIVERSE_BY_ID[id];
  return save.totalSteps >= world.unlockAt && save.worldProgress[id].steps >= world.routeGoal;
}

function update(save: GameSave, delta: Partial<RpgState>): GameSave {
  return { ...save, rpg: { ...save.rpg, ...delta } };
}

export function tickRpg(save: GameSave, delta: number): GameSave {
  if (!Number.isSafeInteger(delta) || delta <= 0) return save;
  const { charge, bonds } = save.rpg;
  const who = activeCompanion(save);
  const energy = Math.min(RESERVE, charge + delta);
  if (who && bonds[who] < stages[2]) {
    return update(save, {
      charge: energy,
      bonds: { ...bonds, [who]: Math.min(stages[2], bonds[who] + delta) },
    });
  }
  return charge === energy ? save : update(save, { charge: energy });
}

export function accompany(save: GameSave, id: FriendId | null) {
  if (save.rpg.battle || (id && (save.scouts.active?.friend === id || !recruitable(save, id)))) return save;
  return update(save, { companion: id });
}

export function equip(save: GameSave, slot: Slot, id: UniverseId | null) {
  if (save.rpg.battle || (id && !save.rpg.victories.includes(id))) return save;
  return update(save, { [slot]: id });
}

export function stats(rpg: RpgState, kit = rpg.battle?.kit) {
  const weapon = rpg.weapon && guardians[rpg.weapon];
  const armor = rpg.armor && guardians[rpg.armor];
  return {
    life: 36 + (armor?.vitality ?? 0) + (kit?.life ?? 0),
    defense: (armor?.defense ?? 0) + (kit?.defense ?? 0),
    strike: 8 + (weapon?.power ?? 0) + (kit?.strike ?? 0),
    burst: 20 + (weapon?.burst ?? 0) + (kit?.burst ?? 0),
  };
}

export function assist(friend: FriendId, rank: number, kit?: Benefits) {
  const spell = {
    mousse: { heal: 12 + rank * 5, hit: 0, focus: 1 },
    lume: { heal: 5 + rank * 3, hit: 10 + rank * 4, focus: 0 },
    pico: { heal: 0, hit: 4 + rank * 4, focus: 2 },
    nova: { heal: 0, hit: 17 + rank * 5, focus: 0 },
  }[friend];
  return { ...spell, hit: spell.hit + (kit?.assistHit ?? 0), heal: spell.heal + (kit?.assistHeal ?? 0) };
}

export function startBattle(save: GameSave, id: UniverseId): GameSave {
  if (save.rpg.battle || save.rpg.charge < COST || !canChallenge(save, id)) return save;
  const friend = activeCompanion(save);
  const rank = friend ? rankOf(save.rpg.bonds[friend]) : 0;
  const battle: Battle = {
    id,
    actions: [],
    friend,
    rank,
    kit: benefits(save.workshop),
    rematch: save.rpg.victories.includes(id),
  };
  return update(save, { charge: save.rpg.charge - COST, battle });
}

export function leaveBattle(save: GameSave) {
  return save.rpg.battle ? update(save, { battle: null }) : save;
}
type Duel = {
  hp: number;
  boss: number;
  focus: number;
  turn: number;
  used: boolean;
  drank: boolean;
  dealt: number;
  taken: number;
  healed: number;
  drained: number;
};

export function intent(battle: Battle, duel: Duel) {
  const guardian = guardians[battle.id];
  const kind = guardian.cycle[duel.turn % guardian.cycle.length];
  const rage = duel.boss <= guardian.life / 2;
  const damage = 6 + Math.floor(UNIVERSE_BY_ID[battle.id].order / 2) + (rage ? 3 : 0);
  const move = {
    swipe: { name: "Griffe", hit: damage, hint: "La garde bloque le coup." },
    smash: { name: "Fracas", hit: damage + 10, hint: "Parez ou interrompez ce choc." },
    exposed: { name: "Brèche", hit: 0, hint: "Frappes et déferlantes doublées." },
    wall: { name: "Mur", hit: 4, hint: "La frappe rebondit sans effet." },
    drain: { name: "Drain", hit: damage, hint: "Il récupère les PV perdus par le héros." },
    pierce: { name: "Percée", hit: damage + 2, hint: "Traverse la garde. Interrompez le coup." },
    frost: { name: "Gel", hit: damage, hint: "Sans garde, vous perdez votre concentration." },
  }[kind];
  return { ...move, kind, rage };
}

function resolve(rpg: RpgState, battle: Battle, duel: Duel, action: Action): Duel | null {
  const { friend, rank } = battle;
  const hero = stats(rpg, battle.kit);
  const guardian = guardians[battle.id];
  if (duel.boss === 0 || duel.hp === 0 || duel.turn >= MAX_TURNS) return null;
  if (action === "burst" && duel.focus < 2) return null;
  if (action === "assist" && (!friend || duel.used)) return null;
  const potion = action === "tonic" || action === "clarity";
  if (
    potion &&
    (duel.drank || !battle.kit || (action === "tonic" ? duel.hp === hero.life : duel.focus === 3))
  )
    return null;
  const move = intent(battle, duel);
  const spell = action === "assist" && friend ? assist(friend, rank, battle.kit) : null;
  const power =
    action === "strike" ? (move.kind === "wall" ? 0 : hero.strike) : action === "burst" ? hero.burst : 0;
  const dealt = Math.min(
    duel.boss,
    (move.kind === "exposed" && power ? 2 * power + (battle.kit?.breach ?? 0) : power) + (spell?.hit ?? 0),
  );
  const blocked = potion || action === "burst" || !!spell || (action === "guard" && move.kind !== "pierce");
  const taken = blocked || dealt === duel.boss ? 0 : Math.min(duel.hp, Math.max(0, move.hit - hero.defense));
  const drained = move.kind === "drain" ? Math.min(taken, guardian.life - duel.boss + dealt) : 0;
  const healed = Math.min(
    hero.life - duel.hp,
    action === "tonic"
      ? 16
      : action === "guard" && blocked
        ? (battle.kit?.guardHeal ?? 0)
        : (spell?.heal ?? 0),
  );
  const focus =
    action === "clarity"
      ? 3
      : move.kind === "frost" && taken
        ? 0
        : Math.min(
            3,
            duel.focus +
              (action === "burst"
                ? -2
                : action === "tonic"
                  ? 0
                  : action === "guard"
                    ? (battle.kit?.guardFocus ?? 1)
                    : (spell?.focus ?? 1)),
          );
  return {
    hp: duel.hp - taken + healed,
    boss: duel.boss - dealt + drained,
    turn: duel.turn + 1,
    focus,
    used: duel.used || !!spell,
    drank: duel.drank || potion,
    dealt,
    taken,
    healed,
    drained,
  };
}

function replay(rpg: RpgState, battle: Battle) {
  let duel: Duel | null = {
    hp: stats(rpg, battle.kit).life,
    boss: guardians[battle.id].life,
    turn: 0,
    focus: battle.kit?.initial ?? 0,
    used: false,
    drank: false,
    dealt: 0,
    taken: 0,
    healed: 0,
    drained: 0,
  };
  for (const action of battle.actions) {
    if (!duel) return null;
    duel = resolve(rpg, battle, duel, action);
  }
  return duel;
}

export function duelOf(rpg: RpgState) {
  return rpg.battle ? replay(rpg, rpg.battle) : null;
}

export function lost(duel: Duel) {
  return duel.hp === 0 || (duel.turn === MAX_TURNS && duel.boss > 0);
}

export function retry(save: GameSave) {
  const battle = save.rpg.battle;
  const duel = duelOf(save.rpg);
  return battle && duel && lost(duel) ? update(save, { battle: { ...battle, actions: [] } }) : save;
}

export function takeTurn(save: GameSave, action: Action): GameSave {
  const { rpg } = save;
  const { battle } = rpg;
  const duel = duelOf(rpg);
  if (!battle || !duel) return save;
  const potion = action === "tonic" || action === "clarity";
  if (potion && !save.workshop.inventory[action]) return save;
  const next = resolve(rpg, battle, duel, action);
  if (!next) return save;
  const result = update(potion ? drink(save, action) : save, {
    battle: { ...battle, actions: [...battle.actions, action] },
  });
  if (next.boss || rpg.victories.includes(battle.id)) return result;
  result.rpg.victories = [...rpg.victories, battle.id];
  result.leaves = Math.min(Number.MAX_SAFE_INTEGER, result.leaves + PRIZE.leaves);
  result.sparks = Math.min(Number.MAX_SAFE_INTEGER, result.sparks + PRIZE.sparks);
  return result;
}

function counter(value: unknown, cap: number) {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 ? Math.min(cap, value) : 0;
}
export function normalizeRpg(value: unknown, save: GameSave): RpgState {
  const fresh = createRpg();
  const cap = Math.min(RESERVE, save.totalSteps);
  if (!value || typeof value !== "object") return { ...fresh, charge: cap };
  const raw = value as Partial<RpgState>;
  const victories = Array.isArray(raw.victories)
    ? [...new Set(raw.victories.filter((id) => UNIVERSES.some((w) => w.id === id) && canChallenge(save, id)))]
    : [];
  const state = { ...fresh, victories, charge: counter(raw.charge, cap) };
  if (
    raw.companion === null ||
    (raw.companion &&
      raw.companion !== "auto" &&
      allies.includes(raw.companion) &&
      recruitable(save, raw.companion))
  )
    state.companion = raw.companion;
  for (const id of allies) {
    if (recruitable(save, id))
      state.bonds[id] = counter(raw.bonds?.[id], Math.min(stages[2], save.totalSteps));
  }
  for (const slot of slots) {
    const id = raw[slot];
    if (id && victories.includes(id)) state[slot] = id;
  }
  const b = raw.battle;
  if (!b || !UNIVERSES.some((w) => w.id === b.id) || !canChallenge(save, b.id)) return state;
  if (!(b.friend === null || (allies.includes(b.friend) && recruitable(save, b.friend)))) return state;
  if (!Number.isInteger(b.rank) || b.rank < 0 || b.rank > (b.friend ? rankOf(state.bonds[b.friend]) : 0))
    return state;
  if (
    !Array.isArray(b.actions) ||
    b.actions.length > MAX_TURNS ||
    !b.actions.every((a) => ["strike", "guard", "burst", "assist", "tonic", "clarity"].includes(a)) ||
    (b.actions.some((a) => a === "tonic" || a === "clarity") && !save.workshop.consumed)
  )
    return state;
  const kit = validBenefits(save.workshop, b.kit);
  if (b.kit !== undefined && !kit) return state;
  const battle = {
    ...(kit ? { kit } : {}),
    id: b.id,
    friend: b.friend,
    rank: b.rank,
    actions: b.actions,
    rematch: b.rematch === true,
  };
  const duel = replay(state, battle);
  if (duel && (battle.rematch || duel.boss === 0) === victories.includes(b.id)) state.battle = battle;
  return state;
}
