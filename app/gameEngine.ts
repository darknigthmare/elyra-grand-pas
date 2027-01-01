import {
  ALL_ENCOUNTERS,
  UNIVERSE_BY_ID,
  UNIVERSES,
  type Encounter,
  type Universe,
  type UniverseId,
} from "./gameData";
import { type Activity, activitySave, archiveDay, creditPastDay } from "./activity";
import { type Titans, normalizeTitans } from "./titans";
import { type Scouts, createScouts, normalizeScouts } from "./scouts";
import { type Climate, climateSave, tickClimate } from "./climate";
import { type Oreane, normalizeOreane } from "./oreane";
import { normalizeDisplay } from "./museum";
import { type Deep, deepSave } from "./deep";
import { type Solstice, solsticeSave } from "./solstice";
import { type Hearth, normalizeHearth } from "./hearth";
import { type Legend, legendSave, tickLegend } from "./legend";
import { normalizeWilds, tickWilds, type Wilds } from "./wilds";
import { normalizeHamlets, type Hamlets } from "./hamlets";
import { normalizeWardrobe, type Wardrobe } from "./wardrobe";
import { normalizeWorkshop, tickWorkshop, type Workshop } from "./forge";
import { normalizeExploration, type Exploration } from "./explore";
import { normalizeEcho, tickEcho, type Echo } from "./echo";
import { createRpg, normalizeRpg, tickRpg, type RpgState } from "./rpg";
import { healthDate, normalizeHealth, type HealthLedger } from "./health";
import {
  villageSave,
  newSeason,
  seasonSave,
  period,
  seenMovies,
  type Village,
  type Season,
} from "./expansion";
import { charts, solved } from "./starCharts";

export const STORAGE_KEY_V1 = "elyra-grand-pas-v1";
export const STORAGE_KEY_V2 = "elyra-grand-pas-v2";
export { defaultGoal as DAILY_GOAL } from "./activity";
export const WORLD_REWARD = { leaves: 80, sparks: 8 } as const;
export const STAR_REWARD = { leaves: 12, sparks: 2 } as const;
export type UpgradeKind = "refuge" | "observatory";
export type Ending = "home" | "road";

export type WorldProgress = {
  steps: number;
  dailySteps: number;
  claimedQuest: boolean;
};

export type JournalEntry = {
  encounterId: string;
  universeId: UniverseId;
  choice: string;
  resolvedAt: string;
};

export type GameSave = {
  schemaVersion: 2;
  dateKey: string;
  stepsToday: number;
  totalSteps: number;
  demoStepsToday: number;
  motionStepsToday: number;
  demoStepsTotal: number;
  motionStepsTotal: number;
  leaves: number;
  sparks: number;
  refuge: { refugeLevel: number; observatoryLevel: number };
  ending: Ending | null;
  constellations: UniverseId[];
  aura: UniverseId | null;
  activeUniverseId: UniverseId;
  worldProgress: Record<UniverseId, WorldProgress>;
  resolvedEncounters: string[];
  pendingEncounters: string[];
  journal: JournalEntry[];
  rpg: RpgState;
  health: HealthLedger;
  village: Village;
  season: Season;
  movies: UniverseId[];
  workshop: Workshop;
  exploration: Exploration;
  echo: Echo;
  hamlets: Hamlets;
  wardrobe: Wardrobe;
  wilds: Wilds;
  deep: Deep;
  hearth: Hearth;
  solstice: Solstice;
  legend: Legend;
  activity: Activity;
  oreane: Oreane;
  showcases: string[];
  scouts: Scouts;
  climate: Climate;
  titans: Titans;
};

type LegacySave = {
  steps?: unknown;
  totalSteps?: unknown;
  leaves?: unknown;
  sparks?: unknown;
  encounters?: unknown;
  claimedQuest?: unknown;
};

const MAX_COUNTER = Number.MAX_SAFE_INTEGER;
const ENCOUNTER_BY_ID = new Map(ALL_ENCOUNTERS.map((encounter) => [encounter.id, encounter]));

function finiteNumber(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) && value >= 0
    ? Math.min(MAX_COUNTER, Math.floor(value))
    : fallback;
}

