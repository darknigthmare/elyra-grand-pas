import { Check, ChevronRight, LockKeyhole, Route } from "lucide-react";
import { UNIVERSES, UNIVERSE_BY_ID, type UniverseId } from "./gameData";
import type { GameSave } from "./gameEngine";
import { artwork, fmt, Reward } from "./Art";
import {
  branchEcho,
  codas,
  crossings,
  distance,
  echoStage,
  finishEcho,
  sealEcho,
  startEcho,
  type Coda,
} from "./echo";
import { Narrate } from "./Narration";
import { playCue } from "./soundscape";
export function Echoes({
  save: s,
  commit,
  choose,
  close,
}: {
  save: GameSave;
  commit: (s: GameSave) => void;
  choose: (id: UniverseId) => void;
  close: () => void;
}) {
  const { active, paths, ending } = s.echo;
  const { i, story, path, goal, remaining } = echoStage(s);
  const w = UNIVERSE_BY_ID[s.activeUniverseId];
  const done = paths.filter((t) => t.sealed).length;
  const secrets = paths.filter((t) => t.sealed && t.choice === "secret").length;
  function update(next: GameSave) {
    if (next !== s) {
      commit(next);
      playCue("reward");
    }
  }
  return (
    <>
      <div
        className="cover echo-cover"
        style={{ backgroundImage: artwork(ending ? UNIVERSES[6].image : w.image) }}
      />
      <div className="eyebrow">Nouvelle partie + · {done} / 7 fils</div>
      {!s.ending ? (
        <>
          <h2>Les sept fils</h2>
          <p>
            Une seconde traversée vous attend derrière la Porte de l’Aube. Réunissez les sept traces et
            choisissez votre première fin pour l’ouvrir.
          </p>
        </>
      ) : ending ? (
        <>
          <h2>{codas[ending][0]}</h2>
          <p>{codas[ending][1]}</p>
          <Narrate text={codas[ending][1]} />
          <button className="gold" onClick={close}>
            Retrouver le sentier
          </button>
        </>
      ) : !active ? (
        <>
          <h2>Les sept fils</h2>
          <p>
            Depuis {s.ending === "home" ? "la fenêtre du refuge" : "l’autre côté de la Porte"}, vous voyez
            sept fils d’or. Suivez chaque fil jusqu’à sa bifurcation. Les sept détours révèlent une fin
            secrète.
          </p>
          <p>
            Vos pas, vos compagnons, vos objets et votre première fin restent acquis. Vous pouvez suspendre
            cette traversée à tout moment.
          </p>
          <button className="gold" onClick={() => update(startEcho(s))}>
            {paths.some((t) => t.steps) ? "Reprendre" : "Commencer"} la traversée
          </button>
        </>
      ) : done === 7 ? (
        <>
          <h2>Le huitième fil</h2>
          <p>
            Les sept fils se rejoignent dans votre main. Quel monde voulez-vous laisser derrière vous ? Ce
            choix termine la seconde traversée.
          </p>
          {(Object.keys(codas) as Coda[]).map((id) => (
            <button
              key={id}
              disabled={id === "child" && secrets !== 7}
              className="choice"
              onClick={() => update(finishEcho(s, id))}
            >
              {id === "child" && secrets !== 7 ? "Fin secrète · " + secrets + " / 7 secrets" : codas[id][0]}
              <ChevronRight />
            </button>
          ))}
        </>
      ) : (
        <>
          <h2>{story[0]}</h2>
          <p>{story[1]}</p>
          {path.sealed ? (
            <p>Fil retrouvé. Choisissez un autre sentier ci-dessous.</p>
          ) : remaining > 0 ? (
            <>
              <p>
                Encore {fmt(remaining)} pas {path.choice ? "jusqu’au fil" : "avant le choix du chemin"}.
              </p>
              <button className="gold" onClick={() => choose(w.id)}>
                Rejoindre le sentier
              </button>
            </>
          ) : !path.choice ? (
            <>
              <p>Le détour révèle un secret. Le chemin choisi restera inscrit dans cette partie.</p>
              {(["direct", "secret"] as const).map((id, n) => (
                <button className="choice" key={id} onClick={() => update(branchEcho(s, id))}>
                  {story[2 + n]} · {fmt(distance(i, id))} pas au total
                  <ChevronRight />
                </button>
              ))}
            </>
          ) : (
            <>
              <p>{path.choice === "secret" ? story[4] : "Un fil d’or brille au creux de votre paume."}</p>
              {path.choice === "secret" && <Narrate text={story[4]} />}
              <button className="gold" onClick={() => update(sealEcho(s))}>
                Nouer le fil <Reward leaves={20} sparks={path.choice === "secret" ? 4 : 2} />
              </button>
            </>
          )}
          <small className="echo-metric">
            {w.name} · {fmt(Math.min(goal, path.steps))} / {fmt(goal)} pas
          </small>
        </>
      )}
      {s.ending && (
        <>
          <h3>Itinéraires · {secrets} secrets</h3>
          {UNIVERSES.map((world, j) => (
            <div key={world.id}>
              <button
                className="action-row"
                disabled={!active || j === i || paths[j].sealed}
                onClick={() => choose(world.id)}
              >
                {paths[j].sealed ? <Check /> : active ? <Route /> : <LockKeyhole />}
                {crossings[j][0]}
                {active && !paths[j].sealed && <ChevronRight />}
              </button>
              {paths[j].sealed && paths[j].choice === "secret" && <p>{crossings[j][4]}</p>}
            </div>
          ))}
          {active && (
            <button className="subtle" onClick={() => update(startEcho(s))}>
              Suspendre la traversée
            </button>
          )}
        </>
      )}
    </>
  );
}
