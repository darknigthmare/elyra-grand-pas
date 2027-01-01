"use client";

import { useEffect, useState, useSyncExternalStore, type CSSProperties } from "react";
import {
  Axe,
  ChevronsRight,
  Crown,
  Footprints,
  Hammer,
  RefreshCw,
  Shield,
  ShieldHalf,
  Swords,
  Trophy,
  UsersRound,
  Zap,
} from "lucide-react";
import { Code, clean, listen, useOperation } from "./Online";
import { available, useGuild, forgetGuild, enterGuild, syncGuild } from "./onlineClient";
import {
  attacks,
  armored,
  beginRaid,
  giant,
  blow,
  hit,
  energy,
  stepsPerCharge,
  upgradeCost,
  upgrades,
  victories,
  type Attack,
  type GuildView,
  type Upgrade,
  type Camp,
  type Raid,
} from "./guildModel";
import type { GameSave } from "./gameEngine";
import { UNIVERSES } from "./gameData";
import { artwork, fmt } from "./Art";
import { villageSave } from "./expansion";
import { RefugeScene } from "./RefugeScene";
import { playCue } from "./soundscape";
import ui from "./online.module.css";
import styles from "./guild.module.css";

const camp: Camp = { hall: 0, tower: 0 };
const village = villageSave();
const strokes = Object.keys(attacks) as Attack[];
const invitationLength = 24;

// Symmetric half masks, from the wing tips towards the central axis.
const masks = [
  [
    "   2    4        ",
    "  23    24       ",
    "  24   234   2   ",
    "  224  24    24  ",
    " 2 234224   234  ",
    "22  2234   2234  ",
    " 22332224 2444  2",
    "  222  22442   22",
    "        222322243",
    "  222    12233323",
    "   23322411124432",
    "    2244233221143",
    "      22144432122",
    "    12 1111143211",
    "   12322315514433",
    "   12234321551224",
    "    1223341111232",
    "   21321224333242",
    "  214421121243113",
    " 122321 122112152",
    " 21411  122342112",
    " 121     11423223",
    " 11       1123411",
    "           121122",
    "           121 13",
    "            1  11",
  ],
  [
    "  5               ",
    "  45   3         ",
    "  245  24        ",
    "   244 234       ",
    " 3224432434    5 ",
    "  2334442234   4 ",
    "2222333444234 244",
    " 1222223444234232",
    "   12433344323434",
    "    1122224432334",
    " 1122221111432212",
    "  112343155143342",
    "    1124415542234",
    "      12214423214",
    "   12432321112113",
    " 1244321242333221",
    " 142211 124423332",
    " 121  11231243132",
    " 1  1124311124342",
    "    12311  112343",
    "    121     11124",
    "    1       12 11",
    "           114   ",
    "           11    ",
  ],
  [
    "          4   4  ",
    "   2      24  4  ",
    "  23      234  4 ",
    "  214     2144  2",
    "  2134     214422",
    " 223344    221233",
    " 2132344  1223442",
    " 2123234 12334412",
    " 2122324213432123",
    "12112323214421132",
    "12111223212312134",
    "12111232112134112",
    "11211122312115514",
    " 2111123212311552",
    " 1111122112234212",
    "  112211211124423",
    "  112111111212341",
    "  111 11212331122",
    "  11 112234114132",
    "  1  112411 12142",
    "     1121   11124",
    "      11      111",
    "      1         1",
  ],
];
const palette = [
  ["#101b25", "#214f45", "#47a871", "#8effbd", "#ffeb7b"],
  ["#151639", "#29327b", "#5373c3", "#7bebff", "#fff7b2"],
  ["#23112e", "#772941", "#d75031", "#ffb65d", "#fffdd0"],
];
const silhouettes = masks.map((rows, i) =>
  palette[i].map((_, color) =>
    rows
      .map((row, y) =>
        [...row.slice(0, 17)]
          .map((v, x) => (Number(v) === color + 1 ? "M" + x + " " + y + "h1v1h-1z" : ""))
          .join(""),
      )
      .join(""),
  ),
);
function Arena({ raid, quiet }: { raid: Raid; quiet: boolean }) {
  const boss = giant(raid.stage);
  const id = raid.stage % masks.length;
  const remaining = Math.round((1000 * raid.hp) / boss.hp) / 10;
  return (
    <div
      className={styles.arena}
      style={{ "--image": artwork(UNIVERSES[boss.world].image), "--glow": boss.color } as CSSProperties}
      data-won={!raid.hp}
      data-still={quiet}
    >
      <div className={styles.tag}>Raid {raid.stage + 1}</div>
      {raid.hp > 0 && armored(raid) && (
        <div className={styles.shield}>
          <Shield size={15} /> Armure
        </div>
      )}
      <div className={styles.mist} />
      {raid.hp > 0 ? (
        <svg viewBox="0 0 34 26" className={styles.giant} shapeRendering="crispEdges" aria-hidden="true">
          {["", "translate(34 0) scale(-1 1)"].map((t) => (
            <g key={t} transform={t}>
              {silhouettes[id].map((d, i) => (
                <path key={i} d={d} fill={palette[id][i]} />
              ))}
            </g>
          ))}
        </svg>
      ) : (
        <Trophy className={styles.trophy} size={85} />
      )}
      {raid.last && raid.hp > 0 && !quiet && (
        <span className={styles.float} key={raid.turn}>
          −{raid.last.amount}
        </span>
      )}
      <strong>{raid.hp ? boss.name : "Colosse apaisé"}</strong>
      <div className={styles.meter}>
        <span style={{ width: remaining + "%" }} />
        <b>
          {raid.hp} / {boss.hp} PV
        </b>
      </div>
    </div>
  );
}