function safeAdd(value: number, amount: number) {
  return Math.min(MAX_COUNTER, value + amount);
}

function normalizeRefuge(raw: unknown): GameSave["refuge"] {
  const levels = raw as Partial<GameSave["refuge"]> | null;
  return {
    refugeLevel: Math.max(1, Math.min(7, finiteNumber(levels?.refugeLevel, 1))),
    observatoryLevel: Math.min(3, finiteNumber(levels?.observatoryLevel, 0)),
  };
}

function isKnownUniverseId(value: unknown): value is UniverseId {
  return typeof value === "string" && Object.hasOwn(UNIVERSE_BY_ID, value);
}

function uniqueKnownEncounterIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const ids: string[] = [];
  for (const candidate of value) {
    if (typeof candidate !== "string" || seen.has(candidate) || !ENCOUNTER_BY_ID.has(candidate)) continue;
    seen.add(candidate);
    ids.push(candidate);
  }
  return ids;
}

function normalizeJournal(value: unknown): JournalEntry[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const journal: JournalEntry[] = [];
  for (const candidate of value) {
    if (!candidate || typeof candidate !== "object") continue;
    const entry = candidate as Partial<JournalEntry>;
    const encounter =
      typeof entry.encounterId === "string" ? ENCOUNTER_BY_ID.get(entry.encounterId) : undefined;
    if (
      !encounter ||
      seen.has(encounter.id) ||
      entry.universeId !== encounter.universeId ||
      typeof entry.choice !== "string" ||
      !(encounter.choices as readonly string[]).includes(entry.choice) ||
      typeof entry.resolvedAt !== "string" ||
      entry.resolvedAt.length === 0
    )
      continue;
    seen.add(encounter.id);
    journal.push({
      encounterId: encounter.id,
      universeId: encounter.universeId,
      choice: entry.choice,
      resolvedAt: entry.resolvedAt,
    });
  }
  return journal;
}

function reconcileEncounterState(save: GameSave): GameSave {
  const journal = normalizeJournal(save.journal);
  const resolvedEncounters = uniqueKnownEncounterIds([
    ...save.resolvedEncounters,
    ...journal.map((entry) => entry.encounterId),
  ]);
  const resolved = new Set(resolvedEncounters);
  const pendingEncounters = ALL_ENCOUNTERS.filter(
    (encounter) =>
      !resolved.has(encounter.id) && save.worldProgress[encounter.universeId].steps >= encounter.at,
  ).map((encounter) => encounter.id);

  return { ...save, resolvedEncounters, pendingEncounters, journal };
}

export function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function emptyWorldProgress(): Record<UniverseId, WorldProgress> {
  return Object.fromEntries(
    UNIVERSES.map((universe) => [universe.id, { steps: 0, dailySteps: 0, claimedQuest: false }]),
  ) as Record<UniverseId, WorldProgress>;
}

export function createDefaultSave(dateKey = localDateKey()): GameSave {
  const worldProgress = emptyWorldProgress();
  return {
    schemaVersion: 2,
    dateKey,
    stepsToday: 0,
    totalSteps: 0,
    demoStepsToday: 0,
    motionStepsToday: 0,
    demoStepsTotal: 0,
    motionStepsTotal: 0,
    leaves: 12,
    sparks: 3,
    refuge: { refugeLevel: 1, observatoryLevel: 0 },
    constellations: [],
    aura: null,
    ending: null,
    activeUniverseId: "vallee-elyra",
    worldProgress,
    deep: deepSave(undefined, 0, dateKey),
    hearth: normalizeHearth(undefined, 0),
    solstice: solsticeSave(),
    legend: legendSave(),
    activity: activitySave(),
    oreane: normalizeOreane(),
    showcases: [],
    scouts: createScouts(),
    climate: climateSave(),
    titans: normalizeTitans(undefined, 0),
    wilds: normalizeWilds(undefined, { totalSteps: 0, worldProgress, dateKey }),
    wardrobe: normalizeWardrobe(undefined, 0),
    hamlets: normalizeHamlets(undefined, dateKey),
    resolvedEncounters: [],
    pendingEncounters: [],
    journal: [],
    rpg: createRpg(),
    health: {},
    village: villageSave(),
    season: newSeason(dateKey),
    movies: [],
    workshop: normalizeWorkshop(undefined, { totalSteps: 0 }),
    exploration: normalizeExploration(undefined, { totalSteps: 0, dateKey }),
    echo: normalizeEcho(undefined, false),
  };
}

