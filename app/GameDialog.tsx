import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, ChevronRight, Download, Footprints, LockKeyhole, Sparkles, Upload, X } from "lucide-react";
import { UNIVERSE_BY_ID, UNIVERSES, type Encounter, type Universe, type UniverseId } from "./gameData";
import {
  completedWorlds,
  createDefaultSave,
  isUniverseUnlocked,
  WORLD_REWARD,
  travelerLevel,
  type Ending,
  type GameSave,
} from "./gameEngine";
import { chapters, consequence, finale, lumeStory } from "./chronicles";
import { parseGame } from "./saveGame";
import { artwork, Crest, fmt, Reward } from "./Art";
import type { SoundMix } from "./soundscape";
import { Adventure } from "./Adventure";
import { Builder, SeasonPanel } from "./Journeys";
import { Online } from "./Online";
import { Health } from "./HealthPanel";
import { Film, Lighting } from "./Films";
import { phases, type LightMode } from "./expansion";
import { Constellations } from "./Constellations";
import { Postcard } from "./Postcard";
import { Portrait, Quest } from "./Book";

import { FieldGuide, Encyclopedia } from "./FieldGuide";
import { GlobalExpedition } from "./GlobalExpedition";
import { Hamlets } from "./HamletPanel";
import { WardrobePanel } from "./WardrobePanel";
import { Explore } from "./ExplorePanel";
import { Forge } from "./WorkshopPanel";
import { Guild } from "./Guild";
import { Echoes } from "./Echoes";
import { WeatherPanel } from "./WeatherPanel";
import type { SkyWeather } from "./weather";
import { DeepPanel } from "./DeepPanel";
import { HearthPanel } from "./HearthPanel";
import { WidgetPanel } from "./WidgetPanel";
import { LegendPanel } from "./LegendPanel";
import { ActivityPanel } from "./ActivityPanel";
import { Museum } from "./MuseumPanel";
import { OreanePanel } from "./OreanePanel";
import { ClimatePanel } from "./ClimatePanel";
import { TitansPanel } from "./TitansPanel";
import { vibrate } from "./haptics";
import { VoiceSwitch, Narrate } from "./Narration";

export type Overlay =
  | {
      kind:
        | "ocean"
        | "vault"
        | "abyss"
        | "pets"
        | "garden"
        | "trades"
        | "bonds"
        | "festival"
        | "widget"
        | "legends"
        | "climate"
        | "scouts"
        | "titans"
        | "calendar"
        | "museum"
        | "oreane"
        | "codex"
        | "global"
        | "hamlets"
        | "wardrobe"
        | "explore"
        | "dungeon"
        | "guild"
        | "raid"
        | "craft"
        | "skills"
        | "mounts"
        | "echo"
        | "friends"
        | "gear"
        | "boss"
        | "season"
        | "village"
        | "cloud"
        | "coop"
        | "health"
        | "sky"
        | "photo"
        | "stars"
        | "settings"
        | "stats"
        | "sensor"
        | "help"
        | "quest"
        | "reset"
        | "ending";
    }
  | { kind: "field"; initial?: number }
  | { kind: "film"; world: Universe }
  | { kind: "route"; world: Universe }
  | { kind: "import"; save: GameSave }
  | { kind: "encounter"; encounter: Encounter }
  | { kind: "outcome"; encounter: Encounter; choice: string; completed: boolean };
type Props = {
  overlay: Overlay;
  save: GameSave;
  open: (value: Overlay) => void;
  close: () => void;
  choose: (id: UniverseId) => void;
  claim: () => void;
  meet: (e: Encounter) => void;
  showEnding: () => void;
  demo: () => void;
  replaceSave: (value: GameSave, fromCloud?: boolean) => void;
  commit: (value: GameSave) => void;
  weather?: SkyWeather;
  changeWeather: (w?: SkyWeather) => void;
  lightMode: LightMode;
  changeLight: (mode: LightMode) => void;
  twilight: boolean;
  mix: SoundMix;
  changeMix: (value: SoundMix) => void;
  light: (id: UniverseId, path: number[]) => void;
  equip: (id: UniverseId | null) => void;
  sound: boolean;
  quiet: boolean;
  toggleSound: () => void;
  toggleQuiet: () => void;
  eco: boolean;
  zoom: boolean;
  returnToRoad: () => void;
  haptics: boolean;
  toggleDisplay: (key: "eco" | "zoom" | "haptics") => void;
  answer: (e: Encounter, choice: string) => void;
  finish: (ending: Ending) => void;
};

