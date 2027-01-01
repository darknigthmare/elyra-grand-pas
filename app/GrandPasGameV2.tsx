"use client";

import { HeroPortrait } from "./DressedSprite";
import { available, companionAdvice, pendingEvents, sightings } from "./wilds";
import { errand } from "./hamlets";
import { TrailButton } from "./FieldGuide";
import { signal, vibrate } from "./haptics";
import { useWidget } from "./WidgetPanel";
import { hearthReady } from "./hearth";
import { scoutReady } from "./scouts";
import { climateAlert } from "./climate";
import { recordTitanSteps } from "./titanClient";
import { stage, visitSea } from "./oreane";
import { approachZoom } from "./routeCamera";
import { echoStage } from "./echo";
import type { SkyWeather } from "./weather";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import {
  BookOpen,
  Castle,
  Camera,
  Sun,
  Orbit,
  Check,
  ChevronRight,
  CloudRain,
  CloudSun,
  Compass,
  Expand,
  Flag,
  Footprints,
  House,
  Map as Atlas,
  MapPin,
  Moon,
  Pause,
  Play,
  Settings,
  Shrink,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { UNIVERSE_BY_ID, UNIVERSES, type Encounter, type Universe, type UniverseId } from "./gameData";
import {
  addStepsToSave,
  claimUniverseQuest,
  completedWorlds,
  createDefaultSave,
  encounterById,
  finishJourney,
  questReward,
  refreshDay,
  resolveEncounter,
  selectUniverse,
  unlockedCount,
  travelerLevel,
  lightConstellation,
  equipAura,
  upgradeRefuge,
  type GameSave,
  type UpgradeKind,
} from "./gameEngine";
import { acceptStepDelta, createStepMotionState, createStepRuntimeState, detectStep } from "./stepMotion";
import { readGame, storeGame } from "./saveGame";
import { setAmbience, playCue, setMix, type SoundMix } from "./soundscape";
import { registerOffline } from "./registerOffline";
import { Crest, Pixel, fmt } from "./Art";
import { Journeys } from "./Journeys";
import { skyAt, phases, type LightMode } from "./expansion";
import { disconnectHealth, useHealth } from "./HealthPanel";
import { pauseOnline, recordExpedition, useOnline } from "./onlineClient";
import { Scenery } from "./Scenery";
import { Journal, Meter, Refuge, Worlds } from "./Book";
import { GameDialog, type Overlay } from "./GameDialog";

const tabs = [
  { id: "voyage", label: "Voyage", Icon: Compass },
  { id: "mondes", label: "Mondes", Icon: Atlas },
  { id: "adventure", label: "Aventures", Icon: Castle },
  { id: "journal", label: "Journal", Icon: BookOpen },
  { id: "refuge", label: "Refuge", Icon: House },
] as const;
type Tab = (typeof tabs)[number]["id"];
type Mode = "motion" | "demo" | "idle";

export function GrandPasGameV2() {
  const [save, setSave] = useState(() => createDefaultSave("1970-01-01"));
  const current = useRef(save);
  const [loaded, setLoaded] = useState(false);
  const [warning, warn] = useState("");
  const [tab, setTab] = useState<Tab>("voyage");
  const [overlay, open] = useState<Overlay | null>(null);
  const [mode, setMode] = useState<Mode>("idle");
  const [playing, play] = useState(false);
  const [fast, setFast] = useState(false);
  const [sound, setSound] = useState(false);
  const [lightMode, setLightMode] = useState<LightMode>("auto");
  const [weather, changeWeather] = useState<SkyWeather>();
  const [hour, setHour] = useState(12);
  const phase = lightMode === "auto" ? skyAt(hour) : lightMode;
  const twilight = phase === "dusk" || phase === "night";
  const [mix, updateMix] = useState<SoundMix>({ music: 0.45, ambience: 0.55, effects: 0.65 });
  const [quiet, setQuiet] = useState(false);
  const [eco, setEco] = useState(false);
  const [zoom, setZoom] = useState(true);
  const [haptics, setHaptics] = useState(false);
  function toggleDisplay(key: "eco" | "zoom" | "haptics") {
    const value = !{ eco, zoom, haptics }[key];
    ({ eco: setEco, zoom: setZoom, haptics: setHaptics })[key](value);
    try {
      window.localStorage.setItem("elyra-" + key, String(value));
    } catch {
      /* session only */
    }
  }
  const [immersive, expand] = useState(false);
  const [sequence, setSequence] = useState(0);
  const [toast, notify] = useState("");
  const runtime = useRef(createStepRuntimeState());
  const walking = playing && (mode === "motion" || (tab === "voyage" && !overlay));

  const world = UNIVERSE_BY_ID[save.activeUniverseId];
  const p = save.worldProgress[world.id];
  const complete = completedWorlds(save);
  const pending = world.encounters.find((e) => save.pendingEncounters.includes(e.id));
  const next = world.encounters.find((e) => e.at > p.steps && !save.resolvedEncounters.includes(e.id));
  const sea = save.oreane.active ? stage(save.oreane) : null;
  const goal = save.activity.goal;
  const route = save.echo.active ? echoStage(save) : null;
  const traveled = sea ? save.oreane.steps : (route?.path.steps ?? p.steps);
  const routeGoal = sea?.goal ?? route?.goal ?? world.routeGoal;
  const destination = sea?.destination ?? route?.story[0] ?? world.landmark;
  const remaining =
    sea?.remaining ?? route?.remaining ?? Math.max(0, (next?.at ?? world.routeGoal) - p.steps);
  const finished = p.steps >= world.routeGoal;
  const lensDistance = sea
    ? save.oreane.solved
      ? Infinity
      : remaining
    : overlay?.kind === "encounter" || overlay?.kind === "field"
      ? 0
      : route
        ? route.path.sealed
          ? Infinity
          : remaining
        : next
          ? remaining
          : Infinity;
  const discoveries =
    hearthReady(save) ||
    scoutReady(save) ||
    climateAlert(save) ||
    save.wilds.regions.some((h, i) => pendingEvents(h) || available(save, i) >= 0 || errand(save, i).ready);
  const questReady = p.dailySteps >= world.questGoal && !p.claimedQuest;

  function commit(value: GameSave, reset = false) {
    if (value === current.current) return;
    if (haptics && !reset) {
      const kind = signal(current.current, value);
      if (kind) vibrate(kind);
    }
    current.current = value;
    setSave(value);
    if (warning && !reset) return;
    try {
      storeGame(window.localStorage, value, reset);
      if (reset) warn("");
    } catch {
      warn("Sauvegarde indisponible. Exportez votre partie dans les réglages.");
    }
  }

  useOnline(save, loaded);
  useWidget(save, loaded);
  const healthNotice = useHealth(save, loaded, (value) => {
    const delta = value.motionStepsTotal - current.current.motionStepsTotal;
    commit(value);
    if (delta > 0) {
      recordExpedition(delta, 0);
      recordTitanSteps(delta, 0);
    }
  });

  const checkDate = useEffectEvent(() => {
    setHour(new Date().getHours());
    if (weather && Date.now() - weather.observed >= 3600000) changeWeather(undefined);
    if (loaded) commit(refreshDay(current.current));
  });

  useEffect(() => {
    registerOffline();
    let live = true;
    queueMicrotask(() => {
      if (!live) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      setQuiet(reduced);
      setHour(new Date().getHours());
      try {
        setHaptics(localStorage.getItem("elyra-haptics") === "true");
        setEco(localStorage.getItem("elyra-eco") === "true");
        setZoom(localStorage.getItem("elyra-zoom") !== "false");
        const sky = localStorage.getItem("elyra-sky");
        if (sky && Object.hasOwn(phases, sky)) setLightMode(sky as LightMode);
        else if (!sky && localStorage.getItem("elyra-twilight") === "true") setLightMode("dusk");
        const levels = JSON.parse(localStorage.getItem("elyra-mix") ?? "null");
        if (
          levels &&
          [levels.music, levels.ambience, levels.effects].every((v) => Number.isFinite(v) && v >= 0 && v <= 1)
        ) {
          updateMix(levels);
          setMix(levels);
        }
      } catch {
        /* Defaults also work when storage is disabled. */
      }
      try {
        const { save: restored, notice } = readGame(window.localStorage);
        current.current = restored;
        setSave(restored);
        notify(notice);
        setQuiet(reduced || window.localStorage.getItem("elyra-quiet") === "true");
      } catch (error) {
        warn(
          error instanceof RangeError
            ? "Sauvegarde plus récente. Partie temporaire."
            : "Stockage indisponible ou illisible. Partie temporaire.",
        );
      }
      setLoaded(true);
    });
    function visibility() {
      if (document.hidden) play(false);
      else checkDate();
    }
    const timer = setInterval(checkDate, 15000);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      live = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", visibility);
      setAmbience(null);
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => notify(""), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape" && !overlay) expand(false);
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [overlay]);

  // A paused simulation can also be played one short stride at a time.
  const manual = mode === "demo" && !playing && tab === "voyage" && !overlay;
  function stride() {
    if (manual) advance(Math.min(10, remaining || Infinity), "demo");
  }
  const keyboardStride = useEffectEvent(stride);
  useEffect(() => {
    if (!manual) return;
    function right(event: KeyboardEvent) {
      if (event.key !== "ArrowRight" || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
        return;
      event.preventDefault();
      if (!event.repeat) keyboardStride();
    }
    window.addEventListener("keydown", right);
    return () => window.removeEventListener("keydown", right);
  }, [manual]);

  function close() {
    open(null);
  }
  function navigate(to: Tab) {
    close();
    notify("");
    expand(false);
    setTab(to);
    window.scrollTo(0, 0);
  }
  function showRoute(w: Universe) {
    if (sea && w.id === world.id) {
      play(false);
      open({ kind: "oreane" });
      return;
    }
    if (save.echo.active && w.id === world.id) {
      play(false);
      open({ kind: "echo" });
      return;
    }
    open({ kind: "route", world: w });
  }
  function meet(e: Encounter) {
    open({ kind: "encounter", encounter: e });
  }
  function showEnding() {
    open({ kind: "ending" });
  }
  function changeLight(mode: LightMode) {
    setLightMode(mode);
    setHour(new Date().getHours());
    playCue("star");
    try {
      localStorage.setItem("elyra-sky", mode);
    } catch {
      /* Session only. */
    }
    close();
  }
  function changeMix(value: SoundMix) {
    setMix(value);
    updateMix(value);
    try {
      localStorage.setItem("elyra-mix", JSON.stringify(value));
    } catch {
      /* Session only. */
    }
  }
  function openStars() {
    play(false);
    open({ kind: "stars" });
  }
  function toggleSound() {
    setAmbience(sound ? null : world.id);
    setSound(!sound);
    if (!sound) playCue("reward");
  }

  function advance(delta: number, source: "motion" | "demo") {
    if (document.hidden) return;
    const result = acceptStepDelta(runtime.current, { source, delta, observedAt: Date.now() });
    if (!result.acceptedDelta) return;
    runtime.current = result.state;
    const prev = refreshDay(current.current);
    const after = addStepsToSave(prev, result.acceptedDelta, source);
    commit(after);
    recordExpedition(
      after.motionStepsTotal - prev.motionStepsTotal,
      after.demoStepsTotal - prev.demoStepsTotal,
    );
    recordTitanSteps(
      after.motionStepsTotal - prev.motionStepsTotal,
      after.demoStepsTotal - prev.demoStepsTotal,
    );
    setSequence(result.state.movementSequence);
    const arrived =
      prev.worldProgress[world.id].steps < world.routeGoal &&
      after.worldProgress[world.id].steps >= world.routeGoal;
    const newFriend = encounterById(
      after.pendingEncounters.find((id) => !prev.pendingEncounters.includes(id)),
    );
    const indexWorld = world.order - 1;
    const visitor = sightings.some(
      (t) => prev.worldProgress[world.id].steps < t && after.worldProgress[world.id].steps >= t,
    );
    const surprise = after.wilds.regions[indexWorld].offered > prev.wilds.regions[indexWorld].offered;
    if (prev.oreane.active && stage(prev.oreane).remaining && !stage(after.oreane).remaining) {
      playCue("unlock");
      if (source === "demo") {
        play(false);
        open({ kind: "oreane" });
      } else notify("Oréane · " + stage(after.oreane).destination);
    } else if (prev.echo.active && echoStage(prev).remaining > 0 && echoStage(after).remaining === 0) {
      playCue("unlock");
      if (source === "demo") {
        play(false);
        open({ kind: "echo" });
      } else notify("Les sept fils · Une décision vous attend.");
    } else if (scoutReady(after) && !scoutReady(prev) && !newFriend && !arrived) {
      notify("Votre éclaireur est de retour · Aventures");
      playCue("star");
    } else if (prev.stepsToday < goal && after.stepsToday >= goal && !newFriend && !arrived) {
      notify("Objectif du jour atteint · " + fmt(goal) + " pas");
      playCue("reward");
    } else if (prev.oreane.active) {
      playCue("step");
    } else if (newFriend) {
      playCue("encounter");
      if (source === "demo") {
        play(false);
        meet(newFriend);
      } else notify("Une rencontre vous attend dans le journal.");
    } else if (arrived) {
      playCue("unlock");
      if (source === "demo") {
        play(false);
        showRoute(world);
      } else notify("Destination atteinte · " + world.landmark);
    } else if (hearthReady(after) && !hearthReady(prev)) {
      notify("Une nouvelle découverte vous attend dans Aventures.");
      playCue("star");
    } else if (climateAlert(after) && !climateAlert(prev)) {
      notify("Une nouvelle piste vous attend dans Migrations.");
      playCue("star");
    } else if (errand(after, indexWorld).ready && !errand(prev, indexWorld).ready) {
      notify("Livraison prête · Retrouvez les habitants au village.");
      playCue("star");
    } else if (unlockedCount(after) > unlockedCount(prev)) {
      playCue("unlock");
      notify("Nouveau monde ouvert · " + UNIVERSES[unlockedCount(after) - 1].name);
    } else if (travelerLevel(after) > travelerLevel(prev)) {
      const index = Math.floor(
        (after.worldProgress[world.id].steps / world.routeGoal) * (world.milestones.length - 1),
      );
      playCue("reward");
      notify(world.milestones[index] + " · Niveau " + travelerLevel(after));
    } else if (visitor || surprise) {
      const friend = companionAdvice(after, indexWorld);
      const message = visitor
        ? "Une nouvelle piste dans le carnet de terrain."
        : "Un imprévu vous attend dans le carnet de terrain.";
      notify(friend ? friend.name + " · " + friend.text : message);
      playCue("star");
    } else playCue("step");
  }

  const tick = useEffectEvent(() => {
    if (walking && mode === "demo") advance(Math.min(fast ? 30 : 3, remaining || Infinity), "demo");
  });
  const motionStep = useEffectEvent(() => {
    if (walking && mode === "motion") advance(1, "motion");
  });
  useEffect(() => {
    if (!walking) return;
    if (mode === "demo") {
      const timer = setInterval(tick, 360);
      return () => clearInterval(timer);
    }
    let detector = createStepMotionState();
    const timeout = setTimeout(() => {
      play(false);
      setMode("idle");
      open({ kind: "sensor" });
    }, 4500);
    let connected = false;
    function onMotion(event: DeviceMotionEvent) {
      const a = event.accelerationIncludingGravity;
      if (!a || a.x == null || a.y == null || a.z == null || !Math.hypot(a.x, a.y, a.z)) return;
      if (!connected) {
        connected = true;
        clearTimeout(timeout);
        notify("Capteur actif · Gardez le jeu ouvert en marchant.");
      }
      const result = detectStep(detector, { x: a.x, y: a.y, z: a.z, observedAt: Date.now() });
      detector = result.state;
      if (result.accepted) motionStep();
    }
    window.addEventListener("devicemotion", onMotion);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("devicemotion", onMotion);
    };
  }, [mode, walking]);

  async function startMotion() {
    const sensor = window.DeviceMotionEvent as
      | (typeof DeviceMotionEvent & { requestPermission?: () => Promise<PermissionState> })
      | undefined;
    try {
      if (sensor && (!sensor.requestPermission || (await sensor.requestPermission()) === "granted")) {
        setMode("motion");
        play(true);
        close();
        notify("Recherche du capteur… Gardez le jeu ouvert.");
        return;
      }
    } catch {
      /* Offer the explicit simulation when permission is denied. */
    }
    open({ kind: "sensor" });
  }
  function demo() {
    close();
    setMode("demo");
    play(true);
    advance(1, "demo");
  }
  function exitMode() {
    play(false);
    setMode("idle");
    setFast(false);
  }
  function choose(id: UniverseId) {
    if (world.id !== id || current.current.oreane.active) {
      const value = selectUniverse(visitSea(current.current, false), id);
      if (value.activeUniverseId !== id) return;
      play(false);
      commit(value);
      setSequence(0);
      if (sound) setAmbience(id);
    }
    navigate("voyage");
    if (!sea && !current.current.echo.active && !current.current.movies.includes(id) && !quiet && !eco) {
      play(false);
      commit({ ...current.current, movies: [...current.current.movies, id] });
      open({ kind: "film", world: UNIVERSE_BY_ID[id] });
    } else if (world.id !== id) notify(UNIVERSE_BY_ID[id].chapter);
  }
  function claim() {
    const now = refreshDay(current.current);
    const nextSave = claimUniverseQuest(now);
    commit(nextSave);
    if (nextSave !== now) {
      playCue("reward");
      const prize = questReward(now);
      notify(
        "Quête accomplie · +" +
          prize.leaves +
          " feuilles" +
          (prize.sparks ? " · +" + prize.sparks + " étincelles" : ""),
      );
      close();
    }
  }
  function improve(kind: UpgradeKind) {
    const value = upgradeRefuge(current.current, kind);
    if (value === current.current) return;
    commit(value);
    playCue("reward");
    notify(
      kind === "refuge"
        ? "Le Nid s’agrandit · +3 feuilles par quête"
        : "Observatoire amélioré · +1 étincelle par quête",
    );
  }
  function replaceSave(value: GameSave, fromCloud = false) {
    if (!fromCloud) pauseOnline();
    disconnectHealth();
    exitMode();
    navigate("voyage");
    setSequence(0);
    runtime.current = createStepRuntimeState();
    if (sound) setAmbience(value.activeUniverseId);
    commit(value, true);
    notify(value.totalSteps ? "Partie restaurée" : "Une nouvelle aventure commence.");
  }
  const goalReached = complete.includes(world);
  const allDone = complete.length === UNIVERSES.length;
  const level = travelerLevel(save);
  const modeName = mode === "demo" ? "Découverte · pas simulés" : "Capteur · pas détectés";
  return (
    <main
      className={
        "shell" +
        (tab === "voyage" ? " on-road" : "") +
        (quiet ? " quiet" : "") +
        (eco ? " eco" : "") +
        (immersive ? " immersive" : "")
      }
      aria-busy={!loaded}
    >
      <header className="top">
        <button
          className="brand"
          onClick={() => open({ kind: "help" })}
          title="Sept mondes. Un seul voyage."
          aria-label="Élyra · Comment jouer"
        >
          <Crest />
          Élyra
        </button>
        <nav aria-label="Navigation principale">
          {tabs.map(({ id, label, Icon }) => (
            <button
              key={id}
              aria-label={label}
              onClick={() => navigate(id)}
              aria-current={tab === id ? "page" : undefined}
            >
              <Icon />
              {label}
              {((id === "journal" && (save.pendingEncounters.length > 0 || questReady)) ||
                (id === "adventure" &&
                  (discoveries ||
                    (save.season.steps === 1500 && !save.season.awards.includes(save.season.period)))) ||
                (id === "refuge" && allDone && !save.ending)) && (
                <i className="notice" aria-label="Nouveauté" />
              )}
            </button>
          ))}
        </nav>
        <div className="purse">
          <button title="Ressources du refuge" onClick={() => navigate("refuge")}>
            <span>
              <Pixel name="leaf" />
              {fmt(save.leaves)}
              <span className="sr"> feuilles</span>
            </span>
            <span>
              <Pixel name="crystal" />
              {fmt(save.sparks)}
              <span className="sr"> étincelles</span>
            </span>
          </button>
          <button
            className="round sound-toggle"
            aria-label={sound ? "Couper le son" : "Activer le son"}
            aria-pressed={sound}
            onClick={toggleSound}
          >
            {sound ? <Volume2 /> : <VolumeX />}
          </button>
          <button className="round" aria-label="Réglages" onClick={() => open({ kind: "settings" })}>
            <Settings />
          </button>
        </div>
      </header>
      {warning && (
        <div role="alert" className="warning">
          {warning}
        </div>
      )}
      {tab === "voyage" && (
        <div className="voyage">
          <section className="world" aria-label={sea ? "Oréane" : world.name}>
            <Scenery
              world={world}
              key={sea ? "oreane" : world.id + ":" + Boolean(route)}
              progress={Math.min(1, traveled / routeGoal)}
              weather={weather}
              eco={eco}
              zoom={approachZoom(lensDistance, zoom && !quiet && !eco)}
              echo={!!route}
              sequence={sequence}
              quiet={quiet}
              aura={save.aura}
              twilight={twilight}
              paused={!!overlay}
              save={save}
              phase={phase}
            />
            {manual && (
              <button
                type="button"
                className="stride-area"
                aria-label="Simuler dix pas"
                aria-keyshortcuts="ArrowRight"
                title="Simuler dix pas (→)"
                onClick={stride}
              />
            )}
            <div className="location" key={"location-" + world.id}>
              <div className="eyebrow">
                <i />{" "}
                {sea
                  ? "Monde VIII"
                  : route
                    ? "Les sept fils · " + world.order
                    : "Chapitre " + world.chapter.split(" ")[0]}{" "}
                <i />
              </div>
              <h1>{sea ? "Oréane" : world.name}</h1>
              <button onClick={() => showRoute(world)}>
                <MapPin size={20} />
                {sea ? "La mer suspendue" : route ? destination : world.routeName}
                <ChevronRight size={17} />
              </button>
            </div>
            {sea ? (
              <button className="daily" onClick={() => showRoute(world)}>
                <Pixel name="scroll" size={40} />
                <span className="daily-copy">
                  <small>Le phare des marées</small>
                  <strong>{destination}</strong>
                  <span>{save.oreane.solved ? "Phare rallumé" : sea.index + " / 3 passages"}</span>
                </span>
                <ChevronRight size={19} />
              </button>
            ) : (
              <button
                className={"daily" + (questReady ? " available" : "")}
                onClick={() => open({ kind: "quest" })}
              >
                <Pixel name="scroll" size={40} />
                <span className="daily-copy">
                  <small>
                    {p.claimedQuest ? "Quête accomplie" : questReady ? "Récompense prête" : "Quête du jour"}
                  </small>
                  <strong>{world.questTitle}</strong>
                  <span className="daily-track">
                    <span>
                      <span style={{ width: Math.min(100, (p.dailySteps / world.questGoal) * 100) + "%" }} />
                    </span>
                    {p.claimedQuest ? (
                      <Check size={18} />
                    ) : (
                      fmt(Math.min(p.dailySteps, world.questGoal)) + " / " + fmt(world.questGoal)
                    )}
                  </span>
                </span>
                <ChevronRight size={19} />
              </button>
            )}
            {!sea && (
              <button type="button" className="star-link" onClick={openStars} aria-label="Constellations">
                <Orbit />
                <span>Constellations</span>
                <b>{save.constellations.length}/7</b>
                <ChevronRight size={16} />
              </button>
            )}
            <div className="horizon">
              {sea ? (
                <button className="climate" onClick={() => showRoute(world)}>
                  <Moon /> Marées <ChevronRight size={16} />
                </button>
              ) : (
                <button
                  className={climateAlert(save) ? "climate track-ready" : "climate"}
                  onClick={() => open({ kind: "sky" })}
                  aria-label="Éclairage et heure"
                  title="Éclairage et heure"
                >
                  {twilight ? (
                    <Moon />
                  ) : world.ambient === "leaves" || world.ambient === "runes" ? (
                    <Pixel name="sun" size={23} />
                  ) : world.ambient === "rain" ? (
                    <CloudRain />
                  ) : world.ambient === "stars" || world.ambient === "fog" ? (
                    <Moon />
                  ) : (
                    <CloudSun />
                  )}
                  {weather?.name ?? (phase === "day" ? world.weather : phases[phase])}
                  <i />
                  {weather?.temperature ?? world.temperature}
                  <span>{twilight ? <Sun /> : <Moon />}</span>
                </button>
              )}
              <div className="scene-tools">
                {!sea && (
                  <TrailButton
                    save={save}
                    onField={() => {
                      play(false);
                      open({ kind: "field" });
                    }}
                  />
                )}
                <button
                  className="round"
                  aria-label="Créer une carte postale"
                  title="Créer une carte postale"
                  onClick={() => open({ kind: "photo" })}
                >
                  <Camera />
                </button>
                <button
                  className="round"
                  aria-label={immersive ? "Quitter la vue immersive" : "Vue immersive"}
                  aria-pressed={immersive}
                  onClick={() => expand(!immersive)}
                >
                  {immersive ? <Shrink /> : <Expand />}
                </button>
              </div>
            </div>
            {(sea ? !remaining : route ? !remaining : pending || finished) && (
              <button
                className="beacon"
                onClick={() =>
                  sea || route
                    ? showRoute(world)
                    : pending
                      ? meet(pending)
                      : allDone
                        ? showEnding()
                        : showRoute(world)
                }
              >
                <Sparkles size={18} />
                <span>
                  {sea
                    ? save.oreane.solved
                      ? "Phare rallumé"
                      : destination
                    : route
                      ? "Les sept fils"
                      : pending
                        ? "Rencontre"
                        : allDone
                          ? "Porte de l’Aube"
                          : "Étape terminée"}
                </span>
                <ChevronRight size={16} />
              </button>
            )}
            {immersive && mode !== "idle" && (
              <button className="live" onClick={() => play(!playing)}>
                {playing ? <Pause /> : <Play />}
                {modeName} · {fmt(sea ? traveled : p.steps)}
              </button>
            )}
          </section>
          <section className="dashboard" aria-label="Marche">
            <button className="steps" onClick={() => open({ kind: "stats" })}>
              <span
                className="medal"
                style={
                  {
                    "--ring": Math.min(360, (save.stepsToday / goal) * 360) + "deg",
                  } as React.CSSProperties
                }
              >
                <HeroPortrait wardrobe={save.wardrobe} />
                <span className="level">Niv. {level}</span>
              </span>
              <span className="counter">
                <span className="dash-label">
                  <Footprints size={18} />
                  Pas du jour
                </span>
                <span className="amount">
                  <b>{fmt(save.stepsToday)}</b>
                  {save.stepsToday >= goal ? (
                    <Check size={18} aria-label="Objectif atteint" />
                  ) : (
                    <span> / {fmt(goal)}</span>
                  )}
                </span>
                <span className="step-help">
                  {save.demoStepsToday
                    ? fmt(save.demoStepsToday) + " simulés"
                    : save.stepsToday > save.motionStepsToday
                      ? "Historique inclus"
                      : save.stepsToday >= goal
                        ? "Objectif atteint"
                        : "Objectif quotidien"}
                </span>
              </span>
            </button>
            <div className="road">
              <button className="road-label between" onClick={() => showRoute(world)}>
                <span className="dash-label">
                  <Flag size={17} />
                  {destination}
                </span>
                <span>
                  <b>{fmt(Math.min(traveled, routeGoal))}</b> / {fmt(routeGoal)} pas
                </span>
              </button>
              <div className="milestones">
                <Meter
                  value={traveled}
                  max={routeGoal}
                  label={sea || route ? destination : world.routeName}
                />
                {(sea ? sea.milestones.map((n) => fmt(n) + " pas") : world.milestones).map((name, n) => (
                  <i
                    key={name}
                    title={name}
                    style={
                      sea
                        ? {
                            position: "relative",
                            left:
                              100 * (sea.milestones[n] / routeGoal - n / (sea.milestones.length - 1)) + "%",
                          }
                        : undefined
                    }
                    className={
                      traveled >= (sea?.milestones[n] ?? (routeGoal * n) / (world.milestones.length - 1))
                        ? "reached"
                        : ""
                    }
                  />
                ))}
              </div>
              <button
                className="destination"
                onClick={() =>
                  sea || route
                    ? showRoute(world)
                    : pending
                      ? meet(pending)
                      : allDone
                        ? showEnding()
                        : goalReached
                          ? navigate("mondes")
                          : showRoute(world)
                }
              >
                <Sparkles size={16} />
                {sea
                  ? save.oreane.solved
                    ? "Revoir le dénouement"
                    : remaining
                      ? "Escale dans " + fmt(remaining) + " pas"
                      : "Explorer l’escale"
                  : route
                    ? route.path.sealed
                      ? "Choisir un autre fil"
                      : remaining
                        ? (route.path.choice ? "Fil dans " : "Choix dans ") + fmt(remaining) + " pas"
                        : route.path.choice
                          ? "Nouer le fil"
                          : "Choisir le chemin"
                    : pending
                      ? "Lire la rencontre"
                      : allDone
                        ? "La Porte de l’Aube"
                        : goalReached
                          ? "Explorer un autre monde"
                          : (next ? "Rencontre dans " : "Arrivée dans ") + fmt(remaining) + " pas"}
                <ChevronRight size={15} />
              </button>
            </div>
            <div className="controls">
              {mode === "idle" ? (
                <>
                  <button disabled={!loaded} className="gold start" onClick={startMotion}>
                    <Pixel name="boot" size={31} />
                    Commencer à marcher
                  </button>
                  <button disabled={!loaded} className="discovery" onClick={demo}>
                    <Play size={16} fill="currentColor" /> Mode découverte
                  </button>
                </>
              ) : (
                <>
                  <div className="between live-label">
                    {manual ? "Toucher le décor · +10 pas" : modeName}
                    <button aria-label="Quitter le mode" onClick={exitMode}>
                      <X size={17} />
                    </button>
                  </div>
                  <div className="transport">
                    <button className="gold" onClick={() => play(!playing)}>
                      {playing ? <Pause /> : <Play />}
                      {playing ? "Pause" : "Reprendre"}
                    </button>
                    {mode === "demo" && (
                      <>
                        <button
                          aria-label="Vitesse de simulation"
                          aria-pressed={fast}
                          onClick={() => setFast(!fast)}
                        >
                          {fast ? "×10" : "×1"}
                        </button>
                        <button
                          aria-label="Simuler jusqu’à la prochaine étape"
                          title="Simuler jusqu’à la prochaine étape"
                          onClick={() =>
                            (sea || route) && !remaining
                              ? showRoute(world)
                              : advance(remaining || Math.max(100, world.questGoal - p.dailySteps), "demo")
                          }
                        >
                          <SkipForward />
                        </button>
                      </>
                    )}
                  </div>
                </>
              )}
            </div>
          </section>
        </div>
      )}
      {tab === "adventure" && (
        <Journeys
          quiet={quiet || eco || !!overlay}
          save={save}
          open={(o) => {
            play(false);
            open(o);
          }}
        />
      )}
      {tab === "mondes" && (
        <Worlds
          save={save}
          choose={choose}
          deep={(kind) => {
            play(false);
            open({ kind });
          }}
          sea={() => {
            play(false);
            open({ kind: "oreane" });
          }}
        />
      )}
      {tab === "journal" && (
        <Journal save={save} claim={claim} openEncounter={meet} showRoute={showRoute} ending={showEnding} />
      )}
      {tab === "refuge" && (
        <Refuge
          openStars={openStars}
          openBuilder={() => {
            play(false);
            open({ kind: "village" });
          }}
          save={save}
          quiet={quiet || eco}
          improve={improve}
          ending={showEnding}
          showRoute={showRoute}
        />
      )}
      {overlay && (
        <GameDialog
          key={overlay.kind}
          {...{
            overlay,
            save,
            open: (page: Overlay) => {
              if (
                [
                  "ocean",
                  "vault",
                  "abyss",
                  "pets",
                  "garden",
                  "trades",
                  "bonds",
                  "festival",
                  "legends",
                  "climate",
                  "scouts",
                  "titans",
                  "oreane",
                  "boss",
                  "cloud",
                  "health",
                  "echo",
                  "field",
                  "wardrobe",
                  "hamlets",
                  "global",
                ].includes(page.kind)
              )
                play(false);
              open(page);
            },
            close,
            choose,
            claim,
            meet,
            showEnding,
            demo,
            replaceSave,
            sound,
            quiet,
            toggleSound,
            eco,
            zoom,
            toggleDisplay,
            haptics,
            returnToRoad: () => {
              play(false);
              setSequence(0);
              navigate("voyage");
            },
            twilight,
            lightMode,
            changeLight,
            weather,
            changeWeather,
            commit,
            mix,
            changeMix,
          }}
          light={(id, path) => commit(lightConstellation(current.current, id, path))}
          equip={(id) => commit(equipAura(current.current, id))}
          toggleQuiet={() => {
            setQuiet(!quiet);
            try {
              window.localStorage.setItem("elyra-quiet", String(!quiet));
            } catch {
              /* Session-only preference. */
            }
          }}
          answer={(e, choice) => {
            const before = current.current;
            const value = resolveEncounter(before, e.id, choice);
            if (value === before) return;
            commit(value);
            playCue("reward");
            open({
              kind: "outcome",
              encounter: e,
              choice,
              completed: completedWorlds(value).length > completedWorlds(before).length,
            });
          }}
          finish={(ending) => {
            commit(finishJourney(current.current, ending));
            playCue("finish");
          }}
        />
      )}
      {healthNotice && !toast && !overlay && (
        <div className="toast" role="status">
          {healthNotice}
        </div>
      )}
      {toast && !overlay && (
        <div className="toast" role="status">
          {toast}
        </div>
      )}
    </main>
  );
}
