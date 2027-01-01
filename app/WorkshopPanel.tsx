"use client";

import { useState, useEffect, type CSSProperties } from "react";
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

// Integer coordinates keep the silhouettes crisp beside the original walking sprite.
function Steed({ id, rank, rider, moving }: { id: MountId; rank: number; rider?: boolean; moving: boolean }) {
  const deer = id === "fern",
    fox = id === "ash";
  const [fur, shade, pale] = coats[id][rank];
  const final = rank === 3;
  const light = mounts[id].color,
    ink = "#21192e";
  const tails = final ? 5 : rank + 1;
  const leg = (x: number, far: boolean, front: boolean) => (
    <g transform={"translate(" + x + " 31)"}>
      <g className={front === far ? s.fore : s.hind}>
        <path d="M-3 -2H4V6H2V11H4V14H-2V6H-3Z" fill={ink} />
        <path d="M-2 -2H3V5H1V11H-1V5H-2Z" fill={far ? shade : fur} />
        <path d="M-1 8H1V11H-1Z" fill={far ? fur : pale} />
      </g>
    </g>
  );
  return (
    <svg
      viewBox="0 0 68 46"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={s.animal}
      data-moving={moving}
      data-steed={id}
      data-form={rank}
    >
      {final && (
        <g className={s.sparks} fill={light}>
          <path d="M7 6H8V8H10V9H8V11H7V9H5V8H7ZM59 29H61V31H63V33H61V35H59V33H57V31H59ZM11 35H13V37H11Z" />
          <path fill="#fff3ae" d="M18 10H20V12H18ZM2 19H4V21H2ZM66 10H68V12H66ZM54 40H56V42H54Z" />
        </g>
      )}
      {leg(23, true, false)}
      {leg(43, true, true)}
      <g className={s.saddle}>
        <g className={s.tail}>
          {fox ? (
            Array.from({ length: tails }, (_, i) => (
              <g key={i} transform={"rotate(" + (i - (tails - 1) * 0.5) * (final ? 24 : 31) + " 22 29)"}>
                <path d="M24 28H19V23H15V19H7V17H3V24H6V29H11V32H19V34H23Z" fill={ink} />
                <path
                  d="M23 29H18V24H14V21H6V24H8V28H12V30H20V32H23Z"
                  fill={final && i % 2 ? "#fc672e" : fur}
                />
                {final && <path d="M10 22H14V24H17V28H14V26H11V24H10Z" fill="#ffb534" />}
                <path d="M5 19H8V21H12V24H9V27H7V24H5Z" fill={pale} />
              </g>
            ))
          ) : (
            <>
              <path d="M22 23H14V25H10V29H6V32H12V31H17V28H22Z" fill={ink} />
              <path d="M22 24H15V26H11V29H9V31H12V30H16V27H22Z" fill={deer ? pale : light} />
              {final && deer && (
                <g>
                  <path d="M21 25H16V22H12V18H6V14H1V20H4V25H9V28H16V29H21Z" fill={ink} />
                  <path d="M19 26H14V23H10V19H5V17H3V20H6V24H10V26H16V28H19Z" fill={light} />
                  <path d="M10 23H6V21H4V19H7V21H10Z" fill="#fff8b6" />
                </g>
              )}
            </>
          )}
        </g>
        <path d="M18 22H37V19H42V14H46V11H55V25H52V31H48V35H43V37H24V35H18V31H16V25H18Z" fill={ink} />
        <path d="M19 24H39V21H44V15H50V29H47V33H41V35H24V33H20V30H18V26H19Z" fill={shade} />
        <path d="M20 24H39V21H44V15H50V27H46V31H21V29H18V26H20Z" fill={fur} />
        <path d="M43 23H48V31H45V33H38V31H41V28H43Z" fill={pale} />
        <path d="M21 25H24V26H21ZM25 28H27V30H25ZM22 30H23V31H22Z" fill={pale} />
        <path d="M25 21H40V28H38V32H27V30H25Z" fill={ink} />
        <path d="M26 23H39V27H37V30H28V28H26Z" fill={rank ? light : "#be3e2e"} />
        <path d="M27 24H38V26H36V29H29V27H27Z" fill={shade} />
        {rank >= 2 && (
          <g>
            <path d="M39 21H43V23H45V25H50V29H48V31H44V29H42V26H40V24H39Z" fill={ink} />
            <path d="M40 22H42V24H44V26H49V28H47V30H45V28H43V26H41V24H40Z" fill="#ffd46a" />
            <path d="M45 26H48V28H45Z" fill={light} />
          </g>
        )}
        {final && deer && (
          <g>
            <path d="M16 25H20V22H26V25H24V29H21V32H13V30H9V27H13V24H16Z" fill={ink} />
            <path d="M17 26H20V24H24V27H22V29H19V31H14V29H11V28H15V26Z" fill="#54c693" />
            <path d="M22 30H18V32H14V30H18V27H22Z" fill={light} />
            <path d="M22 23H24V25H26V27H24V29H22V27H20V25H22Z" fill="#ff9d89" />
            <path d="M22 25H24V27H22Z" fill="#fff4b7" />
          </g>
        )}
        {!deer && !fox && (
          <g transform={"translate(17 25) scale(" + (0.64 + 0.24 * rank) + ")"}>
            <g className={s.wing}>
              {final && <path d="M7 2H-3V0H-7V-2H-11V-6H-15V-8H-16V1H-13V3H-9V5H-5V7H2V6H7Z" fill={shade} />}
              {final && <path d="M3 4H-3V2H-7V0H-11V-2H-14V-4H-15V0H-12V2H-8V4H-4V5H3Z" fill="#53e5ea" />}
              <path d="M9 5H-1V3H-5V1H-9V-3H-12V-8H-16V-16H-12V-13H-7V-10H0V-7H4V-4H7Z" fill={shade} />
              <path d="M6 3H1V1H-4V-2H-7V-5H-10V-8H-14V-13H-11V-11H-7V-8H0V-5H3V-2H6Z" fill={pale} />
              <path d="M3 0H-1V-3H-5V-6H-2V-4H1V-2H3Z" fill={light} />
              {rank >= 2 && <path d="M-14 -13H-11V-11H-7V-8H-11V-10H-14ZM-6 -8H-2V-6H-6Z" fill="#f3a5fe" />}
              {final && <path d="M-11 -7H-8V-5H-6V-3H-9V-5H-11ZM2 0H5V2H2Z" fill="#ffdb72" />}
            </g>
          </g>
        )}
        <g className={s.head}>
          <path d="M43 17H41V11H39V8H45V10H50V6H53V9H56V12H59V17H64V22H60V24H51V22H46V20H43Z" fill={ink} />
          <path d="M45 17H43V12H41V10H44V12H51V9H53V11H55V14H58V18H62V21H59V22H52V21H47V19H45Z" fill={fur} />
          <path d="M51 18H55V19H60V21H58V22H51V20H49V19H51Z" fill={pale} />
          {!fox && !deer && <path d="M56 17H62V18H65V23H63V21H58V20H56Z" fill="#ffc354" />}
          <path d="M60 18H63V20H60Z" fill={ink} />
          {deer && (
            <>
              <path d="M47 13H49V7H44V3H42V9H47Z" fill={rank ? light : pale} />
              {rank >= 1 && <path d="M47 8H49V5H47V1H45V6H47ZM53 11H55V7H60V1H58V5H55V3H53Z" fill={light} />}
              {rank === 2 && <path d="M44 6H42V4H41V1H43V4H44ZM58 4H62V1H64V5H58Z" fill="#fff1a7" />}
            </>
          )}
          {final && deer && (
            <g transform="translate(20 0) scale(.71 1)">
              <path
                d="M42 5H35V2H32V-3H38V0H42V-4H50V1H52V-2H56V-5H63V0H67V4H63V8H57V6H60V3H56V4H50V7H46V2H42Z"
                fill="#235459"
              />
              <path
                d="M41 3H36V1H34V-2H37V1H43V-2H48V1H46V3H43V5H41ZM55 3V0H58V-3H61V2H65V3H61V6H59V2H58V3Z"
                fill={light}
              />
              <path
                d="M39 -3H42V-1H44V2H42V4H39V2H37V-1H39ZM53 -3H56V-1H58V2H56V4H53V2H51V-1H53Z"
                fill="#ff909a"
              />
              <path d="M39 -1H42V2H39ZM53 -1H56V2H53Z" fill="#fff7a4" />
            </g>
          )}
          {final && fox && (
            <g>
              <path d="M42 17H46V20H49V22H53V26H58V30H55V29H50V26H45V23H42Z" fill={ink} />
              <path d="M44 19H46V22H51V24H53V27H56V28H54V27H51V25H47V23H44Z" fill="#ffac46" />
              <path d="M43 11V6H42V2H41V-2H45V1H48V4H51V8H53V11H49V13H46V11Z" fill={ink} />
              <path d="M44 9V6H43V1H44V3H47V5H50V9H51V10H47V9Z" fill="#ff7630" />
              <path d="M46 9V6H48V8H49V11H47V9Z" fill="#fff1a0" />
            </g>
          )}
          {final && !deer && !fox && (
            <g transform="translate(21 0) scale(.62 1)">
              <path d="M52 11H46V8H41V5H37V2H34V-3H40V-1H46V2H50V6H53Z" fill={ink} />
              <path d="M51 9H47V7H42V4H38V1H36V-1H39V1H45V3H49V7H51Z" fill="#ffc364" />
              <path d="M50 8H47V5H43V3H40V2H45V4H48V6H50Z" fill={pale} />
            </g>
          )}
          {rank >= 1 && <path d="M47 12H54V13H49V15H47ZM42 21H46V23H50V25H46V23H42Z" fill="#ffc950" />}
          {rank >= 2 && <path d="M50 10H52V13H53V15H52V17H50V15H48V13H50Z" fill={light} />}
          {final && !deer && !fox && <path d="M50 8H53V11H52V13H50Z" fill="#ffc364" />}
          <path d="M53 14H56V17H53Z" fill={ink} />
          <path d="M53 14H54V15H53Z" fill="white" />
        </g>
        {rider && (
          <>
            <path d="M28 22H37V25H40V30H37V33H40V36H32V30H34V28H31V26H28Z" fill={ink} />
            <path d="M29 22H36V26H38V28H35V26H31V25H29Z" fill="#254169" />
            <path d="M34 30H37V34H39V35H33V32H34Z" fill="#af602b" />
            <path d="M34 30H37V31H34Z" fill={pale} />
          </>
        )}
      </g>
      {leg(20, false, false)}
      {leg(45, false, true)}
    </svg>
  );
}

export function Mount({ save, quiet, moving }: { save: GameSave; quiet: boolean; moving: boolean }) {
  const id = save.workshop.mount;
  if (!id) return null;
  return (
    <div className={s.mounted} data-moving={!quiet && moving}>
      <div className={s.rider}>
        <DressedSprite wardrobe={save.wardrobe} />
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
