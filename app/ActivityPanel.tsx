import { useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Target, Check } from "lucide-react";
import {
  activityDay,
  activitySummary,
  monthGrid,
  minGoal,
  maxGoal,
  validGoal,
  setDailyGoal,
} from "./activity";
import type { GameSave } from "./gameEngine";
import { fmt } from "./Art";
import styles from "./activity.module.css";

const format = (day: string) =>
  new Date(day).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

export function ActivityPanel({ save, commit }: { save: GameSave; commit: (s: GameSave) => void }) {
  const today = save.dateKey;
  const [offset, setOffset] = useState(0);
  const [selected, select] = useState(today);
  const [draft, setDraft] = useState(String(save.activity.goal));
  const [notice, setNotice] = useState("");
  const { dates, blank, first } = monthGrid(today, offset);
  const day = dates.includes(selected) ? selected : offset === 0 ? today : dates.at(-1)!;
  const summary = activitySummary(save, dates);
  const value = activityDay(save, day);
  const target = Number(draft);
  function turn(n: number) {
    setOffset(n);
    select(n === 0 ? today : "");
  }
  return (
    <div className={styles.calendar}>
      <div className="eyebrow">
        <CalendarDays size={16} /> Carnet de marche
      </div>
      <h2>Mon calendrier</h2>
      <header>
        <button
          className="round"
          disabled={offset <= -12}
          onClick={() => turn(offset - 1)}
          aria-label="Mois précédent"
        >
          <ChevronLeft />
        </button>
        <strong>
          {first.toLocaleDateString("fr-FR", { month: "long", year: "numeric", timeZone: "UTC" })}
        </strong>
        <button
          className="round"
          disabled={offset >= 0}
          onClick={() => turn(offset + 1)}
          aria-label="Mois suivant"
        >
          <ChevronRight />
        </button>
      </header>
      <div className={styles.grid}>
        {["Lu", "Ma", "Me", "Je", "Ve", "Sa", "Di"].map((d) => (
          <small key={d}>{d}</small>
        ))}
        {Array.from({ length: blank }, (_, i) => (
          <span key={i} />
        ))}
        {dates.map((d, i) => {
          const row = activityDay(save, d);
          const ratio = row ? row[0] / row[3] : 0;
          return (
            <button
              key={d}
              disabled={d > today}
              aria-current={d === today ? "date" : undefined}
              aria-label={
                format(d) +
                (row
                  ? ", " + fmt(row[0]) + " pas" + (ratio >= 1 ? ", objectif atteint" : "")
                  : ", sans relevé")
              }
              aria-pressed={day === d}
              data-rank={ratio >= 1 ? 3 : ratio >= 0.5 ? 2 : ratio > 0 ? 1 : 0}
              onClick={() => select(d)}
            >
              {i + 1}
              {ratio >= 1 && <Check size={10} />}
            </button>
          );
        })}
      </div>
      <section aria-live="polite">
        <strong>{format(day)}</strong>
        {value ? (
          <>
            <b>
              {fmt(value[0])} / {fmt(value[3])} pas {value[0] >= value[3] ? "· Objectif atteint" : ""}
            </b>
            <div className={styles.bar}>
              <i style={{ width: (100 * value[1]) / Math.max(value[3], value[0]) + "%" }} />
              <i style={{ width: (100 * value[2]) / Math.max(value[3], value[0]) + "%" }} />
            </div>
            <small>
              {fmt(value[1])} détectés · {fmt(value[2])} simulés{" "}
              {value[0] > value[1] + value[2] && " · " + fmt(value[0] - value[1] - value[2]) + " historiques"}
            </small>
          </>
        ) : (
          <small>Aucun relevé disponible pour cette journée.</small>
        )}
      </section>
      <div className={styles.figures}>
        <span>
          <b>{fmt(summary.total)}</b>pas du mois
        </span>
        <span>
          <b>{summary.count}</b>jours actifs
        </span>
        <span>
          <b>{summary.done}</b>objectifs atteints
        </span>
        <span>
          <b>{fmt(summary.record)}</b>record du mois
        </span>
      </div>
      <small>
        Ce mois compte {fmt(summary.motion)} pas détectés et {fmt(summary.demo)} simulés.
      </small>
      {day !== today && (
        <button className="action-row" onClick={() => turn(0)}>
          Revenir à aujourd’hui <ChevronRight />
        </button>
      )}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (validGoal(target)) {
            commit(setDailyGoal(save, target));
            setNotice("Objectif enregistré dès aujourd’hui.");
            turn(0);
          }
        }}
      >
        <label htmlFor="goal">
          <Target size={17} /> Objectif quotidien
        </label>
        <div>
          <input
            id="goal"
            type="number"
            inputMode="numeric"
            min={minGoal}
            max={maxGoal}
            step="1"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setNotice("");
            }}
          />
          <button className="gold" disabled={!validGoal(target) || target === save.activity.goal}>
            Appliquer
          </button>
        </div>
        <small role="status">
          {notice || "De 100 à 50 000 pas, toutes sources. Les jours passés gardent leur objectif."}
        </small>
      </form>
    </div>
  );
}
