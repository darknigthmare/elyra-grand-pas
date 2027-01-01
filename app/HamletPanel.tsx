"use client";

import { useEffect, useId, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Footprints,
  LockKeyhole,
  Package,
  House,
} from "lucide-react";
import { UNIVERSES, type UniverseId } from "./gameData";
import { isUniverseUnlocked, refreshDay, type GameSave } from "./gameEngine";
import { phases, skyAt } from "./expansion";
import { artwork, fmt, Reward } from "./Art";
import { Narrate } from "./Narration";
import { deliver, errand, favorReward } from "./hamlets";
import { playCue } from "./soundscape";
import s from "./hamlets.module.css";
import { places } from "./hearthStories";
import { ResidentArt } from "./HearthArt";
import { HearthPanel } from "./HearthPanel";
import { friendRank } from "./hearth";

const schedule = [
  ["dawn", "5 h"],
  ["day", "8 h"],
  ["dusk", "18 h"],
  ["night", "21 h"],
] as const;

// Keep the doors and footpath aligned with the four stops in each resident's day.
function Houses({ index, level }: { index: number; level: number }) {
  const [tile, rim, turf, wall] = places[index].colors;
  const prefix = useId();
  const paint = (id: string) => "url(#" + prefix + id + ")";
  const roofs = [
    "M8 40Q22 34 41 7Q56 30 74 40Q68 45 56 41Q42 47 28 41Q16 45 8 40Z",
    "M12 41L12 21H22V27H29V21H36V27H45V21H53V27H61V21H70V41Z",
    "M8 41L24 25V17H51L59 29L74 41Z",
    "M9 42Q22 38 24 11L31 24L41 4L51 24L59 11Q59 35 74 42Z",
    "M10 41L12 36H17C17 6 65 6 65 36H70L73 41Z",
    "M8 34Q22 41 41 6Q60 41 74 34Q68 46 41 41Q14 46 8 34Z",
    "M7 39Q27 35 41 5Q55 35 75 39Q66 44 59 41Q49 46 41 40Q33 46 24 41Q16 44 7 39Z",
  ];
  return (
    <svg
      className={s.plaza}
      viewBox="0 0 240 96"
      preserveAspectRatio="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <defs>
        {[
          ["roof", rim, tile, "#382138"],
          ["grass", turf, turf, "#173940"],
          ["road", "#f8dc9c", "#b57759", "#8b604b"],
          ["home", "#7e4f43", wall, wall],
          ["glow", "#fffbb4", "#ffcb63", "#f18c3e"],
        ].map(([id, a, b, c]) => (
          <linearGradient key={id} id={prefix + id} x1="0" x2=".12" y1="0" y2="1">
            <stop stopColor={a} />
            <stop offset=".46" stopColor={b} />
            <stop offset="1" stopColor={c} />
          </linearGradient>
        ))}
      </defs>
      <path fill={paint("grass")} d="M0 62Q55 56 102 64Q121 69 151 62T240 65V96H0Z" />
      <path fill={paint("road")} d="M0 76Q121 83 126 60L132 60Q130 79 240 76V91Q91 86 0 91Z" />
      <path fill="none" stroke="#fdd792" opacity=".55" d="M0 77Q116 85 125 64M142 73Q162 81 240 77" />
      {Array.from({ length: 28 }, (_, i) => (
        <ellipse
          key={i}
          cx={i * 9}
          cy={81 + ((i * 7) % 8)}
          rx={2 + (i % 2)}
          ry=".8"
          fill={i % 3 ? "#ffdfa54f" : "#4524344d"}
        />
      ))}
      {[0, 1].map((side) => (
        <g
          key={side}
          transform={side ? "translate(240 0) scale(-1 1)" : ""}
          stroke="#2b2339"
          strokeWidth="1.5"
        >
          <ellipse cx="41" cy="68" rx="35" ry="3" fill="#14193785" stroke="none" />
          <path d="M19 38H63V67H19Z" fill={paint("home")} />
          <path d="M21 43V66H62V43M23 44L33 60M59 44L49 60" fill="none" stroke="#64384b" strokeWidth="2" />
          <path d="M20 31V13H26V33ZM18 12H28V16H18Z" fill={wall} />
          <path
            className={s.smoke}
            d="M23 10Q19 7 23 5Q28 3 21 0"
            fill="none"
            stroke="#f0e2d9"
            strokeWidth="2.5"
          />
          <path d={roofs[index]} fill={paint("roof")} />
          <path d="M14 39Q29 36 41 37Q52 36 68 39" stroke={rim} strokeWidth="1.8" fill="none" />
          <path d="M33 40V31L41 24L49 31V40Z" fill={wall} />
          <path d="M30 33L41 22L52 33" stroke={tile} strokeWidth="3" fill="none" />
          <circle cx="41" cy="34" r="4" fill={paint("glow")} className={s.light} />
          <path d="M34 67V54C34 44 48 44 48 54V67Z" fill={tile} />
          <path d="M34 67H48M37 59H45" stroke="#7d5037" />
          <circle cx="44" cy="60" r="1" fill="#ffdd82" stroke="none" />
          <path d="M32 66H50L52 69H30Z" fill="#bd8561" />
          {[27, 55].map((x) => (
            <g key={x} transform={"translate(" + x + " 48)"}>
              <rect x="-4" y="0" width="8" height="10" rx="3" fill={paint("glow")} className={s.light} />
              <path d="M0 0V10M-4 5H4M-5 11H5" strokeWidth="1.1" />
            </g>
          ))}
          <g transform="translate(-8 0)">
            <path d="M84 70V50M81 70H87" strokeWidth="2" />
            <path d="M80 48H88L87 55H81Z" fill={paint("glow")} className={s.light} />
            <path d="M79 48L84 44L89 48Z" fill={tile} />
          </g>
          {[6, 64, 96].map((x) => (
            <g key={x} transform={"translate(" + x + " 67)"} strokeWidth=".7">
              <path d="M0 0Q-3 -7 3 -5Q8 -13 12 -5Q17 -7 15 0Z" fill={paint("grass")} />
              <path d="M5 -4L7 -7L9 -4" fill="none" stroke="#d7f293" />
            </g>
          ))}
          {level > side && (
            <g transform="translate(9 73)">
              <path d="M0 0H10L8 7H2Z" fill={rim} />
              <path d="M4 0L1 -8M6 0L9 -11" stroke="#81ca5d" />
              <circle cx="1" cy="-8" r="3" fill="#ff8b89" />
              <circle cx="9" cy="-11" r="3" fill="#fbe074" />
            </g>
          )}
          {[4, 24, 55, 75, 92, 111].map((x, i) => (
            <g key={x} transform={"translate(" + x + " " + (95 - (i % 3)) + ")"} stroke="none">
              <path fill={turf} d="M0 2Q-4 -1 -4 -4Q0 -4 0 0Q2 -6 5 -4L2 2Z" />
              <circle cy="-3" r="1" fill={i % 2 ? "#fbe074" : "#ffe6c5"} />
            </g>
          ))}
        </g>
      ))}
      {level === 3 && (
        <g>
          <path fill="none" stroke="#fce2a4" d="M45 10 Q120 33 195 10" />
          {Array.from({ length: 11 }, (_, i) => (
            <path
              key={i}
              transform={"translate(" + (55 + 13 * i) + " " + (22 - Math.pow(i - 5, 2) * 0.34) + ")"}
              d="M-5 0H5L0 10Z"
              fill={i % 2 ? rim : "#ffca5c"}
            />
          ))}
        </g>
      )}
    </svg>
  );
}

