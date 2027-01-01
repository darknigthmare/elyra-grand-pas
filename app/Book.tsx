import { underOpen } from "./deep";
import { restoredCount } from "./oreane";
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Feather,
  Flag,
  Footprints,
  House,
  LockKeyhole,
  MapPin,
  Orbit,
  Sparkles,
  Telescope,
  TreePine,
} from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { artwork, Pixel, Reward, fmt } from "./Art";
import { portrait } from "./VillagerArt";
import { chapters, consequence } from "./chronicles";
import {
  ALL_ENCOUNTERS,
  UNIVERSE_BY_ID,
  UNIVERSES,
  type Encounter,
  type Universe,
  type UniverseId,
} from "./gameData";
import {
  completedWorlds,
  encounterById,
  isUniverseUnlocked,
  questReward,
  unlockedCount,
  upgradeCost,
  type GameSave,
  type UpgradeKind,
} from "./gameEngine";
import { RefugeScene } from "./RefugeScene";
import styles from "./book.module.css";

function atmosphere(world: Universe) {
  return { "--landscape": artwork(world.image), "--accent": world.accent } as CSSProperties;
}

function Heading({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <div className={styles.heading}>
      <div className={styles.sigil} aria-hidden="true">
        {icon}
      </div>
      <h1>{title}</h1>
      <div className={styles.totals}>{children}</div>
    </div>
  );
}

export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <span
      className="meter"
      role="progressbar"
      aria-label={label}
      aria-valuenow={Math.min(value, max)}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <span style={{ width: Math.min(100, (value / max) * 100) + "%" }} />
    </span>
  );
}

