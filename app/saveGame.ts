import { validClimate } from "./climate";
import { healthDate as validDate } from "./health";
import { UNIVERSES } from "./gameData";
import {
  STORAGE_KEY_V1,
  STORAGE_KEY_V2,
  encounterById,
  normalizeSave,
  refreshDay,
  type GameSave,
} from "./gameEngine";

const backupKey = STORAGE_KEY_V2 + "-backup";

function record(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function check(valid: unknown): asserts valid {
  if (!valid) throw new Error("Sauvegarde incomplète ou illisible");
}

function counter(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0;
}

// Compare normalized data without depending on JSON object property order.
function unchanged(input: unknown, normalized: unknown): boolean {
  if (input === normalized) return true;
  if (Array.isArray(normalized)) {
    return (
      Array.isArray(input) &&
      input.length === normalized.length &&
      normalized.every((item, i) => unchanged(input[i], item))
    );
  }
  return (
    record(input) &&
    record(normalized) &&
    Object.keys(input).length === Object.keys(normalized).length &&
    Object.entries(normalized).every(([key, item]) => unchanged(input[key], item))
  );
}

function encounterList(value: unknown) {
  return Array.isArray(value) && value.every((id) => typeof id === "string" && encounterById(id));
}

export function parseGame(text: string, legacyRefuge?: unknown): GameSave {
  const raw: unknown = JSON.parse(text);
  check(record(raw));
  if (typeof raw.schemaVersion === "number" && raw.schemaVersion > 2)
    throw new RangeError("Version plus récente");
  if (raw.schemaVersion === undefined || raw.schemaVersion === 1) {
    check(
      !("worldProgress" in raw) &&
        counter(raw.steps) &&
        counter(raw.totalSteps) &&
        raw.steps <= raw.totalSteps,
    );
    check(raw.encounters === undefined || encounterList(raw.encounters));
    check(raw.claimedQuest === undefined || typeof raw.claimedQuest === "boolean");
    check(raw.leaves === undefined || counter(raw.leaves));
    check(raw.sparks === undefined || counter(raw.sparks));
    check(raw.dateKey === undefined || validDate(raw.dateKey));
    return refreshDay(normalizeSave(raw, raw.dateKey, legacyRefuge));
  }

  // Normalize at the recorded date so we can detect discarded data before the daily reset.
  check(raw.schemaVersion === 2 && validDate(raw.dateKey) && record(raw.worldProgress));
  const save = normalizeSave(raw, raw.dateKey, legacyRefuge);
  for (const key of ["totalSteps", "stepsToday", "leaves", "sparks", "activeUniverseId"] as const) {
    check(raw[key] === save[key]);
  }
  check(save.stepsToday <= save.totalSteps);
  // Older saves omit these sections. When present, never silently drop a
  // completed duel, an owned building or an imported step watermark.
  for (const key of [
    "health",
    "village",
    "season",
    "rpg",
    "workshop",
    "exploration",
    "echo",
    "wilds",
    "climate",
    "scouts",
    "titans",
    "oreane",
    "deep",
    "hearth",
    "solstice",
    "legend",
    "activity",
    "showcases",
    "hamlets",
    "wardrobe",
  ] as const) {
    if (raw[key] !== undefined) check(unchanged(raw[key], save[key]));
  }
  check(validClimate(save));
  const history = Object.values(save.activity.days);
  let total = save.stepsToday,
    motion = save.motionStepsToday,
    demo = save.demoStepsToday;
  for (const row of history) {
    total += row[0];
    motion += row[1];
    demo += row[2];
  }
  check(total <= save.totalSteps && motion <= save.motionStepsTotal && demo <= save.demoStepsTotal);
  if (raw.movies !== undefined) {
    check(Array.isArray(raw.movies) && raw.movies.length === save.movies.length);
  }
  for (const key of [
    "demoStepsToday",
    "demoStepsTotal",
    "motionStepsToday",
    "motionStepsTotal",
    "aura",
    "ending",
  ] as const) {
    check(raw[key] === undefined || raw[key] === save[key]);
  }
  if (raw.constellations !== undefined) {
    check(Array.isArray(raw.constellations) && raw.constellations.length === save.constellations.length);
  }
  if (raw.refuge !== undefined) {
    check(
      record(raw.refuge) &&
        raw.refuge.refugeLevel === save.refuge.refugeLevel &&
        raw.refuge.observatoryLevel === save.refuge.observatoryLevel,
    );
  }
  for (const { id, order, unlockAt } of UNIVERSES) {
    const world = raw.worldProgress[id];
    const progress = save.worldProgress[id];
    const v = save.hamlets.villages[order - 1];
    check(v.started === null || v.started <= progress.dailySteps);
    if (save.totalSteps < unlockAt) check(!v.favors && v.started === null);
    check(record(world) && world.steps === progress.steps && world.claimedQuest === progress.claimedQuest);
    check(world.dailySteps === undefined || world.dailySteps === progress.dailySteps);
  }
  check(encounterList(raw.resolvedEncounters) && encounterList(raw.pendingEncounters));
  check(Array.isArray(raw.journal) && raw.journal.length === save.journal.length);
  return refreshDay(save);
}

export function readGame(storage: Storage) {
  let legacyRefuge;
  try {
    legacyRefuge = JSON.parse(storage.getItem("elyra_refuge_v1") ?? "null");
  } catch {
    /* Optional early V2 upgrade data. */
  }
  const main = storage.getItem(STORAGE_KEY_V2);
  if (main !== null) {
    try {
      return { save: parseGame(main, legacyRefuge), notice: "" };
    } catch (error) {
      // A newer game may be perfectly valid. Never roll it back with an older copy.
      if (error instanceof RangeError) throw error;
    }
  }

  const backup = storage.getItem(backupKey);
  if (backup !== null) {
    const save = parseGame(backup, legacyRefuge);
    try {
      storage.setItem(STORAGE_KEY_V2, JSON.stringify(save));
    } catch {
      return { save, notice: "Copie restaurée en mémoire. Exportez votre partie." };
    }
    return { save, notice: "Dernière copie valide restaurée." };
  }
  check(main === null);
  const legacy = storage.getItem(STORAGE_KEY_V1);
  if (legacy === null) return { save: normalizeSave(null, undefined, legacyRefuge), notice: "" };
  const save = parseGame(legacy, legacyRefuge);
  // Pin the original date of the day counters even if the player takes no further steps.
  try {
    storeGame(storage, save);
  } catch {
    return { save, notice: "Ancienne partie chargée en mémoire. Exportez votre partie." };
  }
  return { save, notice: "" };
}

export function storeGame(storage: Storage, save: GameSave, reset = false) {
  const data = JSON.stringify(save);
  const old = storage.getItem(STORAGE_KEY_V2);
  if (old === data && !reset) return;
  parseGame(data);
  // A concurrent edit must not rotate a corrupt or unsupported primary into the backup.
  if (!reset && old !== null) parseGame(old);
  storage.setItem(backupKey, reset ? data : (old ?? data));
  storage.setItem(STORAGE_KEY_V2, data);
}