function Duel({
  raid,
  camp,
  charges,
  name,
  quiet,
  practice = false,
  act,
  next,
}: {
  raid: Raid;
  camp: Camp;
  charges: number;
  name: string;
  quiet: boolean;
  practice?: boolean;
  act: (attack: Attack) => void;
  next: () => void;
}) {
  const last = raid.last;
  return (
    <>
      <Arena raid={raid} quiet={quiet} />
      {!raid.hp ? (
        <>
          <div className={ui.success}>
            <strong>
              <Trophy size={18} />
              {practice ? "Entraînement réussi" : "Trophée obtenu · +6 bois"}
            </strong>
            <p>{giant(raid.stage).end}</p>
          </div>
          <button className="gold" onClick={next}>
            Affronter {giant(raid.stage + 1).name}
            <ChevronsRight size={18} />
          </button>
        </>
      ) : (
        <>
          <div className={styles.line}>
            <span>
              <Zap size={17} />
              {practice ? "Charges libres" : fmt(charges) + (charges === 1 ? " charge" : " charges")}
            </span>
            <span>{practice ? "Simulation" : fmt(stepsPerCharge) + " pas par charge"}</span>
          </div>
          {last && (
            <p role="status" className={styles.last}>
              {last.name} · {attacks[last.attack]} · {last.amount} dégâts{last.combo && " · Duo"}
            </p>
          )}
          <div className={styles.actions}>
            {strokes.map((attack) => {
              const { cost, damage } = blow(camp, raid, name, attack);
              const Icon = attack === "pierce" ? ShieldHalf : attack === "echo" ? UsersRound : Swords;
              return (
                <button
                  key={attack}
                  className={ui.outline}
                  aria-label={
                    attacks[attack] + ", " + damage + " dégâts, " + cost + (cost > 1 ? " charges" : " charge")
                  }
                  disabled={charges < cost}
                  onClick={() => act(attack)}
                >
                  <Icon size={20} />
                  {attacks[attack]}
                  <small>{damage} dégâts</small>
                  <span>
                    {cost}
                    <Zap size={12} />
                  </span>
                </button>
              );
            })}
          </div>
          <p>
            {charges < 1 ? "Marchez dans Voyage pour charger vos attaques. " : null}
            {raid.mark === name
              ? "Sceau posé. Un allié peut le déclencher. "
              : raid.mark
                ? "Sceau de " + raid.mark + " · bonus de duo inclus. "
                : "Écho renforce le prochain coup d’un allié. "}
            {armored(raid)
              ? "L’armure divise les dégâts de base par deux. Utilisez Percée."
              : "L’armure se lève tous les trois coups. Percée la traverse."}
          </p>
        </>
      )}
    </>
  );
}

