import { useState, type CSSProperties } from "react";
import { Award, Check, LockKeyhole, Shield, Sword, Wind } from "lucide-react";
import { fmt, artwork, Pixel } from "./Art";
import { UNIVERSE_BY_ID } from "./gameData";
import { DressedSprite } from "./DressedSprite";
import { bonus, cost, matched, pieceName, regalia, smith, suit, thresholds, unlockedPiece } from "./legend";
import type { GameSave } from "./gameEngine";
import { playCue } from "./soundscape";
import styles from "./legend.module.css";

const slots = [Wind, Shield, Sword];
export function LegendPanel({
  save,
  commit,
  quiet,
}: {
  save: GameSave;
  commit: (s: GameSave) => void;
  quiet: boolean;
}) {
  const { legend } = save;
  const [index, select] = useState(0);
  const [message, tell] = useState("");
  const [trial, tryOn] = useState(true);
  const reg = regalia[index];
  const first = index * 3;
  const rewards = bonus(legend);
  const total = legend.owned.length;
  function apply(id: number) {
    const owned = legend.owned.includes(id);
    const crafted = owned ? save : smith(save, id);
    if (!owned && crafted === save) return;
    const s = suit(crafted, id);
    commit(s);
    tell(
      pieceName(id) +
        (s.legend.worn.includes(id) ? (owned ? " · équipé" : " · forgé et équipé") : " · rangé"),
    );
    tryOn(false);
    playCue(owned ? "star" : "reward");
  }
  return (
    <div className={styles.main} style={{ "--hue": reg.hue } as CSSProperties}>
      <div className="eyebrow">
        <Award size={17} /> Reliques · {total}/12
      </div>
      <h2>Équipement légendaire</h2>
      <div
        className={styles.art}
        style={{ backgroundImage: artwork(UNIVERSE_BY_ID[save.activeUniverseId].image) }}
      >
        <div className={styles.model}>
          <DressedSprite
            wardrobe={save.wardrobe}
            impulse={!quiet}
            legend={trial ? { ...legend, worn: [first, first + 1, first + 2] } : legend}
          />
        </div>
        <div className={styles.box}>
          <strong>{trial ? reg.name : "Ma tenue"}</strong>
          <small>
            {trial
              ? reg.story
              : matched(legend.worn)
                ? "Ensemble complet · bonus actif"
                : "Associez les trois pièces d’un ensemble pour amplifier le bonus."}
          </small>
          <button aria-pressed={trial} onClick={() => tryOn(!trial)}>
            {trial ? "Voir ma tenue" : "Essayer l’ensemble"}
          </button>
        </div>
      </div>
      <div className={styles.sets}>
        {regalia.map((t, i) => (
          <button
            key={i}
            style={{ "--hue": t.hue } as CSSProperties}
            aria-pressed={index === i}
            onClick={() => {
              select(i);
              tryOn(true);
              tell("");
            }}
          >
            {t.name}
          </button>
        ))}
      </div>
      <div className={styles.row}>
        <small>{reg.gate}</small>
        <span>
          <Pixel name="leaf" />
          {fmt(save.leaves)} <Pixel name="crystal" />
          {fmt(save.sparks)}
        </span>
      </div>
      {slots.map((Icon, i) => {
        const id = first + i,
          item = pieceName(id),
          active = legend.worn.includes(id),
          owned = legend.owned.includes(id),
          open = unlockedPiece(save, id);
        const fee = cost(id),
          afford = fee.leaves <= save.leaves && fee.sparks <= save.sparks;
        return (
          <div className={styles.item} key={id}>
            <Icon />
            <span>
              <b>{item}</b>
              <small>
                {owned
                  ? active
                    ? "Équipé"
                    : "Dans le sac"
                  : !open
                    ? save.totalSteps < thresholds[id]
                      ? "À " + fmt(thresholds[id]) + " pas"
                      : "Condition à remplir"
                    : fee.leaves + " feuilles · " + fee.sparks + " étincelle" + (fee.sparks === 1 ? "" : "s")}
              </small>
            </span>
            <button
              aria-label={(active ? "Ranger " : owned ? "Équiper " : "Forger et équiper ") + item}
              disabled={!owned && (!open || !afford)}
              onClick={() => apply(id)}
            >
              {active ? (
                <>
                  <Check size={16} /> Ranger
                </>
              ) : owned ? (
                "Équiper"
              ) : !open ? (
                <LockKeyhole size={15} />
              ) : (
                "Forger"
              )}
            </button>
          </div>
        );
      })}
      <small role="status">{message}</small>
      <section>
        <strong>Bonus de marche</strong>
        <small>
          {rewards.leaves
            ? "Dans " +
              fmt(500 - (legend.distance % 500)) +
              " pas · +" +
              rewards.leaves +
              " feuilles" +
              (rewards.sparks ? " et 1 étincelle" : "")
            : "Chaque pièce portée donne une feuille tous les 500 pas."}
        </small>
        <small>
          Un ensemble assorti donne 5 feuilles et 1 étincelle tous les 500 pas. Les pièces de l’arsenal
          gardent leurs effets en duel.
        </small>
      </section>
    </div>
  );
}
