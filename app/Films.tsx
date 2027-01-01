import { useEffect, useEffectEvent, useState } from "react";
import { ChevronsRight, ChevronRight, Pause, Play, Clock, Check } from "lucide-react";
import { useReadAloud } from "./Narration";
import { artwork } from "./Art";
import { portrait } from "./VillagerArt";
import { Atmosphere } from "./Atmosphere";
import { chapters } from "./chronicles";
import type { GameSave } from "./gameEngine";
import type { Universe } from "./gameData";
import { phases, type LightMode } from "./expansion";
import { playCue } from "./soundscape";
import styles from "./film.module.css";

const lines = [
  [
    "Dans la poche de votre manteau, une graine répond aux trois coups.",
    "Une lumière hésite au bord du chemin. Elle n’a encore jamais eu de nom.",
  ],
  [
    "Sur le pont royal, une armure vide se tourne vers vous.",
    "Un battement de cœur monte des caves de la tour. L’ombre cherche son petit.",
  ],
  [
    "Au milieu des annonces, un drone fredonne les trois notes de la forêt.",
    "Le feu passe au vert. Une voix sur la bande interdite murmure « maintenant ».",
  ],
  [
    "À la dernière fenêtre, une femme lève une lampe.",
    "Dans son bec, le messager du cimetière tient la seule clef qui n’a pas rouillé.",
  ],
  [
    "Sous le verre du dôme, une machine attend sa première leçon de botanique.",
    "Sagan efface la ligne d’arrivée de sa carte. « Essaie encore. »",
  ],
  [
    "Tala entrouvre sa main. Le jade y a pris racine.",
    "Une statue brise des siècles de silence. Elle fait exactement un pas.",
  ],
  [
    "Dans sa mémoire, Aël vous attend depuis demain.",
    "Il manque une mesure au chant d’Orion. Posez le pied sur le premier nuage.",
  ],
];
export function Lighting({
  mode,
  change,
  world,
}: {
  mode: LightMode;
  change: (m: LightMode) => void;
  world: Universe;
}) {
  return (
    <>
      <div className="eyebrow">Paysage</div>
      <h2>Cycle de lumière</h2>
      <button className="action-row" aria-pressed={mode === "auto"} onClick={() => change("auto")}>
        <Clock /> Heure locale {mode === "auto" && <Check />}
      </button>
      <p>Aube à 5 h, jour à 8 h, crépuscule à 18 h et nuit à 21 h. Choisissez une lumière pour la garder.</p>
      <div className={styles.hours}>
        {(Object.keys(phases) as (keyof typeof phases)[]).map((id) => (
          <button key={id} aria-pressed={mode === id} onClick={() => change(id)}>
            <span data-phase={id} style={{ backgroundImage: artwork(world.image) }} />
            {phases[id]}
          </button>
        ))}
      </div>
    </>
  );
}
export function Film({
  world,
  save,
  quiet,
  close,
}: {
  world: Universe;
  save: GameSave;
  quiet: boolean;
  close: () => void;
}) {
  const [scene, cut] = useState(0),
    [paused, pause] = useState(quiet);
  const cast = world.encounters[scene - 1];
  const text =
    scene === 0
      ? chapters[world.id].opening
      : world.order === 5 &&
          scene === 2 &&
          save.journal.some((e) => e.encounterId === "nyx" && e.choice === "Suivre son signal")
        ? "Trois notes de Nyx traversent le casque de Sagan. Elles dessinent une route qui ne figure sur aucune carte."
        : lines[world.order - 1][scene - 1];
  function next() {
    if (scene === 2) close();
    else {
      playCue("star");
      cut(scene + 1);
    }
  }
  const voice = useReadAloud(text, cast?.id ?? "narrateur", paused, () => pause(false));
  const autoplay = useEffectEvent(next);
  const running = useEffectEvent(() => !document.hidden && !paused);
  const silent = useEffectEvent(() => !voice.busy.current);
  useEffect(() => {
    let time = 0,
      last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      if (running()) time += Math.min(now - last, 250);
      last = now;
      if (running() && time >= 5250 && silent()) {
        clearInterval(timer);
        autoplay();
      }
    }, 100);
    return () => clearInterval(timer);
  }, [scene]);
  return (
    <section className={styles.film} data-paused={paused} aria-label="Cinématique">
      <div className={styles.shot} data-shot={scene} key={scene}>
        <div className={styles.back} style={{ backgroundImage: artwork(world.image) }} />
        {cast && (
          <div
            className={styles.actor}
            style={{ backgroundImage: artwork(portrait(cast.id)) }}
          />
        )}
        <Atmosphere weather={world.ambient} twilight={scene === 1} quiet={quiet} paused={paused} />
      </div>
      <div className={styles.chapter}>
        <span className="eyebrow">{world.chapter}</span>
        <strong>{world.name}</strong>
      </div>
      <div className={styles.lines}>
        <p key={text} aria-live="polite">
          {text}
        </p>
        <div className={styles.progress}>
          {[0, 1, 2].map((n) => (
            <i key={n} data-lit={n <= scene} />
          ))}
        </div>
        <footer>
          {voice.control}
          <button aria-label={paused ? "Lire la scène" : "Pause cinéma"} onClick={() => pause(!paused)}>
            {paused ? <Play /> : <Pause />}
          </button>
          <button onClick={close}>
            Passer <ChevronsRight size={17} />
          </button>
          <button onClick={next}>
            {scene === 2 ? "Terminer" : "Suite"} <ChevronRight size={17} />
          </button>
        </footer>
      </div>
    </section>
  );
}
