"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import {
  Check,
  Cloud,
  Copy,
  Crown,
  Footprints,
  KeyRound,
  Leaf,
  MapPin,
  RefreshCw,
  UsersRound,
} from "lucide-react";
import { artwork, fmt } from "./Art";
import { UNIVERSE_BY_ID, UNIVERSES } from "./gameData";
import { travelerLevel, type GameSave } from "./gameEngine";
import { goals, tally } from "./onlineModel";
import {
  available,
  useLink,
  useSeat,
  linkCloud,
  storeCloud,
  inspectCloud,
  deleteCloud,
  forgetCloud,
  enterTeam,
  syncTeam,
  forgetTeam,
  leaveTeam,
  type Backup,
} from "./onlineClient";
import styles from "./online.module.css";

export { recordExpedition, pauseOnline, useOnline } from "./onlineClient";

export function listen(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function useOperation() {
  const [busy, block] = useState(false);
  const [problem, warn] = useState("");
  async function run(task: () => Promise<void>) {
    if (busy) return;
    warn("");
    block(true);
    try {
      await task();
    } catch (error) {
      warn(error instanceof Error ? error.message : "Réessayez plus tard.");
    } finally {
      block(false);
    }
  }
  return {
    run,
    busy,
    status: problem ? (
      <p className={styles.error} role="alert">
        {problem}
      </p>
    ) : busy ? (
      <span role="status">Communication en cours…</span>
    ) : null,
  };
}

export function clean(input: string) {
  return input.toUpperCase().replace(/[\s-]/g, "");
}
export function Code({ value, secret = false }: { value: string; secret?: boolean }) {
  const [label, setLabel] = useState("Copier");
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setLabel("Copié");
    } catch {
      setLabel("Sélectionnez le code");
    }
  }
  const pretty = value.match(/.{1,4}/g)?.join("-");
  return (
    <div className={styles.code}>
      <code data-invite={secret ? undefined : value} data-cloud-key={secret ? value : undefined}>
        {pretty}
      </code>
      <button onClick={copy} className={styles.outline}>
        <Copy size={16} />
        {label}
      </button>
    </div>
  );
}
function time(ms: number) {
  return new Date(ms).toLocaleString("fr-FR", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}
function Stats({ save, heading }: { save: GameSave; heading: string }) {
  const world = UNIVERSE_BY_ID[save.activeUniverseId];
  return (
    <div className={styles.banner} style={{ backgroundImage: artwork(world.image) }}>
      <small>{heading}</small>
      <strong>{world.name}</strong>
      <span>
        Niv. {travelerLevel(save)} · {fmt(save.totalSteps)} pas · {save.journal.length} souvenirs
      </span>
    </div>
  );
}
type Props = { save: GameSave; restore: (save: GameSave) => void; section: "cloud" | "coop" };
function Backups({ save, restore }: Props) {
  const link = useLink();
  const [input, enter] = useState("");
  const [remote, compare] = useState<Backup | null>(null);
  const [show, reveal] = useState(false);
  const [deleting, confirm] = useState(false);
  const { busy, run, status } = useOperation();
  const key = link?.key ?? clean(input);
  const other = remote && remote.key === key;
  const newer = other && link && remote.revision > link.revision;
  const paused = link?.paused || newer;
  const canSend = other && link && remote.revision >= link.revision;
  const owner = link?.key;
  const revision = link?.revision;
  useEffect(() => {
    if (!owner || !navigator.onLine) return;
    let active = true;
    void inspectCloud(owner)
      .then((latest) => {
        if (active && latest.revision !== (revision ?? 0)) compare(latest);
      })
      .catch(() => {
        /* The manual comparison surfaces connectivity errors. */
      });
    return () => {
      active = false;
    };
  }, [owner, revision]);
  return (
    <fieldset disabled={busy} className={styles.stack}>
      <Stats save={save} heading="Sur cet appareil" />
      {link ? (
        <>
          <div className={styles.detail}>
            <div className={styles.row}>
              <Cloud size={18} />
              <b>{paused ? "Synchro en pause" : "Envoi automatique"}</b>
            </div>
            <span>
              Dernier envoi · {time(link.updated)} · v{link.revision}
            </span>
            <p>
              {paused
                ? "Comparez les deux versions avant de reprendre."
                : "Les changements sont envoyés toutes les 20 secondes en ligne. Consultez la version distante avant de changer d’appareil."}
            </p>
            <button className={styles.outline} aria-expanded={show} onClick={() => reveal(!show)}>
              <KeyRound size={17} />
              {show ? "Masquer ma clé" : "Afficher ma clé"}
            </button>
            {show && (
              <>
                <p>
                  Gardez la clé en lieu sûr. Elle donne accès à toute la partie, y compris à sa suppression.
                </p>
                <Code secret value={link.key} />
              </>
            )}
          </div>
          <div className={styles.row}>
            {!paused && (
              <button
                className="gold small"
                onClick={() =>
                  run(async () => {
                    await storeCloud(save);
                    compare(null);
                  })
                }
              >
                Envoyer maintenant
              </button>
            )}
            <button
              className={styles.outline}
              onClick={() => run(async () => compare(await inspectCloud(key)))}
            >
              Comparer
            </button>
          </div>
        </>
      ) : (
        <>
          <p>
            Activez l’envoi automatique au serveur du jeu, y compris les pas des sept derniers jours et vos
            choix. Gardez une copie de votre clé privée.
          </p>
          <button
            className="gold small"
            onClick={() =>
              run(async () => {
                await storeCloud(save);
                compare(null);
                enter("");
              })
            }
          >
            <Cloud size={19} />
            Créer ma sauvegarde
          </button>
          <label>
            Clé privée
            <input
              type="password"
              placeholder="Depuis votre autre appareil"
              autoComplete="off"
              spellCheck={false}
              value={input}
              onChange={(e) => {
                compare(null);
                enter(e.target.value);
              }}
            />
          </label>
          <button
            className={styles.outline}
            disabled={!key}
            onClick={() => run(async () => compare(await inspectCloud(key)))}
          >
            Consulter
          </button>
        </>
      )}
      {status}
      {other && (
        <>
          <Stats
            save={remote.save}
            heading={"En ligne · " + time(remote.updated) + " · v" + remote.revision}
          />
          <p>
            Restaurer remplace la partie locale et active l’envoi automatique. Le calendrier du coffre couvre
            sept jours au plus. Exportez votre partie locale dans les réglages pour garder l’historique
            complet.
          </p>
          <button
            className="gold small"
            onClick={() =>
              run(async () => {
                const latest = await inspectCloud(key);
                compare(latest);
                if (latest.revision !== remote.revision)
                  throw Error("La partie distante a changé. Vérifiez la nouvelle version.");
                linkCloud(latest);
                restore(latest.save);
              })
            }
          >
            Restaurer cette partie
          </button>
          {canSend && paused && (
            <button
              className={styles.outline}
              onClick={() =>
                run(async () => {
                  await storeCloud(save, remote.revision);
                  compare(null);
                })
              }
            >
              Remplacer la version en ligne par ma partie locale
            </button>
          )}
          <button onClick={() => compare(null)}>Annuler</button>
        </>
      )}
      {link && (
        <>
          <details className={styles.detail}>
            <summary>Gérer mes données</summary>
            <p>La déconnexion oublie la clé sur cet appareil. Copiez-la pour pouvoir revenir.</p>
            <button
              className={styles.outline}
              onClick={() => {
                forgetCloud();
                compare(null);
                reveal(false);
                confirm(false);
              }}
            >
              Déconnecter cet appareil
            </button>
            {!deleting ? (
              <button className={styles.danger} onClick={() => confirm(true)}>
                Supprimer la sauvegarde en ligne
              </button>
            ) : (
              <>
                <p>
                  Cette suppression est définitive pour tous les appareils. La copie locale sera conservée.
                </p>
                <button
                  className={styles.danger}
                  onClick={() =>
                    run(async () => {
                      await deleteCloud();
                      compare(null);
                      confirm(false);
                      reveal(false);
                    })
                  }
                >
                  Confirmer la suppression
                </button>
                <button onClick={() => confirm(false)}>Annuler</button>
              </>
            )}
          </details>
        </>
      )}
    </fieldset>
  );
}

const journeys = [
  {
    world: 0,
    title: "Le gué des lucioles",
    ending: "Des milliers de lanternes se posent sur l’eau. Le gué apparaît sous vos pieds.",
  },
  {
    world: 1,
    title: "La longue veille",
    ending: "Les sept tours rallument leurs feux. La garnison vous accueille au pied du rempart.",
  },
  {
    world: 4,
    title: "Le dernier relais",
    ending: "Le message de la Terre traverse enfin le désert. La station résonne des voix de l’équipe.",
  },
  {
    world: 6,
    title: "Les arches du ciel",
    ending: "La dernière arche s’élève. Vos pas ont rapproché les îles du ciel.",
  },
];
function Expedition() {
  const seat = useSeat();
  const [name, setName] = useState("");
  const [invite, setInvite] = useState("");
  const [goal, choose] = useState(goals[0]);
  const [demo, simulate] = useState(false);
  const [leaving, confirm] = useState(false);
  const { busy, run, status } = useOperation();
  const team = seat?.team;
  const story = journeys[goals.indexOf(team?.goal ?? goal)];
  const steps = team ? tally(team) : 0;
  const target = team?.goal ?? goal;
  const percent = Math.min(100, (steps * 100) / target);
  const mode = team?.discovery ?? demo;
  const member = seat?.member;
  const me = team?.members.find((m) => m.mine);
  useEffect(() => {
    if (!member) return;
    const sync = () => {
      if (!document.hidden && navigator.onLine) void syncTeam().catch(() => {});
    };
    sync();
    const id = setInterval(sync, 20000);
    return () => clearInterval(id);
  }, [member]);
  return (
    <fieldset className={styles.stack} disabled={busy}>
      <div className={styles.banner} style={{ backgroundImage: artwork(UNIVERSES[story.world].image) }}>
        <small>
          {team ? team.members.length + " / 8 voyageurs" : "Jusqu’à 8 voyageurs"} ·{" "}
          {mode ? "Découverte" : "Marche"}
        </small>
        <strong>{story.title}</strong>
        {team ? (
          <span data-team-steps={steps}>
            {fmt(steps)} / {fmt(target)} pas
          </span>
        ) : (
          <span>{fmt(goal)} pas ensemble</span>
        )}
        {team && (
          <div className={styles.track}>
            <progress value={Math.min(steps, target)} max={target} aria-label="Pas de l’équipe" />
            {[25, 50, 75, 100].map((n) => (
              <i key={n} style={{ left: n + "%" }} data-on={n <= percent} />
            ))}
          </div>
        )}
      </div>
      {!seat || !team ? (
        <>
          <p>
            Seuls vos nouveaux pas comptent. Votre pseudo et vos contributions sont partagés avec l’équipe et
            enregistrés sur le serveur.
          </p>
          <label>
            Pseudo
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={18}
              placeholder="Votre nom de voyageur"
              autoComplete="off"
            />
          </label>
          <div className={styles.detail}>
            <label>
              Invitation
              <input
                value={invite}
                onChange={(e) => setInvite(e.target.value)}
                placeholder="Code reçu d’un ami"
                autoComplete="off"
                spellCheck={false}
              />
            </label>
            <button
              className={styles.outline}
              onClick={() => run(() => enterTeam(name, clean(invite), goal, demo))}
              disabled={!clean(invite) || !name.trim()}
            >
              <UsersRound size={17} />
              Rejoindre
            </button>
            {clean(invite) && (
              <p>Le mode choisi par l’hôte s’applique. En découverte, les pas simulés sont aussi partagés.</p>
            )}
          </div>
          {!clean(invite) && (
            <>
              <label>
                Destination
                <select value={goal} onChange={(e) => choose(Number(e.target.value))}>
                  {goals.map((n, i) => (
                    <option key={n} value={n}>
                      {UNIVERSES[journeys[i].world].name} · {fmt(n)} pas
                    </option>
                  ))}
                </select>
              </label>
              <div className={styles.row}>
                <button aria-pressed={!demo} className={styles.outline} onClick={() => simulate(false)}>
                  <Footprints size={17} />
                  Marche
                </button>
                <button aria-pressed={demo} className={styles.outline} onClick={() => simulate(true)}>
                  <Leaf size={17} />
                  Découverte
                </button>
              </div>
              <p>
                {demo
                  ? "Les pas détectés et les pas simulés comptent séparément."
                  : "Seuls les pas détectés comptent. Les pas simulés restent privés."}
              </p>
              <button
                className="gold small"
                disabled={!name.trim()}
                onClick={() => run(() => enterTeam(name, "", goal, demo))}
              >
                <MapPin size={18} />
                Créer l’expédition
              </button>
            </>
          )}
          {status}
        </>
      ) : (
        <>
          {percent === 100 && (
            <div className={styles.success}>
              <strong>
                <Check size={18} /> Expédition accomplie
              </strong>
              <p>{story.ending}</p>
            </div>
          )}
          <div className={styles.row}>
            <span>{mode ? "Pas détectés et simulés" : "Pas détectés uniquement"}</span>
            <button className={styles.outline} onClick={() => run(syncTeam)}>
              <RefreshCw size={16} />
              Actualiser
            </button>
          </div>
          {status}
          <ol className={styles.roster}>
            {team.members.map((m, i) => (
              <li key={m.name}>
                <span>
                  {i === 0 ? <Crown size={16} aria-label="Hôte" /> : <Footprints size={16} />} {m.name}{" "}
                  {m.mine && "· vous"}
                </span>
                <b>
                  {fmt(m.motion)} pas {mode && <small>+ {fmt(m.demo)} simulés</small>}
                </b>
              </li>
            ))}
          </ol>
          <small>
            {me && (seat.motion > me.motion || seat.demo > me.demo)
              ? "Pas en attente d’envoi"
              : "Dernière relève · " + time(seat.updated)}
          </small>
          <div className={styles.detail}>
            <b>Inviter des amis</b>
            <p>Partagez ce code avec votre équipe. Une place est liée à ce navigateur.</p>
            <Code value={seat.invite} />
          </div>
          {!leaving ? (
            <button className={styles.danger} onClick={() => confirm(true)}>
              {team.leader ? "Dissoudre l’équipe" : "Quitter l’équipe"}
            </button>
          ) : (
            <div className={styles.detail}>
              <p>
                {team.leader
                  ? "Le groupe et toutes ses contributions seront supprimés."
                  : "Votre pseudo et vos contributions seront retirés du groupe."}
              </p>
              <button
                className={styles.danger}
                onClick={() =>
                  run(async () => {
                    await leaveTeam();
                    confirm(false);
                    setInvite("");
                  })
                }
              >
                Confirmer
              </button>
              <button onClick={() => confirm(false)}>Annuler</button>
              <button
                onClick={() => {
                  forgetTeam();
                  confirm(false);
                  setInvite("");
                }}
              >
                Oublier ici sans supprimer du serveur
              </button>
            </div>
          )}
        </>
      )}
    </fieldset>
  );
}

export function Online(props: Props) {
  const connected = useSyncExternalStore(
    listen,
    () => navigator.onLine,
    () => true,
  );
  const cloud = props.section === "cloud";
  return (
    <section className={styles.panel}>
      <div className="eyebrow">{cloud ? "Entre appareils" : "En équipe"}</div>
      <h2>{cloud ? "Sauvegarde cloud" : "Expéditions"}</h2>
      {!available() ? (
        <p>
          Ce service est disponible dans la version web hébergée. Vous pouvez transférer une partie avec
          l’export et l’import des réglages.
        </p>
      ) : (
        <>
          {!connected && <p role="status">Hors ligne. La progression locale reste disponible.</p>}
          {cloud ? <Backups {...props} /> : <Expedition />}
        </>
      )}
    </section>
  );
}