export function migrateLegacySave(raw: LegacySave, dateKey = localDateKey()): GameSave {
  const save = createDefaultSave(dateKey);
  const legacySteps = finiteNumber(raw.steps, save.stepsToday);
  save.stepsToday = legacySteps;
  save.totalSteps = finiteNumber(raw.totalSteps, legacySteps);
  save.leaves = finiteNumber(raw.leaves, save.leaves);
  save.sparks = finiteNumber(raw.sparks, save.sparks);
  save.worldProgress["vallee-elyra"].steps = legacySteps;
  save.worldProgress["vallee-elyra"].dailySteps = legacySteps;
  save.worldProgress["vallee-elyra"].claimedQuest = raw.claimedQuest === true;
  save.resolvedEncounters = uniqueKnownEncounterIds(raw.encounters);
  save.workshop = normalizeWorkshop(undefined, save);
  save.exploration = normalizeExploration(undefined, save);
  save.rpg = normalizeRpg(undefined, save);
  save.wilds = normalizeWilds(undefined, save);
  save.titans = normalizeTitans(undefined, save.totalSteps);
  save.deep = deepSave(undefined, save.totalSteps, dateKey);
  save.hearth = normalizeHearth(undefined, save.totalSteps);
  return reconcileEncounterState(save);
}

