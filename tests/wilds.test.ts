import test from "node:test";
import assert from "node:assert/strict";
import {
  createDefaultSave,
  addStepsToSave,
  selectUniverse,
  refreshDay,
  resolveEncounter,
} from "../app/gameEngine";
import { accompany } from "../app/rpg";
import { parseGame } from "../app/saveGame";
import { UNIVERSES } from "../app/gameData";
import {
  available,
  companionAdvice,
  eventClock,
  habitat,
  incident,
  life,
  pendingEvents,
  recordAnimal,
  resolveIncident,
  sighting,
  sightings,
  speciesCount,
} from "../app/wilds";
import { approachZoom } from "../app/routeCamera";

test("the lens eases towards the encounter and has a static fallback", () => {
  assert.equal(approachZoom(Infinity, true), 1);
  assert.equal(approachZoom(0, false), 1);
  assert.equal(approachZoom(0, true), 1.115);
  assert.equal(approachZoom(190, true), 1);
  for (let i = 120; i > 0; i--) assert.ok(approachZoom(i, true) < approachZoom(i - 1, true));
});
test("variable gaps stay within 500–1500 steps over many starts, with no discarded crossings", () => {
  const intervals = new Set<number>();
  for (let seed = 10; seed < 160; seed++) {
    const clock = { seed, origin: 712 };
    let pos = clock.origin;
    for (let k = 0; k < 110; k++) {
      const tick = eventClock(clock, pos);
      assert.equal(tick.earned, k);
      intervals.add(tick.remaining);
      assert.ok(tick.remaining >= 500 && tick.remaining <= 1500);
      pos += tick.remaining;
      assert.equal(eventClock(clock, pos - 1).remaining, 1);
    }
  }
  assert.ok(intervals.size > 950);
  const s = createDefaultSave("2027-01-03");
  const batch = addStepsToSave(s, 70000, "motion", "2027-01-02");
  assert.equal(batch.wilds.regions[0].offered, 70);
  assert.equal(batch.stepsToday, 0);
  let parts = s;
  for (let i = 0; i < 100; i++) parts = addStepsToSave(parts, 700, "demo");
  assert.deepEqual(parts.wilds, batch.wilds);
  assert.deepEqual(refreshDay(batch, "2027-01-04").wilds, batch.wilds);
  assert.deepEqual(parseGame(JSON.stringify(batch)).wilds, batch.wilds);
});
test("all habitats keep observations available and evolve independently, even after a bulk walk", () => {
  let s = createDefaultSave();
  assert.equal(recordAnimal(s, 0, 1), s);
  assert.equal(sighting(s, 0), -1);
  const names = new Set<string>();
  for (const [w, world] of UNIVERSES.entries()) {
    s = selectUniverse(s, world.id);
    assert.equal(s.activeUniverseId, world.id);
    let last = 0;
    for (const [i, t] of sightings.entries()) {
      s = addStepsToSave(s, t - 1 - last, "motion");
      assert.equal(recordAnimal(s, w, i), s);
      s = addStepsToSave(s, 1, "motion");
      last = t;
      assert.equal(available(s, w), 0);
    }
    s = addStepsToSave(s, world.routeGoal - last, "demo");
    const n = s.totalSteps;
    for (const i of [1, 0, 2]) {
      names.add(life[w].animals[i][0]);
      s = recordAnimal(s, w, i);
      assert.equal(recordAnimal(s, w, i), s);
    }
    assert.equal(available(s, w), -1);
    assert.equal(speciesCount(s.wilds.regions[w]), 3);
    assert.equal(habitat(s, w).tier, 2);
    const first = incident(s, w);
    s = resolveIncident(s, w, first.serial, true);
    assert.equal(resolveIncident(s, w, first.serial, false), s);
    s = resolveIncident(s, w, incident(s, w).serial, false);
    assert.equal(habitat(s, w).tier, 3);
    assert.equal(s.totalSteps, n);
    assert.equal(s.leaves, 12 + (w + 1) * 6);
    assert.equal(s.sparks, 3 + (w + 1) * 2);
    s = parseGame(JSON.stringify(s));
  }
  assert.equal(names.size, 21);
  assert.equal(s.totalSteps, 32000);
});
test("all 21 incidents are reachable and a stale choice cannot award a second time", () => {
  let s = createDefaultSave();
  const titles = new Set<string>();
  assert.equal(resolveIncident(s, 0, 0, false), s);
  for (const [w, world] of UNIVERSES.entries()) {
    s = addStepsToSave(selectUniverse(s, world.id), 16000, "demo");
    let last = -1;
    for (let n = 0; n < 16; n++) {
      const event = incident(s, w);
      assert.notEqual(event.index, last);
      last = event.index;
      titles.add(event.lines[0]);
      s = resolveIncident(s, w, event.serial, false);
      assert.equal(resolveIncident(s, w, event.serial, true), s);
    }
    assert.equal(pendingEvents(s.wilds.regions[w]), 0);
    assert.ok(habitat(s, w).luminous);
  }
  assert.equal(titles.size, 21);
});
test("four companions notice wildlife, suggest actions and guide towards unfinished trails", () => {
  const w = UNIVERSES[0];
  let s = createDefaultSave();
  assert.equal(companionAdvice(s, 0), null);
  s = accompany(s, "mousse");
  assert.equal(companionAdvice(s, 0)?.mood, "scout");
  s = addStepsToSave(s, 20000, "motion");
  s = resolveEncounter(s, w.encounters[0].id, w.encounters[0].choices[0]);
  const lines = new Set(
    ["mousse", "lume", "nova", "pico"].map(
      (id) => companionAdvice(accompany(s, id as "mousse" | "nova" | "lume" | "pico"), 0)?.text,
    ),
  );
  assert.equal(lines.size, 4);
  assert.equal(companionAdvice(s, 0)?.mood, "spot");
  for (const i of [0, 1, 2]) s = recordAnimal(s, 0, i);
  assert.equal(companionAdvice(s, 0)?.mood, "help");
  for (let n = 0; n < 20; n++) s = resolveIncident(s, 0, n, true);
  const next = companionAdvice(s, 0);
  assert.equal(next?.mood, "home");
  assert.equal(next?.lead?.world, 1);
  assert.equal(next?.lead?.remaining, 90);
});
test("old journeys get retroactive animal sightings, no event backlog, and reject forged rewards", () => {
  const old = addStepsToSave(createDefaultSave(), 32000, "demo");
  const loaded = parseGame(
    JSON.stringify({ ...old, wilds: undefined, hamlets: undefined, wardrobe: undefined }),
  );
  assert.equal(available(loaded, 0), 0);
  assert.equal(loaded.wilds.regions[0].offered, 0);
  assert.equal(addStepsToSave(loaded, 2000, "motion").wilds.regions[0].offered, 2);
  loaded.wilds.regions[0].helped = 1;
  assert.throws(() => parseGame(JSON.stringify(loaded)));
});
