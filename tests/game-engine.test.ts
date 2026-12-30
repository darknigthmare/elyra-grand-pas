import assert from "node:assert/strict";
import test from "node:test";
import { ALL_ENCOUNTERS, UNIVERSES } from "../app/gameData";
import {
  addStepsToSave,
  claimUniverseQuest,
  completedWorlds,
  createDefaultSave,
  finishJourney,
  isUniverseUnlocked,
  normalizeSave,
  questReward,
  refreshDay,
  resolveEncounter,
  selectUniverse,
  upgradeCost,
  upgradeRefuge,
  type GameSave,
} from "../app/gameEngine";

const DATE = "2026-08-13";

function emptySave(): GameSave {
  return { ...createDefaultSave(DATE), leaves: 0, sparks: 0 };
}

test("the seven-universe registry has unique and coherent progression data", () => {
  assert.equal(UNIVERSES.length, 7);
  assert.equal(new Set(UNIVERSES.map(({ id }) => id)).size, 7);
  assert.equal(new Set(ALL_ENCOUNTERS.map(({ id }) => id)).size, ALL_ENCOUNTERS.length);
  let unlockAt = 0;
  for (const [index, universe] of UNIVERSES.entries()) {
    assert.equal(universe.order, index + 1);
    assert.equal(universe.unlockAt, unlockAt);
    assert.ok(universe.questGoal <= universe.routeGoal);
    unlockAt += universe.routeGoal;
  }
  assert.deepEqual(UNIVERSES[0].encounters.map(({ at }) => at), [2000, 2350]);
});

test("a large step batch queues every crossed encounter once and tracks daily progress", () => {
  const crossed = addStepsToSave(emptySave(), 2400);
  assert.equal(crossed.stepsToday, 2400);
  assert.equal(crossed.worldProgress["vallee-elyra"].steps, 2400);
  assert.equal(crossed.worldProgress["vallee-elyra"].dailySteps, 2400);
  assert.deepEqual(crossed.pendingEncounters, ["lume", "milo"]);
  assert.deepEqual(addStepsToSave(crossed, 100).pendingEncounters, ["lume", "milo"]);
});

test("non-finite, negative and sub-step additions are rejected", () => {
  const save = emptySave();
  assert.strictEqual(addStepsToSave(save, Number.POSITIVE_INFINITY), save);
  assert.strictEqual(addStepsToSave(save, Number.NaN), save);
  assert.strictEqual(addStepsToSave(save, -10), save);
  assert.strictEqual(addStepsToSave(save, 0.5), save);
});

test("only pending encounters with an exact valid choice can be resolved", () => {
  const save = emptySave();
  assert.strictEqual(resolveEncounter(save, "lume", "L’appeler Lume"), save);

  const pending = addStepsToSave(save, 2000);
  assert.deepEqual(pending.pendingEncounters, ["lume"]);
  assert.strictEqual(resolveEncounter(pending, "lume", "Choix inventé"), pending);

  const resolved = resolveEncounter(pending, "lume", "L’appeler Lume", "2026-08-13T08:00:00.000Z");
  assert.equal(resolved.leaves, 4);
  assert.equal(resolved.sparks, 1);
  assert.deepEqual(resolved.pendingEncounters, []);
  assert.deepEqual(resolved.resolvedEncounters, ["lume"]);
  assert.equal(resolved.journal[0].choice, "L’appeler Lume");
  assert.strictEqual(resolveEncounter(resolved, "lume", "L’appeler Lume"), resolved);
});

test("universe selection and normalization reject locked worlds", () => {
  const below = { ...emptySave(), totalSteps: 2399 };
  assert.equal(isUniverseUnlocked(below, "royaumes-couronne"), false);
  assert.strictEqual(selectUniverse(below, "royaumes-couronne"), below);

  const boundary = { ...below, totalSteps: 2400 };
  assert.equal(selectUniverse(boundary, "royaumes-couronne").activeUniverseId, "royaumes-couronne");

  const corrupted = { ...emptySave(), activeUniverseId: "aetheria" } as GameSave;
  assert.equal(normalizeSave(corrupted, DATE).activeUniverseId, "vallee-elyra");
});

test("legacy saves migrate safely, deduplicate ids and reconcile attained encounters", () => {
  const migrated = normalizeSave({
    steps: 2400,
    totalSteps: 9000,
    leaves: 7,
    sparks: 2,
    encounters: ["lume", "lume", "inconnu", 42],
    claimedQuest: true,
  }, DATE);
  assert.equal(migrated.schemaVersion, 2);
  assert.equal(migrated.totalSteps, 9000);
  assert.equal(migrated.worldProgress["vallee-elyra"].steps, 2400);
  assert.equal(migrated.worldProgress["vallee-elyra"].dailySteps, 2400);
  assert.deepEqual(migrated.resolvedEncounters, ["lume"]);
  assert.deepEqual(migrated.pendingEncounters, ["milo"]);
});

