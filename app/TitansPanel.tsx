"use client";

import { useEffect, useEffectEvent, useState, useSyncExternalStore, type CSSProperties } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  Feather,
  Footprints,
  HandHeart,
  HeartPulse,
  Lightbulb,
  LockKeyhole,
  Music2,
  RefreshCw,
  RotateCcw,
  Shield,
  Sparkles,
  Trophy,
  UsersRound,
  Zap,
} from "lucide-react";
import { artwork, fmt, Reward } from "./Art";
import { UNIVERSES } from "./gameData";
import type { GameSave } from "./gameEngine";
import { Code, clean, listen, useOperation } from "./Online";
import { available } from "./onlineClient";
import { playCue } from "./soundscape";
import { joinCircle, syncCircle, useTitanCircle, type Command } from "./titanClient";
import {
  intent,
  intents,
  moves,
  perform,
  playSolo,
  setArena,
  sharedGoal,
  SKILLS,
  soloBattle,
  stamina,
  status,
  TITANS,
  turnBonus,
  type Battle,
  type Skill,
  type TitanParty,
} from "./titans";
import { TitanArt } from "./TitanArt";
import ui from "./online.module.css";
import s from "./titans.module.css";

type Props = { save: GameSave; commit: (save: GameSave) => void; quiet: boolean };
const symbols = { A: Music2, B: Shield, C: Zap, D: Sparkles };

function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  return (
    <div
      className={s.meter}
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(max, value)}
    >
      <i style={{ width: Math.min(100, (value / max) * 100) + "%" }} />
    </div>
  );
}

// The glyphs share the same grid as the boss portraits. Skip the entire
// effect layer on reduced-motion devices and in economy mode.
const signs = {
  A: "M0-12a12 12 0 1 1-0.1 0 M0-18a18 18 0 1 1-0.1 0",
  B: "M0-18 17-11 13 8 0 18-13 8-17-11Z M-8-2 -1 5 9-6",
  C: "M-2-2 23-19 4 2-23 19Z M5 10 22-2 M-5-10-22 2",
  D: "M0-20 4-5 18 0 4 5 0 20 -4 5 -18 0 -4-5Z M0-13 13 0 0 13 -13 0Z",
};
function Pulse({ move, combo }: { move: Skill; combo: boolean }) {
  return (
    <svg className={s.pulse} aria-hidden="true" viewBox="-42 -24 84 48">
      <g fill="none" stroke={combo ? "#ffe282" : "var(--glow)"}>
        <path d={signs[move]} />
        <path d="M-23-8h-7 M-22 0h-14 M-23 8h-7 M23-8h7 M22 0h14 M23 8h7" />
      </g>
    </svg>
  );
}

function Guide({ b, group }: { b: Battle; group: boolean }) {
  return (
    <details className={ui.detail}>
      <summary>
        <BookOpen /> Règles et enchaînements
      </summary>
      <p>
        À l’arrêt, choisissez une compétence par tour. Chaque point de calme retire un point de peur. Ramenez
        la peur à zéro avant de manquer de souffle ou de tours. Un dernier coup réussi annule la riposte.
      </p>
      <p>
        L’armure divise par deux l’effet des compétences, sauf Percée. Le séisme retire 34 de souffle. Abri
        bloque les dégâts. Vous gardez jusqu’à trois notes.
      </p>
      {moves.map((m) => (
        <p key={m}>
          <b>
            {SKILLS[m].name} ({SKILLS[m].notes > 0 ? "+" : ""}
            {SKILLS[m].notes})
          </b>{" "}
          · {SKILLS[m].effect}
        </p>
      ))}
      {group && (
        <p>
          Votre cercle partage le même souffle et les mêmes notes. Si une autre voix prend le relais au tour
          suivant, elle ajoute {turnBonus} de calme, même face à une armure.
        </p>
      )}
      <b>Ripostes de {TITANS[b.stage].name}</b>
      <p>{TITANS[b.stage].pattern.map((p) => intents[p].name).join(" · ")}</p>
    </details>
  );
}

