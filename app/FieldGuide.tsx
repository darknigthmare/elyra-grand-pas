import { useState, type CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronRight,
  CircleHelp,
  Eye,
  Leaf,
  LockKeyhole,
  PawPrint,
  Search,
  Sparkles,
  Telescope,
} from "lucide-react";
import { UNIVERSES, type UniverseId } from "./gameData";
import { type GameSave, completedWorlds } from "./gameEngine";
import { activeCompanion, friends, guardians, slots } from "./rpg";
import { companionSprite, sprites } from "./Adventure";
import { chapters } from "./chronicles";
import { recipes, type Recipe } from "./forge";
import { stories } from "./ExplorePanel";
import { has } from "./explore";
import { artwork, fmt, Reward } from "./Art";
import { playCue } from "./soundscape";
import { Narrate } from "./Narration";
import {
  available,
  companionAdvice,
  eventClock,
  habitat,
  incident,
  life,
  observed,
  pendingEvents,
  recordAnimal,
  regionIndex,
  resolveIncident,
  sightings,
  speciesCount,
} from "./wilds";
import { Beast } from "./WildArt";
import styles from "./wilds.module.css";

type Common = { save: GameSave; onBook: () => void };
type Editor = Common & { commit: (s: GameSave) => void; choose: (id: UniverseId) => void; initial?: number };

export function TrailButton({ save, onField }: { save: GameSave; onField: () => void }) {
  const w = regionIndex(save.activeUniverseId),
    i = available(save, w),
    h = save.wilds.regions[w];
  const n = pendingEvents(h);
  const companion = activeCompanion(save);
  const label = i >= 0 ? "Observer" : n ? "Imprévu" : "Nature";
  return (
    <button
      className={styles.toggle}
      onClick={onField}
      data-alert={i >= 0 || !!n}
      aria-label="Carnet de terrain"
      title={i >= 0 ? life[w].animals[i][0] : n ? "Imprévu sur le chemin" : "Carnet de terrain"}
    >
      {i >= 0 ? (
        <Beast w={w} i={i} />
      ) : n ? (
        <Sparkles />
      ) : companion ? (
        <span className={styles.portrait} style={{ backgroundImage: artwork(companionSprite(companion)) }} />
      ) : (
        <PawPrint />
      )}
      <span>{label}</span>
      {n > 0 && <b>{fmt(n)}</b>}
    </button>
  );
}

function Cover({ w, children }: { w: number; children: React.ReactNode }) {
  return (
    <div
      className={styles.cover}
      style={{ "--scene": artwork(UNIVERSES[w].image), "--hue": life[w].tone } as CSSProperties}
    >
      {children}
    </div>
  );
}