test("V2 normalization sanitizes encounter state and journal entries", () => {
  const base = emptySave();
  const normalized = normalizeSave({
    ...base,
    worldProgress: {
      ...base.worldProgress,
      "vallee-elyra": { steps: 2400, dailySteps: 2400, claimedQuest: false },
    },
    resolvedEncounters: ["lume", "lume", "inconnu"],
    pendingEncounters: ["lume", "milo", "milo", "inconnu"],
    journal: [
      { encounterId: "lume", universeId: "vallee-elyra", choice: "L’appeler Lume", resolvedAt: "2026-08-13T08:00:00.000Z" },
      { encounterId: "milo", universeId: "vallee-elyra", choice: "Choix inventé", resolvedAt: "2026-08-13T09:00:00.000Z" },
      { encounterId: "milo", universeId: "aetheria", choice: "Suivre la mélodie", resolvedAt: "2026-08-13T09:00:00.000Z" },
    ],
  }, DATE);

  assert.deepEqual(normalized.resolvedEncounters, ["lume"]);
  assert.deepEqual(normalized.pendingEncounters, ["milo"]);
  assert.equal(normalized.journal.length, 1);
});

test("daily reset clears per-world quest progress without erasing campaign distance", () => {
  const completed = addStepsToSave(emptySave(), 2000);
  const claimed = claimUniverseQuest(completed);
  assert.equal(claimed.worldProgress["vallee-elyra"].claimedQuest, true);
  assert.equal(claimed.leaves, 12);

  const nextDay = normalizeSave(claimed, "2026-08-14");
  assert.equal(nextDay.stepsToday, 0);
  assert.equal(nextDay.worldProgress["vallee-elyra"].steps, 2000);
  assert.equal(nextDay.worldProgress["vallee-elyra"].dailySteps, 0);
  assert.equal(nextDay.worldProgress["vallee-elyra"].claimedQuest, false);
  assert.strictEqual(claimUniverseQuest(nextDay), nextDay);

  const reclaimed = claimUniverseQuest(addStepsToSave(nextDay, 2000));
  assert.equal(reclaimed.worldProgress["vallee-elyra"].claimedQuest, true);
  assert.equal(reclaimed.leaves, 24);
});

test("early V2 saves infer daily progress once instead of losing it", () => {
  const preview = {
    ...emptySave(),
    stepsToday: 700,
    worldProgress: Object.fromEntries(
      UNIVERSES.map(({ id }) => [
        id,
        { steps: id === "vallee-elyra" ? 800 : 0, claimedQuest: false },
      ]),
    ),
  };
  assert.equal(normalizeSave(preview, DATE).worldProgress["vallee-elyra"].dailySteps, 700);
});

test("a fresh adventure starts at zero while earlier V2 steps keep their unknown origin", () => {
  const fresh = createDefaultSave(DATE);
  assert.equal(fresh.stepsToday, 0);
  assert.equal(fresh.totalSteps, 0);
  assert.equal(fresh.leaves, 12);
  assert.equal(fresh.sparks, 3);
  assert.ok(UNIVERSES.every(({ id }) => fresh.worldProgress[id].steps === 0));

  const preview = normalizeSave({
    schemaVersion: 2, dateKey: DATE, stepsToday: 1847, totalSteps: 12846,
    worldProgress: { "vallee-elyra": { steps: 1847, dailySteps: 1847 } },
  }, DATE, { refugeLevel: 3, observatoryLevel: 1 });
  const walk = addStepsToSave(addStepsToSave(preview, 150, "demo"), 4, "motion");
  assert.equal(walk.stepsToday, 2001);
  assert.equal(walk.totalSteps, 13000);
  assert.equal(walk.demoStepsToday, 150);
  assert.equal(walk.motionStepsToday, 4);
  assert.deepEqual(walk.pendingEncounters, ["lume"]);
  assert.deepEqual(walk.refuge, { refugeLevel: 3, observatoryLevel: 1 });
  assert.deepEqual(normalizeSave(JSON.parse(JSON.stringify(walk)), DATE, fresh.refuge), walk);
  assert.strictEqual(refreshDay(walk, DATE), walk);

  const tomorrow = refreshDay(walk, "2026-08-14");
  assert.equal(tomorrow.stepsToday, 0);
  assert.equal(tomorrow.demoStepsToday, 0);
  assert.equal(tomorrow.motionStepsToday, 0);
  assert.equal(tomorrow.demoStepsTotal, 150);
  assert.equal(tomorrow.motionStepsTotal, 4);
  assert.deepEqual(tomorrow.pendingEncounters, ["lume"]);
  assert.deepEqual(tomorrow, normalizeSave(walk, "2026-08-14"));
});

