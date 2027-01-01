import { useState, type CSSProperties } from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  Compass,
  Egg,
  Fish,
  FlaskConical,
  Flower2,
  Footprints,
  Hammer,
  Heart,
  LockKeyhole,
  PawPrint,
  Sparkles,
} from "lucide-react";
import { UNIVERSES } from "./gameData";
import type { GameSave } from "./gameEngine";
import { artwork, fmt, Reward } from "./Art";
import { Narrate } from "./Narration";
import { playCue } from "./soundscape";
import { Familiar, Plant, ResidentArt } from "./HearthArt";
import { places, stories } from "./hearthStories";
import {
  species,
  trades,
  cropGoal,
  earlyGoal,
  hatchGoal,
  ageGoal,
  grown,
  isFed,
  petals,
  gifts,
  friendRank,
  jobQuestion,
  incubate,
  hatch,
  feed,
  follow,
  sow,
  harvest,
  acceptJob,
  finishJob,
  befriend,
} from "./hearth";
import s from "./hearth.module.css";

const sections = [
  ["pets", "Familiers", "Familiers", Egg],
  ["garden", "Jardin", "Jardin botanique", Flower2],
  ["trades", "Métiers", "Métiers", Hammer],
  ["bonds", "Amitiés", "Amitiés", Heart],
] as const;
type Page = (typeof sections)[number][0];
type Props = {
  save: GameSave;
  commit: (next: GameSave) => void;
  quiet: boolean;
  onWalk: () => void;
  section: Page;
  initialResident?: number;
  onBack?: () => void;
};
type Child = {
  save: GameSave;
  walk: () => void;
  change: (next: GameSave, message: string, prize?: boolean) => void;
  open: (page: Page, id?: number) => void;
};
const occupations = [Fish, FlaskConical, Compass, Hammer];
const stageLabels = ["Semis", "Pousse", "Bouton", "En fleur"];
function view(w: number, hue?: string): CSSProperties {
  return { "--world": artwork(UNIVERSES[w].image), "--hue": hue ?? UNIVERSES[w].accent } as CSSProperties;
}
function Progress({ steps, goal }: { steps: number; goal: number }) {
  return (
    <div className={s.progress}>
      <progress aria-label="Pas parcourus" max={goal} value={Math.min(steps, goal)} />
      <small>
        {fmt(Math.min(goal, steps))} / {fmt(goal)} pas
      </small>
    </div>
  );
}
function Walk({ walk }: { walk: () => void }) {
  return (
    <button className={s.walk} onClick={walk}>
      <Footprints size={17} />
      Rejoindre le sentier <ChevronRight size={16} />
    </button>
  );
}
function Locked({ save, w }: { save: GameSave; w: number }) {
  return (
    <div className={s.locked}>
      <LockKeyhole size={18} />
      {UNIVERSES[w].name} · encore {fmt(UNIVERSES[w].unlockAt - save.totalSteps)} pas
    </div>
  );
}
function Pets({ save, change, open, walk }: Child) {
  const h = save.hearth;
  const [id, pick] = useState(h.nest?.id ?? h.lead ?? 0);
  const animal = species[id];
  const born = h.born[id];
  const adult = grown(save, id);
  const current = h.nest?.id === id;
  const held = born !== null;
  const locked = save.totalSteps < UNIVERSES[id].unlockAt;
  const steps = current ? save.totalSteps - h.nest!.start : 0;
  const ready = steps >= hatchGoal(id);
  return (
    <>
      <div className={s.selectRow}>
        {species.map((t, i) => {
          const available = save.totalSteps >= UNIVERSES[i].unlockAt;
          return (
            <button key={i} aria-pressed={i === id} aria-label={t.pet} title={t.pet} onClick={() => pick(i)}>
              <Familiar id={i} egg={h.born[i] === null} adult={grown(save, i)} />
              {!available ? (
                <LockKeyhole size={13} />
              ) : h.lead === i ? (
                <PawPrint size={13} />
              ) : h.nest?.id === i ? (
                <Egg size={13} />
              ) : null}
            </button>
          );
        })}
      </div>
      <div className={s.scene} style={view(id, animal.coat)}>
        <div className={s.hero}>
          <Familiar id={id} adult={adult} egg={!held} crack={steps >= hatchGoal(id) / 2} />
        </div>
        <div className={s.copy}>
          <small>
            {held
              ? adult
                ? "Adulte"
                : "Jeune"
              : current
                ? ready
                  ? "Éclosion prête"
                  : "En couvaison"
                : "Œuf à couver"}
          </small>
          <h3>{animal.pet}</h3>
          <span>{animal.kind}</span>
          {held ? (
            <p>{animal.story}</p>
          ) : current ? (
            <Progress steps={steps} goal={hatchGoal(id)} />
          ) : (
            <p>{fmt(hatchGoal(id))} pas pour éclore.</p>
          )}
        </div>
      </div>
      {locked ? (
        <Locked save={save} w={id} />
      ) : held ? (
        <>
          {adult ? (
            <div className={s.hint}>
              <Sparkles size={17} />À vos côtés, ce familier rapporte une feuille de plus à chaque floraison
              récoltée.
            </div>
          ) : (
            <>
              <p>
                Pour grandir, {animal.pet} a besoin d’un pétale et de {ageGoal} pas depuis sa naissance. Vous
                pouvez marcher avec un autre familier.
              </p>
              <Progress steps={save.totalSteps - born} goal={ageGoal} />
              {isFed(h, id) ? (
                <small>Repas partagé · 1 pétale</small>
              ) : petals(h) > 0 ? (
                <button
                  className="gold"
                  onClick={() => change(feed(save, id), animal.pet + " a reçu un pétale.")}
                >
                  <Flower2 size={17} />
                  Nourrir {animal.pet} · 1 pétale
                </button>
              ) : (
                <button className={s.walk} onClick={() => open("garden")}>
                  Cultiver un pétale <ChevronRight size={16} />
                </button>
              )}
            </>
          )}
          {h.lead === id ? (
            <button
              className={s.walk}
              onClick={() => change(follow(save, null), animal.pet + " se repose au nid.")}
            >
              Laisser {animal.pet} au nid
            </button>
          ) : (
            <button
              className={s.walk}
              onClick={() => change(follow(save, id), animal.pet + " rejoint le sentier.")}
            >
              <PawPrint size={16} />
              Voyager avec {animal.pet}
            </button>
          )}
        </>
      ) : current ? (
        ready ? (
          <button
            className="gold"
            onClick={() =>
              change(
                hatch(save),
                "Bienvenue, " + animal.pet + " ! Votre familier vous suit sur le sentier.",
                true,
              )
            }
          >
            <Egg size={18} />
            Faire éclore l’œuf
          </button>
        ) : (
          <p>Le nid accompagne vos pas dans tous les mondes. Vous pourrez faire éclore l’œuf à l’arrêt.</p>
        )
      ) : h.nest ? (
        <button className={s.walk} onClick={() => pick(h.nest!.id)}>
          Retrouver l’œuf de {species[h.nest.id].pet} <ChevronRight size={16} />
        </button>
      ) : (
        <button
          className="gold"
          onClick={() => change(incubate(save, id), "Œuf installé. Le nid accueille un seul œuf à la fois.")}
        >
          Couver l’œuf de {animal.pet}
        </button>
      )}
      {!ready && <Walk walk={walk} />}
    </>
  );
}
function Garden({ save, walk, change }: Child) {
  const h = save.hearth;
  const [plot, choose] = useState(() =>
    Math.max(
      0,
      h.beds.findIndex((t) => t && save.totalSteps - t.start >= cropGoal(t.id)),
    ),
  );
  const bed = h.beds[plot];
  const [seed, select] = useState(0);
  const id = bed?.id ?? seed;
  const cultivar = species[id];
  const days = bed ? save.totalSteps - bed.start : 0;
  const ripe = days >= cropGoal(id);
  const cut = days >= earlyGoal(id);
  const bonus = h.lead !== null && grown(save, h.lead) ? 1 : 0;
  function gather() {
    change(
      harvest(save, plot),
      ripe
        ? "Floraison récoltée · 2 pétales et " + (2 + id + bonus) + " feuilles."
        : "Bouton cueilli · 1 pétale.",
      true,
    );
  }
  return (
    <>
      <div className={s.garden} style={view(id, cultivar.flower)}>
        {h.beds.map((p, i) => {
          const n = p?.id ?? -1,
            elapsed = p ? save.totalSteps - p.start : 0;
          const stage = !p
            ? 0
            : elapsed >= cropGoal(n)
              ? 3
              : elapsed >= earlyGoal(n)
                ? 2
                : elapsed >= cropGoal(n) / 3
                  ? 1
                  : 0;
          return (
            <button
              key={i}
              aria-label={"Parcelle " + (i + 1) + (p ? " · " + species[n].plant : " · libre")}
              aria-pressed={i === plot}
              onClick={() => choose(i)}
            >
              <span>{i + 1}</span>
              <div>
                <Plant id={n} stage={stage} />
              </div>
              <b>{p ? stageLabels[stage] : "Libre"}</b>
            </button>
          );
        })}
      </div>
      <div className={s.row}>
        <strong>Parcelle {plot + 1}</strong>
        <small>{h.blooms.filter(Boolean).length} / 7 floraisons</small>
      </div>
      {!bed ? (
        <div className={s.seeds}>
          {species.map((plant, i) => {
            const available = save.totalSteps >= UNIVERSES[i].unlockAt;
            return (
              <button key={i} aria-pressed={seed === i} onClick={() => select(i)}>
                <Plant id={i} />
                <span>{plant.plant}</span>
                {!available ? <LockKeyhole size={14} /> : h.blooms[i] > 0 ? <Check size={14} /> : null}
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <h3>{cultivar.plant}</h3>
          <Progress steps={days} goal={cropGoal(id)} />
        </>
      )}
      {save.totalSteps < UNIVERSES[id].unlockAt ? (
        <Locked w={id} save={save} />
      ) : (
        <>
          <p>
            {ripe
              ? "La fleur est ouverte. Récoltez deux pétales et " + (2 + id + bonus) + " feuilles."
              : cut
                ? "Cueillez un pétale dès maintenant ou attendez encore " +
                  (cropGoal(id) - days) +
                  " pas pour en récolter deux et gagner " +
                  (2 + id + bonus) +
                  " feuilles."
                : "Bouton à " +
                  earlyGoal(id) +
                  " pas · Floraison à " +
                  cropGoal(id) +
                  " pas. " +
                  (bed
                    ? "Les trois parcelles grandissent ensemble."
                    : "Les graines sont gratuites. Les pétales nourrissent vos familiers et ouvrent des amitiés.")}
          </p>
          {!bed ? (
            <button
              className="gold"
              onClick={() => change(sow(save, plot, id), cultivar.plant + " · Semis en terre.")}
            >
              Semer · {cultivar.plant}
            </button>
          ) : cut ? (
            <button className="gold" onClick={gather}>
              {ripe ? "Récolter la fleur" : "Cueillir le bouton"}
            </button>
          ) : null}
        </>
      )}
      <Walk walk={walk} />
    </>
  );
}
function Jobs({ save, walk, change, open, desired, friend }: { desired?: number; friend: number } & Child) {
  const h = save.hearth;
  const [id, select] = useState(desired ?? h.work?.id ?? 0);
  const [error, setError] = useState(false);
  const trade = trades[id],
    Icon = occupations[id];
  const n = h.jobs[id],
    current = h.work?.id === id;
  const steps = current ? save.totalSteps - h.work!.start : 0;
  const question = jobQuestion(h, id);
  const earned = gifts(h, id);
  function pick(i: number) {
    select(i);
    setError(false);
  }
  function answer(i: number) {
    const next = finishJob(save, i);
    if (next === save) {
      setError(true);
      return;
    }
    setError(false);
    change(
      next,
      trade.gift +
        " × " +
        ((n + 1) % 3 === 0 ? 2 : 1) +
        " · " +
        (4 + Math.min(3, n + 1)) +
        " feuilles · " +
        (n === 2 ? "3 étincelles, maîtrise obtenue !" : "1 étincelle."),
      true,
    );
  }
  return (
    <>
      <div className={s.list}>
        {trades.map((t, i) => {
          const Emblem = occupations[i];
          return (
            <button key={i} aria-pressed={i === id} onClick={() => pick(i)}>
              <Emblem size={23} />
              <span>
                {t.name}
                <small>
                  {t.gift} × {gifts(h, i)} {h.work?.id === i ? "· En cours" : ""}
                </small>
              </span>
            </button>
          );
        })}
      </div>
      <div className={s.scene} style={view([0, 5, 6, 1][id])}>
        <div className={s.seal}>
          <Icon />
        </div>
        <div className={s.copy}>
          <small>
            {["Apprentissage", "Initiation", "Spécialité", "Maîtrise"][Math.min(n, 3)]} · {n} succès
          </small>
          <h3>{trade.skills[n % 3]}</h3>
          <span>
            {trade.gift} × {(n + 1) % 3 === 0 ? 2 : 1}
          </span>
          {current ? (
            <Progress steps={steps} goal={trade.goal} />
          ) : (
            <p>{trade.goal} pas puis une épreuve à l’arrêt.</p>
          )}
        </div>
      </div>
      {desired === id && earned > 0 && (
        <button className="gold" onClick={() => open("bonds", friend)}>
          Retourner voir {places[Math.floor(friend / 2)].people[friend % 2].name}
        </button>
      )}
      {current && steps >= trade.goal ? (
        <div className={s.quiz}>
          <strong>{question.clue}</strong>
          <div>
            {question.items.map((item, i) => (
              <button key={item} onClick={() => answer(i)}>
                {item}
              </button>
            ))}
          </div>
          <p role="status">
            {error ? "Encore un essai. " + question.hint : "Réessayez librement. Vos pas sont acquis."}
          </p>
        </div>
      ) : current ? (
        <>
          <p>Une seule mission à la fois. Chaque pas compte aussi pour vos plantes et votre œuf.</p>
          <Walk walk={walk} />
        </>
      ) : h.work ? (
        <button className={s.walk} onClick={() => pick(h.work!.id)}>
          Reprendre la mission · {trades[h.work.id].name}
          <ChevronRight size={16} />
        </button>
      ) : (
        <>
          <div className={s.row}>
            <small>Prochaine récompense</small>
            <Reward leaves={4 + Math.min(3, n + 1)} sparks={n === 2 ? 3 : 1} />
          </div>
          <button
            className="gold"
            onClick={() => change(acceptJob(save, id), trade.name + " · Mission lancée.")}
          >
            Commencer · {trade.name}
          </button>
          <p>
            Trois réussites donnent la maîtrise du métier. Toutes les trois missions du même métier, vous
            obtenez deux présents au lieu d’un. Offrez-les aux habitants dans Amitiés.
          </p>
        </>
      )}
    </>
  );
}
function Bonds({ save, change, open, id }: { id: number } & Child) {
  const h = save.hearth;
  const w = Math.floor(id / 2);
  const place = places[w],
    speaker = place.people[id % 2];
  const level = h.friends[id],
    rank = friendRank(level);
  const story = stories[id];
  const choice = story[level === 3 || level === 6 ? 2 : 1],
    gift = trades[choice[1]];
  const lines = [story[0], choice[2], choice[3]];
  const unlocked = save.totalSteps >= UNIVERSES[w].unlockAt;
  return (
    <>
      <label className={s.finder}>
        Habitant
        <select value={id} onChange={(e) => open("bonds", Number(e.target.value))}>
          {places.map((v, i) => (
            <optgroup key={i} label={v.name}>
              {v.people.map((person, j) => (
                <option key={j} value={2 * i + j}>
                  {person.name} · {friendRank(h.friends[2 * i + j])} / 3
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <div className={s.scene} style={view(w)}>
        <div className={s.portrait}>
          <ResidentArt id={id} />
        </div>
        <div className={s.copy}>
          <small>{place.name}</small>
          <h3>{speaker.name}</h3>
          <span>{speaker.job}</span>
          <div className={s.hearts} aria-label={"Amitié " + rank + " sur 3"}>
            {[0, 1, 2].map((n) => (
              <Heart key={n} size={19} fill={rank > n ? "currentColor" : "none"} />
            ))}
          </div>
        </div>
      </div>
      {!unlocked ? (
        <Locked save={save} w={w} />
      ) : (
        <>
          {rank > 0 && (
            <div className={s.story}>
              <p>« {lines[rank - 1]} »</p>
              <Narrate character={speaker.name} text={lines[rank - 1]} />
            </div>
          )}
          {rank === 0 ? (
            <>
              <p>Chaque habitant a une histoire à partager. Vos réponses changent son dénouement.</p>
              <button
                className="gold"
                onClick={() => change(befriend(save, id, "talk"), "Première confidence · Amitié 1 / 3")}
              >
                Écouter {speaker.name}
              </button>
            </>
          ) : rank === 1 ? (
            <>
              <small>
                Offrez un pétale pour choisir une voie. Ce choix restera dans votre journal d’amitié.
              </small>
              {[story[1], story[2]].map(([title, job], i) => (
                <button
                  key={i}
                  className={s.choice}
                  disabled={petals(h) < 1}
                  onClick={() =>
                    change(befriend(save, id, i ? "right" : "left"), "Pétale partagé · Amitié 2 / 3")
                  }
                >
                  <span>
                    {title}
                    <small>Ensuite · {trades[job].name}</small>
                  </span>
                  <ChevronRight size={17} />
                </button>
              ))}
              {petals(h) < 1 && (
                <button className="gold" onClick={() => open("garden")}>
                  Cultiver un pétale
                  <ChevronRight size={16} />
                </button>
              )}
            </>
          ) : rank === 2 ? (
            <>
              <div className={s.row}>
                <strong>Présent · {gift.gift}</strong>
                <Reward leaves={10} sparks={2} />
              </div>
              {gifts(h, choice[1]) ? (
                <button
                  className="gold"
                  onClick={() =>
                    change(befriend(save, id, "give"), "Lien scellé · 10 feuilles et 2 étincelles.", true)
                  }
                >
                  Offrir · {gift.gift}
                </button>
              ) : (
                <button className="gold" onClick={() => open("trades", choice[1])}>
                  Préparer le présent · {gift.name}
                  <ChevronRight size={16} />
                </button>
              )}
            </>
          ) : (
            <small>Ce lien remplit la condition d’amitié de la collection légendaire Braise.</small>
          )}
          {rank >= 2 && (
            <details className={s.journal} key={id}>
              <summary>Journal d’amitié · {choice[0]}</summary>
              {lines.slice(0, rank - 1).map((text) => (
                <p key={text}>« {text} »</p>
              ))}
            </details>
          )}
        </>
      )}
    </>
  );
}
export function HearthPanel({ save, commit, section, quiet, onWalk, onBack, initialResident }: Props) {
  const [page, show] = useState(section);
  const [contact, talk] = useState(
    initialResident ?? 2 * UNIVERSES.findIndex((u) => u.id === save.activeUniverseId),
  );
  const [trade, prefer] = useState<number>();
  const [note, announce] = useState("");
  const h = save.hearth;
  const title = sections.find(([key]) => key === page)![2];
  const harvests = h.blooms.reduce((n, x) => n + x, 0);
  const counters = {
    pets: h.born.filter((n) => n !== null).length + " / 7 éclosions",
    garden: fmt(harvests) + (harvests > 1 ? " récoltes à maturité" : " récolte à maturité"),
    trades: h.jobs.filter((n) => n >= 3).length + " / 4 maîtrises",
    bonds: h.friends.filter((n) => n >= 5).length + " / 14 liens scellés",
  };
  function open(next: Page, id?: number) {
    if (next === "bonds" && id !== undefined) talk(id);
    if (next === "trades") prefer(id);
    show(next);
    announce("");
  }
  function change(next: GameSave, message: string, prize = false) {
    if (next === save) return;
    commit(next);
    announce(message);
    playCue(prize ? "reward" : "star");
  }
  const props = { save, open, change, walk: onWalk };
  return (
    <div className={s.panel} data-still={quiet}>
      <div className="eyebrow">Vie au village · {counters[page]}</div>
      <div className={s.row}>
        <h2>{title}</h2>
        <span className={s.bag}>
          <Flower2 size={16} />
          {fmt(petals(h))} pétale{petals(h) > 1 ? "s" : ""}
        </span>
      </div>
      <div className={s.tabs}>
        {sections.map(([key, label, , Icon]) => (
          <button key={key} aria-pressed={key === page} onClick={() => open(key)}>
            <Icon size={16} />
            {label}
          </button>
        ))}
      </div>
      {note && (
        <div className={s.note} role="status">
          {note}
        </div>
      )}
      {page === "pets" ? (
        <Pets {...props} />
      ) : page === "garden" ? (
        <Garden {...props} />
      ) : page === "trades" ? (
        <Jobs {...props} desired={trade} friend={contact} />
      ) : (
        <Bonds {...props} id={contact} />
      )}
      {onBack && (
        <button className={s.walk} onClick={onBack}>
          <ArrowLeft size={17} />
          Retour au village
        </button>
      )}
    </div>
  );
}
