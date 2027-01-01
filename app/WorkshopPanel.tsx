"use client";

import { useId, useState, useEffect, type CSSProperties } from "react";
import {
  Hammer,
  GitFork,
  PawPrint,
  Anvil,
  Sword,
  Shield,
  Heart,
  Star,
  Flame,
  Waves,
  Sparkles,
  FlaskConical,
  FlaskRound,
  Check,
  LockKeyhole,
  Gem,
  RotateCcw,
  Footprints,
} from "lucide-react";
import { UNIVERSE_BY_ID } from "./gameData";
import { artwork, fmt, Pixel } from "./Art";
import { playCue } from "./soundscape";
import type { GameSave } from "./gameEngine";
import { DressedSprite } from "./DressedSprite";
import { stats } from "./rpg";
import {
  branches,
  benefits,
  bondRanks,
  mounts,
  mountIds,
  mountRank,
  ride,
  learn,
  spare,
  respec,
  nextPoint,
  recipes,
  oreAvailable,
  metalsEvery,
  craft,
  canCraft,
  enchant,
  type MountId,
} from "./forge";
import s from "./forge.module.css";

function glow(color: string) {
  return { "--forge-color": color } as CSSProperties;
}

// Each line shares the same saddle and foot anchors. Palettes and silhouettes evolve together.
const coats = {
  fern: [
    ["#c17b41", "#743932", "#ffe1aa"],
    ["#b79248", "#575537", "#ffedc5"],
    ["#49ae7b", "#21615f", "#fff1bd"],
    ["#fff0c1", "#3c8981", "#ffffff"],
  ],
  ash: [
    ["#ff7839", "#9a3134", "#fff0cd"],
    ["#ff9345", "#a33931", "#fff0b0"],
    ["#ff6243", "#902a4e", "#ffdc7e"],
    ["#d33a4b", "#662052", "#fff3c2"],
  ],
  mist: [
    ["#849adf", "#453574", "#ebe6ff"],
    ["#a6cbea", "#6053a0", "#fff4fb"],
    ["#ac96ec", "#464898", "#fcfffc"],
    ["#67c6d6", "#344d97", "#ebfff1"],
  ],
};

