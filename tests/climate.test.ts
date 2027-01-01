import test from "node:test";
import assert from "node:assert/strict";
import { UNIVERSES } from "../app/gameData";
import { addStepsToSave, createDefaultSave, refreshDay, selectUniverse } from "../app/gameEngine";
import { parseGame } from "../app/saveGame";
import { localWeather } from "../app/weather";
import {
  migration,
  focusGoal,
  gateAt,
  branchGoal,
  followBird,
  takePhoto,
  choosePath,
  finishPath,
  climateAlert,
  climateStatus,
  migrants,
  passages,
  photoReward,
  branchRewards,
  validClimate,
} from "../app/climate";

test("the seven migrant flights rotate by season, local light, weather and travel without GPS", () => {
  const save = createDefaultSave("2027-01-30");
  const climates = [0, 3, 45, 65, 75].map((weather_code) =>
    localWeather({ current: { temperature_2m: 4, weather_code } }),
  );
  const months = ["01", "03", "07", "11"];
  const seasons = months.map((month) => migration(createDefaultSave("2027-" + month + "-20"), "day").bird);
  assert.equal(new Set(seasons).size, 4);
  assert.equal(new Set(climates.map((c) => migration(save, "day", c).bird)).size, 5);
  assert.equal(
    new Set((["dawn", "day", "dusk", "night"] as const).map((p) => migration(save, p).bird)).size,
    4,
  );
  const base = addStepsToSave(save, 36000, "motion");
  for (const weather of [...climates, undefined])
    for (const w of UNIVERSES) {
      let s = selectUniverse(base, w.id);
      const found = new Set<number>();
      for (let i = 0; i < migrants.length; i++) {
        const { bird, next, remaining } = migration(s, "night", weather);
        found.add(bird);
        s = addStepsToSave(s, remaining - 1, "demo");
        assert.equal(migration(s, "night", weather).bird, bird);
        s = addStepsToSave(s, 1, "demo");
        assert.equal(migration(s, "night", weather).bird, next);
      }
      assert.equal(found.size, migrants.length);
    }
});

test("a chosen bird stays through the next flock, weather and season; only local steps count", () => {
  let s = addStepsToSave(createDefaultSave("2027-02-28"), 2419, "demo");
  const sky = localWeather({ current: { temperature_2m: 4, weather_code: 75 } });
  assert.equal(migration(s, "night", sky).remaining, 1);
  const bird = migration(s, "night", sky).bird;
  s = followBird(s, "night", sky);
  s = refreshDay(addStepsToSave(s, 1, "demo"), "2027-03-01");
  assert.equal(s.climate.watch?.bird, bird);
  assert.equal(followBird(s, "day"), s);
  s = addStepsToSave(selectUniverse(s, UNIVERSES[1].id), 999, "motion");
  assert.equal(s.climate.watch?.steps, 1);
  assert.equal(takePhoto(s), s);
  s = addStepsToSave(selectUniverse(s, UNIVERSES[0].id), focusGoal - 2, "motion");
  assert.equal(takePhoto(s), s);
  s = addStepsToSave(s, 50000, "motion");
  assert.equal(s.climate.watch?.steps, focusGoal);
  assert.equal(climateAlert(s), true);
  assert.deepEqual(parseGame(JSON.stringify(s)).climate, s.climate);
  const win = takePhoto(s);
  assert.deepEqual(win.climate.photos, [bird]);
  assert.deepEqual(win.climate.places, [0]);
  assert.equal(win.sparks, s.sparks + photoReward.sparks);
  assert.equal(win.leaves, s.leaves + photoReward.leaves);
  assert.equal(takePhoto(win), win);
});

test("all seven portraits are attainable offline in the valley with no repeat awards", () => {
  let s = createDefaultSave();
  for (let i = 0; i < 7; i++) {
    s = takePhoto(addStepsToSave(followBird(s, "day"), focusGoal, "demo"));
    assert.equal(s.climate.photos.length, i + 1);
    assert.equal(followBird(s, "day"), s);
    s = addStepsToSave(s, migration(s, "day").remaining, "demo");
  }
  assert.deepEqual(s.climate.photos.toSorted(), [0, 1, 2, 3, 4, 5, 6]);
  assert.equal(s.totalSteps, 1540);
  assert.equal(followBird(s, "day"), s);
  assert.deepEqual(parseGame(JSON.stringify(s)).climate, s.climate);
});

