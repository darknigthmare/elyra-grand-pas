import test from "node:test";
import assert from "node:assert/strict";
import { UNIVERSES } from "../app/gameData";
import {
  createDefaultSave,
  addStepsToSave,
  selectUniverse,
  normalizeSave,
  resolveEncounter,
  localDateKey,
  finishJourney,
  type GameSave,
} from "../app/gameEngine";
import { recordAnimal, incident, pendingEvents, resolveIncident } from "../app/wilds";
import { normalizeDisplay, collection, exhibit } from "../app/museum";
import { parseGame } from "../app/saveGame";
import { visitSea, stage, choosePassage, lightBeacon, restoredCount } from "../app/oreane";
import { startEcho } from "../app/echo";
import { signal } from "../app/haptics";
import { playSolo } from "../app/titans";

function revive() {
  let s = createDefaultSave();
  for (const [w, u] of UNIVERSES.entries()) {
    s = selectUniverse(s, u.id);
    s = addStepsToSave(s, u.routeGoal, "demo");
    for (let i = 0; i < 3; i++) s = recordAnimal(s, w, i);
    for (const e of u.encounters) s = resolveEncounter(s, e.id, e.choices[0]);
    while (pendingEvents(s.wilds.regions[w])) s = resolveIncident(s, w, incident(s, w).serial, true);
  }
  assert.equal(restoredCount(s), 7);
  return s;
}
const load = (save: GameSave) => parseGame(JSON.stringify(save));
test("only seven sanctuaries open the eighth route, including after reload", () => {
  const fresh = createDefaultSave();
  assert.equal(visitSea(fresh, true), fresh);
  const start = revive();
  const s = visitSea(start, true);
  assert.deepEqual(load(s), s);
  const broken = structuredClone(s);
  broken.wilds.regions[0].helped = 0;
  assert.throws(() => load(broken));
  assert.deepEqual(normalizeSave(broken, localDateKey()).oreane, fresh.oreane);
  assert.equal(choosePassage(s, 0, 1), s);
  assert.equal(lightBeacon(s, [0, 1, 2]), s);
  const next = visitSea(addStepsToSave(s, 290, "motion"), false);
  assert.equal(addStepsToSave(next, 320, "motion").oreane.steps, 290);
  const echo = startEcho(finishJourney(s, "home"));
  assert.equal(echo.oreane.active, false);
  assert.equal(visitSea(echo, true).echo.active, false);
});
test("all eight routes can be finished, a wrong chord is free and the reward is unique", () => {
  const entry = visitSea(revive(), true);
  for (let mask = 0; mask < 8; mask++) {
    let s = entry;
    for (let i = 0; i < 3; i++) {
      const k = (mask >> i) & 1;
      s = addStepsToSave(s, stage(s.oreane).remaining, "demo");
      s = choosePassage(s, i, k);
      assert.equal(choosePassage(s, i, k), s);
      assert.deepEqual(load(s), s);
    }
    s = addStepsToSave(s, stage(s.oreane).remaining, "demo");
    assert.equal(s.oreane.steps, 2800 + 200 * s.oreane.choices.reduce((a, b) => a + b, 0));
    assert.equal(s.totalSteps - entry.totalSteps, s.oreane.steps);
    const chord = mask & 1 ? (mask & 2 ? [2, 1, 0] : [1, 2, 0]) : mask & 2 ? [0, 2, 1] : [0, 1, 2];
    assert.equal(lightBeacon(s, [...chord].reverse()), s);
    const end = lightBeacon(s, chord);
    assert.equal(signal(s, end), "gate");
    assert.deepEqual(load(end), end);
    assert.equal(end.leaves - s.leaves, 120);
    assert.equal(end.sparks - s.sparks, 12);
    assert.equal(lightBeacon(end, chord), end);
  }
});
test("a health import keeps the excess steps for later choices", () => {
  let s = addStepsToSave(visitSea(revive(), true), 4600, "motion");
  for (let i = 0; i < 3; i++) s = choosePassage(s, i, 1);
  assert.equal(s.oreane.steps, 4600);
  const solved = lightBeacon(s, [2, 1, 0]);
  assert.equal(load(solved).oreane.solved, true);
});
test("museum shows earned pieces, replaces one slot, validates past souvenirs and locks", () => {
  let s = revive();
  for (const move of ["B", "A", "C", "C"] as const) s = playSolo(s, move);
  const pieces = collection(s);
  assert.equal(pieces.length, 83);
  assert.equal(new Set(pieces.map((p) => p.id)).size, pieces.length);
  assert.equal(exhibit(s, "beacon"), s);
  for (const id of ["ticket", "memory-lume", "titan-0"]) s = exhibit(s, id);
  assert.equal(exhibit(s, "trace-0"), s);
  s = exhibit(s, "trace-0", 0);
  assert.deepEqual(load(s).showcases, ["trace-0", "memory-lume", "titan-0"]);
  assert.deepEqual(normalizeDisplay(["ticket", "ticket", "beacon"], s), ["ticket"]);
  assert.throws(() => load({ ...s, showcases: ["beacon"] }));
  assert.deepEqual(exhibit(s, "memory-lume").showcases, ["trace-0", "titan-0"]);
});
