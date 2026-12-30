import { useState, type CSSProperties, type PointerEvent } from "react";
import { Check, ChevronLeft, ChevronRight, Lightbulb, LockKeyhole, RotateCcw, Undo2 } from "lucide-react";
import { UNIVERSES, UNIVERSE_BY_ID, type UniverseId } from "./gameData";
import { accepts, charts, hint, lines, solved } from "./starCharts";
import { isUniverseUnlocked, STAR_REWARD, type GameSave } from "./gameEngine";
import { artwork, fmt, Reward } from "./Art";
import { playCue } from "./soundscape";
import styles from "./constellations.module.css";

type Props = {
  save: GameSave;
  light: (id: UniverseId, path: number[]) => void;
  equip: (id: UniverseId | null) => void;
  close: () => void;
};

function Board({ save, id, light, equip, close }: { id: UniverseId } & Props) {
  const world = UNIVERSE_BY_ID[id];
  const chart = charts[id];
  const lit = save.constellations.includes(id);
  const equipped = save.aura === id;
  const [path, setPath] = useState([chart.walk[0]]);
  const [replay, setReplay] = useState(false);
  const [mark, setMark] = useState<number | null>(null);
  const [message, setMessage] = useState("");
  const [earned, setEarned] = useState(false);
  const locked = !isUniverseUnlocked(save, id);
  const won = lit && !replay;
  const display = won ? chart.walk : path;
  const last = display[display.length - 1];
  const next = hint(chart, path);

  function touch(index: number) {
    if (won || locked || index === last) return;
    const updated = [...path, index];
    if (!accepts(chart, updated)) {
      setMessage("Suivez un trait en pointillés depuis l’étoile dorée.");
      playCue("error");
      return;
    }
    setMessage("");
    setMark(null);
    setPath(updated);
    if (solved(chart, updated)) {
      if (!lit) {
        light(id, updated);
        setEarned(true);
      }
      playCue("reward");
      setReplay(false);
    } else playCue("star");
  }

  function drag(e: PointerEvent<HTMLDivElement>) {
    if (!e.buttons || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const bounds = e.currentTarget.getBoundingClientRect();
    const i = chart.stars.findIndex(
      ([x, y]) =>
        Math.hypot(
          ((e.clientX - bounds.left) / bounds.width) * 100 - x,
          ((e.clientY - bounds.top) / bounds.height) * 64 - y,
        ) < 6,
    );
    if (i !== -1 && i !== last && accepts(chart, [...path, i])) touch(i);
  }

  function reset(undo = false) {
    setMark(null);
    setMessage("");
    setEarned(false);
    setPath(undo ? path.slice(0, -1) : [chart.walk[0]]);
    setReplay(lit);
  }
  return (
    <>
      <div
        className={styles.chart}
        style={{ "--glow": chart.color, "--backdrop": artwork(world.image) } as CSSProperties}
      >
        <div className={styles.copy}>
          <small>{world.name}</small>
          <h2>{chart.title}</h2>
        </div>
        <div
          className={styles.sky}
          data-locked={locked}
          data-won={won}
          onPointerDown={(e) => {
            if (locked || won || e.button !== 0) return;
            const target = (e.target as Element).closest("button");
            if (target) touch(Number(target.dataset.star));
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={drag}
        >
          <svg viewBox="0 0 100 64" aria-hidden="true">
            {lines(chart).map(([a, b], i) => {
              const [x, y] = chart.stars[a],
                [u, v] = chart.stars[b];
              return <line key={i} x1={x} y1={y} x2={u} y2={v} />;
            })}
            <polyline points={display.map((i) => chart.stars[i].join(",")).join(" ")} />
          </svg>
          {chart.stars.map(([x, y], i) => (
            <button
              type="button"
              className={styles.star}
              key={i}
              data-star={i}
              data-active={last === i}
              data-lit={display.includes(i)}
              data-hint={mark === i}
              aria-label={"Étoile " + (i + 1) + (last === i ? " · départ" : mark === i ? " · indice" : "")}
              disabled={won || locked}
              style={{ left: x + "%", top: (y * 100) / 64 + "%" }}
              onClick={(e) => {
                if (e.detail === 0) touch(i);
              }}
            >
              <span />
            </button>
          ))}
        </div>
      </div>
      {locked ? (
        <p className={styles.lock}>
          <LockKeyhole /> Encore {fmt(world.unlockAt - save.totalSteps)} pas pour ouvrir ce monde.
        </p>
      ) : won ? (
        <>
          <div className={styles.prize}>
            <Check />
            {earned ? "Nouvelle aura" : "Aura"} · {chart.aura}
            {earned && <Reward {...STAR_REWARD} />}
          </div>
          <button
            className="gold"
            onClick={() => {
              equip(equipped ? null : id);
              close();
            }}
          >
            {equipped ? "Retirer l’aura" : "Équiper l’aura"}
          </button>
          <div className={styles.tools}>
            <button onClick={() => reset()}>
              <RotateCcw />
              Rejouer
            </button>
            <button onClick={close}>
              Continuer
              <ChevronRight />
            </button>
          </div>
        </>
      ) : (
        <>
          <div className={styles.prize}>
            <b>
              {path.length - 1} / {chart.walk.length - 1} traits
            </b>
            {lit ? "Entraînement" : <Reward {...STAR_REWARD} />}
          </div>
          <p className={styles.instruction} role="status">
            {next === null
              ? "Impasse. Annulez un ou plusieurs traits pour changer de chemin."
              : message ||
                "Depuis l’étoile dorée, touchez les étoiles reliées. Passez une seule fois sur chaque trait."}
          </p>
          <div className={styles.tools}>
            <button onClick={() => reset(true)} disabled={path.length < 2}>
              <Undo2 />
              Annuler
            </button>
            <button onClick={() => reset()} disabled={path.length < 2}>
              <RotateCcw />
              Repartir
            </button>
            <button
              onClick={() => {
                setMark(next);
                setMessage("Rejoignez l’étoile entourée de vert.");
              }}
              disabled={next === null}
            >
              <Lightbulb />
              Indice
            </button>
          </div>
        </>
      )}
    </>
  );
}

export function Constellations(props: Props) {
  const { save } = props;
  const [index, select] = useState(() => UNIVERSES.findIndex((w) => w.id === save.activeUniverseId));
  return (
    <section className={styles.gallery} aria-label="Constellations">
      <div className="eyebrow">
        Constellations · {save.constellations.length} / {UNIVERSES.length}
      </div>
      <Board key={index} id={UNIVERSES[index].id} {...props} />
      <div className={styles.pager}>
        <button
          aria-label="Constellation précédente"
          onClick={() => select((index + UNIVERSES.length - 1) % UNIVERSES.length)}
        >
          <ChevronLeft />
        </button>
        {UNIVERSES.map((world, i) => (
          <button key={world.id} aria-current={index === i} aria-label={world.name} onClick={() => select(i)}>
            <span
              style={{ color: save.constellations.includes(world.id) ? charts[world.id].color : undefined }}
            >
              {save.constellations.includes(world.id) ? "✦" : "◇"}
            </span>
          </button>
        ))}
        <button aria-label="Constellation suivante" onClick={() => select((index + 1) % UNIVERSES.length)}>
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}