function Drill({ quiet }: { quiet: boolean }) {
  const [raid, set] = useState(() => beginRaid(0));
  const [partner, assist] = useState("");
  function act(attack: Attack) {
    const first = hit(camp, raid, "Vous", attack);
    const result = first.hp ? hit(camp, first, "Mousse", "echo") : first;
    assist("Votre coup · " + first.last!.amount + " dégâts" + (first.last!.combo ? " · Duo" : ""));
    set(result);
    playCue(result.hp ? "star" : "reward");
  }
  return (
    <>
      <p>Entraînement avec Mousse. Charges simulées, sans gain ni envoi de données.</p>
      <Duel
        raid={raid}
        camp={camp}
        name="Vous"
        quiet={quiet}
        practice
        charges={Infinity}
        act={act}
        next={() => {
          assist("");
          set(beginRaid(raid.stage + 1));
        }}
      />
      {partner && <small>{partner}</small>}
    </>
  );
}

function Hall({ camp, lit, quiet }: { camp: Camp; lit: number; quiet: boolean }) {
  return (
    <div className={styles.hall}>
      <RefugeScene
        village={village}
        level={1 + camp.hall}
        observatory={camp.tower}
        completed={UNIVERSES.slice(0, lit).map((w) => w.id)}
        reducedMotion={quiet}
      />
    </div>
  );
}
function Entrance({
  quiet,
  raid,
  connected,
  save,
}: {
  quiet: boolean;
  raid: boolean;
  connected: boolean;
  save: GameSave;
}) {
  const [name, nick] = useState("");
  const [title, rename] = useState("");
  const [code, invite] = useState("");
  const [demo, simulate] = useState(false);
  const [join, toggle] = useState(false);
  const { busy, run, status } = useOperation();
  const web = available();
  const [practice, train] = useState(!web && raid);
  const valid = name.trim() && (join ? clean(code).length === invitationLength : title.trim());
  return (
    <div className={ui.stack}>
      {practice ? (
        <Drill quiet={quiet} />
      ) : (
        <>
          {raid ? <Arena raid={beginRaid(0)} quiet={quiet} /> : <Hall camp={camp} lit={0} quiet={quiet} />}
          <p>
            {raid
              ? "Unissez vos forces pour apaiser trois colosses. Alternez vos attaques avec un allié pour frapper plus fort."
              : "Bâtissez un refuge avec vos amis, jusqu’à douze voyageurs. Chaque centaine de pas rapporte une bûche. Chaque raid remporté en ajoute six."}
          </p>
        </>
      )}
      {web && !practice ? (
        <fieldset className={ui.stack} disabled={busy}>
          <div className={ui.row}>
            <button className={ui.outline} aria-pressed={!join} onClick={() => toggle(false)}>
              Fonder
            </button>
            <button className={ui.outline} aria-pressed={join} onClick={() => toggle(true)}>
              Rejoindre
            </button>
          </div>
          <div className={styles.form}>
            <label>
              Pseudo
              <input
                value={name}
                onChange={(e) => nick(e.target.value)}
                maxLength={18}
                autoComplete="off"
                placeholder="Lina"
              />
            </label>
            {join ? (
              <label>
                Invitation de guilde
                <input
                  autoComplete="off"
                  spellCheck={false}
                  value={code}
                  onChange={(e) => invite(e.target.value)}
                  maxLength={36}
                  placeholder="24 caractères"
                />
              </label>
            ) : (
              <label>
                Nom de la guilde
                <input
                  value={title}
                  onChange={(e) => rename(e.target.value)}
                  maxLength={18}
                  autoComplete="off"
                  placeholder="Les Lucioles"
                />
              </label>
            )}
          </div>
          {!join && (
            <div className={ui.row}>
              <button className={ui.outline} aria-pressed={!demo} onClick={() => simulate(false)}>
                Marche
              </button>
              <button className={ui.outline} aria-pressed={demo} onClick={() => simulate(true)}>
                Découverte
              </button>
            </div>
          )}
          <small>
            En {join ? "rejoignant" : "créant"} une guilde, vous partagez votre pseudo, vos coups et vos
            nouveaux pas avec ses membres et le serveur.{" "}
            {join
              ? "Les pas simulés sont inclus en mode Découverte."
              : demo
                ? "Les pas simulés sont affichés séparément."
                : "Seuls les pas détectés sont envoyés."}{" "}
            {save.totalSteps > 0 ? "Les " + fmt(save.totalSteps) + " pas déjà parcourus sont exclus." : ""}
          </small>
          {status}
          <button
            className="gold"
            disabled={!valid || !connected}
            onClick={() =>
              run(async () => {
                await enterGuild(name.trim(), title.trim(), join ? clean(code) : "", demo);
                playCue("reward");
              })
            }
          >
            {join ? "Rejoindre la guilde" : "Créer ma guilde"}
          </button>
        </fieldset>
      ) : (
        !web && (
          <p>Pour fonder une guilde ou affronter les colosses entre amis, ouvrez la version web hébergée.</p>
        )
      )}
      <button className={ui.outline} onClick={() => train(!practice)}>
        {practice ? "Fermer l’entraînement" : "S’entraîner avec Mousse"}
      </button>
    </div>
  );
}