export function FieldGuide({ save, commit, initial, choose, onBook }: Editor) {
  const [w, set] = useState(initial ?? regionIndex(save.activeUniverseId));
  const [note, report] = useState("");
  const world = UNIVERSES[w],
    h = save.wilds.regions[w],
    place = life[w],
    state = habitat(save, w);
  const steps = save.worldProgress[world.id].steps;
  const met = steps >= sightings[0],
    locked = world.unlockAt > save.totalSteps;
  const { serial, lines } = incident(save, w),
    n = pendingEvents(h);
  const guide = companionAdvice(save, w);
  const go = (i: number) => {
    set((i + 7) % 7);
    report("");
  };
  function apply(next: GameSave, text: string) {
    if (next === save) return;
    commit(next);
    playCue("reward");
    report(text + (habitat(next, w).tier > state.tier ? " · " + habitat(next, w).name + " !" : ""));
  }
  const others = UNIVERSES.map((u, j) => ({ u, j })).filter(
    ({ j }) => j !== w && (available(save, j) >= 0 || pendingEvents(save.wilds.regions[j])),
  );
  return (
    <div className={styles.sheet}>
      <div className="eyebrow">Carnet de terrain · {w + 1} / 7</div>
      <h2>{place.habitat}</h2>
      <Cover w={w}>
        <div className={styles.swap}>
          <button className="round" onClick={() => go(w - 1)} aria-label="Habitat précédent">
            <ArrowLeft />
          </button>
          <strong>{world.name}</strong>
          <button className="round" onClick={() => go(w + 1)} aria-label="Habitat suivant">
            <ArrowRight />
          </button>
        </div>
        <div className={styles.habitat}>
          <span>{locked ? "Monde fermé" : state.name}</span>
          <b>{locked ? fmt(world.unlockAt) + " pas" : place.plant + " · " + state.tier + "/3"}</b>
        </div>
        <div className={styles.bar}>
          <i style={{ width: Math.min(100, (state.points / 6) * 100) + "%" }} />
        </div>
      </Cover>
      {locked ? (
        <p>Encore {fmt(world.unlockAt - save.totalSteps)} pas pour rejoindre cette région.</p>
      ) : (
        <>
          <div className={styles.sub}>
            <span>{fmt(steps)} pas sur place</span>
            <span>
              {state.tier === 3
                ? "Habitat restauré"
                : state.next -
                  state.points +
                  " pt avant " +
                  ["l’éveil", "l’essor", "le sanctuaire"][state.tier]}
            </span>
          </div>
          {guide && (
            <div className={styles.guide} data-intent={guide.mood}>
              <span style={{ backgroundImage: artwork(companionSprite(guide.id)) }} />
              <div>
                <b>
                  {guide.name} · {friends[guide.id].forms[guide.rank]}
                </b>
                <div>{guide.text}</div>
                {guide.lead && (
                  <button className={styles.track} onClick={() => go(guide.lead!.world)}>
                    Suivre la piste <ArrowRight size={17} />
                  </button>
                )}
              </div>
            </div>
          )}
          <div className={styles.section}>
            <h3>Faune locale</h3>
            <span>{speciesCount(h)} / 3</span>
          </div>
          <div className={styles.animals}>
            {place.animals.map(([name], i) => {
              const logged = observed(h, i),
                ready = steps >= sightings[i];
              return (
                <button
                  key={i}
                  data-found={ready}
                  disabled={!ready || logged}
                  aria-label={
                    ready
                      ? (logged ? "Consigné · " : "Observer · ") + name
                      : "Piste à " + sightings[i] + " pas"
                  }
                  onClick={() => apply(recordAnimal(save, w, i), name + " rejoint l’encyclopédie · +1 pt")}
                >
                  <Beast w={w} i={i} />
                  <b>{ready ? name : "Piste inconnue"}</b>
                  <small>
                    {logged ? (
                      <>
                        <Check /> Consigné
                      </>
                    ) : ready ? (
                      <>
                        <Eye /> Observer
                      </>
                    ) : (
                      <>
                        <LockKeyhole /> {fmt(sightings[i])} pas
                      </>
                    )}
                  </small>
                </button>
              );
            })}
          </div>
          {!met && (
            <p>
              Faites encore {sightings[0] - steps} pas dans ce monde. Revenez ici à l’arrêt pour observer les
              animaux, même après leur passage.
            </p>
          )}
          <div role="status" className={styles.note}>
            {note}
          </div>
          {n > 0 ? (
            <section className={styles.event} key={serial}>
              <div className="eyebrow">
                <Sparkles size={16} /> Imprévu · {fmt(n)} en attente
              </div>
              <h3>{lines[0]}</h3>
              <p>{lines[1]}</p>
              {([true, false] as const).map((restore, i) => (
                <button
                  className="choice"
                  data-advice={guide?.mood === "help" && guide.protect === restore}
                  key={i}
                  onClick={() =>
                    apply(
                      resolveIncident(save, w, serial, restore),
                      lines[4 + i] + " · +" + (restore ? "2 pts" : "1 pt"),
                    )
                  }
                >
                  <span>
                    {restore ? <Leaf /> : <Telescope />}
                    <b>{lines[2 + i]}</b>
                    <small>{restore ? "Protéger · +2 pts" : "Étudier · +1 pt"}</small>
                  </span>
                  <Reward leaves={restore ? 6 : 0} sparks={restore ? 0 : 2} />
                </button>
              ))}
            </section>
          ) : (
            <div className={styles.tally}>
              <Sparkles size={18} /> Prochain imprévu dans{" "}
              {fmt(eventClock(save.wilds, save.totalSteps).remaining)} pas
            </div>
          )}
          <details>
            <summary>Comment faire évoluer ce lieu ?</summary>
            <p>
              Consignez une espèce ou terminez l’île pour gagner un point. À chaque imprévu, choisissez entre
              protéger le milieu (+2) ou l’étudier (+1). Les paliers de 1, 3 et 6 points enrichissent le
              décor. Si les études dominent, la végétation prend des reflets bleus.
            </p>
            <p>
              {h.helped} protections · {h.studied} études · Île{" "}
              {save.exploration.isles[w].cleared ? "terminée" : "à explorer"}. Une piste apparaît tous les 500
              à 1 500 pas, quel que soit le monde. Aucun délai pour répondre.
            </p>
          </details>
          {save.activeUniverseId !== world.id && (
            <button className="gold" onClick={() => choose(world.id)}>
              Marcher ici <ArrowRight />
            </button>
          )}
        </>
      )}
      <button className="action-row" onClick={onBook}>
        <BookOpen /> Encyclopédie <ChevronRight />
      </button>
      {others.length > 0 && (
        <>
          <h3>À retrouver</h3>
          {others.map(({ u, j }) => (
            <button className="action-row" key={j} onClick={() => go(j)}>
              {u.name}
              <small>{available(save, j) >= 0 ? "Faune" : "Imprévu"}</small>
              <ChevronRight />
            </button>
          ))}
        </>
      )}
    </div>
  );
}

