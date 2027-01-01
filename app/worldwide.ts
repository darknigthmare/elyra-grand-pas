// The same UTC calendar and story thresholds run in the browser and the API.
export const worldLimit = 100_000;
export type Tally = { motion: number; demo: number };
export type WorldView = Tally & { month: string; revision: number; participants: number };
export type WorldSeat = Tally & {
  member: string;
  discovery: boolean;
  leaving: boolean;
  view: WorldView;
  received: number;
  updated: number;
};
export function worldMonth(now = Date.now()) {
  return new Date(now).toISOString().slice(0, 7);
}
export function total(tally: Tally) {
  return tally.motion + tally.demo;
}
export function countWorld(seat: WorldSeat, motion: number, demo: number, month = worldMonth()) {
  if (
    seat.leaving ||
    seat.view.month !== month ||
    !Number.isSafeInteger(motion) ||
    !Number.isSafeInteger(demo) ||
    motion < 0 ||
    demo < 0
  )
    return seat;
  const walked = Math.min(motion, worldLimit - total(seat));
  const simulated = seat.discovery ? Math.min(demo, worldLimit - total(seat) - walked) : 0;
  return walked || simulated ? { ...seat, motion: seat.motion + walked, demo: seat.demo + simulated } : seat;
}

const tales = [
  {
    title: "Les feux du Grand Arbre",
    world: 0,
    goal: 2_000_000,
    mission:
      "Dans les racines, Lume a trouvé quatre lanternes froides. Allumons-les ensemble pour guider les voyageurs perdus.",
    chapters: [
      ["Une braise", "La première lueur réveillée par vos pas éclaire une minuscule empreinte."],
      ["La barque", "Sur l’eau, Milo aperçoit d’autres marques. Il met sa barque à flot."],
      ["Les éclaireurs", "Les lucioles remontent le courant. Sous les branches, une famille attend."],
      ["Le retour", "La couronne du Grand Arbre s’embrase de lumière. Lume ramène les enfants à la maison."],
    ],
  },
  {
    title: "Le dernier tram du ciel",
    world: 2,
    goal: 3_000_000,
    mission:
      "Nyx capte un appel sur une ancienne ligne aérienne. Rétablissons quatre relais pour faire revenir le tram.",
    chapters: [
      ["Le signal", "Pixel retrouve l’indicatif d’une gare que la ville croyait disparue."],
      ["La passerelle", "Les enseignes se rallument. Un chemin de néon franchit les tours."],
      ["Le quai", "Une silhouette lève une lanterne. La rame traverse l’orage en silence."],
      [
        "La ville réunie",
        "Les portes s’ouvrent. Deux quartiers séparés depuis des siècles se retrouvent enfin.",
      ],
    ],
  },
  {
    title: "Les ailes de l’aube",
    world: 6,
    goal: 5_000_000,
    mission:
      "Quatre courants d’air reliaient les îles d’Ætheria. Rendons leur souffle aux voiles des passeurs.",
    chapters: [
      ["Le souffle", "Un ruban accroché à la Porte de l’Aube recommence à flotter."],
      ["Le grand large", "Au loin, une coque perce la mer de nuages. Sa proue porte une étoile."],
      ["La traversée", "Les voiles se déploient. Des centaines de lettres quittent enfin le port."],
      [
        "Le premier courrier",
        "Au refuge, une enfant ouvre un pli de son grand-père. La route du ciel est rouverte.",
      ],
    ],
  },
] as const;
export function worldCampaign(month: string) {
  const start = new Date(month + "-01T00:00:00Z");
  const tale = tales[start.getUTCMonth() % tales.length];
  const end = Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1);
  const chapters = tale.chapters.map(([title, text], i) => ({
    title,
    text,
    at: tale.goal * [0.1, 0.25, 0.5, 1][i],
  }));
  return { ...tale, chapters, end };
}