function describe(after: Battle, possible: boolean) {
  const last = after.last;
  if (!possible || !last) return "Notes requises";
  const delta = "−" + last.calm + " peur";
  if (status(after) === "won") return delta + " · Victoire";
  if (status(after) === "lost") return after.breath ? "Tours épuisés" : "Souffle épuisé";
  if (last.combo) return delta + " · Combo";
  if (last.move === "B") return delta + " · Parade";
  if (last.move === "C" && TITANS[after.stage].pattern[after.turn - 1] === "shell")
    return delta + " · Brèche";
  return delta;
}

function Actions({ b, voice, play }: { b: Battle; voice: number; play: (m: Skill) => void }) {
  const pattern = TITANS[b.stage].pattern;
  const now = intent(b);
  const next = pattern[b.turn + 1];
  return (
    <>
      <div className={s.turn}>
        <div>
          <b>
            Tour {b.turn + 1}/{pattern.length}
          </b>{" "}
          · {intents[now].name} {intents[now].power > 0 && "−" + intents[now].power}
        </div>
        <span>{next ? "Puis " + intents[next].name : "Dernier tour"}</span>
      </div>
      <div className={s.skills}>
        {moves.map((m) => {
          const after = perform(b, m, voice);
          const possible = after !== b;
          const combo = possible && after.last?.combo;
          const Icon = symbols[m],
            data = SKILLS[m];
          const description = describe(after, possible);
          return (
            <button
              key={m}
              className={s.skill}
              disabled={!possible}
              onClick={() => play(m)}
              data-combo={!!combo}
            >
              <span>
                <Icon size={16} /> <b>{data.name}</b>{" "}
                <em>
                  {data.notes > 0 ? "+" : ""}
                  {data.notes}
                  <Music2 size={12} />
                </em>
              </span>
              <small>{description}</small>
            </button>
          );
        })}
      </div>
    </>
  );
}