type Entry = {
  group: "Faune" | "Objets" | "Légendes";
  name: string;
  label: string;
  w: number;
  known: boolean;
  detail: string;
  hint: string;
  animal?: number;
  icon?: string;
};
function entries(s: GameSave) {
  const out: Entry[] = [];
  const done = completedWorlds(s);
  UNIVERSES.forEach((world, w) => {
    const id = world.id,
      h = s.wilds.regions[w],
      g = guardians[id],
      won = s.rpg.victories.includes(id);
    const hint = "Apaiser le gardien de ce monde après " + fmt(world.routeGoal) + " pas sur place.";
    life[w].animals.forEach(([name, detail], i) =>
      out.push({
        group: "Faune",
        name,
        label: life[w].habitat,
        w,
        animal: i,
        known: observed(h, i),
        detail,
        hint:
          "Observer cette espèce dans le carnet de terrain à partir de " +
          fmt(sightings[i]) +
          " pas dans ce monde.",
      }),
    );
    out.push({
      group: "Faune",
      name: g.name,
      label: "Gardien",
      w,
      known: won,
      detail: g.call + " " + g.release,
      icon: sprites[id].boss,
      hint,
    });
    slots.forEach((slot, i) =>
      out.push({
        group: "Objets",
        name: g[slot],
        label: ["Arme", "Armure", "Parure"][i],
        w,
        known: won,
        detail:
          [
            "Frappe +" + g.power + " · Déferlante +" + g.burst,
            "Vie +" + g.vitality + " · Défense +" + g.defense,
            "Parure du gardien " + g.name,
          ][i] +
          ". " +
          (s.rpg[slot] === id ? "Équipée." : "Disponible dans l’arsenal."),
        icon: sprites[id][slot],
        hint,
      }),
    );
    out.push({
      group: "Légendes",
      name: chapters[id].trace,
      label: "Trace de la Porte",
      w,
      known: done.includes(world),
      detail: chapters[id].epilogue,
      hint: "Terminer le sentier et répondre aux deux rencontres.",
    });
    stories[w].forEach((detail, i) =>
      out.push({
        group: "Légendes",
        name: "Cristal " + (i + 1) + " · " + world.name,
        label: "Fragment de l’île",
        w,
        known: has(s.exploration.isles[w], i),
        detail,
        hint: "Allumer le cristal " + (i + 1) + " sur l’île de ce monde.",
      }),
    );
  });
  (Object.keys(recipes) as Recipe[]).forEach((id) => {
    const r = recipes[id];
    out.push({
      group: "Objets",
      name: r.name,
      label: "Recette",
      w: -1,
      known: true,
      detail:
        r.effect +
        ". Il faut " +
        r.ore +
        " minerai, " +
        r.leaf +
        " feuilles et " +
        r.spark +
        " étincelle(s). En réserve · " +
        s.workshop.inventory[id] +
        ".",
      hint: "",
    });
  });
  return out;
}
const fold = (v: string) =>
  v.trim().toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replaceAll("æ", "ae");