function MemberList({ guild }: { guild: GuildView }) {
  return (
    <details className={ui.detail}>
      <summary>Membres · {guild.members.length} / 12</summary>
      {guild.members.map((member, i) => (
        <div className={styles.member} key={member.name}>
          <strong>
            {i === 0 && <Crown size={15} />} {member.name}
            {member.mine && " · vous"}
          </strong>
          <span>
            {fmt(member.motion)} pas détectés{guild.discovery && " · " + fmt(member.demo) + " simulés"} ·{" "}
            {fmt(member.damage)} dégâts
          </span>
        </div>
      ))}
    </details>
  );
}
function Workshop({
  guild,
  quiet,
  build,
}: {
  guild: GuildView;
  quiet: boolean;
  build: (kind: Upgrade) => void;
}) {
  return (
    <>
      <Hall camp={guild} lit={victories(guild.raid)} quiet={quiet} />
      <div className={styles.line}>
        <span>
          <Footprints size={15} />
          {fmt(guild.steps)} pas
        </span>
        <span>
          <Axe size={16} />
          {fmt(guild.timber)} bois
        </span>
        <span>
          <Trophy size={15} />
          {fmt(victories(guild.raid))}
        </span>
      </div>
      <div className={styles.projects}>
        {(Object.keys(upgrades) as Upgrade[]).map((kind) => {
          const spec = upgrades[kind],
            cost = upgradeCost(guild, kind);
          const full = guild[kind] >= spec.max;
          return (
            <div className={ui.detail} key={kind}>
              <strong>
                {spec.title} · {kind === "hall" ? guild.hall + 1 : guild.tower}
              </strong>
              <p>{kind === "hall" ? "+2 par attaque" : "+6 par duo"} et par niveau gagné</p>
              <button
                className={ui.outline}
                disabled={full || guild.timber < cost}
                onClick={() => build(kind)}
              >
                <Hammer size={15} />
                {full ? "Terminé" : "Bâtir · " + cost + " bois"}
              </button>
            </div>
          );
        })}
      </div>
      <small>100 pas donnent 1 bois. Toute la guilde peut bâtir. Les améliorations profitent à chacun.</small>
    </>
  );
}