test("the seven rare skies open fourteen routes; each fork spends fresh steps and pays once", () => {
  for (const [w, world] of UNIVERSES.entries()) {
    assert.ok(passages[w].omen);
    for (const first of [1, 2] as const) {
      let s = selectUniverse(addStepsToSave(createDefaultSave(), world.unlockAt, "demo"), world.id);
      s = addStepsToSave(s, gateAt(w) - 1, "demo");
      assert.equal(climateStatus(s).remaining, 1);
      assert.equal(climateStatus(s).visible, false);
      assert.equal(choosePath(s, first), s);
      s = addStepsToSave(s, 1, "demo");
      assert.ok(climateAlert(s));
      assert.ok(climateStatus(s).visible);
      const later = addStepsToSave(s, 220, "motion");
      assert.equal(climateStatus(later).visible, false);
      assert.ok(climateStatus(choosePath(later, first)).visible);
      for (const k of [first, first === 1 ? 2 : 1] as const) {
        s = choosePath(s, k);
        assert.equal(choosePath(s, k === 1 ? 2 : 1), s);
        s = addStepsToSave(s, branchGoal(w, k) - 1, "motion");
        assert.equal(finishPath(s), s);
        s = addStepsToSave(s, 1, "motion");
        assert.ok(climateStatus(s).ready);
        assert.deepEqual(parseGame(JSON.stringify(s)).climate, s.climate);
        const next = finishPath(s);
        assert.equal(next.leaves, s.leaves + branchRewards[k - 1].leaves);
        assert.equal(next.sparks, s.sparks + branchRewards[k - 1].sparks);
        assert.equal(finishPath(next), next);
        assert.equal(choosePath(next, k), next);
        s = next;
      }
      assert.equal(s.climate.paths[w].finish, 3);
      assert.equal(climateAlert(s), false);
      assert.equal(climateStatus(s).visible, false);
      assert.deepEqual(parseGame(JSON.stringify(s)).climate, s.climate);
    }
  }
});

test("weather detours persist across worlds, run alongside a watch and cap bulk step recovery", () => {
  let s = followBird(choosePath(addStepsToSave(createDefaultSave(), 3000, "motion"), 2), "day");
  s = addStepsToSave(s, 23, "demo");
  const away = addStepsToSave(selectUniverse(s, UNIVERSES[1].id), 20000, "motion");
  assert.deepEqual(away.climate, s.climate);
  const back = selectUniverse(away, UNIVERSES[0].id);
  const bulk = addStepsToSave(back, 50000, "motion");
  assert.equal(bulk.climate.paths[0].steps, branchGoal(0, 2));
  assert.equal(bulk.climate.watch?.steps, focusGoal);
  assert.ok(validClimate(takePhoto(finishPath(bulk))));
  const apart = addStepsToSave(addStepsToSave(back, 500, "motion"), 49500, "motion");
  assert.deepEqual(apart.climate, bulk.climate);
});

test("older saves keep their progress and inconsistent flight albums or route prizes are rejected", () => {
  const old = addStepsToSave(createDefaultSave(), 900, "demo");
  const restored = parseGame(JSON.stringify({ ...old, climate: undefined }));
  assert.deepEqual(restored.climate, old.climate);
  assert.ok(climateAlert(restored));
  const invalid = (climate: Partial<typeof old.climate>) =>
    assert.throws(() => parseGame(JSON.stringify({ ...old, climate: { ...old.climate, ...climate } })));
  invalid({ photos: [0, 0], places: [0, 0] });
  invalid({ photos: [0], places: [] });
  invalid({ photos: [0], places: [5] });
  invalid({ watch: { world: 1, bird: 2, steps: 0 } });
  invalid({ watch: { world: 0, bird: 1, steps: 999 } });
  invalid({ watch: { world: 0, bird: 0, steps: 10 }, photos: [0], places: [0] });
  for (const partial of [
    { finish: 3 },
    { branch: 1, finish: 1 },
    { branch: 2, steps: 290 },
    { steps: 9 },
  ] as const) {
    const paths = old.climate.paths.slice();
    paths[0] = { ...paths[0], ...partial };
    invalid({ paths });
  }
});
