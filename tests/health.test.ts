import test from "node:test";
import assert from "node:assert/strict";
import { addStepsToSave, createDefaultSave, refreshDay, type GameSave } from "../app/gameEngine";
import { firstImportDay, healthDeltas, normalizeHealth } from "../app/health";
import { normalizeSave } from "../app/gameEngine";

const yesterday = "2026-03-28";
const today = "2026-03-29";
function apply(save: GameSave, raw: unknown, since = yesterday) {
  return healthDeltas(save, raw, since).reduce(
    (next, { day, delta }) => addStepsToSave(next, delta, "motion", day),
    save,
  );
}

test("native totals exclude foreground steps and never subtract demo play or repeat imports", () => {
  let s = addStepsToSave(createDefaultSave(today), 200, "demo");
  s = addStepsToSave(s, 85, "motion");
  s = apply(s, { [today]: 115 });
  assert.equal(s.totalSteps, 315);
  assert.equal(s.motionStepsToday, 115);
  assert.equal(s.demoStepsTotal, 200);
  assert.strictEqual(apply(s, { [today]: 115 }), s);
  assert.strictEqual(apply(s, { [today]: 42 }), s);
  s = addStepsToSave(s, 2, "motion");
  assert.strictEqual(apply(s, { [today]: 117 }), s);
  assert.equal(apply(s, { [today]: 123 }).motionStepsTotal, 123);
  const old = normalizeSave({ ...s, health: undefined }, today);
  assert.equal(apply(old, { [today]: 125 }).motionStepsToday, 125);
});

test("rollover, delayed backfill and save reload preserve day, totals and pending encounters", () => {
  let s = addStepsToSave(createDefaultSave(yesterday), 17, "motion");
  s = refreshDay(s, today);
  const readings = { [today]: 10, [yesterday]: 2060 };
  s = apply(s, readings);
  assert.equal(s.totalSteps, 2070);
  assert.equal(s.stepsToday, 10);
  assert.equal(s.motionStepsTotal, 2070);
  assert.equal(s.worldProgress[s.activeUniverseId].dailySteps, 10);
  assert.deepEqual(s.pendingEncounters, ["lume"]);
  assert.deepEqual(s.health, readings);
  const restored = normalizeSave(JSON.parse(JSON.stringify(s)), today);
  assert.strictEqual(apply(restored, readings), restored);
  assert.equal(apply(s, { [yesterday]: 2080 }).totalSteps, 2090);
});

test("opt-in date and seven local calendar days limit backfill, including DST and leap years", () => {
  const base = createDefaultSave(today);
  const readings = { [yesterday]: 1220, [today]: 15, "2026-03-30": 99 };
  assert.equal(apply(base, readings, today).totalSteps, 15);
  assert.equal(firstImportDay("2026-02-01", today), "2026-03-23");
  assert.equal(firstImportDay("2024-02-01", "2024-03-04"), "2024-02-27");
  const ledger = normalizeHealth(
    Object.fromEntries(Array.from({ length: 10 }, (_, i) => ["2026-03-" + (20 + i), i])),
  );
  assert.equal(Object.keys(ledger).length, 7);
  assert.equal(ledger["2026-03-22"], undefined);
  assert.equal(ledger[today], 9);
});

test("malformed readings are rejected as a unit and malformed saved watermarks discarded", () => {
  const s = createDefaultSave(today);
  for (const sample of [
    null,
    [],
    "",
    "12",
    { [today]: -1 },
    { [today]: 0.3 },
    { [today]: Infinity },
    { [today]: 501000 },
    { "2026-02-29": 100 },
    { [today]: 0, [yesterday]: "100" },
  ]) {
    assert.throws(() => healthDeltas(s, sample, yesterday));
  }
  assert.deepEqual(normalizeHealth({ "2026-02-29": 200, foo: 10, [today]: 63, [yesterday]: -3 }), {
    [today]: 63,
  });
});
