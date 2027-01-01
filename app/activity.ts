import type { GameSave } from "./gameEngine";
import { healthDate, type HealthLedger } from "./health";

export const defaultGoal = 5000;
export const minGoal = 100;
export const maxGoal = 50000;
export const validGoal = (n: number) => Number.isSafeInteger(n) && n >= minGoal && n <= maxGoal;
export type Day = [steps: number, motion: number, demo: number, goal: number];
// Today lives in GameSave so the full history is never copied on a normal step.
export type Activity = { goal: number; days: Record<string, Day> };
export function activitySave(raw?: unknown, health: HealthLedger = {}, dateKey = "") {
  const input = raw as Partial<Activity> | undefined;
  const goal = input?.goal !== undefined && validGoal(input.goal) ? input.goal : defaultGoal;
  const days: Activity["days"] = {};
  if (!input) {
    for (const [date, n] of Object.entries(health)) if (date < dateKey && n) days[date] = [n, n, 0, goal];
  }
  for (const [d, row] of Object.entries(input?.days ?? {})
    .filter(([date]) => healthDate(date) && date !== dateKey)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-399)) {
    if (
      Array.isArray(row) &&
      row.length === 4 &&
      row.every((n) => Number.isSafeInteger(n) && n >= 0) &&
      row[1] + row[2] <= row[0] &&
      validGoal(row[3])
    )
      days[d] = row;
  }
  return { goal, days };
}
export function activityDay(s: GameSave, d: string): Day | undefined {
  return d === s.dateKey
    ? [s.stepsToday, s.motionStepsToday, s.demoStepsToday, s.activity.goal]
    : s.activity.days[d];
}
export function archiveDay(s: GameSave, nextDate: string): Activity {
  const { days, goal } = s.activity;
  return activitySave(
    { goal: days[nextDate]?.[3] ?? goal, days: { ...days, [s.dateKey]: activityDay(s, s.dateKey) } },
    {},
    nextDate,
  );
}
export function creditPastDay(s: GameSave, day: string, n: number): Activity {
  const { days, goal } = s.activity;
  const [total, motion, demo, target] = days[day] ?? [0, 0, 0, goal];
  return activitySave(
    { goal, days: { ...days, [day]: [total + n, motion + n, demo, target] } },
    {},
    s.dateKey,
  );
}
export function setDailyGoal(s: GameSave, goal: number): GameSave {
  return validGoal(goal) && s.activity.goal !== goal ? { ...s, activity: { ...s.activity, goal } } : s;
}
export function monthGrid(day: string, offset: number) {
  const first = new Date(day.slice(0, 7) + "-01T00:00:00Z");
  first.setUTCMonth(first.getUTCMonth() + offset);
  const end = new Date(first);
  end.setUTCMonth(end.getUTCMonth() + 1, 0);
  const month = first.toISOString().slice(0, 7);
  const dates = Array.from(
    { length: end.getUTCDate() },
    (_, i) => month + "-" + String(i + 1).padStart(2, "0"),
  );
  return { first, dates, blank: (first.getUTCDay() + 6) % 7 };
}
export function activitySummary(s: GameSave, dates: string[]) {
  let total = 0,
    motion = 0,
    demo = 0,
    count = 0,
    done = 0,
    record = 0;
  for (const d of dates) {
    const row = activityDay(s, d);
    if (!row) continue;
    total += row[0];
    motion += row[1];
    demo += row[2];
    if (row[0]) count++;
    if (row[0] >= row[3]) done++;
    record = Math.max(record, row[0]);
  }
  return { total, motion, demo, count, done, record };
}
