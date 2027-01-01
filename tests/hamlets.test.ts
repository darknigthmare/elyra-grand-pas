import test from "node:test";
import assert from "node:assert/strict";
import { addStepsToSave, createDefaultSave, refreshDay, selectUniverse } from "../app/gameEngine";
import { UNIVERSES } from "../app/gameData";
import { deliver, errand, favorReward, normalizeHamlets } from "../app/hamlets";
import { parseGame } from "../app/saveGame";

test("village deliveries require the right unlocked route, date, sender and recipient", () => {
  const initial = createDefaultSave("2026-12-31");
  assert.equal(deliver(initial, 1, errand(initial, 1).sender), initial);
  assert.equal(deliver(initial, 12, 0), initial);
  let s = addStepsToSave(initial, 26000, "demo");
  for (const [i, world] of UNIVERSES.entries()) {
    const { sender, goal } = errand(s, i);
    assert.equal(deliver(s, i, 1 - sender), s);
    const started = deliver(s, i, sender);
    assert.equal(deliver(started, i, sender), started);
    s = addStepsToSave(selectUniverse(started, UNIVERSES[(i + 1) % 7].id), goal, "demo");
    s = addStepsToSave(selectUniverse(s, world.id), goal, "motion", "2026-12-30");
    assert.equal(errand(s, i).progress, 0);
    s = addStepsToSave(s, goal - 1, "demo");
    assert.equal(deliver(s, i, 1 - sender), s);
    s = addStepsToSave(s, 1, "motion");
    assert.ok(errand(s, i).ready);
    assert.equal(deliver(s, i, sender), s);
    const after = deliver(s, i, 1 - sender);
    assert.equal(after.leaves, s.leaves + favorReward.leaves);
    assert.equal(after.sparks, s.sparks + favorReward.sparks);
    assert.equal(after.totalSteps, s.totalSteps);
    assert.ok(errand(after, i).done);
    assert.equal(deliver(after, i, 1 - sender), after);
    assert.equal(deliver(after, i, sender), after);
    s = after;
  }
  assert.equal(s.hamlets.villages.filter((v) => v.delivered).length, 7);
});
test("midnight refreshes contacts and errands but preserves the three village upgrades", () => {
  let s = createDefaultSave("2026-12-31");
  const old = errand(s, 0);
  s = deliver(s, 0, old.sender);
  s = refreshDay(s, "2027-01-01");
  assert.equal(errand(s, 0).carrying, false);
  assert.equal(errand(s, 0).sender, 1 - old.sender);
  const distances = new Set<number>();
  for (let day = 1; day <= 5; day++) {
    s = refreshDay(s, "2027-01-0" + day);
    const { sender, goal } = errand(s, 0);
    distances.add(goal);
    s = deliver(addStepsToSave(deliver(s, 0, sender), goal), 0, 1 - sender);
    assert.equal(s.hamlets.villages[0].favors, Math.min(day, 3));
  }
  assert.deepEqual([...distances].sort(), [100, 150, 200]);
});
test("old V2 saves, pending and completed deliveries round-trip, bad ledgers are rejected", () => {
  const start = createDefaultSave();
  const roundTrip = (s: unknown) => parseGame(JSON.stringify(s));
  assert.deepEqual(
    roundTrip({ ...start, hamlets: undefined }).hamlets,
    normalizeHamlets(undefined, start.dateKey),
  );
  const { sender, goal } = errand(start, 0);
  const accepted = deliver(addStepsToSave(start, 27, "demo"), 0, sender);
  const pending = roundTrip(addStepsToSave(accepted, 1, "motion"));
  assert.equal(errand(pending, 0).progress, 1);
  const done = roundTrip(deliver(addStepsToSave(pending, goal, "motion"), 0, 1 - sender));
  assert.ok(errand(done, 0).done);
  assert.equal(deliver(done, 0, 1 - sender), done);
  const invalid = createDefaultSave();
  invalid.hamlets.villages[0].started = Number.MAX_SAFE_INTEGER;
  assert.throws(() => roundTrip(invalid));
  invalid.hamlets.villages[0].started = null;
  invalid.hamlets.villages[6].favors = 3;
  assert.throws(() => roundTrip(invalid));
  done.hamlets.villages[0].favors = 4;
  assert.throws(() => roundTrip(done));
});
