import { useState, useEffect, useEffectEvent } from "react";
import {
  Anchor,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronRight,
  Compass,
  Crown,
  Footprints,
  Gem,
  KeyRound,
  Lightbulb,
  LockKeyhole,
  Moon,
  RotateCcw,
  Sailboat,
  ShipWheel,
  Sparkles,
  Star,
  Sun,
  Wind,
} from "lucide-react";
import { fmt, Reward } from "./Art";
import { Narrate } from "./Narration";
import { playCue } from "./soundscape";
import type { GameSave } from "./gameEngine";
import {
  caverns,
  connected,
  dock,
  dressShip,
  finishDepths,
  harmonize,
  lanes,
  lift,
  outcomes,
  plotCourse,
  ports,
  resetDials,
  resetVault,
  sailing,
  series,
  tryDoor,
  tuneHint,
  underOpen,
  type DeepSection,
} from "./deep";
import { collected, columns, complete, entrance, exit, mazeFor, rooms, sigils, solution } from "./deepVault";
import { Crystal, Descent, Emblem, OceanChart, Seascape } from "./DeepArt";
import styles from "./deep.module.css";

type Base = { save: GameSave; commit: (s: GameSave) => void; returnToRoad: () => void };
type Jump = { go: (next: DeepSection) => void };
type Props = Base & { section: DeepSection; quiet: boolean };
const tabs = [
  ["ocean", "Océan", Sailboat],
  ["vault", "Donjon", KeyRound],
  ["abyss", "Nacréa", Gem],
] as const;