type Page = "guild" | "raid";
type Props = { section: Page; save: GameSave; quiet: boolean };
export function Guild({ section, quiet, save }: Props) {
  const seat = useGuild();
  const [page, show] = useState<Page>(section);
  const [leaving, leave] = useState<"quit" | "close" | "forget" | null>(null);
  const connected = useSyncExternalStore(
    listen,
    () => navigator.onLine,
    () => true,
  );
  const { run, busy, status } = useOperation();
  const [notice, warn] = useState("");
  const member = seat?.disabled ? undefined : seat?.member;
  useEffect(() => {
    if (!member || !connected) return;
    let live = true;
    const refresh = async () => {
      if (document.hidden) return;
      try {
        await syncGuild();
        if (live) warn("");
      } catch (error) {
        if (live) warn(error instanceof Error ? error.message : "Actualisation indisponible.");
      }
    };
    void refresh();
    const timer = setInterval(refresh, 10000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      live = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [member, connected]);
  const guild = seat?.guild,
    raid = guild?.raid,
    me = guild?.members.find((m) => m.mine);
  const pending = seat && me ? seat.motion + seat.demo - me.motion - me.demo : 0;
  const send = (command: Parameters<typeof syncGuild>[0]) =>
    run(async () => {
      await syncGuild(command);
      warn("");
      if (command && command.action !== "guildSync")
        playCue(command.action === "guildHit" ? "star" : "reward");
    });
  return (
    <section className={ui.panel}>
      <div className={styles.nav}>
        <button className={ui.outline} onClick={() => show("guild")} aria-pressed={page === "guild"}>
          <UsersRound size={16} />
          Guilde
        </button>
        <button className={ui.outline} onClick={() => show("raid")} aria-pressed={page === "raid"}>
          <Swords size={16} />
          Raids
        </button>
      </div>
      <h2 className={styles.title}>
        {guild?.title ?? (page === "raid" ? "Les trois colosses" : "Refuge de guilde")}
      </h2>
      {!connected && available() && (
        <p role="status">Hors ligne. Les nouveaux pas restent sur cet appareil.</p>
      )}
      {seat?.disabled ? (
        <div className={ui.stack}>
          <p role="alert">{seat.disabled} Le partage des pas est interrompu. Votre voyage continue.</p>
          <button
            className={ui.outline}
            onClick={() => {
              forgetGuild();
              leave(null);
            }}
          >
            Fermer cet accès local
          </button>
        </div>
      ) : guild && raid && seat && me ? (
        <div className={ui.stack}>
          <div className={styles.bar}>
            <span>
              {guild.discovery ? "Découverte" : "Marche"} ·{" "}
              {pending > 0
                ? fmt(pending) + " pas à envoyer"
                : "À jour à " +
                  new Date(seat.updated).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
            </span>
            <button onClick={() => send({ action: "guildSync" })} disabled={busy || !connected}>
              <RefreshCw size={15} />
              Actualiser
            </button>
          </div>
          {status ||
            (notice && (
              <p role="alert" className={ui.error}>
                {notice}
              </p>
            ))}
          <fieldset className={ui.stack} disabled={busy || !connected}>
            {page === "raid" ? (
              <Duel
                raid={raid}
                camp={guild}
                charges={energy({ ...me, motion: seat.motion, demo: seat.demo })}
                quiet={quiet}
                name={me.name}
                act={(attack) => send({ action: "guildHit", attack, turn: raid.turn, stage: raid.stage })}
                next={() => send({ action: "guildNext", stage: raid.stage })}
              />
            ) : (
              <Workshop
                guild={guild}
                quiet={quiet}
                build={(kind) => send({ action: "guildUpgrade", kind, level: guild[kind] })}
              />
            )}
          </fieldset>
          <MemberList guild={guild} />
          <details className={ui.detail}>
            <summary>Inviter des amis</summary>
            <p>
              Partagez ce code uniquement avec vos alliés. La guilde accepte{" "}
              {guild.discovery ? "les pas détectés et simulés" : "seulement les pas détectés"}.
            </p>
            <Code value={guild.invite} />
          </details>
          <details className={ui.detail}>
            <summary>Mon accès et mes données</summary>
            <p>Cet accès reste sur ce navigateur. Une sauvegarde de voyage exclut l’accès à la guilde.</p>
            {!leaving ? (
              <>
                <button disabled={busy || !connected} onClick={() => leave("quit")}>
                  Quitter la guilde
                </button>
                {guild.leader && (
                  <button className={ui.danger} disabled={busy || !connected} onClick={() => leave("close")}>
                    Dissoudre la guilde
                  </button>
                )}
                <button onClick={() => leave("forget")} disabled={busy}>
                  Oublier sur cet appareil
                </button>
              </>
            ) : (
              <>
                <p>
                  {leaving === "close"
                    ? "Cette action supprime la guilde et sa progression pour tous les membres."
                    : leaving === "forget"
                      ? "Vous perdrez votre accès. Les données resteront sur le serveur si la guilde existe encore."
                      : guild.members.length === 1
                        ? "Votre départ supprimera la dernière place et la guilde."
                        : "Votre pseudo sera supprimé. Les ressources et les dégâts resteront. " +
                          (guild.leader ? "Le membre suivant prendra la tête de la guilde." : "")}
                </p>
                <button
                  className={ui.danger}
                  disabled={busy || (!connected && leaving !== "forget")}
                  onClick={() =>
                    run(async () => {
                      if (leaving === "forget") forgetGuild();
                      else await syncGuild({ action: leaving === "close" ? "guildClose" : "guildLeave" });
                      leave(null);
                    })
                  }
                >
                  Confirmer
                </button>
                <button onClick={() => leave(null)}>Annuler</button>
              </>
            )}
          </details>
        </div>
      ) : (
        <Entrance quiet={quiet} raid={page === "raid"} connected={connected} save={save} />
      )}
    </section>
  );
}