export function Worlds({
  save,
  choose,
  sea,
  deep,
}: {
  save: GameSave;
  choose: (id: UniverseId) => void;
  sea: () => void;
  deep: (kind: "ocean" | "abyss") => void;
}) {
  const [index, setIndex] = useState(() => UNIVERSES.indexOf(UNIVERSE_BY_ID[save.activeUniverseId]));
  const strip = useRef<HTMLDivElement>(null);
  const world = UNIVERSES[index];
  const done = completedWorlds(save);
  const open = isUniverseUnlocked(save, world.id);
  const steps = save.worldProgress[world.id].steps;
  const count = UNIVERSES.length;
  const numberOfUnlocked = unlockedCount(save);
  const atHome = !save.oreane.active && world.id === save.activeUniverseId;

  // Keep the selected destination visible on narrow screens, without scrolling the page.
  useEffect(() => {
    const row = strip.current;
    const card = row?.children[index] as HTMLButtonElement | undefined;
    if (row && card) row.scrollLeft = card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2;
  }, [index]);

  return (
    <section className={`book ${styles.page}`} style={atmosphere(world)}>
      <Heading title="Atlas des mondes" icon={<Compass />}>
        <span>
          <Flag />
          {numberOfUnlocked} / {count} {numberOfUnlocked === 1 ? "ouvert" : "ouverts"}
        </span>
        <span>
          <Footprints />
          {fmt(save.totalSteps)} pas cumulés
        </span>
      </Heading>
      <div className="hidden-worlds">
        <button className="sea-access" onClick={sea}>
          <Sparkles size={16} />{" "}
          <span>
            VIII ·{" "}
            {save.oreane.active
              ? "Oréane · En cours"
              : restoredCount(save) === 7
                ? "Oréane · La mer suspendue"
                : "Monde secret · " + restoredCount(save) + " / 7 sanctuaires"}
          </span>
          <ChevronRight size={17} />
        </button>
        <button className="sea-access" onClick={() => deep("ocean")}>
          <Compass size={16} /> Explorer l’océan <ChevronRight size={17} />
        </button>
        <button className="sea-access" onClick={() => deep("abyss")}>
          <Sparkles size={16} /> {underOpen(save) ? "IX · Nacréa" : "IX · Explorer quatre ports"}{" "}
          <ChevronRight size={17} />
        </button>
      </div>
      <div className={`${styles.frame} ${styles.panorama}`}>
        <div className={styles.illustration} key={world.id} />
        <div className={styles.arrows}>
          <button aria-label="Monde précédent" onClick={() => setIndex((index + count - 1) % count)}>
            <ChevronLeft />
          </button>
          <button aria-label="Monde suivant" onClick={() => setIndex((index + 1) % count)}>
            <ChevronRight />
          </button>
        </div>
        <div className={styles.description}>
          <div aria-live="polite" aria-atomic="true">
            <div className={styles.label}>
              Chapitre {world.chapter.split(" ")[0]} · {world.genre}
            </div>
            <h2>{world.name}</h2>
            <p>{chapters[world.id].opening}</p>
          </div>
          <div className={styles.journey}>
            <div className={styles.route}>
              <span>
                {open ? (
                  <>
                    <MapPin size={17} />
                    {world.routeName}
                  </>
                ) : (
                  <>
                    <Footprints size={17} />
                    Pas cumulés
                  </>
                )}
              </span>
              <span>
                {fmt(open ? Math.min(steps, world.routeGoal) : save.totalSteps)} /{" "}
                {fmt(open ? world.routeGoal : world.unlockAt)} pas
              </span>
            </div>
            {open ? (
              <Meter value={steps} max={world.routeGoal} label={world.routeName} />
            ) : (
              <Meter value={save.totalSteps} max={world.unlockAt} label="Ouverture du monde" />
            )}
          </div>
          {open ? (
            <button className={`gold ${styles.explore}`} onClick={() => choose(world.id)}>
              {atHome ? "Retour au voyage" : steps > 0 ? "Reprendre le voyage" : "Explorer ce monde"}
              <ChevronRight size={19} />
            </button>
          ) : (
            <div className={styles.locked}>
              <LockKeyhole size={21} />
              <span>
                {world.routeName}
                <small>Ouverture dans {fmt(world.unlockAt - save.totalSteps)} pas</small>
              </span>
            </div>
          )}
        </div>
        {done.includes(world) && (
          <span className={styles.award}>
            <Sparkles size={18} />
            {chapters[world.id].trace}
          </span>
        )}
      </div>
      <div className={styles.strip} ref={strip} role="group" aria-label="Choisir un monde à découvrir">
        {UNIVERSES.map((w, i) => {
          const locked = !isUniverseUnlocked(save, w.id);
          const active = !save.oreane.active && save.activeUniverseId === w.id;
          return (
            <button
              key={w.id}
              aria-pressed={i === index}
              style={atmosphere(w)}
              onClick={() => setIndex(i)}
              onKeyDown={(event) => {
                const destination = {
                  ArrowLeft: (i + count - 1) % count,
                  ArrowRight: (i + 1) % count,
                  Home: 0,
                  End: count - 1,
                }[event.key];
                if (destination === undefined) return;
                event.preventDefault();
                setIndex(destination);
                (strip.current?.children[destination] as HTMLButtonElement)?.focus({ preventScroll: true });
              }}
            >
              <span className={styles.chapter}>{w.chapter.split(" ")[0]}</span>
              <strong>{w.name}</strong>
              <small>
                {locked ? (
                  <>
                    <LockKeyhole />
                    {fmt(w.unlockAt)} pas
                  </>
                ) : done.includes(w) ? (
                  <>
                    <Check />
                    Trace obtenue
                  </>
                ) : active ? (
                  <>
                    <Compass />
                    En cours
                  </>
                ) : (
                  <>
                    <Flag />
                    Ouvert
                  </>
                )}
              </small>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export function Quest({ save, claim }: { save: GameSave; claim: () => void }) {
  const world = UNIVERSE_BY_ID[save.activeUniverseId];
  const p = save.worldProgress[world.id];
  return (
    <section className={`panel quest-detail ${styles.quest}`} style={atmosphere(world)}>
      <div className="eyebrow">
        <Pixel name="scroll" size={28} />
        Quête du jour
      </div>
      <h2>{world.questTitle}</h2>
      <p>{world.questText}</p>
      <b>
        {fmt(p.dailySteps)} / {fmt(world.questGoal)} pas aujourd’hui
      </b>
      <Meter value={p.dailySteps} max={world.questGoal} label="Pas du jour dans ce monde" />
      <p>{world.name} · Jusqu’à minuit</p>
      <div className="between">
        <Reward {...questReward(save)} />
        <button
          className="gold small"
          disabled={p.claimedQuest || p.dailySteps < world.questGoal}
          onClick={claim}
        >
          {p.claimedQuest ? "Réclamée" : p.dailySteps < world.questGoal ? "En cours" : "Réclamer"}
        </button>
      </div>
    </section>
  );
}

export function Portrait({ encounter }: { encounter: Encounter }) {
  return (
    <span
      aria-hidden="true"
      className="portrait"
      style={{ backgroundImage: artwork(portrait(encounter.id)) }}
    />
  );
}

function Memories({
  save,
  openEncounter,
  showRoute,
}: {
  save: GameSave;
  openEncounter: (e: Encounter) => void;
  showRoute: (w: Universe) => void;
}) {
  const [filter, setFilter] = useState("all");
  const [focus, setFocus] = useState("");
  const entries = ALL_ENCOUNTERS.filter((e) => filter === "all" || filter === e.universeId);
  const selected =
    entries.find((e) => e.id === focus) ??
    entries.find((e) => e.id === save.journal[0]?.encounterId) ??
    entries.find((e) => e.universeId === save.activeUniverseId) ??
    entries[0];
  const world = UNIVERSE_BY_ID[selected.universeId];
  const memory = save.journal.find((entry) => entry.encounterId === selected.id);
  const answered = save.resolvedEncounters.includes(selected.id);
  const waiting = save.pendingEncounters.includes(selected.id);
  return (
    <section className={styles.card}>
      <div className={styles.between}>
        <h2>Souvenirs</h2>
        <select
          aria-label="Filtrer les souvenirs"
          value={filter}
          onChange={(event) => {
            setFocus("");
            setFilter(event.target.value);
          }}
        >
          <option value="all">Tous les mondes</option>
          {UNIVERSES.filter((w) => isUniverseUnlocked(save, w.id)).map((w) => (
            <option key={w.id} value={w.id}>
              {w.name}
            </option>
          ))}
        </select>
      </div>
      <div className={styles.gallery} role="group" aria-label="Portraits des personnages">
        {entries.map((e) => {
          const unlocked = save.resolvedEncounters.includes(e.id);
          const ready = save.pendingEncounters.includes(e.id);
          const label = unlocked ? "Souvenir" : ready ? "En attente" : "À découvrir";
          return (
            <button
              key={e.id}
              style={atmosphere(UNIVERSE_BY_ID[e.universeId])}
              aria-label={label + " · " + UNIVERSE_BY_ID[e.universeId].name + " · " + fmt(e.at) + " pas"}
              aria-pressed={e.id === selected.id}
              onClick={() => setFocus(e.id)}
            >
              <Portrait encounter={e} />
              {!unlocked && !ready && <LockKeyhole size={15} />}
              {ready && <i />}
            </button>
          );
        })}
      </div>
      <article className={styles.story} style={atmosphere(world)}>
        <div className={styles.storyArt}>
          <Portrait encounter={selected} />
        </div>
        <div aria-live="polite">
          <div className={styles.label}>
            {world.name} · {fmt(selected.at)} pas
          </div>
          <h3>{selected.title}</h3>
          {answered || waiting ? <p>{selected.text}</p> : <p>{chapters[world.id].opening}</p>}
          {memory ? (
            <>
              <div className={styles.choice}>
                <Feather size={17} />
                {memory.choice}
              </div>
              <p>{consequence(selected.id, memory.choice)}</p>
            </>
          ) : answered ? (
            <p>Cette ancienne rencontre n’a pas de réponse enregistrée.</p>
          ) : waiting ? (
            <button className={styles.link} onClick={() => openEncounter(selected)}>
              Lire la rencontre <ChevronRight />
            </button>
          ) : (
            <button className={styles.link} onClick={() => showRoute(world)}>
              Voir le sentier <ChevronRight />
            </button>
          )}
        </div>
      </article>
    </section>
  );
}

export function Journal({
  save,
  openEncounter,
  claim,
  showRoute,
  ending,
}: {
  save: GameSave;
  openEncounter: (e: Encounter) => void;
  claim: () => void;
  showRoute: (w: Universe) => void;
  ending: () => void;
}) {
  const pending = save.pendingEncounters.map(encounterById).filter((e): e is Encounter => !!e);
  const done = completedWorlds(save);
  const active = UNIVERSE_BY_ID[save.activeUniverseId];
  return (
    <section className={`book ${styles.page}`} style={atmosphere(active)}>
      <Heading title="Journal de voyage" icon={<BookOpen />}>
        <span>
          <Feather />
          {save.resolvedEncounters.length} / {ALL_ENCOUNTERS.length} rencontres
        </span>
        <span>
          <Sparkles />
          {done.length} / {UNIVERSES.length} traces
        </span>
      </Heading>
      <div className={styles.columns}>
        <div className={styles.side}>
          {pending.length > 0 && (
            <section className={styles.card}>
              <h2>À votre retour</h2>
              {pending.map((e) => (
                <button className={styles.row} key={e.id} onClick={() => openEncounter(e)}>
                  <Portrait encounter={e} />
                  <span>
                    {e.title}
                    <small>{UNIVERSE_BY_ID[e.universeId].name}</small>
                  </span>
                  <ChevronRight />
                </button>
              ))}
            </section>
          )}
          <Quest save={save} claim={claim} />
          <section className={`${styles.card} ${styles.traces}`}>
            <h2>Traces des mondes</h2>
            {done.length === 0 && (
              <p>
                Atteignez le dernier repère d’un monde et répondez à ses deux rencontres pour obtenir sa
                trace.
              </p>
            )}
            {done.map((w) => (
              <button key={w.id} className={styles.row} style={atmosphere(w)} onClick={() => showRoute(w)}>
                <span className={styles.seal}>
                  <Sparkles size={20} />
                </span>
                <span>
                  {chapters[w.id].trace}
                  <small>{w.name}</small>
                </span>
                <ChevronRight />
              </button>
            ))}
            {done.length === UNIVERSES.length && (
              <button className="gold" onClick={ending}>
                {save.ending ? "Relire la fin" : "Ouvrir la Porte de l’Aube"}
              </button>
            )}
          </section>
        </div>
        <Memories save={save} openEncounter={openEncounter} showRoute={showRoute} />
      </div>
    </section>
  );
}

export function Refuge({
  save,
  improve,
  quiet,
  ending,
  showRoute,
  openStars,
  openBuilder,
}: {
  save: GameSave;
  improve: (kind: UpgradeKind) => void;
  quiet: boolean;
  ending: () => void;
  showRoute: (w: Universe) => void;
  openStars?: () => void;
  openBuilder: () => void;
}) {
  const done = completedWorlds(save);
  const { refugeLevel, observatoryLevel } = save.refuge;
  return (
    <section className={`book ${styles.page}`} style={atmosphere(UNIVERSE_BY_ID["helios-9"])}>
      <Heading title="Le refuge" icon={<House />}>
        <span>
          <Sparkles />
          {done.length} / {UNIVERSES.length} traces réunies
        </span>
      </Heading>
      <div className={`${styles.columns} ${styles.refuge}`}>
        <section className={`${styles.frame} ${styles.haven}`}>
          <RefugeScene
            village={save.village}
            level={refugeLevel}
            observatory={observatoryLevel}
            completed={done.map((w) => w.id)}
            reducedMotion={quiet}
          />
          <button className="build-town" onClick={openBuilder}>
            <House size={18} /> Aménager le refuge <ChevronRight size={16} />
          </button>
          <div className={styles.gate}>
            <h2>La Porte de l’Aube</h2>
            <p>
              {save.ending === "home"
                ? "À travers les fenêtres du Nid, les silhouettes de vos compagnons se dessinent autour de la table."
                : save.ending === "road"
                  ? "Deux paires de traces quittent le refuge. La plus petite saute une pierre sur deux."
                  : done.length === UNIVERSES.length
                    ? "Les sept traces brillent sur le bois. De l’autre côté, quelqu’un frappe trois petits coups."
                    : "Rassemblez les sept traces pour découvrir ce qui vous attend de l’autre côté du Grand Arbre."}
            </p>
            <div className={styles.stones}>
              {UNIVERSES.map((w) => (
                <button
                  key={w.id}
                  style={atmosphere(w)}
                  onClick={() => showRoute(w)}
                  title={w.name}
                  aria-label={w.name + " · " + (done.includes(w) ? chapters[w.id].trace : "Trace à trouver")}
                >
                  {done.includes(w) ? (
                    <Sparkles color={w.accent} size={19} />
                  ) : (
                    <span>{w.chapter.split(" ")[0]}</span>
                  )}
                </button>
              ))}
            </div>
            {done.length === UNIVERSES.length && (
              <button className="gold" onClick={ending}>
                {save.ending ? "Relire la fin" : "Ouvrir la Porte de l’Aube"}
              </button>
            )}
          </div>
        </section>
        <div className={styles.side}>
          {openStars && (
            <button onClick={openStars} className={styles.stars} aria-label="Constellations">
              <Orbit size={31} />
              <span>
                Constellations
                <small>
                  {save.constellations.length} / {UNIVERSES.length} ·{" "}
                  {save.aura ? UNIVERSE_BY_ID[save.aura].name : "Relier les étoiles"}
                </small>
              </span>
              <ChevronRight />
            </button>
          )}
          {(["refuge", "observatory"] as const).map((kind) => {
            const nest = kind === "refuge";
            const cost = upgradeCost(save, kind);
            const level = nest ? refugeLevel : observatoryLevel;
            const max = nest ? 7 : 3;
            const available = nest ? save.leaves : save.sparks;
            const resource = nest ? "leaf" : "crystal";
            return (
              <section className={`${styles.card} ${styles.building}`} key={kind}>
                <div className={styles.structure}>
                  <span className={styles.sigil}>{nest ? <TreePine /> : <Telescope />}</span>
                  <div>
                    <div className={styles.label}>
                      Niveau {level} / {max}
                    </div>
                    <h2>{nest ? "Le Nid des Brèches" : "Observatoire des horizons"}</h2>
                  </div>
                </div>
                <div className={styles.levels} aria-hidden="true">
                  {Array.from({ length: max }, (_, i) => (
                    <i key={i} data-lit={i < level} />
                  ))}
                </div>
                <div className={styles.between}>
                  <div className={styles.bonus}>
                    <span>Bonus par quête</span>
                    <strong>
                      +{nest ? 3 * (level - 1) : level}
                      {cost && (
                        <>
                          <ChevronRight size={15} />+{nest ? level * 3 : level + 1}
                        </>
                      )}
                      <Pixel name={resource} size={21} />
                      <span className="sr" id={resource + "-unit"}>
                        {nest ? "feuilles" : "étincelles"}
                      </span>
                    </strong>
                  </div>
                  <button
                    className="gold small"
                    aria-describedby={cost ? resource + "-unit" : undefined}
                    disabled={!cost || available < cost}
                    onClick={() => improve(kind)}
                  >
                    {cost ? (
                      <>
                        Améliorer · {cost} <Pixel name={resource} size={20} />
                      </>
                    ) : (
                      "Niveau maximal"
                    )}
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </section>
  );
}
