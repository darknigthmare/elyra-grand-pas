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