function Arena({
  save,
  commit,
  quiet,
  party,
  busy,
  send,
}: Props & { party?: TitanParty; busy: boolean; send: (cmd: Command) => void }) {
  const t = save.titans;
  const b = party?.battle ?? soloBattle(t);
  const voice = party?.voice ?? 0;
  const me = party?.members.find((m) => m.voice === voice);
  const actor = party?.members.find((m) => m.voice === b.last?.voice);
  const current = TITANS[b.stage];
  const goal = party ? sharedGoal(b.stage) : current.steps;
  const total = party ? party.demo + party.motion : save.totalSteps;
  const locked = total < goal;
  const spectator = me && !me.motion && !me.demo;
  const won = party?.won ?? t.won;
  const result = status(b);
  const done = result === "won";
  const playing = result === "live" && !locked;
  const last = b.last;
  const relay = party && last && last.voice !== voice;
  function play(m: Skill) {
    if (party) send({ action: "titanPlay", move: m });
    else {
      const value = playSolo(save, m);
      if (value === save) return;
      commit(value);
      playCue(status(soloBattle(value.titans)) === "won" ? "reward" : "star");
    }
  }
  function change(stage: number) {
    if (party) send({ action: b.stage === stage ? "titanRetry" : "titanNext" });
    else commit(setArena(save, stage));
  }
  return (
    <div
      className={s.arena}
      style={
        { "--glow": current.glow, "--terrain": artwork(UNIVERSES[current.world].image) } as CSSProperties
      }
    >
      <div className={s.heading}>
        <strong>{current.name}</strong>
        <span>{current.title}</span>
      </div>
      <div className={s.scene} data-quiet={quiet}>
        <div className={s.halo} />
        <div className={s.beast}>
          <TitanArt stage={b.stage} calm={done} />
        </div>
        {!quiet && last && (
          <div className={s.effects} aria-hidden="true" key={b.turn}>
            <Pulse move={last.move} combo={last.combo || last.relay || done} />
            <span className={s.float}>−{last.calm}</span>
          </div>
        )}
        <span className={s.stage}>
          Titan {b.stage + 1}/{TITANS.length}
        </span>
        <div className={s.gauge}>
          {locked ? (
            <>
              <b>
                <Footprints size={15} /> {fmt(total)} / {fmt(goal)} pas
              </b>
              <Meter value={total} max={goal} label="Pas accumulés" />
            </>
          ) : (
            <>
              <b>
                <Feather size={15} /> {done ? "Apaisé" : `Peur · ${b.fear}/${current.fear}`}
              </b>
              <Meter value={b.fear} max={current.fear} label="Peur du titan" />
            </>
          )}
        </div>
      </div>
      {locked ? (
        <div className={s.intro}>
          <p>{current.story}</p>
          <b>
            <Footprints size={17} /> Encore {fmt(goal - total)} pas {party ? "à plusieurs" : "sur le sentier"}
          </b>
          <p>
            {party
              ? "Chaque participant ouvre le cercle après sa marche pour transmettre ses pas. Les pas de tous s’additionnent."
              : "Tous les pas comptent, même en découverte. La marche ouvre le combat pour de bon. Vous pourrez réessayer librement."}
          </p>
        </div>
      ) : (
        <>
          <div className={s.vitals}>
            <b>
              <HeartPulse size={17} /> Souffle {b.breath}/{stamina}
            </b>
            <b>
              <Music2 size={16} /> Notes {b.notes}/3
            </b>
          </div>
          <div className={s.last} role="status" aria-live="polite">
            {last ? (
              <>
                {party && (actor?.name ?? "Ancienne voix") + " · "}
                {SKILLS[last.move].name}
                {last.combo && " · combo"}
                {last.relay && " en relais"} · −{last.calm} peur
                {!!last.recoil && " · −" + last.recoil + " souffle"}
              </>
            ) : (
              "Ramenez la peur à zéro avant de perdre votre souffle."
            )}
          </div>
          {playing ? (
            <>
              {spectator && <p>Faites un pas puis rouvrez le cercle pour participer au combat.</p>}
              {relay && (
                <b className={s.relay}>
                  <UsersRound size={15} /> Votre relais ajoute {turnBonus} de calme.
                </b>
              )}
              <fieldset className={s.board} disabled={busy || spectator}>
                <Actions b={b} voice={voice} play={play} />
              </fieldset>
              <span className={s.hint}>
                <Lightbulb size={15} />{" "}
                {intent(b) === "quake"
                  ? "Abri bloque les 34 points du séisme."
                  : intent(b) === "shell"
                    ? "L’armure réduit tout de moitié sauf Percée."
                    : last?.move === "B"
                      ? "Après Abri, Appel gagne 14 de calme."
                      : last?.move === "C"
                        ? "Après Percée, Harmonie gagne 22 de calme."
                        : "Appel et Abri donnent une note chacun."}
              </span>
            </>
          ) : done ? (
            <div className={s.intro}>
              <b>
                <Trophy size={18} />
                {current.relic}
              </b>
              <p>{current.ending}</p>
              {!party && (
                <div className={s.reward}>
                  Prime unique <Reward leaves={24} sparks={3} />
                </div>
              )}
              {b.stage + 1 < TITANS.length ? (
                <button className="gold" disabled={busy} onClick={() => change(b.stage + 1)}>
                  Vers {TITANS[b.stage + 1].name} <ArrowRight size={17} />
                </button>
              ) : (
                <strong>Les trois titans chantent à l’unisson.</strong>
              )}
            </div>
          ) : (
            <div className={s.intro}>
              <b>{b.breath ? "Le chant s’achève" : "À bout de souffle"}</b>
              <p>
                {b.breath
                  ? "Essayez Percée puis Harmonie avec trois notes."
                  : "Gardez Abri pour les séismes et profitez du tour suivant pour lancer Appel."}{" "}
                Votre marche reste acquise.
              </p>
              <button className="gold" disabled={busy} onClick={() => change(b.stage)}>
                <RotateCcw size={17} /> Réessayer
              </button>
            </div>
          )}
        </>
      )}
      <Guide b={b} group={!!party} />
      <details className={ui.detail}>
        <summary>
          <Trophy /> Trophées {won} / {TITANS.length}
        </summary>
        {TITANS.map((boss, i) => (
          <div className={s.trophy} key={boss.name}>
            {i < won ? <Check size={18} /> : <LockKeyhole size={18} />}
            <div>
              <b>{boss.name}</b>
              <small>{i < won ? boss.relic : fmt(party ? sharedGoal(i) : boss.steps) + " pas"}</small>
            </div>
            {!party && !((t.play.length && playing) || i > won || (b.stage === i && !done)) && (
              <button className={ui.outline} onClick={() => change(i)}>
                {i < won ? "Rejouer" : "Continuer"}
              </button>
            )}
          </div>
        ))}
        <p>
          {party
            ? "Les trophées du cercle restent en ligne."
            : "Chaque titan offre 24 feuilles et 3 étincelles à la première victoire en solo."}
        </p>
      </details>
    </div>
  );
}

