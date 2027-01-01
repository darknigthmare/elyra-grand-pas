import test from "node:test";
import assert from "node:assert/strict";
import { addStepsToSave, createDefaultSave, refreshDay, normalizeSave } from "../app/gameEngine";
import { activityDay, activitySummary, setDailyGoal, monthGrid } from "../app/activity";
import { cloudWeek } from "../app/onlineModel";
import { signal } from "../app/haptics";
import { parseGame } from "../app/saveGame";

test("calendar keeps yesterday’s goal and merges a late reading without touching today", () => {
  const today = "2024-03-01",
    yesterday = "2024-02-29";
  let s = setDailyGoal(createDefaultSave(yesterday), 300);
  s = addStepsToSave(s, 140, "demo");
  s = refreshDay(s, today);
  s = setDailyGoal(s, 2300);
  s = addStepsToSave(s, 90, "motion");
  s = addStepsToSave(s, 210, "motion", yesterday);
  assert.deepEqual(activityDay(s, today), [90, 90, 0, 2300]);
  assert.deepEqual(activityDay(s, yesterday), [350, 210, 140, 300]);
  assert.equal(monthGrid(today, -1).dates.length, 29);
  assert.equal(monthGrid(today, -1).blank, 3);
  assert.deepEqual(activitySummary(s, monthGrid(today, -1).dates), {
    total: 350,
    motion: 210,
    demo: 140,
    count: 1,
    record: 350,
    done: 1,
  });
  assert.deepEqual(normalizeSave(s, today), s);
  assert.equal(setDailyGoal(s, 1), s);
  assert.equal(setDailyGoal(s, 50100), s);
  assert.equal(setDailyGoal(s, 120.4), s);
  assert.throws(() => parseGame(JSON.stringify({ ...s, activity: { goal: 0, days: {} } })));
});
test("earlier saves recover available health history without inventing steps", () => {
  const original = createDefaultSave("2025-03-18");
  const old = {
    ...original,
    activity: undefined,
    health: { "2025-03-17": 127 },
    motionStepsTotal: 127,
    totalSteps: 127,
  };
  const migrated = normalizeSave(old, original.dateKey);
  assert.deepEqual(activityDay(migrated, "2025-03-17"), [127, 127, 0, 5000]);
  assert.equal(activityDay(migrated, "2025-03-16"), undefined);
  assert.equal(migrated.stepsToday, 0);
});
test("400 days fit the server request cap, including simulation, real walking and goals", () => {
  const date = new Date("2024-06-01");
  let s = createDefaultSave("2024-06-01");
  for (let i = 0; i < 420; i++) {
    s = addStepsToSave(addStepsToSave(s, 14000, "demo"), 16000, "motion");
    date.setUTCDate(date.getUTCDate() + 1);
    s = refreshDay(s, date.toISOString().slice(0, 10));
  }
  assert.equal(Object.keys(s.activity.days).length, 399);
  assert.ok(Buffer.byteLength(JSON.stringify(s)) < 60000);
  assert.deepEqual(normalizeSave(s, s.dateKey), s);
});
test("one vibration per action, with stronger milestones preferred", () => {
  const a = setDailyGoal(createDefaultSave(), 100);
  const b = addStepsToSave(a, 89, "demo");
  const c = addStepsToSave(b, 1, "motion");
  assert.equal(signal(a, b), undefined);
  assert.equal(signal(b, c), "discovery");
  assert.equal(signal(c, addStepsToSave(c, 10, "motion")), "gate");
  assert.equal(signal(a, addStepsToSave(a, 2000, "demo")), "gate");
  assert.equal(signal(a, setDailyGoal(a, 5000)), undefined);
});
test("rolling the clock backwards preserves the two dates and refuses impossible totals", () => {
  let s = setDailyGoal(createDefaultSave("2026-12-30"), 210);
  s = addStepsToSave(s, 250, "motion");
  s = setDailyGoal(refreshDay(s, "2026-12-31"), 560);
  s = addStepsToSave(s, 100, "demo");
  s = refreshDay(s, "2026-12-30");
  assert.deepEqual(normalizeSave(s, s.dateKey), s);
  assert.deepEqual(activityDay(s, s.dateKey), [250, 250, 0, 210]);
  s = refreshDay(s, "2026-12-31");
  assert.deepEqual(activityDay(s, s.dateKey), [100, 0, 100, 560]);
  assert.equal(s.totalSteps, 350);
  assert.throws(() =>
    parseGame(JSON.stringify({ ...s, activity: { goal: 560, days: { "2026-12-30": [900, 900, 0, 210] } } })),
  );
});
test("cloud transfers only the last seven civil days and leaves the full JSON export intact", () => {
  const a = createDefaultSave("2026-03-30");
  const s = addStepsToSave(
    addStepsToSave(addStepsToSave(a, 480, "motion", "2026-03-02"), 240, "motion", "2026-03-24"),
    200,
    "demo",
  );
  const copy = cloudWeek(s);
  assert.deepEqual(Object.keys(copy.health), ["2026-03-24"]);
  assert.deepEqual(Object.keys(copy.activity.days), ["2026-03-24"]);
  assert.equal(copy.stepsToday, 200);
  assert.equal(copy.totalSteps, 920);
  assert.deepEqual(normalizeSave(copy, copy.dateKey), copy);
  assert.deepEqual(cloudWeek(copy), copy);
  assert.equal(s.activity.days["2026-03-02"][0], 480);
});
