"use client";

import { useState } from "react";
import { Check, LockKeyhole, RotateCcw, Shirt, ZoomIn, ZoomOut } from "lucide-react";
import { artwork, fmt } from "./Art";
import { DressedSprite, HatSample } from "./DressedSprite";
import { UNIVERSE_BY_ID } from "./gameData";
import { playCue } from "./soundscape";
import { collection, dress, original, outfitKey, slots, type Garment } from "./wardrobe";
import type { GameSave } from "./gameEngine";
import s from "./wardrobe.module.css";

const labels = { jacket: "Veste", scarf: "Foulard", hair: "Cheveux", hat: "Coiffe" };

export function WardrobePanel({
  save,
  commit,
  quiet,
}: {
  save: GameSave;
  commit: (save: GameSave) => void;
  quiet: boolean;
}) {
  const [slot, select] = useState<Garment>("jacket");
  const [look, tryOn] = useState(save.wardrobe);
  const [portrait, zoom] = useState(false);
  const world = UNIVERSE_BY_ID[save.activeUniverseId];
  const worn = outfitKey(look) === outfitKey(save.wardrobe);
  const threshold = Math.max(...slots.map((part) => collection[part][look[part]].steps));
  const locked = threshold > save.totalSteps;
  const count = slots.reduce(
    (n, part) => n + collection[part].filter((item) => item.steps <= save.totalSteps).length,
    0,
  );
  const description = slots.map((part) => collection[part][look[part]].name).join(" · ");
  function apply() {
    const next = dress(save, look);
    if (next !== save) {
      commit(next);
      playCue("reward");
    }
  }
  return (
    <section className={s.root}>
      <div className="eyebrow">Atelier d’Auréal</div>
      <h2>Vestiaire</h2>
      <div className={s.stage} style={{ backgroundImage: artwork(world.image) }}>
        <div
          className={s.figure}
          data-portrait={portrait}
          data-moving={!quiet && !portrait}
          role="img"
          aria-label={description}
        >
          <DressedSprite wardrobe={look} legend={save.legend} impulse={!quiet && !portrait} />
        </div>
        <span className={s.badge}>
          <Shirt size={15} /> {count} / 24
        </span>
        <button
          className={s.zoom}
          onClick={() => zoom(!portrait)}
          aria-label={portrait ? "Voir la silhouette" : "Voir le portrait"}
        >
          {portrait ? <ZoomOut /> : <ZoomIn />}
        </button>
      </div>
      <div className={s.tabs} role="group" aria-label="Élément de la tenue">
        {slots.map((part) => (
          <button
            key={part}
            aria-pressed={part === slot}
            onClick={() => {
              select(part);
              zoom(part === "hat" || part === "hair");
            }}
          >
            {labels[part]}
          </button>
        ))}
      </div>
      <div className={s.grid} role="group" aria-label={labels[slot]}>
        {collection[slot].map((item, i) => {
          const equipped = look[slot] === i;
          const closed = item.steps > save.totalSteps;
          return (
            <button key={slot + i} aria-pressed={equipped} onClick={() => tryOn({ ...look, [slot]: i })}>
              {slot === "hat" && i > 0 ? (
                <HatSample hat={i} scarf={look.scarf} />
              ) : (
                <span className={s.swatch} style={{ backgroundColor: item.color }}>
                  {equipped && <Check size={16} />}
                </span>
              )}
              {item.name}
              {closed && (
                <small>
                  <LockKeyhole size={12} />
                  {fmt(item.steps)} pas
                </small>
              )}
            </button>
          );
        })}
      </div>
      <div className={s.status} role="status">
        {locked
          ? "En aperçu · Encore " + fmt(threshold - save.totalSteps) + " pas pour porter cette tenue."
          : worn
            ? "Tenue portée · " + description
            : "Essayage · " + description}
      </div>
      <div className={s.actions}>
        <button
          className={s.reset}
          disabled={outfitKey(look) === outfitKey(original)}
          onClick={() => tryOn(original)}
        >
          <RotateCcw size={16} />
          Origine
        </button>
        <button className="gold" disabled={worn || locked} onClick={apply}>
          {worn ? "Tenue équipée" : "Appliquer la tenue"}
        </button>
      </div>
      <div className={s.foot}>
        {!worn && <button onClick={() => tryOn(save.wardrobe)}>Annuler l’essayage</button>}
        <small>
          Les pièces se débloquent avec les pas cumulés. La tenue ne change ni vos ressources ni vos bonus de
          combat.
          {save.rpg.skin ? " Avec une coiffe, le diadème équipé reste actif et devient invisible." : ""}
        </small>
      </div>
    </section>
  );
}
