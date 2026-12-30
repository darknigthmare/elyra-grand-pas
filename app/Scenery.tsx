import type { GameSave } from "./gameEngine";
import type { Phase } from "./expansion";
import { TravelerStyle } from "./Adventure";
import { memo, useState, type CSSProperties } from "react";
import { charts } from "./starCharts";
import { artwork } from "./Art";
import { Atmosphere } from "./Atmosphere";
import type { Universe, UniverseId } from "./gameData";
import {
  getLocalParallaxPx,
  getRouteRenderSegments,
  getRouteSceneState,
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

export const Scenery = memo(function Scenery({
  world,
  steps,
  sequence,
  quiet,
  save,
  phase,
  aura = null,
  twilight = false,
  paused = false,
}: {
  world: Universe;
  steps: number;
  sequence: number;
  quiet: boolean;
  save: GameSave;
  phase: Phase;
  aura?: UniverseId | null;
  twilight?: boolean;
  paused?: boolean;
}) {
  const [initialSequence] = useState(sequence);
  const scene = getRouteSceneState(world.id, steps, world.routeGoal);
  const { cameraSegments: camera, routeProgress: progress } = scene;
  const atlas = getWorldLayerAtlasPath(world.id);
  const segments = getRouteRenderSegments(world.id, scene);
  const stride = sequence > 0 && sequence !== initialSequence && !quiet;
  // Alternate a passing pose and a planted pose for each accepted input,
  // even when a batch of simulated steps is a multiple of the sprite count.
  const frame = stride && sequence % 2 ? 2 : 0;

  // The panorama connects the vignettes. Each nearby prop enters from the right,
  // crosses once and leaves before its segment falls out of the render window.
  function layers(plane: VisualPlane) {
    return segments.map((segment) => {
      const layer = segment.layers[plane];
      const edges = rowEdges[world.id];
      // Leave one pixel inside each edge to avoid texture bleeding at fractional scales.
      const offset = edges[layer.atlasRow] + 1;
      const height = edges[layer.atlasRow + 1] - offset - 1;
      const distance = segment.index - camera;
      const dx = getLocalParallaxPx(plane, camera, segment.index);
      const x = {
        far: 50 + distance * 6,
        mid: 109 + distance * 105,
        terrain: 48 + distance * 100,
        near: 1 + distance * 108,
      }[plane];
      const opacity = plane === "far" ? Math.max(0, 1 - Math.abs(distance)) * Math.min(1, camera) * 0.76 : 1;
      return (
        <div
          key={segment.id}
          className={"prop " + plane}
          data-segment={segment.index}
          data-variant={layer.variant}
          style={{
            left: x + "%",
            transform: "translateX(calc(-50% + " + dx + "px))",
            opacity,
            backgroundImage: artwork(atlas),
            backgroundSize: "400% " + (1280 * 100) / height + "%",
            backgroundPosition: layer.atlasXPercent + "% " + (offset * 100) / (1280 - height) + "%",
          }}
        />
      );
    });
  }

  return (
    <div
      aria-hidden="true"
      className={"scenery " + world.ambient + (twilight ? " twilight" : "")}
      data-phase={phase}
      data-paused={paused || quiet}
      data-route-segment={scene.segmentIndex + 1}
      style={
        {
          "--floor": "76%",
          "--rise": ground[world.id] - 76 + "%",
          "--walker-x": 39 + progress * 20 + "%",
          "--walker-frame": (frame * 100) / 3 + "%",
          "--walker-swing": (((frame + 3) % 4) * 100) / 3 + "%",
          "--aura": aura ? charts[aura].color : undefined,
        } as CSSProperties
      }
    >
      <div
        className="panorama"
        style={{ backgroundImage: artwork(world.image), backgroundPosition: 30 + 40 * progress + "% 50%" }}
      />
      {VISUAL_PLANES.map((plane) => (
        <div key={plane} className={"depth-" + plane}>
          {layers(plane)}
        </div>
      ))}
      <div className="scene-light" />
      <Atmosphere weather={world.ambient} twilight={twilight} paused={paused} quiet={quiet} />
      <div className="vignette" />
      <div className={"traveler" + (aura ? " enchanted" : "")}>
        <TravelerStyle save={save} />
        <div className="shadow" />
        <div className="sprite-wrap" key={sequence}>
          <div className={"sprite" + (stride ? " impulse" : "")} />
          {stride && <div className="boot-dust" />}
        </div>
        <svg className="marker" viewBox="0 0 24 16" shapeRendering="crispEdges">
          <path d="M1 1h22v5h-3v3h-3v3h-3v3h-4v-3H7V9H4V6H1Z" fill="#67391d" />
          <path d="M2 1h20v3h-3v3h-3v3h-3v3h-2v-3H8V7H5V4H2Z" fill="#ffb629" />
          <path d="M2 1h20v2H2zM5 3h14v2H5z" fill="#fff4ab" />
        </svg>
      </div>
    </div>
  );
});
