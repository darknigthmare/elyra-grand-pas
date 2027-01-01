import { Check, UsersRound, Footprints, LockKeyhole } from "lucide-react";
import { useState } from "react";
import { fmt } from "./Art";
import { seasons } from "./expansion";
import { FestivalArt } from "./SolsticeSky";
import {
  feasts,
  displayFestival,
  festivalTier,
  plantFestival,
  quarter,
  thresholds,
  type FestivalView,
} from "./solstice";
import { total } from "./worldwide";
import type { GameSave } from "./gameEngine";
import s from "./solstice.module.css";
export function SolsticePanel({
  save,
  commit,
  month,
  report,
  member,
  pending,
}: {
  save: GameSave;
  commit: (s: GameSave) => void;
  month: string;
  report: FestivalView | null;
  member: boolean;
  pending: boolean;
}) {
  const season = quarter(month);
  const { levels, sky } = save.solstice;
  const completed = levels[season.index];
  const tier = report ? festivalTier(report, true) : 0;
  const stage = report ? festivalTier(report, false) : 0;
  const [preview, select] = useState<number | null>(null);
  const onView = preview ?? season.index;
  const rank = levels[onView];
  const end = new Date(season.end).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return (
    <div className={s.panel}>
      <div className={s.hero}>
        <span>Fêtes des saisons · {seasons[season.index].name}</span>
        <FestivalArt index={season.index} level={stage || 3} />
        <h2>{season.title}</h2>
        <small>
          {stage ? "Palier collectif " + stage + " / 3" : "Aperçu de la fête"} · Jusqu’au {end} à 23 h 59 UTC
        </small>
      </div>
      <p>{season.story}</p>
      {!report && (
        <small role="status">
          {pending
            ? "Lecture du relevé de saison…"
            : "Relevé de saison indisponible. Connectez-vous sur le web pour participer. Les décors déjà obtenus restent disponibles."}
        </small>
      )}
      {report && (
        <div className={s.counters}>
          <strong>
            <Footprints size={15} /> {fmt(total(report))} pas
          </strong>
          <span>
            <UsersRound size={15} />
            {fmt(report.participants)} participation{report.participants === 1 ? "" : "s"}
          </span>
          <small>
            {fmt(report.demo)} pas simulés inclus{member && " · " + fmt(report.mine) + " de vous ce mois-ci"}
          </small>
        </div>
      )}
      <div className={s.levels}>
        {thresholds.map((t, i) => {
          const done = completed > i;
          const team = stage > i;
          return (
            <div key={i}>
              <strong>
                {done ? <Check size={17} /> : <LockKeyhole size={15} />}
                {season.marks[i]}
              </strong>
              <b>{done ? "Acquis" : team ? "Réuni" : "Palier " + (i + 1)}</b>
              <small>
                Ensemble · {fmt(t.team)} pas et {t.voices} participation{t.voices > 1 ? "s" : ""}
              </small>
              {report && (
                <progress
                  aria-label={"Marche collective · " + season.marks[i]}
                  value={Math.min(total(report), t.team)}
                  max={t.team}
                />
              )}
              <small>
                Votre part · {member && report ? fmt(report.mine) + " / " : ""}
                {fmt(t.mine)} pas ce mois-ci
              </small>
            </div>
          );
        })}
      </div>
      {member && tier > completed && report && (
        <button
          className="gold"
          disabled={pending}
          onClick={() => {
            commit(plantFestival(save, report));
            select(season.index);
          }}
        >
          Illuminer le ciel · palier {tier}
        </button>
      )}
      {completed === 3 ? (
        <p role="status">Cette fête a laissé sa marque dans votre ciel.</p>
      ) : (
        <p>
          Les pas de l’expédition mondiale éclairent le ciel pendant trois mois. Votre part repart de zéro à
          chaque inscription. Activez les décors gagnés avant la fin du mois ou votre départ.
        </p>
      )}
      <h3>Ma collection permanente</h3>
      <div className={s.options}>
        {seasons.map((item, i) => (
          <button key={i} aria-pressed={i === onView} onClick={() => select(i)}>
            <span>{item.name}</span>
            <b>
              {levels[i]} / 3 {sky === i ? "✦" : ""}
            </b>
          </button>
        ))}
      </div>
      <div className={s.preview}>
        <FestivalArt index={onView} level={rank || 3} />
        <span>{rank ? feasts[onView].marks[rank - 1] : "Aperçu du décor final"}</span>
      </div>
      {rank > 0 ? (
        <button
          className="action-row"
          onClick={() => commit(displayFestival(save, sky === onView ? null : onView))}
        >
          {sky === onView ? "Retirer ce décor" : "Afficher sur le sentier"}
        </button>
      ) : (
        <small>La fête de cette saison permet de conserver ce décor toute l’année.</small>
      )}
    </div>
  );
}