function Sheet({ children, close, kind }: { children: ReactNode; close: () => void; kind: Overlay["kind"] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={dialog}
      data-page={kind}
      onCancel={close}
      aria-label="Carnet d’Élyra"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="sheet">
        <button className="round close" aria-label="Fermer" onClick={close}>
          <X />
        </button>
        {children}
      </div>
    </dialog>
  );
}

function Cover({ world, encounter }: { world: Universe; encounter?: Encounter }) {
  return (
    <div className="cover" style={{ backgroundImage: artwork(world.image) }}>
      {encounter && <Portrait encounter={encounter} />}
    </div>
  );
}

function SettingsPage({
  lightMode,
  mix,
  changeMix,
  save,
  open,
  toggleSound,
  toggleQuiet,
  eco,
  zoom,
  toggleDisplay,
  haptics,
  quiet,
  sound,
}: Props) {
  const [response, showResponse] = useState("");
  const [problem, setProblem] = useState("");
  const input = useRef<HTMLInputElement>(null);
  function exportFile() {
    const a = document.createElement("a");
    const link = URL.createObjectURL(new Blob([JSON.stringify(save)], { type: "application/json" }));
    a.href = link;
    a.download = "elyra-" + save.dateKey + ".json";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(link), 1000);
  }
  async function importFile(file?: File) {
    if (!file) return;
    try {
      if (file.size > 500000) throw new Error();
      open({ kind: "import", save: parseGame(await file.text()) });
    } catch {
      setProblem("Sauvegarde incompatible ou illisible. Votre partie reste intacte.");
    }
  }
  return (
    <>
      <div className="eyebrow">Élyra</div>
      <h2>Réglages</h2>
      <button className="action-row" onClick={() => open({ kind: "help" })}>
        Comment jouer
        <ChevronRight />
      </button>
      <button className="action-row" onClick={() => open({ kind: "stats" })}>
        Mes pas
        <ChevronRight />
      </button>
      <button className="action-row" role="switch" aria-checked={sound} onClick={toggleSound}>
        Musique et sons
        <i />
      </button>
      {sound && (
        <div className="mixer">
          {(["music", "ambience", "effects"] as const).map((track) => (
            <label key={track}>
              <span>{{ music: "Musique", ambience: "Ambiance", effects: "Effets" }[track]}</span>
              <input
                type="range"
                min="0"
                max="100"
                step="1"
                value={Math.round(mix[track] * 100)}
                onChange={(event) => changeMix({ ...mix, [track]: event.target.valueAsNumber / 100 })}
              />
              <output>{Math.round(mix[track] * 100)} %</output>
            </label>
          ))}
        </div>
      )}
      <VoiceSwitch />
      <button
        className="action-row"
        role="switch"
        aria-checked={haptics}
        onClick={() => {
          toggleDisplay("haptics");
          showResponse(
            haptics
              ? ""
              : vibrate("success")
                ? "Signal d’essai envoyé."
                : "Vibration indisponible sur cet appareil ou bloquée par le navigateur.",
          );
        }}
      >
        Retour haptique <i />
      </button>
      <small role="status">
        {response || "Vibrations lors des découvertes et des victoires sur les appareils compatibles."}
      </small>
      <button className="action-row" role="switch" aria-checked={eco} onClick={() => toggleDisplay("eco")}>
        Économie de batterie
        <i />
      </button>
      <small>
        Fige le ciel et les animations décoratives, limite les mises à jour du paysage et désactive les zooms.
        Le compteur de pas reste actif.
      </small>
      <button className="action-row" role="switch" aria-checked={zoom} onClick={() => toggleDisplay("zoom")}>
        Caméra dynamique
        <i />
      </button>
      <small>
        {quiet || eco
          ? "Zoom suspendu par vos réglages d’animation."
          : "Rapproche la vue à l’approche d’une rencontre ou d’une bifurcation."}
      </small>
      <button className="action-row" role="switch" aria-checked={quiet} onClick={toggleQuiet}>
        Réduire les animations
        <i />
      </button>
      <button className="action-row" onClick={() => open({ kind: "sky" })}>
        Éclairage · {lightMode === "auto" ? "Heure locale" : phases[lightMode]}
        <ChevronRight />
      </button>
      <button className="action-row" onClick={() => open({ kind: "health" })}>
        Santé et pas du téléphone
        <ChevronRight />
      </button>
      <button className="action-row" onClick={() => open({ kind: "cloud" })}>
        Sauvegarde cloud
        <ChevronRight />
      </button>
      <h3>Sauvegarde locale</h3>
      <p>
        L’export privé inclut le calendrier local et les pas datés de 400 jours au maximum. Gardez une copie
        avant un changement d’appareil ou une restauration.
      </p>
      <div className="file-actions">
        <button onClick={exportFile}>
          <Download />
          Exporter
        </button>
        <button onClick={() => input.current?.click()}>
          <Upload />
          Importer
        </button>
      </div>
      <input
        ref={input}
        hidden
        type="file"
        accept=".json,application/json"
        onChange={(event) => {
          void importFile(event.target.files?.[0]);
          event.target.value = "";
        }}
      />
      {problem && <p role="alert">{problem}</p>}
      <button className="subtle danger" onClick={() => open({ kind: "reset" })}>
        Réinitialiser l’aventure
      </button>
    </>
  );
}

