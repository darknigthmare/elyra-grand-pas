"use client";

import { useEffect, useState } from "react";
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

type Resident = {
  name: string;
  job: string;
  parcel: string;
  thanks: string;
  routine: [string, string, string, string];
};
type Place = { name: string; colors: [string, string, string, string]; people: [Resident, Resident] };
const places: Place[] = [
  {
    name: "Les Saules",
    colors: ["#953f2b", "#ee9251", "#83a95b", "#eabb77"],
    people: [
      {
        name: "Lina",
        job: "Boulangère",
        parcel: "Une miche de châtaigne",
        thanks: "Le miel sent la menthe ! On le goûte sur la première fournée ?",
        routine: [
          "Je ranime le feu avec des pommes de pin.",
          "Mes petits pains lèvent au soleil de la place.",
          "J’emporte les invendus à la lisière.",
          "Je nourris le levain. Écoute les bulles.",
        ],
      },
      {
        name: "Éloi",
        job: "Apiculteur",
        parcel: "Du miel de la clairière",
        thanks: "Tiens, la première tranche est pour toi. Avec un rayon de miel, bien sûr.",
        routine: [
          "Je relève la rosée devant les ruches.",
          "Je suis les butineuses jusqu’aux saules.",
          "Je ferme les pots avant la brume.",
          "Je veille à la lanterne près des reines.",
        ],
      },
    ],
  },
  {
    name: "Gué d’Auréal",
    colors: ["#234365", "#5996b6", "#787747", "#dfac6a"],
    people: [
      {
        name: "Ronan",
        job: "Forgeron",
        parcel: "Une aiguille d’acier",
        thanks: "Une écharpe aux couleurs du gué ! Je la garderai pour le tournoi.",
        routine: [
          "Je trempe les lames dans la rivière.",
          "L’enclume sonne jusque sur le pont.",
          "Je répare les roues des charrettes.",
          "Je monte la garde au coin de la forge.",
        ],
      },
      {
        name: "Ysée",
        job: "Tisserande",
        parcel: "Une écharpe brodée",
        thanks: "Avec ce chas si fin, je vais pouvoir broder les ailes du dragon.",
        routine: [
          "Je rince mes fils dans le courant.",
          "Je vends des capes aux écuyers.",
          "Je hisse les bannières sur le pont.",
          "Je couds une étoile sur chaque manteau.",
        ],
      },
    ],
  },
  {
    name: "Bloc Azur",
    colors: ["#352966", "#ce60cc", "#284066", "#62ebf8"],
    people: [
      {
        name: "Aya",
        job: "Éclairagiste",
        parcel: "Une diode étanche",
        thanks: "Ce filtre découpe les gouttes en arcs-en-ciel. L’enseigne est sauvée !",
        routine: [
          "Je coupe les néons de la passerelle.",
          "Je change les lampes du quai.",
          "Je teste les couleurs de la façade.",
          "Je projette des constellations sur les tours.",
        ],
      },
      {
        name: "Sol",
        job: "Coursier",
        parcel: "Un filtre polarisant",
        thanks: "Avec ce feu sur mon casque, les drones vont enfin me voir.",
        routine: [
          "Je trie les plis au terminus.",
          "Mon vélo attend sous le grand écran.",
          "Je charge la tournée des toits.",
          "Je distribue les lettres de nuit.",
        ],
      },
    ],
  },
  {
    name: "La Veillée",
    colors: ["#372d53", "#9073a4", "#3d595b", "#b1ccd2"],
    people: [
      {
        name: "Edme",
        job: "Sonneur",
        parcel: "Une clef de cuivre",
        thanks: "La mèche tient bon. Du haut du clocher, on me verra de loin.",
        routine: [
          "Je dénoue les cordes du beffroi.",
          "Je remonte la pendule de la place.",
          "Je sonne pour guider les égarés.",
          "Je compte les coups que personne ne donne.",
        ],
      },
      {
        name: "Nell",
        job: "Cirière",
        parcel: "Une chandelle bleue",
        thanks: "La clef du vieux coffre ! Ma mère y gardait ses moules de cire.",
        routine: [
          "Je récolte la cire des cierges.",
          "Je tresse les mèches sous l’auvent.",
          "J’allume le chemin des tombes.",
          "Je coule des bougies pour les absents.",
        ],
      },
    ],
  },
  {
    name: "Station Pollen",
    colors: ["#394473", "#87ccea", "#6a597a", "#e9c4a0"],
    people: [
      {
        name: "Tess",
        job: "Botaniste",
        parcel: "Du pollen lunaire",
        thanks: "Les graines ont soif depuis trois orbites. Cette goutte suffira.",
        routine: [
          "Je règle le soleil de la serre.",
          "Je taille les fougères en apesanteur.",
          "J’échange des graines au sas.",
          "Je surveille la fleur qui ne s’ouvre que dans le noir.",
        ],
      },
      {
        name: "Néo",
        job: "Pilote",
        parcel: "Une capsule de rosée",
        thanks: "Un peu de vie à bord ! La cabine sera mon premier jardin.",
        routine: [
          "Je vérifie la pression de la navette.",
          "Je ravitaille les dômes voisins.",
          "Je guide les pilotes jusqu’au sas.",
          "Je balaie la poussière des hublots.",
        ],
      },
    ],
  },
  {
    name: "Le Balcon de jade",
    colors: ["#235c48", "#78b554", "#386752", "#f7c071"],
    people: [
      {
        name: "Maïa",
        job: "Potière",
        parcel: "Un sifflet d’argile",
        thanks: "Ces pigments donneront à ma cruche la couleur du premier matin.",
        routine: [
          "Je pétris l’argile au bord de l’eau.",
          "Je façonne les bols de la fête.",
          "Je couvre les pots avant l’averse.",
          "Je cuis des sifflets à la braise.",
        ],
      },
      {
        name: "Téo",
        job: "Pisteur",
        parcel: "Des pigments de roche",
        thanks: "On dirait le cri d’un oiseau de pluie. Écoute la forêt répondre.",
        routine: [
          "Je cherche les empreintes des tapirs.",
          "Je guide les marcheurs au cénote.",
          "Je tends un pont de lianes.",
          "Je trace la carte des clairières.",
        ],
      },
    ],
  },
  {
    name: "L’Archipel clair",
    colors: ["#545ab4", "#c7a6da", "#708bc6", "#ffdab6"],
    people: [
      {
        name: "Ilia",
        job: "Voilière",
        parcel: "Une voile de brume",
        thanks: "Les fils d’argent rattachent enfin mon île à la tienne.",
        routine: [
          "Je découpe les voiles dans les premières brumes.",
          "Je grée les esquifs de la place.",
          "Je rentre les cerfs-volants.",
          "Je reprise les déchirures du ciel.",
        ],
      },
      {
        name: "Noé",
        job: "Passeur",
        parcel: "Des fils de lune",
        thanks: "Cette voile capte même le souffle des baleines. Monte à bord !",
        routine: [
          "Je sonde les bancs de nuages.",
          "Je transporte les rêveurs d’île en île.",
          "Je ramène les barques au port.",
          "Je ramasse les fils que la lune laisse tomber.",
        ],
      },
    ],
  },
];