// Anchor the saddle at (34,23) and keep the hoof line at y=45 in every form.
function Steed({ id, rank, rider, moving }: { id: MountId; rank: number; rider?: boolean; moving: boolean }) {
  const deer = id === "fern",
    fox = id === "ash",
    griffin = id === "mist";
  const [fur, shade, pale] = coats[id][rank];
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "") + "coat";
  const coat = "url(#" + uid + ")",
    ink = "#29213d",
    gold = "#ffc96c",
    light = mounts[id].color;
  const leg = (x: number, far: boolean, front: boolean) => (
    <g transform={"translate(" + x + " 31)"}>
      <g className={front === far ? s.fore : s.hind}>
        <path
          fill={far ? shade : coat}
          d={front ? "M-3-3Q-4 3-1 6L0 12H2L2 6Q4 4 3-3" : "M-3-3Q-5 0-3 4L-4 7L-2 12H.5L-1 7Q5 3 3-3"}
        />
        <path
          fill={far ? fur : pale}
          d={front ? "M-.6 9L2 8V11Q5 12 4 14H-.5Z" : "M-3 9L-.5 8L.5 11Q4 12 2 14H-2Z"}
        />
      </g>
    </g>
  );
  return (
    <svg
      data-mount=""
      viewBox="0 0 68 46"
      aria-hidden="true"
      className={s.animal}
      data-moving={moving}
      data-steed={id}
      data-form={rank}
      stroke={ink}
      strokeWidth=".85"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id={uid} x2=".28" y2="1">
          <stop stopColor={pale} />
          <stop offset=".34" stopColor={fur} />
          <stop offset="1" stopColor={shade} />
        </linearGradient>
      </defs>
      {rank === 3 && (
        <g className={s.sparks} fill={light} stroke="none">
          {[
            [4, 14],
            [14, 7],
            [59, 32],
            [63, 7],
            [12, 35],
          ].map(([x, y]) => (
            <path
              key={x}
              transform={"translate(" + x + " " + y + ")"}
              d="M0-3Q.3-.3 2 0Q.3.2 0 3Q-.3.2-2 0Q-.3-.3 0-3"
            />
          ))}
        </g>
      )}
      {leg(25, true, false)}
      {leg(41, true, true)}
      <g className={s.saddle}>
        <g className={s.tail}>
          {fox ? (
            Array.from({ length: [1, 2, 3, 5][rank] }, (_, i) => (
              <g key={i} transform={"rotate(" + ([0, -13, -24, -48][rank] + i * 24) + " 21 26)"}>
                <path fill={coat} d="M23 27C13 30 6 29 1 11C10 17 10 10 19 18Q23 21 23 27Z" />
                <path
                  fill={i % 2 ? gold : pale}
                  d="M1 11Q5 15 13 14L9 17L13 19L6 20Q3 18 1 11Z"
                  stroke="none"
                />
              </g>
            ))
          ) : deer ? (
            <path d="M20 24Q13 27 9 18Q18 17 20 24Z" fill={pale} />
          ) : (
            <>
              <path d="M19 24C1 20 14 34 3 30" fill="none" stroke={shade} strokeWidth="2" />
              <path d="M6 30Q1 32 .5 25Q6 26 6 30" fill={fur} />
            </>
          )}
        </g>
        <path
          fill={coat}
          d="M15 30C10 16 28 22 35 22Q43 24 48 13L55 18C52 24 55 31 48 34Q45 36 39 34Q33 32 25 35Q16 36 15 30Z"
        />
        <path d="M26 31Q40 35 47 28L46 32Q53 28 53 18L56 18Q54 39 38 33L26 34" stroke="none" fill={pale} />
        <path d="M22 22L24 30L34 34L41 29L40 22Z" fill={rank > 1 ? shade : "#873448"} stroke={gold} />
        <path d="M24 21Q34 24 40 21L42 23Q31 26 24 23Z" fill="#6c3832" />
        {deer && (
          <g fill={pale} stroke="none">
            {[16, 19, 21, 24].map((x, i) => (
              <circle key={x} cx={x} cy={25 - (i % 2) * 2} r=".87" />
            ))}
          </g>
        )}
        {griffin && (
          <g className={s.wing}>
            <path
              d="M31 29Q23 31 13 27L17 25Q10 25 7 19L12 20Q6 15 7 8Q13 16 23 16Q30 18 31 29Z"
              fill={coat}
            />
            <path
              d="M28 26Q21 27 11 20Q20 23 23 22Q15 20 9 12Q19 19 24 18Q29 19 28 26Z"
              fill={pale}
              stroke={shade}
              strokeWidth=".4"
            />
            {rank > 0 && <path d="M29 27L19 19L29 21Z" fill={gold} />}
          </g>
        )}
        <g className={s.head}>
          {deer &&
            [0, 6].map((dx) => (
              <g key={dx} transform={"translate(" + dx + " 0)"} stroke={ink} fill="none">
                {[2.7, 1.3].map((width) => (
                  <path
                    key={width}
                    strokeWidth={width}
                    stroke={width > 2 ? ink : rank > 1 ? gold : pale}
                    d={
                      "M49 13Q46 7 47 5M47 8L44 7L43 5" +
                      (rank ? "M47 6Q50 4 50 1" : "") +
                      (rank > 1 ? "M44 6L40 7L38 4" : "")
                    }
                  />
                ))}
              </g>
            ))}
          <path
            d={fox ? "M48 13L41 3Q48 3 52 10Q54 6 60 4L58 14" : "M49 16Q43 16 41 10Q47 9 51 13L56 9L58 14"}
            fill={coat}
          />
          <path
            d={fox ? "M48 12L45 7L51 11Z" : "M49 14L44 11L48 14"}
            stroke="none"
            fill={fox ? "#812143" : shade}
          />
          <path d="M46 18C45 10 58 8 60 15L65 18Q63 23 56 21L52 26L52 23L45 27L47 22L42 23Z" fill={coat} />
          <path
            d="M46 17Q49 21 54 18L60 17L64 18Q62 22 56 21L53 24L52 21L46 24L49 21Z"
            fill={pale}
            stroke="none"
          />
          <path
            d={griffin ? "M58 15Q66 14 65 21Q63 18 58 19Z" : "M61 17Q67 16 64 19L62 19Z"}
            fill={griffin ? gold : ink}
          />
          <path d="M52 15Q55 13 57 15Q55 19 52 15Z" fill={ink} />
          <circle cx="55" cy="15.3" r=".7" fill="white" stroke="none" />
          <path d="M45 20Q49 22 54 22L54 24Q49 25 44 22Z" fill={gold} />
          {rank > 0 && <path d="M48 23L51 21L53 24L50 27Z" fill={light} />}
          {rank >= 2 && <path d="M48 12L48 8L52 10L55 6L57 10L60 8L59 13L54 11Z" fill={gold} />}
        </g>
        <path d="M48 23Q43 30 36 23" stroke={gold} fill="none" />
        {rider && (
          <>
            <path d="M28 22Q33 20 38 24Q40 25 37 31L33 30L34 27L29 26Z" fill="#213353" />
            <path d="M33 29L38 30L37 33Q41 33 41 36H32Z" fill="#74352e" />
            <path d="M33 30L38 31M33 35L40 35" stroke={gold} />
          </>
        )}
      </g>
      {leg(20, false, false)}
      {leg(46, false, true)}
    </svg>
  );
}