export function DeepPanel({ section, quiet, ...props }: Props) {
  const [page, go] = useState(section);
  return (
    <div className={styles.panel} data-still={quiet}>
      <div className={styles.tabs}>
        {tabs.map(([id, label, Icon]) => (
          <button key={id} onClick={() => go(id)} aria-pressed={page === id}>
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>
      {page === "ocean" ? (
        <Ocean {...props} go={go} />
      ) : page === "abyss" ? (
        <Abyss {...props} go={go} />
      ) : (
        <Daily {...props} />
      )}
    </div>
  );
}
function Road({ steps, back }: { steps: number; back: () => void }) {
  return (
    <button className="gold" onClick={back}>
      <Footprints size={18} />
      {steps ? "Marcher · encore " + fmt(steps) + " pas" : "Revenir au sentier"}
    </button>
  );
}
function Outfit({ save, commit }: Base) {
  return (
    <div className={styles.outfit}>
      {series.map((options, i) => (
        <fieldset key={i}>
          <legend>{["Bois de la coque", "Toile des voiles", "Emblème"][i]}</legend>
          <div>
            {options.map((entry, j) => {
              const name = typeof entry === "string" ? entry : entry[0];
              return (
                <button
                  key={name}
                  onClick={() => {
                    commit(dressShip(save, i, j));
                    playCue("star");
                  }}
                  aria-pressed={save.deep.boat[i] === j}
                >
                  {typeof entry === "string" ? (
                    <svg viewBox="-20 -20 40 40">
                      <Emblem mark={j} />
                    </svg>
                  ) : (
                    <i style={{ background: entry[1] }} />
                  )}
                  <span>{name}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
      <small>Votre bateau garde chaque modification, même après un changement de port.</small>
    </div>
  );
}

const mapY = (n: number) => (n - 25) * 5;
function Chart({ save, commit }: Base) {
  const { port, ports: seen, course } = save.deep;
  const { wind, cost } = sailing(save);
  const from = ports[port],
    to = ports[course ?? port];
  const percentage = cost ? Math.min(1, wind / cost) : 1;
  const fraction = Math.max(0.35, Math.min(0.65, percentage));
  return (
    <div className={styles.chart} aria-label="Carte des escales" role="group">
      <OceanChart selected={course} from={port} seen={seen} />
      <svg className={styles.mapArt} viewBox="0 0 640 390" preserveAspectRatio="none" aria-hidden="true">
        {lanes.map(([a, b]) => {
          const active = a === port || b === port,
            courseLine = active && (course === a || course === b);
          return (
            <line
              key={a + "-" + b}
              stroke={courseLine ? "#ffd065" : active ? "#b0effb" : "#66919e"}
              strokeDasharray={courseLine ? "" : "3 10"}
              strokeLinecap="round"
              strokeWidth={active ? 5 : 3}
              x1={6.4 * ports[a].x}
              x2={6.4 * ports[b].x}
              y1={mapY(ports[a].y)}
              y2={mapY(ports[b].y)}
            />
          );
        })}
      </svg>
      {ports.map(({ x, y, name }, i) => (
        <button
          key={i}
          style={{ left: x + "%", top: mapY(y) / 3.9 + "%" }}
          disabled={!connected(port, i)}
          aria-current={port === i ? "location" : undefined}
          aria-pressed={course === i}
          aria-label={"Cap vers " + name}
          title={name}
          onClick={() => commit(plotCourse(save, i))}
          data-seen={seen.includes(i)}
        >
          <span>{port === i ? <Anchor size={17} /> : i + 1}</span>
        </button>
      ))}
      {course !== null && percentage > 0 && percentage < 1 && (
        <span
          className={styles.pin}
          style={{
            left: from.x + (to.x - from.x) * fraction + "%",
            top: mapY(from.y + (to.y - from.y) * fraction) / 3.9 + "%",
          }}
        >
          <Sailboat size={18} />
        </span>
      )}
    </div>
  );
}
function Ocean(props: Base & Jump) {
  const { save, commit, go, returnToRoad } = props;
  const [wardrobe, edit] = useState(false);
  const { port, course, ports: seen, boat } = save.deep;
  const { wind, visited, cost, remaining } = sailing(save);
  const percent = course === null ? 0 : cost ? 1 - remaining / cost : 1;
  const horizon = course ?? port;
  return (
    <>
      <div className={styles.head}>
        <h2>L’océan de corail</h2>
        <b>
          <Wind size={17} /> {fmt(wind)} pas de vent
        </b>
      </div>
      <div className={styles.split}>
        <div className={styles.column}>
          <div className={styles.picture}>
            <Seascape boat={boat} port={horizon} progress={percent} />
            <span className={styles.tag}>
              {course === null ? <Anchor size={15} /> : <Compass size={15} />}
              {horizon + 1} · {ports[horizon].name}
            </span>
          </div>
          <button className={styles.secondary} aria-pressed={wardrobe} onClick={() => edit(!wardrobe)}>
            <ShipWheel size={17} />
            {wardrobe ? "Reprendre la navigation" : "Personnaliser le bateau"}
          </button>
          {!wardrobe && <Chart {...props} />}
          {wardrobe && <p>Votre embarcation · {seen.length} / 8 ports explorés</p>}
        </div>
        {wardrobe ? (
          <Outfit {...props} />
        ) : (
          <div className={styles.column}>
            {course === null ? (
              <div className={styles.story} role="status">
                <strong>
                  {ports[port].token} <Narrate text={ports[port].view} />
                </strong>
                <p>{ports[port].view}</p>
                <small>
                  Chaque pas fournit du vent pour une nouvelle traversée. Les retours sont gratuits.
                </small>
              </div>
            ) : (
              <div className={styles.story} role="status">
                <strong>{ports[course].name}</strong>
                <div
                  className={styles.bar}
                  role="progressbar"
                  aria-valuenow={Math.round(percent * 100)}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Traversée"
                >
                  <i style={{ width: percent * 100 + "%" }} />
                </div>
                <p>
                  {visited
                    ? "Passage connu · retour gratuit"
                    : fmt(Math.min(wind, cost)) + " / " + fmt(cost) + " pas de vent"}
                </p>
                {!visited && (
                  <small>
                    Première escale <Reward leaves={8} sparks={1} />
                  </small>
                )}
                {remaining ? (
                  <Road steps={remaining} back={returnToRoad} />
                ) : (
                  <button
                    className="gold"
                    onClick={() => {
                      commit(dock(save));
                      playCue(visited ? "star" : "reward");
                    }}
                  >
                    <Anchor size={17} />
                    Accoster
                  </button>
                )}
                <button className={styles.cancel} onClick={() => commit(plotCourse(save, null))}>
                  Annuler le cap
                </button>
              </div>
            )}
            <div className={styles.sub}>
              <b>Choisir un cap</b>
              <span>{seen.length} / 8 ports</span>
            </div>
            <div className={styles.links}>
              {ports.map(
                (p, i) =>
                  connected(port, i) && (
                    <button key={i} aria-pressed={course === i} onClick={() => commit(plotCourse(save, i))}>
                      <b>{i + 1}</b>
                      <span>{p.name}</span>
                      <small>{seen.includes(i) ? "Libre" : fmt(p.wind) + " pas"}</small>
                      <ChevronRight size={16} />
                    </button>
                  ),
              )}
            </div>
            <button className={styles.secondary} onClick={() => go("abyss")}>
              {underOpen(save) ? <Gem size={17} /> : <LockKeyhole size={17} />}
              {underOpen(save) ? "Plonger vers Nacréa" : "Monde IX · " + seen.length + " / 4 ports"}
            </button>
          </div>
        )}
      </div>
      {seen.length > 1 && (
        <details>
          <summary>Journal de bord · {seen.length} souvenirs</summary>
          {seen.map((i) => (
            <div key={i} className={styles.log}>
              <b>
                {ports[i].name} · {ports[i].token}
              </b>
              <p>{ports[i].view}</p>
            </div>
          ))}
        </details>
      )}
    </>
  );
}

function Dials({ save, commit }: Base) {
  const { floor, puzzle } = save.deep;
  const [guide, assist] = useState(false);
  const hint = tuneHint(puzzle);
  function turn(i: number) {
    const next = harmonize(save, i);
    commit(next);
    playCue(next.deep.stones === floor ? "star" : "unlock");
  }
  return (
    <>
      <p>
        Orientez les trois pointes vers le haut. Un toucher fait tourner la gemme et sa voisine de droite. La
        troisième entraîne la première.
      </p>
      <div className={styles.dials}>
        {puzzle.map((n, i) => (
          <button
            data-on={n === 0}
            key={i}
            onClick={() => turn(i)}
            aria-label={"Gemme " + (i + 1) + " · " + ["alignée", "bas à droite", "bas à gauche"][n]}
          >
            <svg viewBox="-41 -46 82 92" aria-hidden="true">
              <circle
                r="35"
                stroke={n === 0 ? "#ffe09b" : "#69748d"}
                strokeWidth={n === 0 ? 2 : 1}
                fill="#0b182c"
              />
              <g style={{ transform: "rotate(" + n * 120 + "deg)" }}>
                <Crystal tone={caverns[floor].tone} />
                <path fill="#fff2b6" stroke="#382238" d="M0-41 7-29H-7Z" />
              </g>
            </svg>
            <b>
              {i + 1}
              {n === 0 && <Check size={14} />}
            </b>
          </button>
        ))}
      </div>
      <div className={styles.pair}>
        <button className={styles.secondary} aria-pressed={guide} onClick={() => assist(!guide)}>
          <Lightbulb size={17} />
          Indice
        </button>
        <button className={styles.secondary} onClick={() => commit(resetDials(save))}>
          <RotateCcw size={17} />
          Reprendre
        </button>
      </div>
      {guide && (
        <small role="status">
          Touchez la gemme {hint.index + 1}. Alignement possible en {hint.distance}{" "}
          {hint.distance > 1 ? "gestes" : "geste"}.
        </small>
      )}
    </>
  );
}
function Abyss(props: Base & Jump) {
  const { save, commit, returnToRoad, go } = props;
  const { floor, stones, ending, ports: seen } = save.deep;
  const ready = underOpen(save);
  const bottom = floor === 5;
  const current = caverns[floor],
    next = caverns[floor + 1];
  const remaining = next ? Math.max(0, next.steps - save.totalSteps) : 0;
  const story = !ready
    ? "Quatre ports révèlent les coordonnées d’une cité ensevelie. Chaque escale ajoute un repère à votre carte."
    : bottom && ending !== null
      ? outcomes[ending][2]
      : floor < stones
        ? current.memory
        : current.text;
  function dive(n: number) {
    commit(lift(save, n));
    playCue("encounter");
  }
  return (
    <>
      <div className={styles.head}>
        <h2>IX · Nacréa</h2>
        <b>
          <Gem size={17} /> {stones} / 5 cristaux
        </b>
      </div>
      <div className={styles.split}>
        <div className={styles.column}>
          <div className={styles.picture}>
            <Descent floor={floor} ending={ending} />
            <span className={styles.tag}>
              {ready ? <ArrowDown size={16} /> : <LockKeyhole size={16} />}
              {ready ? fmt(current.meters) + " m" : "Sous l’océan de corail"}
            </span>
          </div>
          {ready && (
            <div className={styles.lift} role="group" aria-label="Profondeurs visitées">
              {caverns.map((c, i) => (
                <button
                  key={c.name}
                  disabled={i > stones || save.totalSteps < c.steps}
                  aria-label={"Palier " + (i + 1) + " · " + c.name}
                  aria-pressed={floor === i}
                  onClick={() => dive(i)}
                >
                  {i > stones || save.totalSteps < c.steps ? (
                    <LockKeyhole size={16} />
                  ) : i < stones ? (
                    <Gem style={{ color: c.tone }} size={16} />
                  ) : (
                    <Anchor size={16} />
                  )}
                  <span>{fmt(c.meters)} m</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <div className={styles.column}>
          <div className={styles.story} role="status">
            <strong>
              {!ready ? "La cité oubliée" : bottom && ending !== null ? outcomes[ending][0] : current.name}{" "}
              <Narrate text={story} />
            </strong>
            <p>{story}</p>
            {ready && !bottom && floor < stones && (
              <small>
                Cristal obtenu · {current.crystal} <Reward leaves={10} sparks={2} />
              </small>
            )}
          </div>
          {!ready ? (
            <button className="gold" onClick={() => go("ocean")}>
              <Sailboat size={17} />
              Explorer les ports · {seen.length} / 4
            </button>
          ) : bottom ? (
            ending !== null ? (
              <>
                <div className={styles.sub}>
                  <b>Cité éveillée</b>
                  <Reward leaves={70} sparks={8} />
                </div>
                <button className="gold" onClick={() => go("ocean")}>
                  Retour à la surface
                </button>
              </>
            ) : (
              <>
                <small>Choisissez le dénouement de ce voyage. Votre décision sera conservée.</small>
                {([0, 1] as const).map((i) => (
                  <button
                    key={i}
                    className={styles.secondary}
                    onClick={() => {
                      commit(finishDepths(save, i));
                      playCue("finish");
                    }}
                  >
                    <Sparkles size={16} />
                    {outcomes[i][1]}
                  </button>
                ))}
              </>
            )
          ) : floor === stones ? (
            <Dials {...props} key={floor} />
          ) : remaining ? (
            <>
              <small>
                {next.name} · dès {fmt(next.steps)} pas cumulés.
              </small>
              <Road steps={remaining} back={returnToRoad} />
            </>
          ) : (
            <button className="gold" onClick={() => dive(floor + 1)}>
              <ArrowDown size={17} />
              Descendre à {fmt(next.meters)} m
            </button>
          )}
          {ready && floor > 0 && (
            <button className={styles.secondary} onClick={() => dive(floor - 1)}>
              <ArrowUp size={16} />
              Remonter d’un palier
            </button>
          )}
        </div>
      </div>
    </>
  );
}

const seals = [Sun, Moon, Star];
const directions = [
  [ArrowUp, -columns, "Haut"],
  [ArrowLeft, -1, "Gauche"],
  [ArrowDown, columns, "Bas"],
  [ArrowRight, 1, "Droite"],
] as const;

function Daily({ save, commit, returnToRoad }: Base) {
  const [help, guide] = useState(false);
  const { day, path, best } = save.deep.vault;
  const maze = mazeFor(day);
  const current = path.at(-1)!;
  const mask = collected(maze.keys, path);
  const win = complete(maze, path);
  const stale = day !== save.dateKey;
  const canMove = !stale && !win && path.length < rooms * 8;
  const visible = save.stepsToday >= 150 ? 3 : 1;
  const trace = help && canMove ? solution(maze, path).slice(0, visible) : [];
  function move(at: number) {
    const next = tryDoor(save, at);
    if (next === save) return;
    commit(next);
    playCue(complete(maze, next.deep.vault.path) ? "reward" : maze.keys.includes(at) ? "star" : "step");
  }
  const navigate = useEffectEvent((event: KeyboardEvent) => {
    if (!canMove || event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey) return;
    const offset: Record<string, number> = {
      ArrowDown: columns,
      ArrowUp: -columns,
      ArrowRight: 1,
      ArrowLeft: -1,
    };
    if (Object.hasOwn(offset, event.key)) {
      event.preventDefault();
      move(current + offset[event.key]);
    }
  });
  useEffect(() => {
    const handle = (event: KeyboardEvent) => navigate(event);
    window.addEventListener("keydown", handle);
    return () => window.removeEventListener("keydown", handle);
  }, []);
  const date = new Date(day).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
  return (
    <>
      <div className={styles.head}>
        <h2>Donjon du jour</h2>
        <b>{date}</b>
      </div>
      <div className={styles.split}>
        <div className={styles.column}>
          <div className={styles.maze} role="group" aria-label="Labyrinthe, déplacement avec les flèches">
            <svg
              viewBox="0 0 600 500"
              className={styles.mapArt}
              aria-hidden="true"
              fill="none"
              strokeLinecap="round"
            >
              {maze.links.map((links, i) =>
                links
                  .filter((j) => j > i)
                  .map((j) => (
                    <path
                      key={i + "-" + j}
                      stroke={i === current || j === current ? "#ffe5ab" : "#536e8b"}
                      strokeWidth="12"
                      d={
                        "M" +
                        ((i % columns) * 100 + 50) +
                        " " +
                        (Math.floor(i / columns) * 100 + 50) +
                        (j === i + 1 ? "h100" : "v100")
                      }
                    />
                  )),
              )}
            </svg>
            {maze.links.map((_, i) => {
              const k = maze.keys.indexOf(i),
                Icon = seals[k];
              const label = i === entrance ? "Entrée" : i === exit ? "Sortie" : k >= 0 ? sigils[k] : "Salle";
              return (
                <button
                  key={i}
                  data-here={i === current}
                  data-seen={path.includes(i)}
                  data-hint={trace.includes(i)}
                  disabled={!canMove || !maze.links[current].includes(i)}
                  aria-label={label + " · " + (i + 1) + (i === current ? " · ici" : "")}
                  onClick={() => move(i)}
                >
                  {i === current ? (
                    <Compass />
                  ) : Icon ? (
                    <Icon style={{ color: mask & (1 << k) ? "#8aeab4" : "#ffdc92" }} />
                  ) : i === exit ? (
                    mask === 7 ? (
                      <Crown />
                    ) : (
                      <LockKeyhole />
                    )
                  ) : i === entrance ? (
                    <Anchor />
                  ) : (
                    <i />
                  )}
                  {trace.includes(i) && <b>{trace.indexOf(i) + 1}</b>}
                </button>
              );
            })}
          </div>
          <div className={styles.seals} role="status">
            {seals.map((Icon, i) => (
              <span key={i} data-on={!!(mask & (1 << i))}>
                <Icon size={16} />
                {sigils[i]}
                {mask & (1 << i) ? <Check size={13} /> : null}
              </span>
            ))}
          </div>
        </div>
        <div className={styles.column}>
          <div className={styles.story} role="status">
            <strong>
              {stale
                ? "Journée déjà explorée"
                : win
                  ? "Le coffre de nacre"
                  : mask === 7
                    ? "La sortie est ouverte"
                    : "Le dédale des trois sceaux"}
            </strong>
            <p>
              {stale
                ? "L’horloge a reculé. Votre parcours est conservé jusqu’au " + date + "."
                : win
                  ? "Les trois sceaux se rejoignent. Le coffre s’ouvre et sa poussière d’or dessine la carte de demain."
                  : !canMove
                    ? "Votre carnet est plein. Recommencez pour tracer une nouvelle route."
                    : mask === 7
                      ? "Rejoignez la couronne en haut à droite pour ouvrir le coffre."
                      : "Touchez une salle reliée à la boussole. Trouvez les trois sceaux dans l’ordre de votre choix et rejoignez la sortie en haut à droite."}
            </p>
            <div className={styles.sub}>
              <b>
                {path.length - 1} coup{path.length === 2 ? "" : "s"}
              </b>
              <span>Trajet idéal · {maze.par}</span>
            </div>
            {best.length > 0 && (
              <small>
                Record · {best.length - 1} coups {best.length - 1 === maze.par ? "· Parfait" : ""}
              </small>
            )}
          </div>
          {!stale && (
            <>
              {canMove && (
                <div className={styles.dpad}>
                  {directions.map(([Icon, delta, title]) => (
                    <button
                      key={title}
                      aria-label={title}
                      disabled={!maze.links[current].includes(current + delta)}
                      onClick={() => move(current + delta)}
                    >
                      <Icon size={20} />
                    </button>
                  ))}
                </div>
              )}
              <div className={styles.pair}>
                {canMove && (
                  <button className={styles.secondary} aria-pressed={help} onClick={() => guide(!help)}>
                    <Lightbulb size={17} />
                    Fil d’or
                  </button>
                )}
                <button className={styles.secondary} onClick={() => commit(resetVault(save))}>
                  <RotateCcw size={16} />
                  {win ? "Rejouer" : "Recommencer"}
                </button>
              </div>
              {help && canMove && (
                <small>
                  Le fil indique{" "}
                  {visible === 1
                    ? "la prochaine salle. Dès 150 pas aujourd’hui, il guide sur trois salles."
                    : "jusqu’à trois salles à suivre."}
                </small>
              )}
              <div className={styles.sub}>
                <b>{best.length ? "Coffre obtenu" : "Premier coffre"}</b>
                <Reward leaves={10} sparks={best.length - 1 === maze.par ? 2 : 1} />
              </div>
              <small>
                {best.length - 1 === maze.par
                  ? "Trajet idéal réussi. Bonus obtenu."
                  : "Une étincelle en plus pour le trajet idéal. Vous pouvez réessayer gratuitement."}{" "}
                Nouvelle carte à minuit.
              </small>
              {win && <Road steps={0} back={returnToRoad} />}
            </>
          )}
        </div>
      </div>
    </>
  );
}
