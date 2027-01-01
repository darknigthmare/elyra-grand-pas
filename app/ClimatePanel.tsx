import { useState, type CSSProperties } from "react";
import {
  Bird,
  Camera,
  Check,
  ChevronRight,
  CloudSun,
  Footprints,
  LockKeyhole,
  Map,
  Sparkles,
} from "lucide-react";
import { UNIVERSES, type UniverseId } from "./gameData";
import { artwork, Reward, fmt } from "./Art";
import { Narrate } from "./Narration";
import { type LightMode, skyAt, seasons, phases } from "./expansion";
import type { SkyWeather } from "./weather";
import type { GameSave } from "./gameEngine";
import { playCue } from "./soundscape";
import { Migrant, Phenomenon } from "./ClimateArt";
import {
  type Branch,
  branchGoal,
  branchRewards,
  choosePath,
  climateStatus,
  finishPath,
  focusGoal,
  followBird,
  gateAt,
  migrants,
  migration,
  passages,
  photoReward,
  takePhoto,
} from "./climate";
import styles from "./climate.module.css";

type PanelProps = {
  save: GameSave;
  commit: (s: GameSave) => void;
  weather?: SkyWeather;
  lightMode: LightMode;
  quiet: boolean;
  onSky: () => void;
  onWalk: (id: UniverseId) => void;
};
type Page = "Oiseaux" | "Passages" | "Album";
const pages: Page[] = ["Oiseaux", "Passages", "Album"];
const forks: Branch[] = [1, 2];

function Meter({ title, steps, total }: { title: string; steps: number; total: number }) {
  return (
    <div className={styles.meter}>
      <div>
        <b>{title}</b>
        <span>
          {fmt(steps)} / {fmt(total)} pas
        </span>
      </div>
      <div
        role="progressbar"
        aria-label={title}
        aria-valuenow={steps}
        aria-valuemin={0}
        aria-valuemax={total}
      >
        <span style={{ width: (100 * steps) / total + "%" }} />
      </div>
    </div>
  );
}

function Backdrop({ world, index }: { world: number; index?: number }) {
  return (
    <div className={styles.cover} style={{ "--art": artwork(UNIVERSES[world].image) } as CSSProperties}>
      {index !== undefined ? <Migrant bird={index} /> : <Phenomenon w={world} />}
      <span>{UNIVERSES[world].name}</span>
    </div>
  );
}

function Crossing({ save }: { save: GameSave }) {
  const { p, remaining, goal } = climateStatus(save);
  return (
    <svg viewBox="0 0 200 44" className={styles.chart} fill="none" strokeLinecap="round" aria-hidden="true">
      {forks.map((k) => {
        const y = k === 1 ? 10 : 34;
        const d = "M10 22H37L57 " + y + "H138L159 22H190";
        const progress = p.finish & k ? 100 : p.branch === k ? Math.max(12, (p.steps * 100) / goal) : 0;
        return (
          <g key={k}>
            <path d={d} stroke="#04101f" strokeWidth="5" />
            <path d={d} stroke="#8ba1b7" strokeWidth="1.5" strokeDasharray="1 3" />
            {!!progress && (
              <path
                pathLength="100"
                d={d}
                stroke="var(--glow)"
                strokeWidth="2.5"
                strokeDasharray={progress + " 100"}
              />
            )}
            <circle cx="96" cy={y} r={7} fill={progress ? "var(--glow)" : "#c5dae0"} />
            <text x="96" y={y + 3} textAnchor="middle" fill="#051c28" fontSize="9" fontWeight="900">
              {k}
            </text>
          </g>
        );
      })}
      {[10, 190].map((x, i) => (
        <path
          key={x}
          transform={"translate(" + x + " 22)"}
          stroke="#051826"
          strokeWidth="2"
          fill={(!i && !remaining) || p.finish || (goal && goal === p.steps) ? "#ffdc83" : "#8190a3"}
          d="M0 -8L7 0 0 8 -7 0Z"
        />
      ))}
    </svg>
  );
}

