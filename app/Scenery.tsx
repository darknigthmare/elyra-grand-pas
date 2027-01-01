import type { GameSave } from "./gameEngine";
import type { Phase } from "./expansion";
import { TravelerStyle } from "./Adventure";
import { memo, useState, useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import { charts } from "./starCharts";
import { artwork } from "./Art";
import { Atmosphere } from "./Atmosphere";
import type { Universe, UniverseId } from "./gameData";
import { cameraFrame, projectTile, routeCamera, speed, wrap } from "./routeCamera";
import { DressedSprite } from "./DressedSprite";
import { ClimateSky, ClimateWay } from "./ClimateArt";
import { SeaLayers, scrollSea } from "./SeaLayers";
import { PetFollower } from "./HearthArt";
import { SolsticeSky } from "./SolsticeSky";
import { Grove, WildAnimal } from "./WildArt";
import { habitat, sighting } from "./wilds";
import { Mount } from "./WorkshopPanel";
import { isMounted } from "./forge";
import type { SkyWeather } from "./weather";
import {
  WORLD_ROUTE_SEGMENT_COUNT,
  ATLAS_PLANE_ROWS,
  getWorldRouteSegments,
  getWorldLayerAtlasPath,
  VISUAL_PLANES,
  type VisualPlane,
} from "./worldVisualData";

const ground = {
  "vallee-elyra": 81,
  "royaumes-couronne": 85,
  "neo-arcadia": 84,
  "noctis-hollow": 84,
  "helios-9": 78,
  "xibalba-verte": 83,
  aetheria: 79,
};

// Horizontal strips in the 1280px atlases have different heights.
const rowEdges = {
  "vallee-elyra": [0, 321, 640, 959, 1280],
  "noctis-hollow": [0, 427, 779, 1001, 1280],
  "helios-9": [0, 423, 716, 973, 1280],
  "xibalba-verte": [0, 427, 770, 960, 1280],
  aetheria: [0, 334, 666, 933, 1280],
  "neo-arcadia": [0, 335, 655, 913, 1280],
  "royaumes-couronne": [0, 328, 655, 953, 1280],
};

const slots = [0, 1, 2];
const lastSegment = WORLD_ROUTE_SEGMENT_COUNT - 1;

// A shared clock drives every transform. Updating only transform and opacity
// avoids a layout pass and a React render per frame, even on a long route.
function positionScene(root: HTMLDivElement, id: UniverseId, camera: number) {
  const segments = getWorldRouteSegments(id);
  const panorama = root.querySelector<HTMLElement>(".panorama")!;
  // A strip spans 90% of a painting. The next painting fades in over the
  // previous edge. Recycling takes place strictly to the left of the crop.
  const scroll = camera * 0.092;
  for (let slot = 0; slot < 3; slot++) {
    const left = wrap(slot - scroll + 1.12, 3) - 1.12;
    const panel = panorama.children[slot] as HTMLElement;
    panel.style.transform = "translate3d(calc(" + left * 90 + "% - (100% - 100cqw) * .32),0,0)";
    panel.style.zIndex = String(Math.floor(left + 1.12));
  }
  root.dataset.camera = String(camera);
  const act = camera / 5;
  const left = Math.floor(act);
  for (const plane of VISUAL_PLANES) {
    const pool = root.querySelector(".depth-" + plane)!.children;
    for (let i = 0; i < pool.length; i++) {
      const tile = pool[i] as HTMLElement;
      let index: number;
      let variant: number;
      let center: number;
      if (plane === "far") {
        index = left + wrap(i - left, 2);
        variant = wrap(index, 4);
        const distance = index - act;
        center = 0.5 + distance * 5 * speed.far;
        tile.style.opacity = String(Math.max(0, 1 - Math.abs(distance)) * Math.min(1, camera) * 0.78);
      } else {
        const projected = projectTile(plane, i, camera);
        index = projected.index;
        variant = segments[projected.variantIndex].layers[plane].variant;
        center = projected.center;
      }
      if (tile.dataset.segment !== String(index)) {
        tile.dataset.segment = String(index);
        tile.dataset.variant = String(variant);
        tile.style.backgroundPositionX = (variant * 100) / 3 + "%";
      }
      tile.style.transform = "translate3d(calc(" + center * 100 + "cqw - 50%),0,0)";
    }
  }
}

function atlasTile(id: UniverseId, plane: VisualPlane, slot: number, grove: React.ReactNode) {
  const edges = rowEdges[id];
  const row = ATLAS_PLANE_ROWS[plane];
  // Inset the rows so neighboring cells never bleed through on fractional scales.
  const y = edges[row] + 1;
  const height = edges[row + 1] - y - 1;
  return (
    <div
      key={slot}
      className={"prop " + plane}
      style={{
        backgroundImage: artwork(getWorldLayerAtlasPath(id)),
        backgroundSize: "400% " + 128000 / height + "%",
        backgroundPositionY: (y * 100) / (1280 - height) + "%",
      }}
    >
      {plane === "terrain" && grove}
    </div>
  );
}

export const Scenery = memo(function Scenery({
  world,
  progress,
  sequence,
  quiet,
  save,
  phase,
  aura = null,
  twilight = false,
  paused = false,
  weather,
  echo = false,
  eco,
  zoom,
}: {
  world: Universe;
  progress: number;
  sequence: number;
  quiet: boolean;
  save: GameSave;
  phase: Phase;
  aura?: UniverseId | null;
  twilight?: boolean;
  paused?: boolean;
  weather?: SkyWeather;
  echo?: boolean;
  eco: boolean;
  zoom: number;
}) {
  const w = world.order - 1;
  const { tier, luminous } = habitat(save, w);
  const animal = sighting(save, w);
  const sea = save.oreane.active;
  const grove = (
    <>
      {tier > 0 && <Grove w={w} tier={tier} luminous={luminous} />}
      <ClimateWay save={save} />
    </>
  );
  const ref = useRef<HTMLDivElement>(null);
  const [initialSequence] = useState(sequence);
  // The HUD can stop at a fork or a sealed path. The landscape follows every step.
  const goal = sea ? 2800 : world.routeGoal;
  const target = routeCamera(sea ? save.oreane.steps : save.worldProgress[world.id].steps, goal);
  const visual = useRef({ camera: target, lastTarget: target, time: 0 });
  const [rest, settle] = useState(sequence);
  const moving = sequence !== rest;
  const stride = sequence !== initialSequence && !quiet && !eco;
  useLayoutEffect(() => {
    const root = ref.current!;
    const snapshot = visual.current;
    const now = performance.now();
    const count = ((target - snapshot.lastTarget) * goal) / lastSegment;
    const from = snapshot.camera;
    // Large imports and "next event" settle in one paint instead of hurtling
    // through multiple screens. Never play stale movement under a dialog.
    const snap = quiet || paused || count < 0 || count > 30.01 || target === from || !snapshot.time;
    const interval = count >= 2 ? 360 : Math.min(560, Math.max(330, now - snapshot.time));
    snapshot.lastTarget = target;
    snapshot.time = now;
    let request = 0;
    function render(timestamp: number) {
      const camera = snap ? target : cameraFrame(from, target, timestamp - now, interval);
      snapshot.camera = camera;
      if (sea) scrollSea(root, camera);
      else positionScene(root, world.id, camera);
      if (camera !== target) {
        request = eco
          ? window.setTimeout(() => render(performance.now()), 66)
          : requestAnimationFrame(render);
      }
    }
    render(now);
    return () => {
      if (eco) clearTimeout(request);
      else cancelAnimationFrame(request);
    };
  }, [target, world.id, goal, paused, quiet, eco, sea]);
  useEffect(() => {
    if (!stride || paused) return;
    const finish = setTimeout(() => settle(sequence), 420);
    return () => clearTimeout(finish);
  }, [stride, sequence, paused]);
  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={"scenery " + (weather?.ambient ?? world.ambient) + (twilight ? " twilight" : "")}
      data-phase={phase}
      data-world={sea ? "oreane" : world.id}
      data-echo={echo}
      data-climate={weather?.ambient}
      data-paused={paused || quiet || eco}
      data-habitat={tier}
      data-zoom={zoom}
      data-route-segment={Math.min(lastSegment, Math.floor(target)) + 1}
      style={
        {
          "--floor": "calc(76% - var(--lift, 0px))",
          "--lens": zoom,
          "--rise": "calc(" + (ground[world.id] - 76) + "% + var(--lift, 0px))",
          "--walker-x": 39 + progress * 20 + "%",
          "--aura": aura ? charts[aura].color : undefined,
        } as CSSProperties
      }
    >
      {sea ? (
        <SeaLayers story={save.oreane} />
      ) : (
        <>
          <div className="panorama">
            {slots.map((slot) => (
              <div key={slot} className="vista" style={{ backgroundImage: artwork(world.image) }} />
            ))}
          </div>
          {VISUAL_PLANES.map((plane) => (
            <div key={plane} className={"depth-" + plane}>
              {(plane === "far" ? [0, 1] : slots).map((slot) => atlasTile(world.id, plane, slot, grove))}
            </div>
          ))}
          <div className="scene-light" />
          <Atmosphere
            weather={weather?.ambient ?? world.ambient}
            twilight={twilight}
            paused={paused}
            quiet={quiet || eco}
          />
          <ClimateSky save={save} phase={phase} weather={weather} quiet={paused || quiet || eco} />
          {animal >= 0 && <WildAnimal key={animal} w={w} i={animal} />}
        </>
      )}
      <SolsticeSky save={save} quiet={paused || quiet || eco} />
      <div className="vignette" />
      <div className={"traveler" + (aura ? " enchanted" : "")}>
        <TravelerStyle save={save} />
        <div className="shadow" />
        {isMounted(save) ? (
          <Mount save={save} quiet={quiet} moving={moving && stride && !paused} />
        ) : (
          <div className="sprite-wrap">
            <DressedSprite
              wardrobe={save.wardrobe}
              legend={save.legend}
              impulse={moving && stride && !paused}
            />
            {stride && <div key={sequence} className="boot-dust" />}
          </div>
        )}
        <PetFollower save={save} quiet={paused || quiet || eco} />
        <svg className="marker" viewBox="0 0 24 16" aria-hidden="true">
          <path d="M2 2H22L12 14Z" fill="#ffad2a" stroke="#642c23" strokeWidth="2" strokeLinejoin="round" />
          <path d="M4 3H20L12 7Z" fill="#fff4ae" />
        </svg>
      </div>
    </div>
  );
});