test("refuge purchases charge once and improve daily rewards across worlds", () => {
  const fresh = createDefaultSave(DATE);
  assert.strictEqual(upgradeRefuge(fresh, "refuge"), fresh);
  assert.strictEqual(upgradeRefuge(fresh, "observatory"), fresh);
  const stocked = { ...fresh, leaves: 40, sparks: 12 };
  const upgraded = upgradeRefuge(upgradeRefuge(stocked, "refuge"), "observatory");
  assert.deepEqual(upgraded.refuge, { refugeLevel: 2, observatoryLevel: 1 });
  assert.equal(upgraded.leaves, 0);
  assert.equal(upgraded.sparks, 0);
  assert.equal(upgradeCost(upgraded, "refuge"), 80);
  assert.equal(upgradeCost(upgraded, "observatory"), 24);
  assert.deepEqual(questReward(upgraded), { leaves: 15, sparks: 1 });
  const firstQuest = claimUniverseQuest(addStepsToSave(upgraded, 2400, "demo"));
  assert.equal(firstQuest.leaves, 15);
  assert.equal(firstQuest.sparks, 1);
  assert.strictEqual(claimUniverseQuest(firstQuest), firstQuest);
  const secondWorld = selectUniverse(firstQuest, "royaumes-couronne");
  assert.strictEqual(claimUniverseQuest(secondWorld), secondWorld);
  const secondQuest = claimUniverseQuest(addStepsToSave(secondWorld, 2800, "motion"));
  assert.equal(secondQuest.leaves, 32);
  assert.equal(secondQuest.sparks, 3);
  assert.equal(secondQuest.worldProgress["vallee-elyra"].dailySteps, 2400);
  assert.equal(secondQuest.worldProgress["royaumes-couronne"].dailySteps, 2800);
});

test("a deferred encounter can complete a different world and award its bonus exactly once", () => {
  let save = addStepsToSave(emptySave(), 2400, "demo");
  save = selectUniverse(save, "royaumes-couronne");
  save = resolveEncounter(save, "milo", "Écouter son histoire");
  assert.equal(completedWorlds(save).length, 0);
  save = resolveEncounter(save, "lume", "L’appeler Lume");
  assert.equal(save.leaves, 90);
  assert.equal(save.sparks, 10);
  assert.deepEqual(completedWorlds(save).map(({ id }) => id), ["vallee-elyra"]);
  assert.equal(save.activeUniverseId, "royaumes-couronne");
  const resumed = selectUniverse(normalizeSave(save, DATE), "vallee-elyra");
  const revisited = addStepsToSave(resumed, 500, "motion");
  assert.equal(revisited.leaves, 90);
  assert.equal(revisited.sparks, 10);
  assert.strictEqual(resolveEncounter(revisited, "milo", "Suivre la mélodie"), revisited);
});

test("all seven journeys can be completed in order, fully funding the refuge and either ending", () => {
  let save = createDefaultSave(DATE);
  for (const world of UNIVERSES) {
    assert.strictEqual(finishJourney(save, "road"), save);
    save = selectUniverse(save, world.id);
    assert.equal(save.activeUniverseId, world.id);
    for (const event of world.encounters) {
      save = addStepsToSave(save, event.at - save.worldProgress[world.id].steps, "demo");
      save = resolveEncounter(save, event.id, event.choices[0]);
    }
    assert.equal(completedWorlds(save).length, world.order - 1);
    const before = save;
    save = addStepsToSave(save, world.routeGoal - save.worldProgress[world.id].steps, "demo");
    assert.equal(save.leaves, before.leaves + 80);
    assert.equal(save.sparks, before.sparks + 8);
    assert.equal(completedWorlds(save).length, world.order);
    save = normalizeSave(claimUniverseQuest(save), DATE);
  }
  assert.equal(save.demoStepsTotal, 32000);
  assert.equal(save.journal.length, 14);
  assert.deepEqual(save.pendingEncounters, []);
  for (let i = 0; i < 6; i++) save = upgradeRefuge(save, "refuge");
  for (let i = 0; i < 3; i++) save = upgradeRefuge(save, "observatory");
  assert.deepEqual(save.refuge, { refugeLevel: 7, observatoryLevel: 3 });
  for (const kind of ["refuge", "observatory"] as const) {
    assert.equal(upgradeCost(save, kind), null);
    assert.strictEqual(upgradeRefuge(save, kind), save);
  }
  assert.equal(finishJourney(save, "road").ending, "road");
  const ending = finishJourney(save, "home");
  assert.equal(ending.ending, "home");
  assert.strictEqual(finishJourney(ending, "road"), ending);
  assert.deepEqual(normalizeSave(JSON.parse(JSON.stringify(ending)), DATE), ending);
  assert.equal(normalizeSave({ ...ending, ending: "unknown" }, DATE).ending, null);
});