const schedule = [
  ["dawn", "5 h"],
  ["day", "8 h"],
  ["dusk", "18 h"],
  ["night", "21 h"],
] as const;

// Repeating elements are drawn on the same integer grid as the two homes.
function Houses({ index, level }: { index: number; level: number }) {
  const [tile, rim, turf, wall] = places[index].colors;
  const roofs = [
    "M11 40v-5h6v-5h5v-5h5v-5h5v-5h5v-5h8v5h5v5h5v5h5v5h5v5h6v5Z", // terracotta
    "M12 40V15h7v5h6v-5h7v5h6v-5h6v5h6v-5h7v5h6v-5h7v25Z", // battlements
    "M13 40V26h6V15h9v-5h28v8h8v8h5v14z",
    "M11 40v-7h10v-8h6v-5h7v-8h4V4h6v8h4v8h7v5h6v8h10v7Z",
    "M11 40v-8h3v-6h4v-5h4v-4h5v-4h8v-2h12v2h8v4h5v4h4v5h4v6h3v8Z", // dome
    "M10 40V33h8v-8h8v-8h8v-7h14v7h8v8h8v8h8v7z",
    "M11 40v-4h6v-5h6v-4h4v-8h-4v-6h6v5h6v-5h4V7h4v6h4v5h6v-5h6v6h-4v8h4v4h6v5h6v4Z",
  ];
  return (
    <svg
      className={s.plaza}
      viewBox="0 0 240 96"
      preserveAspectRatio="none"
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <path fill={turf} d="M0 64h86v-3h68v3h86v32H0Z" />
      <path fill="#142834" opacity=".55" d="M0 65h89v3h62v-3h89v7H0Zm0 24h240v8H0Z" />
      <path fill={wall} d="M110 59h20v7h7v4h13v6h90v11H0V76h90v-6h13v-4h7z" />
      <path fill="#342642" opacity=".48" d="M0 78h240v8H0Zm93-3v-4h54v4Z" />
      {Array.from({ length: 31 }, (_, i) => (
        <path key={i} fill={wall} opacity=".45" d={"M" + i * 8 + " " + (79 + (i % 3) * 2) + "h5v1h-5z"} />
      ))}
      {[0, 1].map((side) => (
        <g key={side} transform={side ? "translate(240 0) scale(-1 1)" : ""}>
          <path fill="#112330" d="M6 67h68v4H6zM17 33h48v35H17zM19 11h10v22H19z" />
          <path fill={wall} d="M19 36h44v30H19zM21 13h6v20H21z" />
          <path fill="#5a3444" opacity=".52" d="M19 39h44v5H19zM21 44h3v22h-3zm36 0h3v22h-3z" />
          <path fill="#2c1f37" d="M34 50h14v18H34zM28 66h27v4H28z" />
          <path fill={tile} d="M36 52h10v14H36z" />
          <path fill="#f3cb73" d="M43 58h2v2h-2Z" />
          {[25, 49].map((x) => (
            <g key={x} transform={"translate(" + x + " 47)"}>
              <path fill="#372943" d="M0 0h8v11H0zM-1 11h10v2H-1z" />
              <path className={s.light} fill="#ffbf5d" d="M1 1h2v4H1zM4 1h3v4H4zM1 6h2v4H1zM4 6h3v4H4z" />
            </g>
          ))}
          <g fill="#e0e6f4" className={s.smoke}>
            <path d="M22 9h4v-3h-4zM25 5h5v-4h-5zM29 0h7v-4h-7z" />
          </g>
          <g fill={tile} stroke="#152336" strokeWidth="2">
            <path d={roofs[index]} />
          </g>
          <path fill={rim} d="M12 37h58v3H12zM19 31h44v2H19zM26 26h30v2H26zM32 21h18v2H32Z" />
          <path fill="#fff0b0" d="M13 37h9v1h-9zM22 31h5v1h-5zM27 26h6v1h-6zM34 21h5v1h-5Z" />
          <path fill="#1e243b" d="M36 25h10v11H36zM39 21h4v4h-4Z" />
          <path fill="#ffdf94" d="M38 27h6v7h-6Z" />
          <path fill="#fff2b0" d="M85 44h2v20h-2z" />
          <path fill="#353047" d="M82 42h8v10h-8zM84 52h4v17h-4z" />
          <path fill="#ffdc8a" className={s.light} d="M83 44h6v6h-6z" />
          {level > side && (
            <g transform="translate(9 73)">
              <path fill="#774239" d="M0 0h11v3h-1v6H1V3H0Z" />
              <path fill="#a2c74d" d="M2 0v-7h2v7h3v-11h2V0z" />
              <path fill={side ? "#fcc656" : "#ff8b89"} d="M0-10h5v5H0zM6-13h5v5H6z" />
            </g>
          )}
          {[2, 22, 47, 83, 98, 112].map((x, i) => (
            <g key={x} transform={"translate(" + x + " " + (88 + (i % 3) * 2) + ")"}>
              <path fill="#263134" d="M0 6V3h2v-3h2v4h2V2h2v4Z" />
              <path fill={i % 2 ? "#fbe074" : "#ffe6c5"} d="M2-1h2v2H2Z" />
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
              transform={
                "translate(" + (55 + 13 * i) + " " + (22 - Math.round(Math.pow(i - 5, 2) * 0.34)) + ")"
              }
              d="M-5 0h10L0 10Z"
              fill={i % 2 ? rim : "#ffca5c"}
            />
          ))}
        </g>
      )}
    </svg>
  );
}

function Villager({ index, id }: { index: number; id: number }) {
  const hair = [
    "#ca6233",
    "#3b2436",
    "#644534",
    "#ecd497",
    "#9958c9",
    "#0da9ba",
    "#8c6684",
    "#d35c4f",
    "#331c3b",
    "#7482bb",
    "#382337",
    "#78442c",
    "#d1d1ff",
    "#b36283",
  ][index * 2 + id];
  const skin = ["#ffbc82", "#ce8355", "#ffdfa7", "#ad664c"][(index + id) % 4];
  return (
    <svg aria-hidden="true" viewBox="0 0 16 22" width="100%" height="100%" shapeRendering="crispEdges">
      <path fill="#1a2035" d="M4 1h8v1h2v2h1v7h-2v2h-1v1h2v4h-2v3H8v-3H7v3H3v-3H2v-4h2v-2H2v-2H1V4h1V3h2Z" />
      <path fill={skin} d="M4 5h9v6h-1v1H5v-1H4ZM3 15h2v2H3zm8 0h2v2h-2z" />
      <path fill={hair} d="M3 4h2V2h7v1h1v2h1v2h-2V6h-1V5h-1v2H7V6H6v2H5v2H3Z" />
      {id === 0 ? (
        <path fill={hair} d="M3 3H1V1h3v8H2v5H0V8h1V6h2z" />
      ) : (
        <path fill="#e5a945" d="M3 3V2h2V1h6v1h2v2h2v1H2V3Z" />
      )}
      <path fill="#281931" d="M7 8h1v2H7zm4 0h1v2h-1z" />
      <path fill="#fff1b7" d="M5 12h7v2H5z" />
      <path fill={id ? "#35b9ae" : "#ed6150"} d="M5 14h6v4H5z" />
      <path fill="#ffca68" d="M5 16h6v1H5Z" />
      <path fill="#af6742" d="M4 19h2v1H4zm5 0h2v1H9z" />
    </svg>
  );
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
