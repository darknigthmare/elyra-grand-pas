import type { GameSave } from "./gameEngine";

// Local civil dates identify buckets, not offsets in elapsed seconds.
// Retaining a watermark (rather than the last device reading) makes retries,
// sensor corrections and imports after a clock change idempotent.
export type HealthLedger = Record<string, number>;

export function healthDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) &&
    new Date(value).toISOString().slice(0, 10) === value
  );
}

export function normalizeHealth(value: unknown): HealthLedger {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value)
      .filter(([day, count]) => healthDate(day) && Number.isSafeInteger(count) && count >= 0)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-7),
  );
}

export function firstImportDay(since: string, today: string) {
  if (!healthDate(today) || !healthDate(since)) throw new Error("Date de marche invalide");
  const first = new Date(today);
  first.setUTCDate(first.getUTCDate() - 6);
  const limit = first.toISOString().slice(0, 10);
  return since > limit ? since : limit;
}

export function healthDeltas(save: GameSave, raw: unknown, since: string) {
  const start = firstImportDay(since, save.dateKey);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Relevé de pas invalide");
  const entries = Object.entries(raw);
  if (
    entries.length > 7 ||
    entries.some(
      ([day, count]) => !healthDate(day) || !Number.isSafeInteger(count) || count < 0 || count > 500000,
    )
  ) {
    throw new Error("Relevé de pas invalide");
  }
  return entries
    .filter(([day]) => day >= start && day <= save.dateKey)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, count]) => {
      const covered = Math.max(save.health[day] ?? 0, day === save.dateKey ? save.motionStepsToday : 0);
      return { day, delta: Math.max(0, count - covered) };
    });
}
