import { useState } from "react";
import { Shell, Moon, Feather, Flame, ChevronRight, Check, Footprints } from "lucide-react";
import { UNIVERSES, UNIVERSE_BY_ID } from "./gameData";
import { fmt, Reward } from "./Art";
import { habitat, life } from "./wilds";
import {
  choosePassage,
  finales,
  gates,
  lightBeacon,
  restoredCount,
  stage,
  symbols,
  visitSea,
} from "./oreane";
import type { GameSave } from "./gameEngine";
import { playCue } from "./soundscape";
import { Narrate } from "./Narration";
import styles from "./oreane.module.css";

const icons = [Moon, Feather, Flame];
export function OreanePanel({
  save,
  commit,
  returnToRoad,
  onField,
}: {
  save: GameSave;
  commit: (s: GameSave) => void;
  returnToRoad: () => void;
  onField: (w: number) => void;
}) {
  const o = save.oreane;
  const [notes, setNotes] = useState<number[]>([]);
  const [mistake, incorrect] = useState(false);
  const count = restoredCount(save);
  const { index, destination, remaining, goal } = stage(o);
  const scene = gates[index];
  const [title, end] = finales[o.choices[2] ?? 0];
  function travel(active: boolean) {
    commit(visitSea(save, active));
    returnToRoad();
  }
  function touch(n: number) {
    const next = notes.concat(n);
    incorrect(false);
    if (next.length === 3) {
      const after = lightBeacon(save, next);
      if (after === save) {
        incorrect(true);
        setNotes([]);
        return;
      }
      commit(after);
      playCue("unlock");
    } else {
      setNotes(next);
      playCue("star");
    }
  }
  if (count < 7)
    return (
      <div className={styles.log}>
        <div className="eyebrow">
          <Shell /> Monde VIII · {count} / 7
        </div>
        <h2>La mer suspendue</h2>
        <p>
          Les racines du Grand Arbre plongent dans un océan au-dessus des étoiles. Restaurez les sept
          sanctuaires pour y monter.
        </p>
        <small>
          Chaque observation et chaque arche ouverte apportent un point. Protéger un habitat en apporte deux,
          étudier un phénomène en apporte un.
        </small>
        {UNIVERSES.map((u, w) => {
          const h = habitat(save, w),
            locked = save.totalSteps < u.unlockAt;
          return (
            <button key={u.id} disabled={locked} className={styles.place} onClick={() => onField(w)}>
              <span>{life[w].habitat}</span>
              <b>
                {locked ? (
                  fmt(u.unlockAt) + " pas"
                ) : h.tier === 3 ? (
                  <Check aria-label="Sanctuaire" />
                ) : (
                  h.points + " / 6"
                )}
              </b>
              {!locked && <ChevronRight size={15} />}
            </button>
          );
        })}
      </div>
    );
  return (
    <div className={styles.log}>
      <div className="eyebrow">
        <Shell size={17} /> Monde VIII · Oréane
      </div>
      <h2>{o.solved ? title : o.active ? destination : "La mer suspendue"}</h2>
      <div className={styles.tide}>
        <div>
          {["Embarcadère", "Volière", "Jardins", "Phare"].map((name, i) => (
            <span key={name} data-lit={i < index || o.solved}>
              {i < index || o.solved ? "✦" : "◇"}
              <br />
              {name}
            </span>
          ))}
        </div>
        <b>
          {fmt(o.steps)} / {fmt(goal)} pas
        </b>
      </div>
      {!o.active ? (
        <>
          <p>
            Sept sanctuaires allumés. Entre les branches, une barque vous attend. Trois escales, puis un phare
            à rallumer. Comptez entre 2 800 et 3 400 pas selon vos choix.
          </p>
          <small>
            Le sentier de {UNIVERSE_BY_ID[save.activeUniverseId].name} reste relié à Oréane et avance aussi.
            Chaque pas compte une seule fois dans votre total. La seconde traversée se met en pause.
          </small>
          <button className="gold" onClick={() => travel(true)}>
            {o.steps ? "Revenir à Oréane" : "Entrer dans Oréane"}
          </button>
        </>
      ) : o.solved ? (
        <>
          <p>{end}</p>
          <Narrate text={end} />
          <div className={styles.prize}>
            Le cœur du phare est au musée. <Reward leaves={120} sparks={12} />
          </div>
        </>
      ) : remaining ? (
        <p>
          Encore {fmt(remaining)} pas jusqu’à cette escale. Vous pourrez choisir votre itinéraire à l’arrêt.
        </p>
      ) : scene ? (
        <>
          <p>{scene.story}</p>
          {scene.choices.map(([name], i) => (
            <button
              key={name}
              className={styles.place}
              onClick={() => {
                commit(choosePassage(save, index, i));
                playCue("star");
              }}
            >
              <span>{name}</span>
              <b>{i ? "+200 pas" : "Direct"}</b>
              <ChevronRight size={15} />
            </button>
          ))}
        </>
      ) : (
        <>
          <p>
            Trois marques brillent sur la porte. Touchez-les dans l’ordre en vous aidant des souvenirs de la
            barque et de la volière.
          </p>
          <div className={styles.notes}>
            {icons.map((Icon, i) => (
              <button key={i} disabled={notes.includes(i)} onClick={() => touch(i)}>
                <Icon />
                <span>{symbols[i]}</span>
              </button>
            ))}
          </div>
          <button className="subtle" disabled={!notes.length} onClick={() => setNotes([])}>
            Effacer la séquence
          </button>
          <small role="status">
            {mistake
              ? "Le phare reste sombre. Relisez les deux premiers indices et réessayez."
              : notes.map((i) => symbols[i]).join(" → ") || "À vous de jouer"}
          </small>
        </>
      )}
      {o.choices.length > 0 && (
        <div className={styles.memory}>
          {o.choices.map((choice, i) => (
            <div key={i}>
              <strong>
                {gates[i].name} · {gates[i].choices[choice][0]}
              </strong>
              <p>{gates[i].choices[choice][1]}</p>
            </div>
          ))}
        </div>
      )}
      {o.active && (
        <>
          <button className="gold" onClick={returnToRoad}>
            <Footprints size={17} />
            {o.solved ? "Flâner sur la mer" : "Retour au voyage"}
          </button>
          <button className="subtle" onClick={() => travel(false)}>
            Quitter Oréane et garder ma progression
          </button>
        </>
      )}
    </div>
  );
}