export function normalizeSave(raw: unknown, dateKey = localDateKey(), legacyRefuge?: unknown): GameSave {
  if (!raw || typeof raw !== "object")
    return { ...createDefaultSave(dateKey), refuge: normalizeRefuge(legacyRefuge) };
  const value = raw as Partial<GameSave>;
  if (value.schemaVersion !== 2) {
    return { ...migrateLegacySave(raw as LegacySave, dateKey), refuge: normalizeRefuge(legacyRefuge) };
  }

  const fallback = createDefaultSave(dateKey);
  const savedDateKey = typeof value.dateKey === "string" ? value.dateKey : dateKey;
  const stepsToday = finiteNumber(value.stepsToday, fallback.stepsToday);
  const totalSteps = finiteNumber(value.totalSteps, fallback.totalSteps);
  // Counts from before the sources were recorded remain unattributed.
  const demoStepsTotal = Math.min(totalSteps, finiteNumber(value.demoStepsTotal, 0));
  const motionStepsTotal = Math.min(totalSteps - demoStepsTotal, finiteNumber(value.motionStepsTotal, 0));
  const demoStepsToday = Math.min(stepsToday, demoStepsTotal, finiteNumber(value.demoStepsToday, 0));
  const motionStepsToday = Math.min(
    stepsToday - demoStepsToday,
    motionStepsTotal,
    finiteNumber(value.motionStepsToday, 0),
  );
  const requestedUniverseId = isKnownUniverseId(value.activeUniverseId)
    ? value.activeUniverseId
    : fallback.activeUniverseId;
  const activeUniverseId =
    totalSteps >= UNIVERSE_BY_ID[requestedUniverseId].unlockAt ? requestedUniverseId : "vallee-elyra";

  const worldProgress = emptyWorldProgress();
  let hasPerWorldDailyProgress = false;
  for (const universe of UNIVERSES) {
    const candidate = value.worldProgress?.[universe.id];
    const fallbackProgress = fallback.worldProgress[universe.id];
    const steps = finiteNumber(candidate?.steps, fallbackProgress.steps);
    const hasDailySteps =
      typeof candidate?.dailySteps === "number" &&
      Number.isFinite(candidate.dailySteps) &&
      candidate.dailySteps >= 0;
    hasPerWorldDailyProgress ||= hasDailySteps;
    worldProgress[universe.id] = {
      steps,
      dailySteps: Math.min(steps, finiteNumber(candidate?.dailySteps, 0)),
      claimedQuest: candidate?.claimedQuest === true,
    };
  }

  // Saves created by the first V2 preview did not yet store per-world daily progress.
  if (!hasPerWorldDailyProgress && stepsToday > 0) {
    const progress = worldProgress[activeUniverseId];
    progress.dailySteps = Math.min(progress.steps, stepsToday);
  }

  const constellations = Array.isArray(value.constellations)
    ? [
        ...new Set(
          value.constellations.filter(
            (id) => isKnownUniverseId(id) && totalSteps >= UNIVERSE_BY_ID[id].unlockAt,
          ),
        ),
      ]
    : [];
  const normalized = reconcileEncounterState({
    schemaVersion: 2,
    dateKey: savedDateKey,
    stepsToday,
    totalSteps,
    demoStepsTotal,
    motionStepsTotal,
    demoStepsToday,
    motionStepsToday,
    leaves: finiteNumber(value.leaves, fallback.leaves),
    sparks: finiteNumber(value.sparks, fallback.sparks),
    refuge: normalizeRefuge(value.refuge ?? legacyRefuge),
    constellations,
    aura: value.aura && constellations.includes(value.aura) ? value.aura : null,
    ending: null,
    activeUniverseId,
    worldProgress,
    resolvedEncounters: uniqueKnownEncounterIds(value.resolvedEncounters),
    pendingEncounters: uniqueKnownEncounterIds(value.pendingEncounters),
    journal: normalizeJournal(value.journal),
    rpg: createRpg(),
    health: normalizeHealth(value.health),
    village: villageSave(),
    season: seasonSave(value.season, savedDateKey),
    movies: seenMovies(value.movies),
    deep: deepSave(value.deep, totalSteps, savedDateKey),
    hearth: normalizeHearth(value.hearth, totalSteps),
    solstice: solsticeSave(value.solstice),
    legend: legendSave(),
    activity: activitySave(value.activity, normalizeHealth(value.health), savedDateKey),
    oreane: normalizeOreane(),
    showcases: [],
    scouts: createScouts(),
    climate: climateSave(value.climate),
    titans: normalizeTitans(value.titans, totalSteps),
    wilds: normalizeWilds(value.wilds, { totalSteps, worldProgress, dateKey: savedDateKey }),
    hamlets: normalizeHamlets(value.hamlets, savedDateKey),
    wardrobe: normalizeWardrobe(value.wardrobe, totalSteps),
    workshop: normalizeWorkshop(value.workshop, { totalSteps }),
    exploration: normalizeExploration(value.exploration, { totalSteps, dateKey: savedDateKey, stepsToday }),
    echo: normalizeEcho(undefined, false),
  });
  normalized.village = villageSave(value.village, normalized.resolvedEncounters, normalized.season);
  normalized.rpg = normalizeRpg(value.rpg, normalized);
  normalized.legend = legendSave(value.legend, normalized);
  normalized.scouts = normalizeScouts(value.scouts, normalized);
  normalized.oreane = normalizeOreane(value.oreane, normalized);
  const save = refreshDay(normalized, dateKey);
  const restored = value.ending ? finishJourney(save, value.ending) : save;
  const result = { ...restored, echo: normalizeEcho(value.echo, !!restored.ending) };
  if (result.oreane.active) result.echo.active = false;
  result.showcases = normalizeDisplay(value.showcases, result);
  return result;
}

export function refreshDay(save: GameSave, dateKey = localDateKey()): GameSave {
  if (save.dateKey === dateKey) return save;
  // A time-zone change can revisit a civil date already seen by this save.
  const [stepsToday, motionStepsToday, demoStepsToday] = save.activity.days[dateKey] ?? [0, 0, 0];
  const worldProgress = emptyWorldProgress();
  for (const { id } of UNIVERSES) worldProgress[id].steps = save.worldProgress[id].steps;
  return {
    ...save,
    dateKey,
    deep: deepSave(save.deep, save.totalSteps, dateKey),
    activity: archiveDay(save, dateKey),
    season: seasonSave(save.season, dateKey),
    hamlets: normalizeHamlets(save.hamlets, dateKey),
    exploration: normalizeExploration(save.exploration, {
      totalSteps: save.totalSteps,
      dateKey,
      stepsToday,
    }),
    stepsToday,
    demoStepsToday,
    motionStepsToday,
    worldProgress,
  };
}

