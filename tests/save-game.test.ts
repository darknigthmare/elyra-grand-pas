import assert from "node:assert/strict";
import test from "node:test";
import {
  STORAGE_KEY_V1,
  STORAGE_KEY_V2,
  addStepsToSave,
  claimUniverseQuest,
  createDefaultSave,
  localDateKey,
  resolveEncounter,
  type GameSave,
} from "../app/gameEngine";
import { parseGame, readGame, storeGame } from "../app/saveGame";

const backupKey = STORAGE_KEY_V2 + "-backup";

function memoryStorage(): Storage {
  const values = new Map<string, string>();
  return {
    get length() {
      return values.size;
    },
    key: (index) => Array.from(values.keys())[index] ?? null,
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => {
      values.set(key, value);
    },
    removeItem: (key) => {
      values.delete(key);
    },
    clear: () => values.clear(),
  };
}

test("a local round trip preserves choices and the last distinct state survives a broken or missing primary", () => {
  const storage = memoryStorage();
  const first = addStepsToSave(readGame(storage).save, 2350, "demo");
  const second = resolveEncounter(first, "lume", "L’appeler Lume");
  storeGame(storage, first);
  storeGame(storage, second);
  storeGame(storage, second);
  assert.deepEqual(readGame(storage), { save: second, notice: "" });
  assert.equal(storage.getItem(backupKey), JSON.stringify(first));

  storage.setItem(STORAGE_KEY_V2, "{");
  assert.throws(() => storeGame(storage, addStepsToSave(second, 1, "motion")));
  const recovered = readGame(storage);
  assert.ok(recovered.notice);
  assert.deepEqual(recovered.save, first);
  assert.deepEqual(JSON.parse(storage.getItem(STORAGE_KEY_V2) ?? "null"), first);
  storage.removeItem(STORAGE_KEY_V2);
  assert.deepEqual(readGame(storage).save, first);

  const reset = createDefaultSave();
  storeGame(storage, reset, true);
  assert.equal(storage.getItem(backupKey), JSON.stringify(reset));
  assert.deepEqual(readGame(storage).save, reset);
});

test("incompatible imports and newer local data never replace a usable save", () => {
  const storage = memoryStorage();
  const current = addStepsToSave(createDefaultSave(), 500, "motion");
  storeGame(storage, current);
  const original = JSON.stringify(current);
  const future = { ...current, schemaVersion: 3 };
  for (const raw of [
    null,
    [],
    {},
    { steps: -1, totalSteps: 500 },
    { steps: 4, totalSteps: 10, encounters: "bad" },
    future,
    { ...current, totalSteps: -1 },
    { ...current, dateKey: "2025-02-29" },
    { ...current, worldProgress: {} },
    { ...current, worldProgress: [] },
    { ...current, journal: [{}] },
    { ...current, motionStepsToday: 9000 },
    { ...current, activeUniverseId: "aetheria" },
    { ...current, refuge: { refugeLevel: 42 } },
    { ...current, ending: "home" },
  ]) {
    assert.throws(() => storeGame(storage, parseGame(JSON.stringify(raw)), true));
    assert.equal(storage.getItem(STORAGE_KEY_V2), original);
    assert.equal(storage.getItem(backupKey), original);
  }
  assert.throws(() => storeGame(storage, future as GameSave, true), RangeError);
  storage.setItem(STORAGE_KEY_V2, JSON.stringify(future));
  assert.throws(() => readGame(storage), RangeError);
  assert.throws(() => storeGame(storage, current), RangeError);
  assert.equal(storage.getItem(STORAGE_KEY_V2), JSON.stringify(future));
  assert.equal(storage.getItem(backupKey), original);
});

test("a full storage can still load a backup, and two unreadable copies are never overwritten", () => {
  const storage = memoryStorage();
  const save = addStepsToSave(createDefaultSave(), 10, "demo");
  storeGame(storage, save);
  storage.setItem(STORAGE_KEY_V2, "null");
  const readOnly = {
    ...storage,
    setItem() {
      throw new Error("quota");
    },
  };
  assert.deepEqual(readGame(readOnly).save, save);
  storage.setItem(backupKey, "[]");
  assert.throws(() => readGame(storage));
  assert.equal(storage.getItem(STORAGE_KEY_V2), "null");
  assert.equal(storage.getItem(backupKey), "[]");
});

test("V1 migration saves the date once, and early V2 files recover local refuge and daily progress", () => {
  const storage = memoryStorage();
  const legacy = {
    steps: 2350,
    totalSteps: 13500,
    encounters: ["lume"],
    leaves: 23,
    sparks: 4,
    claimedQuest: true,
  };
  storage.setItem(STORAGE_KEY_V1, JSON.stringify(legacy));
  const result = readGame(storage).save;
  assert.equal(result.totalSteps, legacy.totalSteps);
  assert.equal(result.worldProgress["vallee-elyra"].claimedQuest, true);
  assert.deepEqual(result.pendingEncounters, ["milo"]);
  assert.equal(storage.getItem(STORAGE_KEY_V2), JSON.stringify(result));
  assert.equal(storage.getItem(STORAGE_KEY_V1), JSON.stringify(legacy));

  const early = {
    schemaVersion: 2,
    dateKey: localDateKey(),
    totalSteps: 12846,
    stepsToday: 1847,
    activeUniverseId: "vallee-elyra",
    leaves: 12,
    sparks: 3,
    resolvedEncounters: [],
    pendingEncounters: [],
    journal: [],
    worldProgress: Object.fromEntries(
      Object.keys(result.worldProgress).map((id) => [
        id,
        { steps: id === "vallee-elyra" ? 1847 : 0, claimedQuest: false },
      ]),
    ),
  };
  storage.setItem(STORAGE_KEY_V2, JSON.stringify(early));
  storage.setItem("elyra_refuge_v1", JSON.stringify({ refugeLevel: 4, observatoryLevel: 2 }));
  const restored = readGame(storage).save;
  assert.equal(restored.worldProgress["vallee-elyra"].dailySteps, 1847);
  assert.equal(restored.demoStepsToday + restored.motionStepsToday, 0);
  assert.deepEqual(restored.refuge, { refugeLevel: 4, observatoryLevel: 2 });
});

test("opening yesterday's export resets daily counters and quests but keeps its permanent rewards", () => {
  const save = claimUniverseQuest(addStepsToSave(createDefaultSave("2000-01-01"), 2000, "motion"));
  const imported = parseGame(JSON.stringify(save));
  assert.equal(imported.dateKey, localDateKey());
  assert.equal(imported.stepsToday, 0);
  assert.equal(imported.motionStepsTotal, 2000);
  assert.equal(imported.motionStepsToday, 0);
  assert.equal(imported.leaves, save.leaves);
  assert.equal(imported.worldProgress["vallee-elyra"].claimedQuest, false);
  assert.deepEqual(imported.pendingEncounters, ["lume"]);
});
