import { memo, type CSSProperties } from "react";
import type { GameSave } from "./gameEngine";
import type { Phase } from "./expansion";
import type { SkyWeather } from "./weather";
import { migrants, passages, migration, climateStatus } from "./climate";
import styles from "./climate.module.css";

// Flight silhouettes share the chest and two hand-drawn wing frames.
// The crest, beak, tail and plumage identify the seven migrants.
const plumes = [
  ["M3 13h8v4H6v-1H3z", "M14 9V7h3V6h5v3z", "M22 10h7v1h-2v1h-5z"],
  ["M2 14h10v3H8v2H3v-2H2z", "M16 9V6h-3V3h4v2h2V2h3v3h3v2h-4v2z", "M22 10h4v1h2v2h-2v-1h-4z"],
  ["M1 11h3v1h3v1h6v4H7v1H4v1H1v-1h2v-1h1v-2H3v-2H1z", "M15 9V7h5v2z", "M22 10h4v2h-4z"],
  ["M5 13h8v4h-3v2H6v-2H5z", "M15 9V4h2v2h2v1h1V6h2V4h2v5z", "M22 11h3v2h-1v1h-2z"],
  ["M1 13h10v3H7v1H4v1H1v-1h2v-2H1z", "M15 9V7h3V6h3v3z", "M22 10h6v1h2v1h-8z"],
  ["M5 18h2v-3h4v2h-1v2H8v2H5z", "M17 9V7h2V6h3v3z", "M22 10h9v1h-9z"],
  [
    "M1 10h2v2h3v1h5v4H7v1H5v2H2v-2h1v-2H1v-2h2v-1H1z",
    "M13 5h4V3h2v2h2V2h3v3h-1v4h-6V7h-4z",
    "M22 10h4v2h-1v1h-3z",
  ],
];

export const Migrant = memo(function Migrant({ bird }: { bird: number }) {
  const [tail, crest, beak] = plumes[bird];
  return (
    <svg
      className={styles.bird}
      data-bird={bird}
      aria-hidden="true"
      viewBox="0 0 32 24"
      shapeRendering="crispEdges"
      color={migrants[bird].tint}
      fill="currentColor"
    >
      <g stroke="#0a1c33" strokeWidth="1.5" strokeLinejoin="miter" paintOrder="stroke fill">
        <path d={tail} />
        <path d={crest} />
        <path d={beak} fill="#ffb854" />
        <path d="M7 13h6v-2h3V9h2V8h4v1h1v4h-1v2h-2v2h-3v1h-5v-1H9v-1H7Z" />
      </g>
      <path d="M16 10h4v4h-3v1h-4v2H9v-1H7v-2h4v-1h5z" fill="#132349" opacity=".6" />
      <path d="M12 17h3v-1h3v-2h2v-1h2v2h-2v2h-3v1h-5zM17 9h3v1h-3z" fill="#ffefc2" />
      <path d="M19 10h3v3h-3z" fill="#121027" />
      <path d="M20 10h1v1h-1zM9 14h2v1H9z" fill="white" />
      <g className={styles.up}>
        <path
          d="M17 14v-4h-2V8h-2V5h-2V3H9V2H4v3h2v3h2v3h2v2h3v1z"
          stroke="#151b34"
          strokeWidth="1.5"
          paintOrder="stroke fill"
        />
        <path d="M5 2h3v2h2v2h2v2h-2V7H8V5H6V4H5z" fill="#fff6d5" />
        <path d="M7 7h2v2h2v1h2v2h3v2h-3v-1h-3v-2H8V9H7z" fill="#0c2244" opacity=".55" />
      </g>
      <g className={styles.down}>
        <path
          d="M16 12h-4v1h-2v2H8v2H6v2H4v3h6v-2h3v-2h2v-2h2v-3h-1z"
          stroke="#121730"
          strokeWidth="1.5"
          paintOrder="stroke fill"
        />
        <path d="M4 20h4v-2h2v-2h2v2h-1v2H9v1H4z" fill="#fff6d5" />
        <path d="M10 15h2v-2h3v1h-1v1h-2v1h-2z" fill="#0c2244" opacity=".55" />
      </g>
    </svg>
  );
});

const bands = ["#ff887b", "#ffce68", "#ffed9f", "#8bfbbf", "#69dfff", "#d0a6ff"];
const sparks = [
  [13, 34],
  [28, 22],
  [34, 39],
  [41, 7],
  [56, 25],
  [62, 17],
  [72, 36],
  [79, 7],
  [86, 27],
  [95, 16],
];
const star = "M0 -3h1v2h2v1h-2v2H0V0h-2v-1h2z";