export function isUniverseUnlocked(save: GameSave, universeId: UniverseId) {
  const universe = UNIVERSE_BY_ID[universeId];
  return Boolean(universe && Number.isFinite(save.totalSteps) && save.totalSteps >= universe.unlockAt);
}

function worldComplete(save: GameSave, universe: Universe) {
  return (
    save.worldProgress[universe.id].steps >= universe.routeGoal &&
    universe.encounters.every(({ id }) => save.resolvedEncounters.includes(id))
  );
}

export function completedWorlds(save: GameSave) {
  return UNIVERSES.filter((universe) => worldComplete(save, universe));
}

export function travelerLevel(save: GameSave) {
  const landmarks = UNIVERSES.reduce((total, world) => {
    const reached = Math.min(1, save.worldProgress[world.id].steps / world.routeGoal);
    return total + Math.floor(reached * (world.milestones.length - 1));
  }, 0);
  return (
    1 + landmarks + save.resolvedEncounters.length + save.constellations.length + completedWorlds(save).length
  );
}

export function lightConstellation(save: GameSave, id: UniverseId, path: readonly number[]) {
  if (!isUniverseUnlocked(save, id) || save.constellations.includes(id) || !solved(charts[id], path))
    return save;
  return {
    ...save,
    constellations: [...save.constellations, id],
    aura: id,
    leaves: safeAdd(save.leaves, STAR_REWARD.leaves),
    sparks: safeAdd(save.sparks, STAR_REWARD.sparks),
  };
}

export function equipAura(save: GameSave, id: UniverseId | null) {
  if (save.aura === id || (id && !save.constellations.includes(id))) return save;
  return { ...save, aura: id };
}

// Reaching the landmark and answering the last encounter can happen in either order.
function awardCompletion(before: GameSave, after: GameSave, universe: Universe): GameSave {
  if (!worldComplete(after, universe) || worldComplete(before, universe)) return after;
  return {
    ...after,
    leaves: safeAdd(after.leaves, WORLD_REWARD.leaves),
    sparks: safeAdd(after.sparks, WORLD_REWARD.sparks),
  };
}

export function finishJourney(save: GameSave, ending: Ending): GameSave {
  if (
    save.ending ||
    (ending !== "home" && ending !== "road") ||
    completedWorlds(save).length !== UNIVERSES.length
  )
    return save;
  return { ...save, ending };
}

export function addStepsToSave(
  save: GameSave,
  amount: number,
  source?: "demo" | "motion",
  creditedDate = save.dateKey,
): GameSave {
  if (!Number.isFinite(amount) || amount <= 0) return save;
  const safeAmount = Math.min(MAX_COUNTER - save.totalSteps, Math.floor(amount));
  if (!safeAmount) return save;
  const universe = UNIVERSE_BY_ID[save.activeUniverseId];
  if (!universe) return save;
  const currentWorld = save.worldProgress[universe.id];

  const today = creditedDate === save.dateKey;
  if (!today && (source !== "motion" || creditedDate > save.dateKey || !healthDate(creditedDate)))
    return save;
  const dayAmount = today ? safeAmount : 0;
  const prior = save.health[creditedDate] ?? (today ? save.motionStepsToday : 0);
  const next = reconcileEncounterState({
    ...save,
    activity: today ? save.activity : creditPastDay(save, creditedDate, safeAmount),
    oreane: save.oreane.active ? { ...save.oreane, steps: save.oreane.steps + safeAmount } : save.oreane,
    exploration:
      creditedDate < save.exploration.week
        ? { ...save.exploration, baseline: save.exploration.baseline + safeAmount }
        : save.exploration,
    health:
      source === "motion"
        ? normalizeHealth({ ...save.health, [creditedDate]: safeAdd(prior, safeAmount) })
        : save.health,
    season:
      period(creditedDate) === save.season.period
        ? { ...save.season, steps: Math.min(1500, save.season.steps + safeAmount) }
        : save.season,
    stepsToday: safeAdd(save.stepsToday, dayAmount),
    totalSteps: safeAdd(save.totalSteps, safeAmount),
    demoStepsToday: save.demoStepsToday + (source === "demo" ? safeAmount : 0),
    demoStepsTotal: save.demoStepsTotal + (source === "demo" ? safeAmount : 0),
    motionStepsToday: save.motionStepsToday + (source === "motion" ? dayAmount : 0),
    motionStepsTotal: save.motionStepsTotal + (source === "motion" ? safeAmount : 0),
    worldProgress: {
      ...save.worldProgress,
      [universe.id]: {
        ...currentWorld,
        steps: safeAdd(currentWorld.steps, safeAmount),
        dailySteps: safeAdd(currentWorld.dailySteps, dayAmount),
      },
    },
  });
  const updated = tickLegend(tickRpg(awardCompletion(save, next, universe), safeAmount), safeAmount);
  return tickClimate(
    tickWilds(tickEcho(tickWorkshop(updated, safeAmount), safeAmount), safeAmount),
    safeAmount,
  );
}

