import type { GameSave } from "./gameEngine";

export type CloudSnapshot = { revision: number; updated: number; save: GameSave };
export type TeamView = {
  goal: number;
  discovery: boolean;
  leader: boolean;
  members: { name: string; mine: boolean; motion: number; demo: number }[];
};
export const goals = [2000, 10000, 32000, 100000];
export function tally(team: TeamView) {
  return team.members.reduce((n, m) => n + m.motion + (team.discovery ? m.demo : 0), 0);
}
// Preserve the original seven-day sharing consent. Longer activity history
// belongs to this device and its explicit JSON export.
export function cloudWeek(save: GameSave): GameSave {
  const start = new Date(save.dateKey);
  start.setUTCDate(start.getUTCDate() - 6);
  const first = start.toISOString().slice(0, 10);
  const recent = ([day]: [string, unknown]) => day >= first && day <= save.dateKey;
  return {
    ...save,
    health: Object.fromEntries(Object.entries(save.health).filter(recent)),
    activity: {
      goal: save.activity.goal,
      days: Object.fromEntries(Object.entries(save.activity.days).filter(recent)),
    },
  };
}
