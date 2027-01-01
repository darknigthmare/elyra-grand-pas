import { memo, useId } from "react";
import type { GameSave } from "./gameEngine";
import { feasts } from "./solstice";
import s from "./solstice.module.css";

const halves = [-1, 1];
const turns = Array.from({ length: 8 }, (_, n) => n * 45);

export function FestivalArt({ index, level }: { index: number; level: number }) {
  const id = useId().replace(/:/g, "");
  const [glow, shade] = feasts[index].tones;
  const shine = "url(#" + id + "-spark)";
  const metal = "url(#" + id + "-metal)";
  return (
    <svg viewBox="0 0 360 152" aria-hidden="true" fill="none">
      <defs>
        <radialGradient id={id + "-spark"}>
          <stop stopColor={glow} stopOpacity=".78" />
          <stop offset=".37" stopColor={shade} stopOpacity=".28" />
          <stop offset="1" stopColor={shade} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={id + "-metal"} x1="0%" y1="0%" x2="90%" y2="100%">
          <stop stopColor="#fffde9" />
          <stop offset=".48" stopColor={glow} />
          <stop offset="1" stopColor={shade} />
        </linearGradient>
        <g id={id + "-petal"}>
          <path d="M0 1C-5-3-14-13-7-21Q-4-24 0-19Q4-24 7-21C14-13 5-3 0 1" fill={metal} />
          <path d="M0-15V0L5-11" stroke="#fff4dd" strokeOpacity=".7" />
        </g>
        <g id={id + "-lamp"}>
          <path d="M0-17V-28M-4 17V26M0 17V29M4 17V26" stroke="#ffc65f" strokeWidth="1.5" />
          <circle r="35" fill={shine} />
          <rect
            x="-7"
            y="-19"
            width="14"
            height="38"
            rx="3"
            fill="#593648"
            stroke="#fdd57d"
            strokeWidth="1.5"
          />
          <path d="M-6-15C-20-10-19 10-6 15H6C19 10 20-10 6-15Z" fill={metal} />
          <ellipse rx="7" ry="15" fill="#fff3b1" stroke="#c85a46" />
          <path d="M0-6L3 0L0 6L-3 0Z" fill="#fff" />
        </g>
      </defs>
      {level >= 3 && (
        <>
          {halves.map((sign) => (
            <g key={sign} transform={"translate(180 75) scale(" + sign + " 1)"}>
              <path
                d={index === 0 ? "M22 8Q95 40 170-60L170-15Q120 28 22 17" : "M22 8Q91-47 169-20Q75-26 22 13"}
                fill={shine}
              />
              <path
                d="M18 10Q75-34 134-28Q155-25 168-40"
                stroke={metal}
                strokeOpacity=".8"
                strokeWidth="1.5"
              />
              {[34, 60, 85, 110, 136, 157].map((x, i) => (
                <g key={x} transform={"translate(" + x + " " + (-6 - i * 5) + ")"}>
                  {index === 3 && i % 2 === 1 ? (
                    <use href={"#" + id + "-lamp"} transform="translate(0 13) scale(.5)" />
                  ) : index === 1 ? (
                    <use
                      href={"#" + id + "-petal"}
                      transform={"rotate(" + (i % 2 ? -25 : 95) + ") scale(.68)"}
                    />
                  ) : (
                    <>
                      <circle r={15} fill={shine} />
                      <path d="M-5 0Q0-1 0-9Q1 0 5 0Q0 1 0 9Q-1 0-5 0" fill="#fff9d8" />
                    </>
                  )}
                </g>
              ))}
            </g>
          ))}
        </>
      )}
      <g transform="translate(180 70)">
        <circle r={level ? 68 : 40} fill={shine} />
        {level >= 2 && (
          <>
            <circle r="45" stroke={metal} strokeWidth="1.5" strokeDasharray={index === 2 ? "1 3" : "44 3"} />
            <path d="M-53 0Q-25 82 3 48Q24 29 55 0Q17 35 0 40Q-35 48-53 0" fill={metal} opacity=".7" />
            {index === 3 &&
              halves.map((sign) => (
                <use
                  key={sign}
                  href={"#" + id + "-lamp"}
                  transform={"translate(" + sign * 51 + " 8) scale(.62)"}
                />
              ))}
            {index === 1 &&
              halves.map((sign) => (
                <g key={sign} transform={"scale(" + sign + " 1)"}>
                  <path d="M-6 50Q70 46 90-14Q45 38 1 36" fill={metal} />
                  {[42, 61, 73].map((x, i) => (
                    <use
                      key={x}
                      href={"#" + id + "-petal"}
                      transform={"translate(" + x + " " + (34 - 12 * i) + ") rotate(-8)"}
                    />
                  ))}
                </g>
              ))}
          </>
        )}
        {!level ? (
          <>
            <circle r="33" stroke={metal} strokeDasharray="3 7" />
            <path d="M0-20Q1 0 14 0Q0 1 0 20Q-1 0-14 0Q0-1 0-20" fill={metal} />
          </>
        ) : index === 3 ? (
          <use href={"#" + id + "-lamp"} transform="scale(1.45)" />
        ) : index === 1 ? (
          <>
            {turns.map((a) => (
              <use key={a} href={"#" + id + "-petal"} transform={"rotate(" + a + ") scale(1.48)"} />
            ))}
            <circle r="7" fill="#ffda6c" />
          </>
        ) : index === 2 ? (
          <>
            {turns.map((a) => (
              <path key={a} transform={"rotate(" + a + ")"} d="M0-38L4-22L0-16L-4-22Z" fill={metal} />
            ))}
            <circle r="17" fill={metal} stroke="#fff5bf" strokeWidth="2" />
          </>
        ) : (
          <>
            {turns.map((a) => (
              <path key={a} transform={"rotate(" + a + ")"} d="M0-36L4-14L2-1L-2-1L-4-14Z" fill={metal} />
            ))}
            <path d="M0-15L15 0L0 15L-15 0Z" fill="#6294bf" stroke="#f5ffff" strokeWidth="2" />
            <circle r="6" fill={glow} />
          </>
        )}
      </g>
    </svg>
  );
}

const Ornament = memo(function Ornament({
  index,
  level,
  quiet,
}: {
  index: number;
  level: number;
  quiet: boolean;
}) {
  return (
    <div className={s.sky} data-quiet={quiet} aria-hidden="true">
      <FestivalArt index={index} level={level} />
    </div>
  );
});
export function SolsticeSky({ save, quiet }: { save: GameSave; quiet: boolean }) {
  const { sky, levels } = save.solstice;
  if (sky === null) return null;
  return <Ornament index={sky} level={levels[sky]} quiet={quiet} />;
}