export function Mount({ save, quiet, moving }: { save: GameSave; quiet: boolean; moving: boolean }) {
  const id = save.workshop.mount;
  if (!id) return null;
  return (
    <div className={s.mounted} data-moving={!quiet && moving}>
      <div className={s.rider}>
        <DressedSprite wardrobe={save.wardrobe} legend={save.legend} rider />
      </div>
      <Steed id={id} rank={mountRank(save.workshop, id)} rider moving={moving && !quiet} />
    </div>
  );
}
type Editor = { save: GameSave; commit: (save: GameSave) => void; quiet: boolean };
const groups = ["Forge", "Potions", "Runes"];
const pages = [
  ["blade", "mail"],
  ["tonic", "clarity"],
  ["ember", "tide", "echo"],
] as const;
const icons = {
  blade: Sword,
  mail: Shield,
  tonic: FlaskConical,
  clarity: FlaskRound,
  ember: Flame,
  tide: Waves,
  echo: Sparkles,
};

function ForgeStats({ save }: { save: GameSave }) {
  const hero = stats(save.rpg, benefits(save.workshop));
  return (
    <div className={s.stats}>
      <span>
        <Sword size={15} />
        Frappe <b>{hero.strike}</b>
      </span>
      <span>
        <Sparkles size={15} />
        Déferlante <b>{hero.burst}</b>
      </span>
      <span>
        <Heart size={15} />
        Vie <b>{hero.life}</b>
      </span>
      <span>
        <Shield size={15} />
        Protection <b>{hero.defense}</b>
      </span>
    </div>
  );
}
function Wallet({ leaves, sparks }: { leaves: number; sparks: number }) {
  return (
    <>
      <span>
        <Pixel name="leaf" />
        {fmt(leaves)}
        <span className="sr"> feuilles</span>
      </span>
      {sparks > 0 && (
        <span>
          <Pixel name="crystal" />
          {fmt(sparks)}
          <span className="sr"> étincelles</span>
        </span>
      )}
    </>
  );
}
function Craft({ save, commit }: Editor) {
  const [group, pick] = useState(0);
  const { inventory, rune } = save.workshop;
  const ore = oreAvailable(save);
  return (
    <>
      <div className={s.hero} style={{ backgroundImage: artwork(UNIVERSE_BY_ID["royaumes-couronne"].image) }}>
        <Anvil size={48} strokeWidth={1.6} />
        <h2>La forge d’Auréal</h2>
        <div className={s.bank}>
          <Gem size={17} /> {fmt(ore)}
          <span className="sr"> minerai</span> <Wallet leaves={save.leaves} sparks={save.sparks} />
        </div>
      </div>
      <p>
        Un minerai tous les {metalsEvery} pas. Prochain filon dans{" "}
        {metalsEvery - (save.totalSteps % metalsEvery)} pas.
      </p>
      <div className={s.switches}>
        {groups.map((label, i) => (
          <button key={label} aria-pressed={i === group} onClick={() => pick(i)}>
            {label}
          </button>
        ))}
      </div>
      {pages[group].map((id) => {
        const item = recipes[id],
          qty = inventory[id],
          full = qty >= item.max;
        const Icon = icons[id],
          stone = id === "ember" || id === "tide" || id === "echo";
        const needs = [
          save.leaves < item.leaf && "feuilles",
          save.sparks < item.spark && "étincelles",
          ore < item.ore && "minerai",
        ].filter(Boolean);
        return (
          <article className={s.recipe} key={id} style={glow(["#ffcc7b", "#8df2d1", "#dcb2ff"][group])}>
            <div className={s.emblem}>
              <Icon size={28} />
            </div>
            <div className={s.name}>
              <strong>{item.name}</strong>
              <small>
                {stone ? (full ? (id === rune ? "Active" : "Acquise") : "À graver") : qty + " / " + item.max}
              </small>
            </div>
            <div className={s.effect}>{item.effect}</div>
            {stone && full ? (
              <button
                className={s.apply}
                disabled={!!save.rpg.battle}
                aria-pressed={rune === id}
                onClick={() => commit(enchant(save, rune === id ? null : id))}
              >
                {rune === id ? "Retirer" : "Activer"}
              </button>
            ) : full ? (
              <small className={s.apply}>{group === 0 ? "Rang maximal" : "Sac plein"}</small>
            ) : (
              <>
                <div className={s.price}>
                  <span>
                    <Gem size={15} />
                    {item.ore}
                    <span className="sr"> minerai</span>
                  </span>
                  <Wallet leaves={item.leaf} sparks={item.spark} />
                </div>
                <button
                  className={s.apply}
                  aria-label={["Forger ", "Préparer ", "Graver "][group] + item.name}
                  disabled={!canCraft(save, id)}
                  onClick={() => commit(craft(save, id))}
                >
                  {["Forger", "Préparer", "Graver"][group]}
                </button>
                {!!needs.length && (
                  <small className={s.shortage}>Il manque des ressources · {needs.join(", ")}</small>
                )}
              </>
            )}
          </article>
        );
      })}
      <p>
        {
          [
            "Les rangs sont permanents et se cumulent avec vos reliques.",
            "Chaque potion bloque un coup du gardien et prend un tour. Une seule par duel.",
            "Activez une rune à la fois. Changer de rune est gratuit.",
          ][group]
        }
      </p>
      <ForgeStats save={save} />
    </>
  );
}
const symbols = [Sword, Shield, Star];
function Skills({ save, commit }: Editor) {
  const { talents } = save.workshop;
  const [choice, select] = useState([0, 0]);
  const [i, j] = choice,
    points = spare(save),
    distance = nextPoint(save.totalSteps);
  const node = branches[i].nodes[j],
    known = talents[i] > j,
    ready = talents[i] === j;
  return (
    <>
      <h2>Les trois voies</h2>
      <div className={s.points}>
        <Gem size={18} />
        {points} point{points !== 1 ? "s" : ""} disponible{points !== 1 ? "s" : ""}
      </div>
      <p>
        {distance ? "Prochain point dans " + fmt(distance) + " pas." : "Les six points sont acquis."} Vous
        pouvez les redistribuer librement entre les neuf talents.
      </p>
      <div className={s.tree}>
        {branches.map(({ name, color, nodes }, n) => {
          const Icon = symbols[n];
          return (
            <div key={name} style={glow(color)}>
              <strong>
                <Icon size={18} /> {name}
              </strong>
              {nodes.map(([title], level) => {
                const learned = talents[n] > level;
                return (
                  <button
                    key={title}
                    data-known={learned}
                    aria-label={
                      title +
                      " · " +
                      (learned ? "acquis" : talents[n] === level ? "à apprendre" : "verrouillé")
                    }
                    aria-pressed={n === i && level === j}
                    onClick={() => select([n, level])}
                  >
                    <span>
                      {learned ? (
                        <Check size={16} />
                      ) : talents[n] === level ? (
                        level + 1
                      ) : (
                        <LockKeyhole size={13} />
                      )}
                    </span>
                    {title}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
      <div className={s.info} style={glow(branches[i].color)}>
        <strong>{node[0]}</strong>
        <div>{node[1]}</div>
        <button
          className={s.apply}
          disabled={!points || !ready || !!save.rpg.battle}
          onClick={() => commit(learn(save, i))}
        >
          {known
            ? "Talent acquis"
            : !ready
              ? "Requis · " + branches[i].nodes[j - 1][0]
              : !points
                ? "Point requis"
                : "Apprendre · 1 point"}
        </button>
      </div>
      <ForgeStats save={save} />
      <button
        className={s.reset}
        disabled={!talents.some(Boolean) || !!save.rpg.battle}
        onClick={() => commit(respec(save))}
      >
        <RotateCcw size={15} />
        Récupérer mes points
      </button>
    </>
  );
}
function Stables({ save, commit, quiet }: Editor) {
  const w = save.workshop;
  const [id, select] = useState<MountId>(w.mount ?? "fern");
  const [preview, show] = useState<number | null>(null);
  const animal = mounts[id],
    remaining = animal.unlock - save.totalSteps,
    rank = mountRank(w, id),
    form = preview ?? rank,
    next = bondRanks[rank + 1],
    riding = w.mount === id;
  return (
    <section style={glow(animal.color)}>
      <div className={s.hero} style={{ backgroundImage: artwork(UNIVERSE_BY_ID[animal.world].image) }}>
        <div className={s.preview}>
          <Steed key={id + form} id={id} rank={form} moving={!quiet} />
        </div>
        <h2>{animal.name}</h2>
        <strong aria-live="polite">
          {form !== rank || remaining > 0 ? "Aperçu · " : ""}
          {animal.forms[form]} · +{2 * (form + 1)} {animal.effect}
        </strong>
      </div>
      <div className={s.switches}>
        {mountIds.map((key) => (
          <button
            key={key}
            aria-pressed={key === id}
            onClick={() => {
              select(key);
              show(null);
            }}
          >
            {w.mount === key ? (
              <Check size={15} />
            ) : save.totalSteps < mounts[key].unlock ? (
              <LockKeyhole size={14} />
            ) : null}
            {mounts[key].name}
          </button>
        ))}
      </div>
      <div className={s.forms} role="group" aria-label="Prévisualiser les transformations en selle">
        {animal.forms.map((name, i) => (
          <button
            key={name}
            aria-label={name + " · " + fmt(bondRanks[i]) + " pas en selle"}
            aria-pressed={i === form}
            title={name}
            onClick={() => show(i === form || i === rank ? null : i)}
          >
            <div className={s.stamp}>
              <Steed id={id} rank={i} moving={false} />
            </div>
            <span>
              {remaining <= 0 && rank >= i ? <Check size={12} /> : <LockKeyhole size={12} />}
              {i === 0 ? "Début" : fmt(bondRanks[i])}
            </span>
          </button>
        ))}
      </div>
      <div className={s.level}>
        <b>{remaining > 0 ? animal.animal : animal.forms[rank]}</b>
        <span>{remaining > 0 ? "À découvrir" : fmt(w.bond[id]) + " pas en selle"}</span>
      </div>
      <div className={s.progress}>
        <span
          style={{
            width:
              100 *
                (remaining > 0 ? save.totalSteps / animal.unlock : w.bond[id] / (next ?? bondRanks[rank])) +
              "%",
          }}
        />
      </div>
      <small>
        {remaining > 0
          ? "Encore " + fmt(remaining) + " pas pour l’accueillir."
          : !next
            ? "Lien maximal · Les trois transformations sont acquises."
            : animal.forms[rank + 1] + " après " + fmt(next - w.bond[id]) + " pas ensemble."}
      </small>
      <button
        className="gold"
        disabled={remaining > 0 || !!save.rpg.battle}
        onClick={() => {
          show(null);
          commit(ride(save, riding ? null : id));
        }}
      >
        {remaining > 0 ? (
          <>
            <Footprints />
            {fmt(animal.unlock)} pas requis
          </>
        ) : riding ? (
          "Repartir à pied"
        ) : (
          "Monter " + animal.name
        )}
      </button>
      <p>
        {animal.story} Touchez une forme pour la prévisualiser. En selle, la dernière forme acquise vous
        accompagne. Chaque pas compte une seule fois.
      </p>
    </section>
  );
}
const tabs = [
  ["craft", "Artisanat", Hammer],
  ["skills", "Talents", GitFork],
  ["mounts", "Montures", PawPrint],
] as const;
export function Forge({ section, save, commit, quiet }: Editor & { section: (typeof tabs)[number][0] }) {
  const [tab, go] = useState(section),
    [message, notify] = useState("");
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => notify(""), 1600);
    return () => clearTimeout(timer);
  }, [message]);
  const editor = {
    save,
    quiet,
    commit: (next: GameSave) => {
      if (save === next) return;
      commit(next);
      playCue("reward");
      const w = next.workshop;
      const made = (Object.keys(recipes) as (keyof typeof recipes)[]).find(
        (id) => w.inventory[id] > save.workshop.inventory[id],
      );
      notify(
        made
          ? recipes[made].name + " · fabrication réussie"
          : tab === "craft"
            ? w.rune
              ? recipes[w.rune].name + " activée"
              : "Rune retirée"
            : tab === "mounts"
              ? w.mount
                ? mounts[w.mount].name + " vous accompagne"
                : "Vous repartez à pied"
              : spare(next) > spare(save)
                ? "Points récupérés"
                : "Talent appris",
      );
    },
  };
  return (
    <div className={s.root}>
      <div className={s.tabs}>
        {tabs.map(([id, label, Icon]) => (
          <button
            key={id}
            aria-pressed={tab === id}
            onClick={() => {
              go(id);
              notify("");
            }}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </div>
      {save.rpg.battle && <p>Terminez ou quittez le duel en cours pour modifier votre équipement.</p>}
      {tab === "craft" ? (
        <Craft {...editor} />
      ) : tab === "skills" ? (
        <Skills {...editor} />
      ) : (
        <Stables {...editor} />
      )}
      <div className={s.message} role="status">
        {message}
      </div>
    </div>
  );
}
