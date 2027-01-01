import { memo, type CSSProperties } from "react";
import type { GameSave } from "./gameEngine";
import type { Phase } from "./expansion";
import type { SkyWeather } from "./weather";
import { migrants, passages, migration, climateStatus } from "./climate";
import styles from "./climate.module.css";

// The wing folds at the shoulder. Crown, tail and beak identify each species.
const plumes = [
  ["M12 14L1 11L4 16L2 18L12 17", "M15 10Q15 6 22 6L20 9", "M22 10L30 10L22 12"],
  [
    "M12 14Q6 16 1 11Q1 19 5 18L4 20L13 16",
    "M17 9L12 4L18 6L20 2L22 6L26 5L21 10",
    "M22 10Q29 9 28 14L22 12",
  ],
  ["M13 14Q6 14 1 10L4 16L1 20L12 17", "M15 10L16 7L21 8", "M22 10L27 11L22 13"],
  ["M13 14L3 15L5 20L13 17", "M15 10L15 4L19 7L23 4L23 10", "M22 11Q27 11 24 15L22 13"],
  ["M11 13L1 12L4 15L1 19L13 17", "M14 11Q15 6 21 6L20 9", "M22 10L31 12L22 12"],
  ["M11 14Q6 15 4 22Q9 21 13 16", "M16 10L21 6L22 9", "M22 10L31 11L22 12"],
  ["M12 13L1 9L4 15L1 21L13 17", "M15 10L10 3L17 6L19 1L21 5L24 2L22 10", "M22 10Q28 9 26 15L22 13"],
];
export const Migrant = memo(function Migrant({ bird }: { bird: number }) {
  const [tail, crest, beak] = plumes[bird];
  return (
    <svg
      className={styles.bird}
      data-bird={bird}
      aria-hidden="true"
      viewBox="0 0 32 24"
      color={migrants[bird].tint}
      fill="currentColor"
      stroke="#151b34"
      strokeWidth=".85"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={tail} />
      <path d={crest} />
      <path d={beak} fill="#ffc056" />
      <path d="M7 14Q8 11 14 11C19 3 26 9 22 14Q16 22 7 15Z" />
      <path d="M7 14L15 13Q19 9 22 12L18 15Q12 17 7 14Z" fill="#121d3d" stroke="none" />
      <path d="M11 17Q18 16 22 13Q18 20 11 17" fill="#fff1cd" stroke="none" />
      <circle cx="20" cy="11" r="1.25" fill="#16132b" />
      <circle cx="20.5" cy="10.6" r=".55" fill="white" stroke="none" />
      <g className={styles.up}>
        <path d="M17 14Q16 10 12 6Q10 3 2 1L6 6L3 6Q7 11 10 11L8 12Q11 15 17 14Z" />
        <path d="M3 2Q8 3 11 6L8 5L11 9Z" fill="#fff6d5" stroke="none" />
        <path d="M6 8Q10 10 12 10L16 14Q10 14 6 8Z" fill="#13204a" opacity=".6" stroke="none" />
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
const star = "M0 -4Q0 0 4 0Q0 0 0 4Q0 0 -4 0Q0 0 0 -4";

export const Phenomenon = memo(function Phenomenon({ w }: { w: number }) {
  return (
    <svg
      aria-hidden="true"
      className={styles.omen}
      strokeLinejoin="round"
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
            d="M5 33C30 0 74 0 99 33"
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
            d="M0-6C-11 7 10 7 0-6Z"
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
      strokeLinejoin="round"
      viewBox="0 0 200 30"
      preserveAspectRatio="none"
      style={{ "--glow": passages[w].tint } as CSSProperties}
    >
      {Array.from({ length: 8 }, (_, k) => (
        <g key={k} transform={"translate(" + (20 + 23 * k) + " " + (23 + (k % 2 ? 1 : -1)) + ")"}>
          <ellipse rx="7" ry="1.5" fill="#14273b" opacity=".8" />
          <ellipse rx="6" ry=".88" cy="-.6" opacity=".67" />
          <path d="M0 -2L2-.75L0 .5L-2-.75Z" fill="#fffacc" />
        </g>
      ))}
      <g transform={branch === 1 ? "translate(36 1)" : "translate(150 1)"}>
        <path d="M-2 20V4h4v16h2v2h-8v-2z" fill="#281934" />
        <path d="M0 20V3h1v17z" />
        {branch === 1 ? (
          <path d="M-5 6H4V3L10 8L4 13V11H-5Z" stroke="#211934" strokeWidth="1" />
        ) : (
          <path d="M-5 8L0 2L5 8L0 14Z" stroke="#211934" strokeWidth="1" />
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