function Album({ save, initial, onWalk }: { save: GameSave; initial: number; onWalk: PanelProps["onWalk"] }) {
  const { photos, places, paths } = save.climate;
  const [picked, pick] = useState(initial);
  const position = photos.indexOf(picked);
  const bird = migrants[picked];
  const found = position !== -1;
  const number = paths.reduce((sum, p) => sum + Number(p.finish > 0), 0);
  return (
    <>
      <h3>
        Portraits en vol · {photos.length} / {migrants.length}
      </h3>
      <div className={styles.strip}>
        {migrants.map((m, i) => (
          <button
            key={m.name}
            onClick={() => pick(i)}
            data-found={photos.includes(i)}
            aria-label={m.name + (photos.includes(i) ? " · observé" : " · à découvrir")}
            aria-pressed={i === picked}
          >
            <Migrant bird={i} />
          </button>
        ))}
      </div>
      {found && <Backdrop world={places[position]} index={picked} />}
      <div className={styles.row}>
        <h3>{bird.name}</h3>
        <Narrate text={bird.name + ". " + (found ? bird.story : bird.hint)} />
      </div>
      <p>{found ? bird.story : bird.hint + " Suivez son vol pour ajouter ce portrait."}</p>
      <h3>
        Trésors du ciel · {number} / {paths.length}
      </h3>
      {passages.map((passage, i) => {
        const w = UNIVERSES[i];
        const p = paths[i];
        const locked = save.totalSteps < w.unlockAt;
        return (
          <details key={w.id} className={styles.record}>
            <summary>
              {p.finish ? <Check size={18} /> : locked ? <LockKeyhole size={17} /> : <Map size={17} />}
              <span>
                {p.finish ? passage.treasure : passage.name}
                <small>{w.name}</small>
              </span>
              <ChevronRight size={17} />
            </summary>
            <p>
              {locked
                ? "Ce monde s’ouvre à " + fmt(w.unlockAt) + " pas cumulés."
                : p.finish
                  ? passage.omen
                  : "Le phénomène apparaît à " + fmt(gateAt(i)) + " pas dans cette région."}
            </p>
            {forks.map(
              (k) =>
                !!(p.finish & k) && (
                  <p key={k}>
                    <strong>{passage.routes[k - 1][0]}</strong>
                    <br />
                    {passage.routes[k - 1][1]}
                  </p>
                ),
            )}
            {!locked && (
              <button className={styles.secondary} onClick={() => onWalk(w.id)}>
                <Footprints size={17} />
                Marcher ici
              </button>
            )}
          </details>
        );
      })}
    </>
  );
}