function Villager({ index, id }: { index: number; id: number }) {
  return <ResidentArt id={2 * index + id} />;
}
type Props = {
  save: GameSave;
  commit: (next: GameSave) => void;
  quiet: boolean;
  onWalk?: (id: UniverseId) => void;
  onVillage?: () => void;
};

export function Hamlets({ save, commit, quiet, onWalk, onVillage }: Props) {
  const [index, show] = useState(() => UNIVERSES.findIndex((w) => w.id === save.activeUniverseId));
  const [phase, setPhase] = useState(() => skyAt(new Date().getHours()));
  useEffect(() => {
    function refresh() {
      setPhase(skyAt(new Date().getHours()));
    }
    const timer = setInterval(refresh, 30000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, []);
  const [story, readStory] = useState(false);
  const [resident, talk] = useState<number | null>(null);
  const world = UNIVERSES[index];
  const place = places[index];
  const { sender, contact, goal, done, carrying, progress, ready } = errand(save, index);
  const open = isUniverseUnlocked(save, world.id);
  const chosen = resident ?? contact;
  const receiver = place.people[1 - sender];
  const speaker = place.people[chosen];
  const period = schedule.findIndex(([id]) => phase === id);
  const rank = save.hamlets.villages[index].favors;
  const words = done && chosen !== sender ? speaker.thanks : speaker.routine[period];
  function move(by: number) {
    talk(null);
    show((index + by + places.length) % places.length);
  }
  function act() {
    const today = refreshDay(save);
    if (today !== save) {
      commit(today);
      talk(null);
      return;
    }
    const next = deliver(save, index, chosen);
    if (next === save) return;
    commit(next);
    talk(null);
    playCue(ready ? "reward" : "star");
  }
  if (story)
    return (
      <HearthPanel
        save={save}
        quiet={quiet}
        commit={commit}
        section="bonds"
        initialResident={2 * index + chosen}
        onBack={() => readStory(false)}
        onWalk={() => onWalk?.(world.id)}
      />
    );
  return (
    <div className={s.root} data-still={quiet} data-phase={phase}>
      <div className="eyebrow">Villages · {index + 1} / 7</div>
      <div className={s.nav}>
        <button className="round" aria-label="Village précédent" onClick={() => move(-1)}>
          <ChevronLeft />
        </button>
        <div>
          <h2>{place.name}</h2>
          <small>{world.name}</small>
        </div>
        <button className="round" aria-label="Village suivant" onClick={() => move(1)}>
          <ChevronRight />
        </button>
      </div>
      <div className={s.view} style={{ backgroundImage: artwork(world.image) }}>
        <Houses index={index} level={rank} />
        {open &&
          place.people.map((person, id) => (
            <button
              type="button"
              className={s.actor}
              key={id}
              data-side={id}
              aria-label={"Parler à " + person.name}
              aria-pressed={id === chosen}
              onClick={() => talk(id)}
            >
              <Villager index={index} id={id} />
            </button>
          ))}
      </div>
      {!open ? (
        <div className={s.locked}>
          <LockKeyhole size={21} />
          <span>
            Ce village ouvre à {fmt(world.unlockAt)} pas.
            <br />
            {fmt(world.unlockAt - save.totalSteps)} pas restants, sur tous les sentiers.
          </span>
        </div>
      ) : (
        <>
          <div className={s.tags}>
            <span>
              <Clock3 size={15} />
              {phases[phase]} · heure locale
            </span>
            <span>{rank === 3 ? "Village en fête" : "Entraide · " + rank + " / 3"}</span>
          </div>
          <div className={s.content}>
            <div className={s.dialogue}>
              <div className={s.people}>
                {place.people.map(({ name, job }, id) => (
                  <button key={id} aria-pressed={chosen === id} onClick={() => talk(id)}>
                    <Villager index={index} id={id} />
                    <span>
                      {name}
                      <small>{job}</small>
                    </span>
                  </button>
                ))}
              </div>
              <p aria-live="polite">« {words} »</p>
              <div className={s.speech}>
                <Narrate character={speaker.name} text={words} />
              </div>
            </div>
            <div className={s.order} aria-live="polite">
              <div className={s.brow}>
                {done ? <Check size={18} /> : <Package size={18} />}
                {done ? "Livraison terminée" : "Livraison du jour"}
              </div>
              <strong>{place.people[sender].parcel}</strong>
              <span>
                {place.people[sender].name} → {receiver.name}
              </span>
              {!done && (
                <>
                  <progress max={goal} value={progress} aria-label="Trajet du colis" />
                  <span>
                    {progress} / {goal} pas · {world.routeName}
                  </span>
                </>
              )}
              {done ? (
                <small>Merci pour votre aide ! Revenez demain pour un nouveau colis.</small>
              ) : carrying && !ready ? (
                <small>Avancez dans ce monde avant minuit, en marchant ou en mode découverte.</small>
              ) : (
                <small>À remettre avant minuit, heure locale.</small>
              )}
              <Reward {...favorReward} />
            </div>
          </div>
          {!done &&
            (carrying && !ready ? (
              onWalk && (
                <button className="gold" onClick={() => onWalk(world.id)}>
                  <Footprints />
                  Rejoindre le sentier
                </button>
              )
            ) : chosen !== contact ? (
              <button className="gold" onClick={() => talk(contact)}>
                Retrouver {place.people[contact].name}
                <ChevronRight />
              </button>
            ) : (
              <button className="gold" onClick={act}>
                {ready
                  ? "Remettre le colis à " + receiver.name
                  : "Prendre le colis de " + place.people[sender].name}
              </button>
            ))}
          <button className="action-row" onClick={() => readStory(true)}>
            Amitié · {speaker.name} · {friendRank(save.hearth.friends[2 * index + chosen])} / 3
            <ChevronRight size={16} />
          </button>
          <details className={s.hours} key={index}>
            <summary>La journée au village</summary>
            {schedule.map(([id, time], slot) => (
              <div key={id} data-current={phase === id}>
                <b>
                  {time} · {phases[id]}
                </b>
                {place.people.map((person) => (
                  <span key={person.name}>
                    <strong>{person.name}</strong> · {person.routine[slot]}
                  </span>
                ))}
              </div>
            ))}
            <p>
              Les habitants restent disponibles à toute heure. Chaque livraison embellit la place. Au
              troisième service, les fanions restent pour toujours.
            </p>
          </details>
        </>
      )}
      {onVillage && (
        <button className={s.link} onClick={onVillage}>
          <House size={18} />
          Construire au refuge
        </button>
      )}
    </div>
  );
}