function RoutePage({ save, open, overlay, meet, showEnding, choose, close }: Props) {
  if (overlay.kind !== "route") return null;
  const w = overlay.world;
  const done = completedWorlds(save);
  const completed = done.includes(w);
  const progress = save.worldProgress[w.id];
  const next = UNIVERSES.find((u) => !done.includes(u) && isUniverseUnlocked(save, u.id));
  const pending = w.encounters.find((e) => save.pendingEncounters.includes(e.id));
  const unlocked = isUniverseUnlocked(save, w.id);
  return (
    <>
      <Cover world={w} />
      <div className="eyebrow">{w.chapter}</div>
      <h2>{w.routeName}</h2>
      <p>{completed ? chapters[w.id].epilogue : chapters[w.id].opening}</p>
      {completed ? (
        <div className="trace">
          <Sparkles /> {chapters[w.id].trace}
          <Reward {...WORLD_REWARD} />
        </div>
      ) : (
        <div className="itinerary">
          {w.milestones.map((name, i) => {
            const threshold = Math.ceil((w.routeGoal * i) / (w.milestones.length - 1));
            return (
              <div key={name}>
                <span>
                  {progress.steps >= threshold ? <Check /> : <span className="diamond" />}
                  {name}
                </span>
                {fmt(threshold)} pas
              </div>
            );
          })}
        </div>
      )}
      {!unlocked ? (
        <p className="notice-text">
          <LockKeyhole />
          Ouverture à {fmt(w.unlockAt)} pas cumulés.
        </p>
      ) : (
        <>
          {!completed && (
            <p>
              {w.encounters.filter((e) => save.resolvedEncounters.includes(e.id)).length} / 2 rencontres
              résolues. Atteignez {fmt(w.routeGoal)} pas et répondez aux deux rencontres pour rapporter une
              trace.
            </p>
          )}
          {pending ? (
            <button className="gold" onClick={() => meet(pending)}>
              Lire la rencontre
            </button>
          ) : done.length === 7 ? (
            <button className="gold" onClick={showEnding}>
              La Porte de l’Aube
            </button>
          ) : completed && next ? (
            <button className="gold" onClick={() => choose(next.id)}>
              Vers {next.name}
              <ChevronRight />
            </button>
          ) : (
            <button className="gold" onClick={() => choose(w.id)}>
              Retour au sentier
            </button>
          )}
          {completed && save.activeUniverseId === w.id && (
            <button className="action-row" onClick={() => open({ kind: "boss" })}>
              Défier le gardien <ChevronRight />
            </button>
          )}
          {completed && next && (
            <button className="subtle" onClick={close}>
              Rester ici
            </button>
          )}
        </>
      )}
    </>
  );
}