export function ClimatePanel({ save, commit, quiet, weather, lightMode, onSky, onWalk }: PanelProps) {
  const { w, p, remaining, goal, ready } = climateStatus(save);
  const world = UNIVERSES[w],
    gate = passages[w];
  const a = save.climate.watch;
  const phase = lightMode === "auto" ? skyAt(new Date().getHours()) : lightMode;
  const flight = migration(save, phase, weather);
  const bird = a?.bird ?? flight.bird;
  const known = save.climate.photos.includes(bird);
  const incoming = a && a.world !== w;
  const [page, go] = useState<Page>(!a && (p.branch || (!remaining && !p.finish)) ? "Passages" : "Oiseaux");
  const [last, remember] = useState(save.climate.photos.at(-1) ?? bird);
  const [report, announce] = useState("");
  const alert = ready || (!remaining && !p.finish && !p.branch);
  const glow = page === "Passages" ? gate.tint : migrants[bird].tint;
  function apply(next: GameSave, text: string, complete = false) {
    if (next === save) return;
    commit(next);
    announce(text);
    playCue(complete ? "reward" : "star");
  }
  function snap() {
    apply(
      takePhoto(save),
      migrants[bird].name + " rejoint l’album. Vous recevez 4 feuilles et 1 étincelle.",
      true,
    );
    remember(bird);
    go("Album");
  }
  const done = save.climate.photos.length === migrants.length;
  return (
    <section className={styles.panel} data-quiet={quiet} style={{ "--glow": glow } as CSSProperties}>
      <span className="eyebrow">
        {seasons[flight.season].name} · {phases[phase]}
      </span>
      <h2>Migrations</h2>
      <div className={styles.tabs}>
        {pages.map((t) => (
          <button
            key={t}
            aria-pressed={page === t}
            onClick={() => {
              go(t);
              announce("");
            }}
          >
            {t}
            {((t === "Passages" && alert) || (t === "Oiseaux" && a?.steps === focusGoal)) && (
              <i aria-label="Découverte disponible">✦</i>
            )}
          </button>
        ))}
      </div>
      <div role="status" className={styles.report}>
        {report}
      </div>
      {page === "Album" ? (
        <Album save={save} initial={last} onWalk={onWalk} />
      ) : page === "Oiseaux" ? (
        <>
          <Backdrop world={a?.world ?? w} index={bird} />
          <div className={styles.row}>
            <h3>{migrants[bird].name}</h3>
            <span className={styles.count}>
              <Camera size={16} /> {save.climate.photos.length} / 7
            </span>
          </div>
          <p>{known ? migrants[bird].story : migrants[bird].hint}</p>
          {a ? (
            <>
              <Meter title="Approche" steps={a.steps} total={focusGoal} />
              {incoming && (
                <p>
                  Cette piste vous attend dans le monde indiqué sur le portrait. Vos pas d’ici ne la font pas
                  avancer.
                </p>
              )}
              {incoming || a.steps !== focusGoal ? (
                <button className="gold" onClick={() => onWalk(UNIVERSES[a.world].id)}>
                  <Footprints size={19} />
                  {incoming ? "Rejoindre la piste" : "Retour au sentier"}
                </button>
              ) : (
                <button className="gold" onClick={snap}>
                  <Camera size={20} /> Photographier
                </button>
              )}
            </>
          ) : known ? (
            <button
              className={styles.secondary}
              onClick={() => {
                remember(bird);
                go("Album");
              }}
            >
              <Check size={19} />
              Voir le portrait
            </button>
          ) : (
            <>
              <div className={styles.row}>
                <strong>{focusGoal} pas ici</strong>
                <Reward {...photoReward} />
              </div>
              <button
                className="gold"
                onClick={() =>
                  apply(
                    followBird(save, phase, weather),
                    "Piste suivie. Vous pourrez prendre la photo à l’arrêt, même après le départ de la volée.",
                  )
                }
              >
                <Bird size={20} />
                Suivre cet oiseau
              </button>
            </>
          )}
          {!a && (
            <div className={styles.forecast}>
              <Migrant bird={flight.next} />
              <span>
                <small>Prochain vol dans {flight.remaining} pas</small>
                {migrants[flight.next].name}
              </span>
            </div>
          )}
          <p className={styles.tip}>
            {done
              ? "Les sept portraits sont réunis. Vous pouvez les revoir dans l’album."
              : "La saison, la lumière et la météo déplacent les volées. À ciel constant, les sept oiseaux passent ici à tour de rôle."}
          </p>
        </>
      ) : (
        <>
          <Backdrop world={w} />
          <div className={styles.row}>
            <h3>{gate.name}</h3>
            <span className={styles.count}>
              <Map size={16} />
              {Number(!!(p.finish & 1)) + Number(!!(p.finish & 2))} / 2
            </span>
          </div>
          {remaining ? (
            <>
              <p>
                Une anomalie se prépare au-dessus du sentier. Quand elle apparaîtra, deux voies s’ouvriront
                ici.
              </p>
              <Meter title="Phénomène rare" steps={gateAt(w) - remaining} total={gateAt(w)} />
              <button className="gold" onClick={() => onWalk(world.id)}>
                <Footprints size={20} />
                Marcher encore {fmt(remaining)} pas
              </button>
            </>
          ) : (
            <>
              <p>{gate.omen}</p>
              <Crossing save={save} />
              {p.branch ? (
                <>
                  <h3>{gate.routes[p.branch - 1][0]}</h3>
                  <Meter title="Passage secret" steps={p.steps} total={goal} />
                  {ready ? (
                    <button
                      className="gold"
                      onClick={() =>
                        apply(
                          finishPath(save),
                          p.finish ? "Les deux chemins sont tracés." : "Trésor obtenu · " + gate.treasure,
                          true,
                        )
                      }
                    >
                      <Sparkles size={20} />
                      Découvrir l’arrivée
                    </button>
                  ) : (
                    <button className="gold" onClick={() => onWalk(world.id)}>
                      <Footprints size={20} />
                      Retour au sentier
                    </button>
                  )}
                  <p className={styles.tip}>
                    Suivez les bornes lumineuses. Chaque pas ici fait aussi avancer votre voyage.
                  </p>
                </>
              ) : (
                <>
                  {!p.finish && (
                    <p className={styles.tip}>Choisissez votre première voie. L’autre restera ouverte.</p>
                  )}
                  {forks.map((k) => {
                    const [name, note] = gate.routes[k - 1];
                    return p.finish & k ? (
                      <div key={k} className={styles.entry}>
                        <strong>
                          <Check size={18} /> {name}
                        </strong>
                        <p>{note}</p>
                      </div>
                    ) : (
                      <button
                        key={k}
                        className={styles.route}
                        onClick={() => apply(choosePath(save, k), "Départ de la piste · " + name)}
                      >
                        <span>
                          <i>{k}</i>
                          {name}
                          <ChevronRight size={18} />
                        </span>
                        <span>
                          {branchGoal(w, k)} pas <Reward {...branchRewards[k - 1]} />
                        </span>
                      </button>
                    );
                  })}
                </>
              )}
            </>
          )}
          {p.finish > 0 && (
            <div className={styles.row}>
              <strong>{gate.treasure}</strong>
              <button
                className={styles.link}
                onClick={() => {
                  announce("");
                  go("Album");
                }}
              >
                Album <ChevronRight size={15} />
              </button>
            </div>
          )}
        </>
      )}
      {page !== "Album" && (
        <button className={styles.skyLink} onClick={onSky}>
          <CloudSun size={19} />
          {weather?.name ?? world.weather} · {phases[phase]} <ChevronRight size={17} />
        </button>
      )}
    </section>
  );
}