function Invite({ run, busy }: { run: (task: () => Promise<void>) => void; busy: boolean }) {
  const [join, toggle] = useState(false);
  const [discovery, allow] = useState(false);
  const [name, edit] = useState("");
  const [invite, enter] = useState("");
  const code = clean(invite);
  return (
    <fieldset className={ui.stack} disabled={busy}>
      <div className={s.groupIntro}>
        <TitanArt stage={1} />
        <b>Six voix, un seul souffle</b>
        <p>
          Marchez ensemble ou chacun à votre rythme. Dès 1 000 pas en commun, vos compétences se combinent
          tour après tour.
        </p>
      </div>
      <div className={ui.row}>
        <button className={ui.outline} aria-pressed={!join} onClick={() => toggle(false)}>
          Créer
        </button>
        <button className={ui.outline} aria-pressed={join} onClick={() => toggle(true)}>
          Rejoindre
        </button>
      </div>
      <label>
        Pseudo
        <input
          maxLength={18}
          value={name}
          onChange={(e) => edit(e.target.value)}
          placeholder="Nom dans le cercle"
        />
      </label>
      {join && (
        <label>
          Code du cercle
          <input
            maxLength={30}
            autoComplete="off"
            value={invite}
            onChange={(e) => enter(e.target.value)}
            placeholder="20 caractères"
          />
        </label>
      )}
      <label className={s.check}>
        <input type="checkbox" checked={discovery} onChange={(e) => allow(e.target.checked)} /> Inclure aussi
        les pas simulés
      </label>
      <p>
        Seuls les nouveaux pas comptent. Les membres voient votre pseudo et vos totaux. Rouvrez ce panneau
        pour synchroniser. L’accès reste dans ce navigateur. Le cercle reçoit au maximum 4 800 pas par
        personne.
      </p>
      <button
        className="gold"
        disabled={!name.trim() || (join && !/^[0-9A-F]{20}$/.test(code))}
        onClick={() => run(() => joinCircle(name, join ? code : "", discovery))}
      >
        <UsersRound size={18} /> {join ? "Rejoindre le cercle" : "Créer mon cercle"}
      </button>
    </fieldset>
  );
}

