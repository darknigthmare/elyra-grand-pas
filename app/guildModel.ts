export const giants = [
  {
    name: "Aldor, le bois éveillé",
    world: 5,
    hp: 90,
    color: "#86faae",
    end: "Les racines délient le sentier. Sous l’écorce, une chambre pleine de graines attendait le printemps.",
  },
  {
    name: "Ourka, la foudre bleue",
    world: 2,
    hp: 155,
    color: "#83ddff",
    end: "Les néons se rallument. Pour la première fois, la cité entend l’orage au lieu de le craindre.",
  },
  {
    name: "Vesper, la nuit ailée",
    world: 6,
    hp: 235,
    color: "#ffb766",
    end: "Le dernier nuage se déchire. Au loin, un pont d’étoiles relie le refuge aux sept mondes.",
  },
];
export const attacks = { strike: "Frappe", echo: "Écho", pierce: "Percée" };
export type Attack = keyof typeof attacks;
export const upgrades = {
  hall: { title: "Grand foyer", max: 6, base: 6 },
  tower: { title: "Observatoire", max: 3, base: 8 },
};
export type Upgrade = keyof typeof upgrades;
export type Camp = Record<Upgrade, number>;
export type Raid = {
  stage: number;
  turn: number;
  hp: number;
  mark: string | null;
  last: { name: string; attack: Attack; amount: number; combo: boolean } | null;
};
export type GuildView = Camp & {
  invite: string;
  title: string;
  discovery: boolean;
  revision: number;
  steps: number;
  timber: number;
  leader: boolean;
  raid: Raid;
  members: { name: string; mine: boolean; motion: number; demo: number; spent: number; damage: number }[];
};

export const maxSteps = 1_000_000_000;
export const stepsPerCharge = 200;
export function energy(member: { motion: number; demo: number; spent: number }) {
  return Math.floor((member.motion + member.demo) / stepsPerCharge) - member.spent;
}
export function upgradeCost(camp: Camp, kind: Upgrade) {
  return upgrades[kind].base * (1 + camp[kind]);
}
export function giant(stage: number) {
  const spec = giants[stage % giants.length];
  return { ...spec, hp: spec.hp + Math.floor(stage / giants.length) * 45 };
}
export function beginRaid(stage: number): Raid {
  return { stage, turn: 0, hp: giant(stage).hp, mark: null, last: null };
}
export function victories(raid: Raid) {
  return raid.stage + Number(raid.hp === 0);
}
export function armored(raid: Raid) {
  return raid.turn % 3 === 2;
}
export function blow(camp: Camp, raid: Raid, name: string, attack: Attack) {
  const cost = attack === "pierce" ? 2 : 1;
  const combo = !!raid.mark && raid.mark !== name;
  const base = { strike: 18, echo: 10, pierce: 34 }[attack] + camp.hall * 2;
  const hit = armored(raid) && attack !== "pierce" ? Math.floor(base / 2) : base;
  const damage = hit + (combo ? 26 + camp.tower * 6 : 0);
  return { cost, combo, damage };
}
export function hit(camp: Camp, raid: Raid, name: string, attack: Attack): Raid {
  const { damage, combo } = blow(camp, raid, name, attack);
  const amount = Math.min(raid.hp, damage);
  return {
    ...raid,
    turn: raid.turn + 1,
    hp: raid.hp - amount,
    mark: attack === "echo" ? name : combo ? null : raid.mark,
    last: { name, attack, amount, combo },
  };
}
