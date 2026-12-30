import test from "node:test";
import assert from "node:assert/strict";
import {
  addStepsToSave,
  createDefaultSave,
  migrateLegacySave,
  normalizeSave,
  refreshDay,
  resolveEncounter,
} from "../app/gameEngine";
import {
  buildings,
  decorate,
  earnSeason,
  harvest,
  harvestValue,
  host,
  period,
  place,
  seasonPrize,
  seasons,
  skyAt,
  villageSave,
} from "../app/expansion";
import { parseGame } from "../app/saveGame";
import { RESERVE } from "../app/rpg";

test("the local light phases change at 05, 08, 18 and 21", () => {
  assert.deepEqual([0, 4, 5, 7, 8, 17, 18, 20, 21, 23].map(skyAt), [
    "night",
    "night",
    "dawn",
    "dawn",
    "day",
    "day",
    "dusk",
    "dusk",
    "night",
    "night",
  ]);
});

test("December through February share a breach, even across a leap year", () => {
  const winter = addStepsToSave(createDefaultSave("2027-12-01"), 750, "demo");
  const leap = refreshDay(winter, "2028-02-29");
  assert.deepEqual(leap.season, winter.season);
  const spring = refreshDay(leap, "2028-03-01");
  assert.equal(spring.season.steps, 0);
  assert.equal(spring.season.period, leap.season.period + 1);
  assert.deepEqual(
    Array.from({ length: 12 }, (_, i) => period("2028-" + String(i + 1).padStart(2, "0") + "-01") % 4),
    [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3, 0],
  );
});

test("all four rune paths require 1,500 seasonal steps and pay once per period", () => {
  let s = createDefaultSave("2026-01-01");
  for (const [i, season] of seasons.entries()) {
    const path = [...season.order];
    s = refreshDay(s, ["2026-01-01", "2026-03-01", "2026-06-01", "2026-09-01"][i]);
    assert.equal(decorate(s, { effect: i }).village.effect, null);
    s = addStepsToSave(s, 1499, "demo");
    assert.equal(earnSeason(s, path), s);
    s = addStepsToSave(s, 100, "motion");
    assert.equal(s.season.steps, 1500);
    assert.equal(earnSeason(s, path.slice().reverse()), s);
    assert.equal(earnSeason(s, path.slice(1)), s);
    const won = earnSeason(s, path);
    assert.equal(won.leaves, s.leaves + seasonPrize.leaves);
    assert.equal(won.sparks, s.sparks + seasonPrize.sparks);
    assert.equal(earnSeason(won, path), won);
    s = decorate(won, { effect: i });
    assert.equal(s.village.effect, i);
  }
  s = refreshDay(s, "2026-12-01");
  assert.equal(s.village.effect, 3);
  assert.equal(s.season.awards.length, 4);
  assert.equal(s.season.steps, 0);
  assert.equal(earnSeason(addStepsToSave(s, 1500, "demo"), [...seasons[0].order]).season.awards.length, 5);
});
test("earlier health days never advance today's quest or a later season", () => {
  const start = createDefaultSave("2026-06-02");
  for (const day of ["2026-06-03", "2026-02-30", "bad"])
    assert.equal(addStepsToSave(start, 50, "motion", day), start);
  assert.equal(addStepsToSave(start, 50, "demo", "2026-06-01"), start);
  const s = addStepsToSave(addStepsToSave(start, 90, "motion", "2026-05-31"), 40, "motion", "2026-06-01");
  assert.equal(s.totalSteps, 130);
  assert.equal(s.season.steps, 40);
  assert.equal(s.stepsToday, 0);
  assert.equal(s.worldProgress[s.activeUniverseId].dailySteps, 0);
  assert.equal(s.worldProgress[s.activeUniverseId].steps, 130);
});

test("building costs, moves, staff and the local daily harvest stay consistent", () => {
  const initial = createDefaultSave("2026-03-20");
  assert.equal(place(initial, 0, 5), initial);
  assert.equal(place(initial, 3, 0), initial);
  let s = place(initial, 0, 0);
  assert.equal(s.leaves, initial.leaves - buildings[0].cost);
  assert.equal(host(s, 0, "milo"), s);
  assert.equal(harvest(s), s);
  s = resolveEncounter(addStepsToSave(s, 2350, "demo"), "milo", "Écouter son histoire");
  s = host(s, 0, "milo");
  assert.equal(host(s, 1, "milo"), s);
  s = place({ ...s, leaves: 100 }, 1, 2);
  const before = s.leaves;
  s = place(s, 1, 0);
  assert.deepEqual(s.village.plots, [2, 0, null]);
  assert.deepEqual(s.village.residents, [null, "milo", null]);
  s = host(s, 0, "milo");
  assert.deepEqual(s.village.residents, ["milo", null, null]);
  assert.deepEqual(harvestValue(s), { leaves: 0, sparks: 1 });
  const first = harvest(s);
  assert.equal(first.sparks, s.sparks + 1);
  assert.equal(harvest(first), first);
  s = place(place(first, 0, null), 0, 2);
  assert.equal(s.village.residents[0], null);
  assert.equal(s.leaves, before);
  s = host(s, 1, "milo");
  assert.equal(harvest(s), s);
  const tomorrow = harvest(refreshDay(s, "2026-03-21"));
  assert.equal(tomorrow.leaves, before + 3);
  assert.deepEqual(normalizeSave(tomorrow, tomorrow.dateKey).village, tomorrow.village);
});

test("village and movie restoration filters duplicates, unknowns and unearned items", () => {
  const save = createDefaultSave();
  const v = villageSave(
    {
      ...save.village,
      owned: [0, 0, 3, -2, 99],
      plots: [0, 0, 3],
      residents: ["milo", "lume", "milo"],
      color: 99,
      effect: 0,
    },
    ["milo"],
    save.season,
  );
  assert.deepEqual(v.owned, [0, 3]);
  assert.deepEqual(v.plots, [0, null, 3]);
  assert.deepEqual(v.residents, ["milo", null, null]);
  assert.equal(v.effect, null);
  assert.equal(v.color, 0);
  assert.deepEqual(normalizeSave({ ...save, movies: ["vallee-elyra", "unknown", "vallee-elyra"] }).movies, [
    "vallee-elyra",
  ]);
});

test("older saves keep an initial charge and current saves round-trip", () => {
  const initial = addStepsToSave(createDefaultSave(), 5500, "motion");
  const old = {
    ...initial,
    rpg: undefined,
    health: undefined,
    movies: undefined,
    season: undefined,
    village: undefined,
  };
  const restored = parseGame(JSON.stringify(old));
  assert.equal(restored.rpg.charge, RESERVE);
  assert.equal(migrateLegacySave({ steps: 500, totalSteps: 980 }).rpg.charge, 980);
  assert.equal(restored.season.steps, 0);
  const s = decorate(place(earnSeason(initial, [...seasons[initial.season.period % 4].order]), 2, 0), {
    color: 2,
    effect: initial.season.period % 4,
  });
  assert.deepEqual(parseGame(JSON.stringify(s)), s);
});
test("damaged optional sections cannot silently replace a good local save", () => {
  const s = createDefaultSave();
  for (const change of [
    { health: { "2026-02-31": 2 } },
    { village: { ...s.village, owned: [5, 9] } },
    { rpg: { ...s.rpg, victories: ["aetheria"] } },
    { season: { ...s.season, steps: 4900 } },
    { movies: ["unknown"] },
  ]) {
    assert.throws(() => parseGame(JSON.stringify({ ...s, ...change })), /illisible/);
  }
});