export function TitansPanel(props: Props) {
  const web = available();
  const storedSeat = useTitanCircle();
  const seat = web ? storedSeat : null;
  const member = seat?.member;
  const [shared, choose] = useState(!!member);
  const [message, warn] = useState("");
  const [leaving, confirm] = useState(false);
  const { run, busy, status: feedback } = useOperation();
  const connected = useSyncExternalStore(
    listen,
    () => navigator.onLine,
    () => true,
  );
  const poll = useEffectEvent(async () => {
    if (!seat || busy || document.hidden) return;
    try {
      await syncCircle(seat);
      warn("");
    } catch (e) {
      warn(e instanceof Error ? e.message : "Actualisation indisponible.");
    }
  });
  useEffect(() => {
    if (!web || !shared || !member || !connected) return;
    const initial = setTimeout(poll, 0);
    const timer = setInterval(poll, 5000);
    document.addEventListener("visibilitychange", poll);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [web, shared, member, connected]);
  const send = (cmd: Command) =>
    run(async () => {
      if (!seat) return;
      await syncCircle(seat, cmd);
      warn("");
      if (cmd.action === "titanLeave") confirm(false);
      if (cmd.action === "titanPlay") playCue("star");
    });
  const party = seat?.party;
  const me = party?.members.find((m) => m.voice === party.voice);
  const pending = seat && me ? seat.motion + seat.demo - me.motion - me.demo : 0;
  return (
    <section className={ui.panel + " " + s.panel}>
      <div className={s.nav}>
        <button className={ui.outline} aria-pressed={!shared} onClick={() => choose(false)}>
          <HandHeart size={16} />
          Solo
        </button>
        <button className={ui.outline} aria-pressed={shared} onClick={() => choose(true)}>
          <UsersRound size={16} />
          Cercle
        </button>
      </div>
      <h2>Chant des titans</h2>
      {!shared ? (
        <Arena {...props} busy={false} send={send} />
      ) : !web ? (
        <p>
          Le cercle réunit jusqu’à six joueurs sur la version web hébergée. Les trois titans vous attendent
          ici en solo.
        </p>
      ) : (
        <div className={ui.stack}>
          {!connected && <p role="status">Hors ligne. Vos nouveaux pas restent sur cet appareil.</p>}
          {feedback ||
            (message && (
              <p role="alert" className={ui.error}>
                {message}
              </p>
            ))}
          {party && party.members.length === 1 && !party.motion && !party.demo && (
            <div className={s.invite}>
              <b>Invitez vos proches avec ce code</b>
              <Code value={party.invite} />
            </div>
          )}
          {party ? (
            <>
              <div className={s.sync}>
                <span>
                  {pending > 0
                    ? fmt(pending) + " pas à envoyer"
                    : fmt(party.motion + party.demo) + " pas partagés"}
                </span>
                <button disabled={busy || !connected} onClick={() => send({ action: "titanSync" })}>
                  <RefreshCw size={14} />
                  Actualiser
                </button>
              </div>
              <Arena {...props} party={party} busy={busy || !connected} send={send} />
              <details
                className={ui.detail}
                open={party.members.length === 1 && !party.motion && !party.demo}
              >
                <summary>
                  <UsersRound /> Membres et invitation · {party.members.length}/6
                </summary>
                {(party.members.length > 1 || party.motion + party.demo > 0) && <Code value={party.invite} />}
                <p>
                  Envoyez ce code aux personnes de confiance.{" "}
                  {party.discovery ? "Marche et découverte." : "Marche uniquement."}
                </p>
                {party.members.map((m) => (
                  <div className={s.member} key={m.voice}>
                    <b>
                      {m.name}
                      {m === me ? " · vous" : ""}
                    </b>
                    <span>
                      {fmt(m.motion)} pas{party.discovery ? " + " + fmt(m.demo) + " simulés" : ""}
                    </span>
                  </div>
                ))}
                <p>
                  Quitter retire votre nom et coupe le partage. Les pas transmis restent acquis au groupe. Au
                  dernier départ, le cercle disparaît.
                </p>
                {leaving ? (
                  <div className={ui.row}>
                    <button onClick={() => confirm(false)}>Annuler</button>
                    <button
                      className={ui.danger}
                      disabled={!connected || busy}
                      onClick={() => send({ action: "titanLeave" })}
                    >
                      Confirmer le départ
                    </button>
                  </div>
                ) : (
                  <button className={ui.outline} onClick={() => confirm(true)}>
                    Quitter le cercle
                  </button>
                )}
              </details>
            </>
          ) : (
            <Invite run={run} busy={busy || !connected} />
          )}
        </div>
      )}
    </section>
  );
}