export const Phenomenon = memo(function Phenomenon({ w }: { w: number }) {
  return (
    <svg
      aria-hidden="true"
      className={styles.omen}
      shapeRendering="crispEdges"
      viewBox="0 0 104 48"
      fill={passages[w].tint}
    >
      {w === 0 &&
        bands.map((color, i) => (
          <path
            key={color}
            fill="none"
            stroke={color}
            strokeWidth="1.8"
            transform={"translate(0 " + i * 1.6 + ")"}
            d="M5 33h4v-4h5v-5h6v-4h5v-4h6v-4h7v-2h7V8h14v2h7v2h7v4h6v4h5v4h6v5h5v4h4"
          />
        ))}
      {w === 1 &&
        [34, 70].map((x) => (
          <g key={x} transform={"translate(" + x + " 22)"}>
            <circle r="13" opacity=".46" />
            <circle fill="#ffeb87" r="9" />
            <circle r="6" fill="#fffdd5" />
            <path d="M-1 -19h2v5h-2zM-1 14h2v5h-2zM-19 -1h5v2h-5zM14 -1h5v2h-5z" fill="#fff9cd" />
          </g>
        ))}
      {w === 2 &&
        [24, 51, 78].map((x, i) => (
          <path
            key={x}
            transform={"translate(" + x + " " + (i === 1 ? 1 : 6) + ")"}
            d="M4 0h8L2 14h7L-9 37l9-18h-8z"
            stroke="#cffffd"
            strokeWidth="1"
          />
        ))}
      {w === 3 &&
        [25, 41, 57, 73].map((x, i) => (
          <g key={x} transform={"translate(" + x + " " + (i % 2) * 4 + ")"}>
            <path d="M-5 38V12h-2V9H7v3H5v26h2v2H-7v-2z" opacity=".4" />
            <path d="M-2 37V12h2v25zM-5 9V8h10v1z" fill="#f3e5ff" />
          </g>
        ))}
      {w === 4 &&
        [
          [30, 24],
          [66, 38],
          [42, 41],
          [73, 22],
          [18, 39],
        ].map(([x, y]) => (
          <g key={x} transform={"translate(" + x + " " + y + ")"}>
            <path d="M0 -1l26 -20L2 2H-1z" opacity=".8" />
            <path d={star} fill="#faf7ff" />
          </g>
        ))}
      {w === 5 &&
        sparks.map(([x, y]) => (
          <path
            key={x}
            d="M0 -6h1v3h1v2h1v3h-1v1h-4V2h-1v-3h1v-2h1v-3Z"
            stroke="#f6feff"
            strokeWidth="1"
            transform={"translate(" + x + " " + y + ")"}
          />
        ))}
      {w === 6 &&
        Array.from({ length: 36 }, (_, k) => (
          <path
            key={k}
            d="M0 0h2v18H0z"
            fill={k < 10 ? "#9ac9ff" : k < 24 ? "#93ffd8" : "#dfb1ff"}
            transform={"translate(" + (15 + 2 * k) + " " + Math.round(13 + 9 * Math.sin(k * 0.26)) + ")"}
            opacity={0.5 + 0.25 * Math.cos(k * 0.7)}
          />
        ))}
      {sparks.map(([x, y]) => (
        <path key={x} fill="#fffbce" d={star} transform={"translate(" + (103 - x) + " " + (47 - y) + ")"} />
      ))}
    </svg>
  );
});

// Draw under the sky's HUD layer. The same formation is still readable
// without animations in economy mode, on pause or with reduced motion.
export function ClimateSky({
  save,
  phase,
  weather,
  quiet,
}: {
  save: GameSave;
  phase: Phase;
  weather?: SkyWeather;
  quiet: boolean;
}) {
  const { w, visible } = climateStatus(save);
  const a = save.climate.watch;
  const tracking = a?.world === w;
  const bird = tracking ? a.bird : migration(save, phase, weather).bird;
  return (
    <div className={styles.sky} data-quiet={quiet} data-tracking={tracking} aria-hidden="true">
      {visible && <Phenomenon w={w} />}
      <div className={styles.flock}>
        <Migrant bird={bird} />
        <Migrant bird={bird} />
        <Migrant bird={bird} />
      </div>
    </div>
  );
}

// The parent is one of Scenery's existing ground tiles, so stones always
// share the camera and tile wrap of the terrain, including after an import.
const Markers = memo(function Markers({ w, branch }: { w: number; branch: number }) {
  return (
    <svg
      className={styles.markers}
      aria-hidden="true"
      shapeRendering="crispEdges"
      viewBox="0 0 200 30"
      preserveAspectRatio="none"
      style={{ "--glow": passages[w].tint } as CSSProperties}
    >
      {Array.from({ length: 8 }, (_, k) => (
        <g key={k} transform={"translate(" + (20 + 23 * k) + " " + (23 + (k % 2 ? 1 : -1)) + ")"}>
          <path d="M-8 -1h16v1h2v2H7v1H-7V2h-3V0h2z" fill="#11253d" />
          <path d="M-8 -1h16v1h1v1H-9V0h1z" />
          <path d="M-3 -1h5v1h-5z" fill="#fffed8" />
        </g>
      ))}
      <g transform={branch === 1 ? "translate(36 1)" : "translate(150 1)"}>
        <path d="M-2 20V4h4v16h2v2h-8v-2z" fill="#281934" />
        <path d="M0 20V3h1v17z" />
        {branch === 1 ? (
          <path d="M-5 6h9V4h2v2h2v2h2v1H8v2H6v2H4v-2h-9z" stroke="#211934" strokeWidth="1" />
        ) : (
          <path d="M-5 6h2V4h2V2h2v2h2v2h2v4H3v2H1v2h-2v-2h-2v-2h-2z" stroke="#211934" strokeWidth="1" />
        )}
        <path d="M-1 7h2v2h-2z" fill="#fffde1" />
      </g>
    </svg>
  );
});
export function ClimateWay({ save }: { save: GameSave }) {
  const { w, p } = climateStatus(save);
  return p.branch ? <Markers w={w} branch={p.branch} /> : null;
}