export function Encyclopedia({ save, onField }: { save: GameSave; onField: (w: number) => void }) {
  const [group, select] = useState<Entry["group"]>("Faune");
  const [term, search] = useState(""),
    [only, filter] = useState(false),
    [world, limit] = useState(-2);
  const [entry, focus] = useState<Entry | null>(null);
  const data = entries(save),
    known = data.filter((x) => x.known);
  const list = data.filter(
    (item) =>
      item.group === group &&
      (!only || item.known) &&
      (world === -2 || item.w === world) &&
      fold(
        [item.label, UNIVERSES[item.w]?.name, item.known ? item.name + " " + item.detail : ""].join(" "),
      ).includes(fold(term)),
  );
  if (entry) {
    const w = entry.w,
      scene = w < 0 ? regionIndex(save.activeUniverseId) : w;
    return (
      <div className={styles.sheet}>
        <button className={styles.back} onClick={() => focus(null)}>
          <ArrowLeft /> Retour aux fiches
        </button>
        <Cover w={scene}>
          <span className={styles.entryArt}>
            {!entry.known ? (
              <CircleHelp />
            ) : entry.animal !== undefined ? (
              <Beast w={w} i={entry.animal} />
            ) : entry.icon ? (
              <i style={{ backgroundImage: artwork(entry.icon) }} />
            ) : entry.group === "Légendes" ? (
              <BookOpen />
            ) : (
              <Sparkles />
            )}
          </span>
        </Cover>
        <div className="eyebrow">
          {entry.label} · {w < 0 ? "Atelier" : UNIVERSES[w].name}
        </div>
        <h2>{entry.known ? entry.name : "Fiche inconnue"}</h2>
        <p>{entry.known ? entry.detail : entry.hint}</p>
        {entry.known && <Narrate text={entry.detail} />}
        {w >= 0 && entry.animal !== undefined && (
          <button className="gold" onClick={() => onField(w)}>
            Carnet de terrain <ChevronRight />
          </button>
        )}
      </div>
    );
  }
  return (
    <div className={styles.sheet}>
      <div className="eyebrow">
        Archives du refuge · {known.length} / {data.length}
      </div>
      <h2>Encyclopédie</h2>
      <div className={styles.tabs}>
        {(["Faune", "Objets", "Légendes"] as const).map((t) => (
          <button
            key={t}
            aria-pressed={t === group}
            onClick={() => {
              select(t);
              search("");
              limit(-2);
            }}
          >
            {t}
            <small>
              {known.filter((x) => x.group === t).length} / {data.filter((x) => x.group === t).length}
            </small>
          </button>
        ))}
      </div>
      <label className={styles.search}>
        <Search size={17} />
        <input
          aria-label="Rechercher une fiche"
          placeholder="Rechercher une fiche"
          value={term}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div className={styles.filter}>
        <select aria-label="Filtrer par monde" value={world} onChange={(e) => limit(Number(e.target.value))}>
          <option value={-2}>Tous les mondes</option>
          {UNIVERSES.map((u, i) => (
            <option key={i} value={i}>
              {u.name}
            </option>
          ))}
          {group === "Objets" && <option value={-1}>Atelier</option>}
        </select>
        <label>
          <input type="checkbox" checked={only} onChange={(e) => filter(e.target.checked)} /> Fiches ouvertes
        </label>
      </div>
      <div className={styles.grid}>
        {list.map((e) => (
          <button
            key={e.w + "-" + e.name}
            onClick={(event) => {
              event.currentTarget.closest("dialog")?.scrollTo(0, 0);
              focus(e);
            }}
          >
            <span style={{ backgroundImage: artwork(UNIVERSES[e.w]?.image ?? UNIVERSES[0].image) }}>
              {e.known ? (
                e.animal !== undefined ? (
                  <Beast w={e.w} i={e.animal} />
                ) : e.icon ? (
                  <i style={{ backgroundImage: artwork(e.icon) }} />
                ) : (
                  <BookOpen />
                )
              ) : (
                <LockKeyhole />
              )}
            </span>
            <b>{e.known ? e.name : e.label}</b>
            <small>{e.w < 0 ? "Atelier" : UNIVERSES[e.w].name}</small>
          </button>
        ))}
      </div>
      {!list.length && (
        <p>
          Aucune fiche pour ces filtres.{" "}
          <button
            className={styles.back}
            onClick={() => {
              search("");
              filter(false);
              limit(-2);
            }}
          >
            Tout afficher
          </button>
        </p>
      )}
    </div>
  );
}