export function selectUniverse(save: GameSave, universeId: UniverseId): GameSave {
  return isUniverseUnlocked(save, universeId) ? { ...save, activeUniverseId: universeId } : save;
}

export function encounterById(id: string | undefined): Encounter | undefined {
  return id ? ENCOUNTER_BY_ID.get(id) : undefined;
}

export function resolveEncounter(
  save: GameSave,
  encounterId: string,
  choice: string,
  resolvedAt = new Date().toISOString(),
): GameSave {
  const encounter = encounterById(encounterId);
  if (
    !encounter ||
    save.resolvedEncounters.includes(encounterId) ||
    !save.pendingEncounters.includes(encounterId) ||
    !(encounter.choices as readonly string[]).includes(choice)
  )
    return save;

  const safeResolvedAt =
    typeof resolvedAt === "string" && resolvedAt.length > 0 ? resolvedAt : new Date().toISOString();
  return awardCompletion(
    save,
    {
      ...save,
      leaves: safeAdd(save.leaves, encounter.rewardLeaves),
      sparks: safeAdd(save.sparks, encounter.rewardSparks),
      pendingEncounters: save.pendingEncounters.filter((id) => id !== encounterId),
      resolvedEncounters: [...save.resolvedEncounters, encounterId],
      journal: [
        { encounterId, universeId: encounter.universeId, choice, resolvedAt: safeResolvedAt },
        ...save.journal,
      ],
    },
    UNIVERSE_BY_ID[encounter.universeId],
  );
}

export function upgradeCost(save: GameSave, kind: UpgradeKind) {
  const { refugeLevel, observatoryLevel } = save.refuge;
  if (kind === "refuge" && refugeLevel < 7) return 40 * refugeLevel;
  if (kind === "observatory" && observatoryLevel < 3) return 12 * (observatoryLevel + 1);
  return null;
}

export function upgradeRefuge(save: GameSave, kind: UpgradeKind): GameSave {
  const cost = upgradeCost(save, kind);
  if (cost === null) return save;
  const resource = kind === "refuge" ? "leaves" : "sparks";
  if (save[resource] < cost) return save;
  const level = kind === "refuge" ? "refugeLevel" : "observatoryLevel";
  return {
    ...save,
    [resource]: save[resource] - cost,
    refuge: { ...save.refuge, [level]: save.refuge[level] + 1 },
  };
}

export function questReward(save: GameSave) {
  const { order } = UNIVERSE_BY_ID[save.activeUniverseId];
  return {
    leaves: 10 + order * 2 + (save.refuge.refugeLevel - 1) * 3,
    sparks: Math.floor(order / 2) + save.refuge.observatoryLevel,
  };
}

export function claimUniverseQuest(save: GameSave): GameSave {
  const universe = UNIVERSE_BY_ID[save.activeUniverseId];
  if (!universe) return save;
  const progress = save.worldProgress[universe.id];
  if (progress.claimedQuest || progress.dailySteps < universe.questGoal) return save;
  const reward = questReward(save);
  return {
    ...save,
    leaves: safeAdd(save.leaves, reward.leaves),
    sparks: safeAdd(save.sparks, reward.sparks),
    worldProgress: {
      ...save.worldProgress,
      [universe.id]: { ...progress, claimedQuest: true },
    },
  };
}

export function unlockedCount(save: GameSave) {
  return UNIVERSES.filter((universe) => isUniverseUnlocked(save, universe.id)).length;
}