function Content(props: Props) {
  const { overlay, save, open, close, choose, claim, demo, replaceSave, answer, finish } = props;
  const w = UNIVERSE_BY_ID[save.activeUniverseId];
  switch (overlay.kind) {
    case "ocean":
    case "vault":
    case "abyss":
      return (
        <DeepPanel
          section={overlay.kind}
          save={save}
          quiet={props.quiet || props.eco}
          commit={props.commit}
          returnToRoad={props.returnToRoad}
        />
      );
    case "pets":
    case "garden":
    case "trades":
    case "bonds":
      return (
        <HearthPanel
          save={save}
          commit={props.commit}
          section={overlay.kind}
          onWalk={props.returnToRoad}
          quiet={props.quiet || props.eco}
        />
      );
    case "festival":
      return <GlobalExpedition save={save} commit={props.commit} festival />;
    case "widget":
      return <WidgetPanel save={save} />;
    case "legends":
      return <LegendPanel save={save} commit={props.commit} quiet={props.quiet || props.eco} />;
    case "climate":
      return (
        <ClimatePanel
          save={save}
          commit={props.commit}
          weather={props.weather}
          lightMode={props.lightMode}
          quiet={props.quiet || props.eco}
          onSky={() => open({ kind: "sky" })}
          onWalk={choose}
        />
      );
    case "scouts":
      return <Adventure save={save} commit={props.commit} section="scouts" />;
    case "titans":
      return <TitansPanel save={save} commit={props.commit} quiet={props.quiet || props.eco} />;
    case "calendar":
      return <ActivityPanel save={save} commit={props.commit} />;
    case "museum":
      return <Museum save={save} commit={props.commit} />;
    case "oreane":
      return (
        <OreanePanel
          save={save}
          commit={props.commit}
          returnToRoad={props.returnToRoad}
          onField={(initial) => open({ kind: "field", initial })}
        />
      );
    case "field":
      return (
        <FieldGuide
          save={save}
          initial={overlay.initial}
          choose={choose}
          commit={props.commit}
          onBook={() => open({ kind: "codex" })}
        />
      );
    case "codex":
      return <Encyclopedia save={save} onField={(initial) => open({ kind: "field", initial })} />;
    case "wardrobe":
      return <WardrobePanel save={save} commit={props.commit} quiet={props.quiet || props.eco} />;
    case "hamlets":
      return (
        <Hamlets
          save={save}
          commit={props.commit}
          quiet={props.quiet || props.eco}
          onWalk={choose}
          onVillage={() => open({ kind: "village" })}
        />
      );
    case "global":
      return <GlobalExpedition save={save} commit={props.commit} />;
    case "explore":
    case "dungeon":
      return (
        <Explore
          section={overlay.kind}
          save={save}
          quiet={props.quiet || props.eco}
          commit={props.commit}
          choose={choose}
        />
      );
    case "guild":
    case "raid":
      return <Guild section={overlay.kind} save={save} quiet={props.quiet || props.eco} />;
    case "craft":
    case "skills":
    case "mounts":
      return (
        <Forge section={overlay.kind} save={save} quiet={props.quiet || props.eco} commit={props.commit} />
      );
    case "echo":
      return <Echoes save={save} commit={props.commit} choose={choose} close={close} />;
    case "boss":
    case "friends":
    case "gear":
      return <Adventure save={save} commit={props.commit} section={overlay.kind} />;
    case "season":
      return <SeasonPanel {...props} quiet={props.quiet || props.eco} key={save.season.period} />;
    case "village":
      return <Builder {...props} quiet={props.quiet || props.eco} />;
    case "coop":
    case "cloud":
      return <Online section={overlay.kind} save={save} restore={(s) => replaceSave(s, true)} />;
    case "health":
      return <Health save={save} />;
    case "sky":
      return (
        <>
          <Lighting mode={props.lightMode} change={props.changeLight} world={w} />
          <WeatherPanel
            weather={props.weather}
            change={props.changeWeather}
            onClimate={() => open({ kind: "climate" })}
          />
        </>
      );
    case "film":
      return <Film world={overlay.world} close={close} quiet={props.quiet || props.eco} save={save} />;
    case "stars":
      return <Constellations {...props} />;
    case "photo":
      return <Postcard save={save} twilight={props.twilight} />;
    case "settings":
      return <SettingsPage {...props} />;
    case "route":
      return <RoutePage {...props} />;
    case "reset":
    case "import": {
      const imported = overlay.kind === "import" ? overlay.save : null;
      return (
        <>
          <h2>{imported ? "Restaurer cette partie ?" : "Repartir de zéro ?"}</h2>
          {imported && (
            <p>
              {UNIVERSE_BY_ID[imported.activeUniverseId].name} · {fmt(imported.totalSteps)} pas ·{" "}
              {imported.resolvedEncounters.length} rencontres.
            </p>
          )}
          <p>
            Votre partie actuelle, les souvenirs et les améliorations du refuge seront remplacés
            définitivement.
          </p>
          <button className="gold" onClick={() => replaceSave(imported ?? createDefaultSave())}>
            {imported ? "Restaurer" : "Recommencer"}
          </button>
          <button className="subtle" onClick={() => open({ kind: "settings" })}>
            Annuler
          </button>
        </>
      );
    }
    case "help":
      return (
        <>
          <Crest />
          <h2>Sept mondes. Un seul voyage.</h2>
          <p>
            Chaque pas anime votre voyageur. Ouvrez les mondes grâce au total de vos pas, puis choisissez
            votre sentier dans l’atlas.
          </p>
          <h3>Marcher ou découvrir</h3>
          <p>
            Gardez votre téléphone sur vous, écran allumé et jeu ouvert. Le capteur estime vos pas. En mode
            découverte, les pas sont simulés et font avancer la même aventure. Mettez en pause puis touchez le
            décor ou appuyez sur la flèche droite pour simuler dix pas. L’avance rapide rejoint la prochaine
            étape.
          </p>
          <h3>Un ciel par monde</h3>
          <p>
            À l’arrêt, ouvrez les constellations. Reliez les étoiles pour faire apparaître une aura autour du
            voyageur. La lumière suit l’heure locale. Touchez la météo pour la changer ou l’appareil photo
            pour garder une carte postale.
          </p>
          <h3>Aventures</h3>
          <p>
            Choisissez un compagnon, entrez dans la brèche saisonnière ou rejoignez des amis. Après chaque
            route, affrontez son gardien à l’arrêt pour gagner des reliques. Les défis sont facultatifs. Au
            refuge, créez un village et invitez les personnages du journal.
          </p>
          <h3>Sept traces pour une porte</h3>
          <p>
            Terminez chaque sentier et répondez aux deux rencontres. Retrouvez vos choix et vos quêtes dans le
            journal. Les ressources améliorent le refuge et les récompenses des prochaines quêtes.
          </p>
          <button className="gold" onClick={close}>
            Retour au jeu
          </button>
        </>
      );
    case "stats": {
      const unknown = save.totalSteps - save.demoStepsTotal - save.motionStepsTotal;
      return (
        <>
          <div className="eyebrow">
            <Footprints /> Voyageur · Niveau {travelerLevel(save)} / 50
          </div>
          <h2>{fmt(save.stepsToday)} pas aujourd’hui</h2>
          <div className="itinerary">
            <div>
              <span>Capteur</span>
              {fmt(save.motionStepsToday)}
            </div>
            <div>
              <span>Simulation</span>
              {fmt(save.demoStepsToday)}
            </div>
            {save.stepsToday > save.demoStepsToday + save.motionStepsToday && (
              <div>
                <span>Historique</span>
                {fmt(save.stepsToday - save.demoStepsToday - save.motionStepsToday)}
              </div>
            )}
          </div>
          <button className="action-row" onClick={() => open({ kind: "calendar" })}>
            Calendrier et objectif <ChevronRight />
          </button>
          <h3>{fmt(save.totalSteps)} pas depuis le départ</h3>
          <p>
            Chaque repère après le départ, chaque rencontre résolue, chaque constellation et chaque trace vous
            font gagner un niveau.
          </p>
          <p>
            {fmt(save.motionStepsTotal)} détectés · {fmt(save.demoStepsTotal)} simulés
          </p>
          {unknown > 0 && (
            <p>
              Les {fmt(unknown)} pas de l’ancienne partie incluent les valeurs initiales du jeu. Leur origine
              est inconnue.
            </p>
          )}
          <p>
            Le capteur du téléphone fournit une estimation, uniquement avec le jeu ouvert à l’écran. Les pas
            de découverte comptent pour les quêtes et l’ouverture des mondes.
          </p>
          <button className="gold" onClick={close}>
            Fermer
          </button>
        </>
      );
    }
    case "sensor":
      return (
        <>
          <div className="eyebrow">Marche</div>
          <h2>Capteur indisponible</h2>
          <p>
            Vérifiez les autorisations de mouvement sur votre téléphone et gardez le jeu ouvert. Vous pouvez
            aussi explorer les sept mondes avec des pas simulés.
          </p>
          <button className="gold" onClick={demo}>
            Mode découverte
          </button>
          <button className="subtle" onClick={close}>
            Plus tard
          </button>
          <button className="action-row" onClick={() => open({ kind: "health" })}>
            Importer les pas du téléphone
            <ChevronRight />
          </button>
        </>
      );
    case "quest":
      return (
        <>
          <Cover world={w} />
          <Quest save={save} claim={claim} />
        </>
      );
    case "encounter":
    case "outcome": {
      const e = overlay.encounter;
      const world = UNIVERSE_BY_ID[e.universeId];
      const result = overlay.kind === "outcome";
      return (
        <>
          <Cover world={world} encounter={e} />
          <div className="eyebrow">
            {result ? "Souvenir" : "Rencontre"} · {world.name}
          </div>
          <h2>{e.title}</h2>
          <p>{result ? consequence(e.id, overlay.choice) : e.text}</p>
          <Narrate character={e.id} text={result ? consequence(e.id, overlay.choice) : e.text} />
          {result ? (
            <>
              <div className="trace">
                <span>Souvenir inscrit au journal</span>
                <Reward leaves={e.rewardLeaves} sparks={e.rewardSparks} />
              </div>
              <button
                className="gold"
                onClick={() => (overlay.completed ? open({ kind: "route", world }) : close())}
              >
                {overlay.completed ? "Découvrir la trace" : "Continuer"}
              </button>
            </>
          ) : (
            <>
              {e.choices.map((choice) => (
                <button key={choice} className="choice" onClick={() => answer(e, choice)}>
                  {choice}
                  <ChevronRight />
                </button>
              ))}
              <button className="subtle" onClick={close}>
                Garder pour plus tard
              </button>
            </>
          )}
        </>
      );
    }
    case "ending":
      return (
        <>
          <Cover world={UNIVERSE_BY_ID.aetheria} />
          <div className="eyebrow">Sept traces réunies</div>
          <h2>La Porte de l’Aube</h2>
          {save.ending ? (
            <>
              <p>{finale[save.ending].text}</p>
              <Narrate text={finale[save.ending].text} />
              <div className="trace">
                <Sparkles />
                Fin · {fmt(save.totalSteps)} pas
              </div>
              <button className="gold" onClick={() => choose(w.id)}>
                Continuer à explorer
              </button>
              <button className="action-row" onClick={() => open({ kind: "echo" })}>
                Nouvelle partie +<ChevronRight />
              </button>
            </>
          ) : (
            <>
              <p>
                {lumeStory(save.journal)?.arrival} {finale.intro}
              </p>
              <Narrate text={finale.intro} />
              {(["home", "road"] as const).map((id) => (
                <button key={id} className="choice" onClick={() => finish(id)}>
                  {finale[id].choice}
                  <ChevronRight />
                </button>
              ))}
              <button className="subtle" onClick={close}>
                Choisir plus tard
              </button>
            </>
          )}
        </>
      );
  }
}

export function GameDialog(props: Props) {
  return (
    <Sheet close={props.close} kind={props.overlay.kind}>
      <Content {...props} />
    </Sheet>
  );
}
