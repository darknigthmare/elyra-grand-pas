import test from "node:test";
import assert from "node:assert/strict";
import {
  addStepsToSave,
  createDefaultSave,
  encounterById,
  refreshDay,
  resolveEncounter,
  selectUniverse,
  type GameSave,
} from "../app/gameEngine";
import { parseGame } from "../app/saveGame";
import { accompany, activeCompanion, allies, startBattle } from "../app/rpg";
import {
  scoutProgress,
  scoutReady,
  scoutGoals,
  scoutSouvenirs,
  dispatchScout,
  welcomeScout,
  scoutReport,
  createScouts,
  trails,
} from "../app/scouts";
import { collection, exhibit } from "../app/museum";
import { ride } from "../app/forge";

const roundTrip = (save: GameSave) => parseGame(JSON.stringify(save));
const walk = (save: GameSave, delta: number) => addStepsToSave(save, delta, "motion");

test("one independent mission, no retroactive or duplicate loot and an optional return to the party", () => {
  const base = accompany(walk(createDefaultSave(), 900), "mousse");
  const start = dispatchScout(ride(base, "fern"), "mousse", 0);
  assert.equal(activeCompanion(start), null);
  assert.equal(accompany(start, "mousse"), start);
  assert.equal(scoutProgress(start), 0);
  assert.equal(dispatchScout(start, "mousse", 1), start);
  const nearly = roundTrip(walk(start, 179));
  assert.equal(scoutReady(nearly), false);
  assert.equal(welcomeScout(nearly), nearly);
  assert.equal(nearly.rpg.bonds.mousse, base.rpg.bonds.mousse);
  const ready = roundTrip(addStepsToSave(nearly, 1, "demo"));
  assert.equal(scoutReady(ready), true);
  assert.equal(ready.workshop.bond.fern, 180);
  assert.equal(welcomeScout(ready, true), ready);
  const home = roundTrip(welcomeScout(ready));
  assert.equal(activeCompanion(home), "mousse");
  assert.equal(home.leaves, base.leaves + 5);
  assert.equal(home.sparks, base.sparks + 1);
  assert.equal(home.totalSteps, 1080);
  assert.equal(welcomeScout(home), home);
  assert.equal(scoutReport(home, "mousse", 0).count, 1);
  const display = exhibit(home, "scout-mousse-0");
  assert.deepEqual(roundTrip(display).showcases, ["scout-mousse-0"]);
  const second = roundTrip(welcomeScout(walk(dispatchScout(display, "mousse", 0), 1000)));
  assert.equal(second.leaves, home.leaves + 1);
  assert.equal(second.sparks, home.sparks);
  assert.equal(scoutReport(second, "mousse", 0).count, 2);
  assert.equal(scoutSouvenirs(second).filter((x) => x.found).length, 1);
  assert.equal(scoutProgress(dispatchScout(second, "mousse", 0)), 0);
});

test("cancel, midnight, world switches and a guardian battle preserve correct party and steps", () => {
  const base = accompany(walk(createDefaultSave(), 6500), "mousse");
  const start = dispatchScout(base, "mousse", 2);
  const halfway = addStepsToSave(selectUniverse(start, "neo-arcadia"), 605, "demo");
  const tomorrow = refreshDay(halfway, "2035-09-11");
  assert.equal(scoutProgress(tomorrow), 605);
  const returned = welcomeScout(tomorrow, true);
  assert.equal(returned.totalSteps, 7105);
  assert.equal(returned.leaves, base.leaves);
  assert.equal(activeCompanion(returned), "mousse");
  assert.deepEqual(returned.scouts, createScouts());
  const other = accompany(halfway, "pico");
  const duel = roundTrip(startBattle(other, "vallee-elyra"));
  assert.equal(duel.rpg.battle?.friend, "pico");
  const home = roundTrip(welcomeScout(walk(duel, 500)));
  assert.equal(activeCompanion(home), "pico");
  assert.deepEqual(home.rpg.battle, duel.rpg.battle);
  assert.equal(dispatchScout(home, "mousse", 0), home);
});

test("all twelve discoveries are accessible with either answer to Lume, including a return by boat", () => {
  for (const [choice, answer] of encounterById("lume")!.choices.entries()) {
    let s = walk(createDefaultSave(), 26000);
    assert.equal(dispatchScout(s, "lume", 0), s);
    s = resolveEncounter(s, "lume", answer);
    for (const friend of allies) {
      for (const [route, goal] of scoutGoals.entries()) {
        const trip = roundTrip(dispatchScout(s, friend, route));
        assert.equal(trip.scouts.active?.friend, friend);
        s = roundTrip(welcomeScout(walk(trip, goal)));
        assert.equal(scoutReport(s, friend, route).count, 1);
        assert.ok(collection(s).find((x) => x.name === trails[friend][route].name)?.found);
        assert.equal(activeCompanion(s), choice ? null : "lume");
      }
    }
    assert.equal(s.totalSteps, 26000 + 4 * (180 + 520 + 1080));
    assert.equal(
      new Set(
        scoutSouvenirs(s)
          .filter((x) => x.found)
          .map((x) => x.name),
      ).size,
      12,
    );
  }
});

test("earlier saves start with no reports, invalid routes, unearned trophies and contradictory teams rejected", () => {
  const s = walk(createDefaultSave(), 600);
  assert.deepEqual(parseGame(JSON.stringify({ ...s, scouts: undefined })).scouts, createScouts());
  assert.equal(dispatchScout(s, "mousse", 2), s);
  assert.equal(dispatchScout(s, "pico", 0), s);
  assert.equal(dispatchScout(s, "mousse", -1), s);
  const trip = dispatchScout(s, "mousse", 0);
  const forged = [
    { ...trip.scouts, active: { ...trip.scouts.active, started: 601 } },
    { ...trip.scouts, active: { ...trip.scouts.active, friend: "nova" } },
    { ...trip.scouts, active: { ...trip.scouts.active, route: 9 } },
    { ...trip.scouts, reports: [4, ...trip.scouts.reports.slice(1)] },
    { ...trip.scouts, reports: [1, 1, ...trip.scouts.reports.slice(2)] },
    { ...trip.scouts, reports: [1, 0, 1, ...trip.scouts.reports.slice(3)] },
  ];
  for (const scouts of forged) assert.throws(() => parseGame(JSON.stringify({ ...trip, scouts })));
  assert.throws(() => roundTrip({ ...trip, rpg: { ...trip.rpg, companion: "mousse" } }));
});
