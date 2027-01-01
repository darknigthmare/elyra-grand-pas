"use client";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { Earth, Footprints, RefreshCw, LockKeyhole, BookOpen, UsersRound, Check, Trophy } from "lucide-react";
import { fmt, artwork } from "./Art";
import { UNIVERSES } from "./gameData";
import type { GameSave } from "./gameEngine";
import { SolsticePanel } from "./SolsticePanel";
import type { FestivalView } from "./solstice";
import { readFestival, available, useWorldSeat, syncWorld, joinWorld, leaveWorld } from "./onlineClient";
import { total, worldCampaign, worldMonth, worldLimit, type WorldView } from "./worldwide";
import s from "./globalExpedition.module.css";

export function GlobalExpedition({
  save,
  commit,
  festival = false,
}: {
  save: GameSave;
  commit: (s: GameSave) => void;
  festival?: boolean;
}) {
  const [fete, change] = useState(festival);
  const [report, update] = useState<FestivalView | null>(null);
  const seat = useWorldSeat();
  const [last, show] = useState<WorldView | null>(null);
  const [discovery, toggle] = useState(false);
  const [error, warn] = useState("");
  const [busy, wait] = useState(false);
  const [confirm, ask] = useState(false);
  const lock = useRef(false);
  const web = available();
  const view = seat?.view ?? last;
  const month = view?.month ?? worldMonth();
  const campaign = worldCampaign(month);
  const steps = view ? total(view) : 0;
  const completed = steps >= campaign.goal;
  const next = campaign.chapters.find((ch) => ch.at > steps);
  const remaining = seat ? total(seat) - seat.received : 0;
  const end = new Date(campaign.end - 1).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  async function run(action: "join" | "refresh" | "leave") {
    if (lock.current) return;
    lock.current = true;
    wait(true);
    warn("");
    if (action !== "refresh") update(null);
    if (action !== "refresh") ask(false);
    try {
      if (action === "join") await joinWorld(month, discovery);
      else show(action === "leave" ? await leaveWorld() : await syncWorld());
      if (fete) update(await readFestival());
    } catch (e) {
      update(null);
      warn(e instanceof Error ? e.message : "Connexion impossible.");
    } finally {
      lock.current = false;
      wait(false);
    }
  }
  const refresh = useEffectEvent(() => {
    if (!document.hidden) void run("refresh");
  });
  useEffect(() => {
    if (!web) return;
    const initial = setTimeout(refresh, 0);
    const timer = setInterval(refresh, 30000);
    window.addEventListener("online", refresh);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
      window.removeEventListener("online", refresh);
    };
  }, [web, fete]);

  return (
    <section className={s.panel} aria-label="Expédition mondiale">
      <div className={s.tabs}>
        <button disabled={busy} aria-pressed={!fete} onClick={() => change(false)}>
          Expédition mondiale
        </button>
        <button disabled={busy} aria-pressed={fete} onClick={() => change(true)}>
          Fêtes des saisons
        </button>
      </div>
      {fete ? (
        <SolsticePanel
          save={save}
          commit={commit}
          month={month}
          report={report?.month === month ? report : null}
          member={
            !!seat &&
            !seat.leaving &&
            seat.view.month === worldMonth() &&
            seat.received >= (report?.mine ?? 0)
          }
          pending={busy}
        />
      ) : (
        <>
          <div
            className={s.banner}
            style={{
              backgroundImage:
                "linear-gradient(180deg,#07172a90,transparent 45%,#06162b 98%)," +
                artwork(UNIVERSES[campaign.world].image),
            }}
          >
            <div className="eyebrow">
              <Earth size={16} />
              Expédition mondiale
            </div>
            <h2>{campaign.title}</h2>
          </div>
          <div className={s.meta}>Jusqu’au {end} à 23 h 59 UTC</div>
          <p>{campaign.mission}</p>
          <div className={s.board}>
            {view ? (
              <>
                <div className={s.score}>
                  <strong>{fmt(steps)}</strong>
                  <span> / {fmt(campaign.goal)} pas</span>
                </div>
                <div
                  className={s.bar}
                  role="progressbar"
                  aria-label="Objectif mondial"
                  aria-valuenow={Math.min(steps, campaign.goal)}
                  aria-valuemin={0}
                  aria-valuemax={campaign.goal}
                >
                  <i style={{ width: Math.min(100, (steps / campaign.goal) * 100) + "%" }} />
                  {campaign.chapters.slice(0, -1).map((ch) => (
                    <b key={ch.title} style={{ left: (ch.at / campaign.goal) * 100 + "%" }} />
                  ))}
                </div>
                <div className={s.stats}>
                  <span>
                    <UsersRound />
                    {fmt(view.participants)} participation{view.participants === 1 ? "" : "s"}
                  </span>
                  <span>
                    <Footprints />
                    {fmt(view.demo)} pas simulés
                  </span>
                </div>
                <div className={s.goal}>
                  {next ? (
                    fmt(next.at - steps) + " pas jusqu’au prochain récit"
                  ) : (
                    <>
                      <Trophy /> Les quatre récits sont ouverts !
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className={s.score}>Objectif · {fmt(campaign.goal)} pas</div>
            )}
          </div>
        </>
      )}
      {web ? (
        <>
          <div className={s.sync}>
            <small>
              {seat?.leaving
                ? "Arrêt des envois · suppression en attente"
                : seat
                  ? "Dernier relevé à " +
                    new Date(seat.updated).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })
                  : view
                    ? "Vue publique"
                    : "Relevé mondial"}
            </small>
            <button disabled={busy} onClick={() => run("refresh")} aria-busy={busy}>
              <RefreshCw size={15} />
              Actualiser
            </button>
          </div>
          {error && (
            <p role="alert">
              {error}{" "}
              {seat?.leaving
                ? "La suppression sera retentée à la connexion."
                : remaining
                  ? "Vos pas restent en attente sur cet appareil."
                  : ""}
            </p>
          )}
          {seat && !seat.leaving && (
            <>
              <h3>Ma contribution · {seat.discovery ? "Découverte" : "Marche"}</h3>
              <div className={s.mine}>
                <strong>{fmt(seat.received)} pas envoyés</strong>{" "}
                {remaining > 0 ? (
                  <span>{fmt(remaining)} en attente</span>
                ) : (
                  <span>
                    <Check size={16} />À jour
                  </span>
                )}
              </div>
              <small>
                {fmt(seat.motion)} de marche · {fmt(seat.demo)} simulés ·{" "}
                {total(seat) === worldLimit ? "Limite atteinte" : "Limite de " + fmt(worldLimit) + " pas"}
              </small>
              {confirm ? (
                <>
                  <p>
                    Arrêter le partage et supprimer votre accès ? Les pas envoyés resteront dans le total
                    anonyme. Les pas en attente ne seront plus transmis.
                  </p>
                  <button className="gold" disabled={busy} onClick={() => run("leave")}>
                    Confirmer mon départ
                  </button>
                  <button className="subtle" onClick={() => ask(false)}>
                    Annuler
                  </button>
                </>
              ) : (
                <button className="subtle" disabled={busy} onClick={() => ask(true)}>
                  Quitter l’expédition mondiale
                </button>
              )}
            </>
          )}
          {!seat && view && (!completed || fete) && (
            <>
              <h3>Rejoindre les marcheurs</h3>
              <p>Partagez vos prochains pas de marche jusqu’à la fin du mois.</p>
              <label className={s.option}>
                <input
                  type="checkbox"
                  checked={discovery}
                  disabled={busy}
                  onChange={(event) => toggle(event.target.checked)}
                />
                Inclure aussi mes pas simulés
              </label>
              <small className={s.notice}>
                Ce serveur reçoit un identifiant aléatoire et les compteurs choisis, jusqu’à {fmt(worldLimit)}{" "}
                pas. Ils alimentent le récit mondial et la fête de saison.{" "}
                {save.totalSteps > 0 && "Vos " + fmt(save.totalSteps) + " pas précédents sont exclus. "}
                Départ libre à tout moment.
              </small>
              <button className="gold" disabled={busy} onClick={() => run("join")}>
                Participer ce mois-ci
              </button>
            </>
          )}
        </>
      ) : (
        <p>
          Pour voir le total de la communauté et participer, ouvrez la version web en ligne. Votre aventure
          continue ici hors connexion.
        </p>
      )}
      {!fete && (
        <>
          <h3>Les quatre récits</h3>
          {campaign.chapters.map(({ at, title, text }) =>
            steps >= at ? (
              <details className={s.story} key={title}>
                <summary>
                  <BookOpen size={18} />
                  {title}
                  <span>{fmt(at)} pas</span>
                </summary>
                <p>{text}</p>
              </details>
            ) : (
              <div className={s.locked} key={title}>
                <LockKeyhole size={15} />
                <span>{title}</span>
                <small>{fmt(at)} pas</small>
              </div>
            ),
          )}
          <small className={s.note}>
            La jauge additionne marche et simulation. Une expédition par mois UTC. Chaque palier révèle un
            récit pour tous les joueurs du même serveur. La participation ne se renouvelle pas
            automatiquement.
          </small>
        </>
      )}
    </section>
  );
}
