import { memo, useId, type CSSProperties } from "react";
import { life, type Shape } from "./wilds";
import styles from "./wilds.module.css";

// Habitat tiles retain the palette of their panoramas.
const colors = [
  ["#397966", "#ff9c65", "#c37bfd"],
  ["#ffbd50", "#ee8062", "#8cc8ee"],
  ["#a781ff", "#fa75ce", "#5ceaff"],
  ["#c894f5", "#97d9db", "#da92b7"],
  ["#f0a471", "#9fbcff", "#f9d174"],
  ["#8bdf7b", "#74ebe2", "#ee8970"],
  ["#8fbaff", "#e6a3fe", "#ffc982"],
];

const ink = "#1e1932",
  ivory = "#fff2cd";
function Animal({ shape }: { shape: Shape }) {
  const eye = (x: number, y: number, size = 3.7) => (
    <g stroke="none">
      <circle cx={x} cy={y} r={size} fill={ink} />
      <circle cx={x + 1} cy={y - 1} r={size * 0.39} fill="#fff" />
    </g>
  );
  switch (shape) {
    case "moth":
      return (
        <>
          {[1, -1].map((side) => (
            <g key={side} transform={side === 1 ? "" : "translate(96) scale(-1 1)"}>
              <path d="M47 48Q26 6 6 13Q-1 35 19 48Q4 76 25 75L21 82Q44 77 48 52Z" />
              <path
                d="M43 47Q19 22 11 22Q14 44 43 47M44 54Q26 48 21 64Q31 75 44 54"
                fill={ivory}
                stroke="none"
              />
              <path d="M46 41Q43 27 35 25M19 48L42 50" fill="none" />
              <circle cx="27" cy="61" r="4" fill="currentColor" />
              <circle cx="16" cy="30" r="2" fill={ink} />
            </g>
          ))}
          <path d="M48 33Q59 38 48 70Q37 38 48 33" fill="#604363" />
        </>
      );
    case "ray":
      return (
        <>
          <path d="M49 51Q41 75 12 70Q35 80 54 61L49 81Q59 78 63 55Z" fill={ivory} />
          <path d="M50 33C30 31 16 24 3 12Q8 50 43 61Q48 68 61 56Q85 51 93 13Q69 33 50 33Z" />
          <path d="M14 31Q35 47 50 39Q65 45 84 30Q64 56 50 52Q35 57 14 31" fill={ivory} stroke="none" />
          <path d="M37 39Q32 37 31 27L48 35L65 27Q68 35 60 41Q51 56 37 39Z" />
          {eye(41, 39)}
          {eye(57, 39)}
        </>
      );
    case "owl":
      return (
        <>
          <path d="M33 76L26 84H43L47 76L53 84H67L60 74" fill="#fab463" />
          <path d="M48 16Q57 17 64 19L80 8L77 34Q90 62 70 77Q46 88 23 75Q8 63 19 34L14 8L32 20Z" />
          <path d="M26 50Q47 67 70 50Q68 80 47 77Q27 76 26 50" fill={ivory} stroke="none" />
          {[31, 63].map((x) => (
            <g key={x}>
              <circle cx={x} cy="38" r="16" fill={ivory} />
              {eye(x, 38, 9)}
              <circle cx={x - 3} cy="42" r="1" fill="#fff" stroke="none" />
            </g>
          ))}
          <path d="M42 48L47 43L53 48L47 55Z" fill="#ffb745" />
          <path d="M38 61L46 66L55 61M43 70L47 72L51 70" fill="none" stroke="currentColor" />
        </>
      );
    case "hare":
      return (
        <>
          <circle cx="14" cy="62" r="10" fill={ivory} />
          <path d="M58 44C34 28 24 0 42 5Q54 9 62 32Q53 5 68 2Q80 0 72 35Q95 53 73 59L65 63L66 74Q81 78 72 83H23Q7 76 20 53Q35 35 55 49Z" />
          <path d="M54 68Q60 51 67 54L78 53Q78 60 63 61L65 75L58 75Z" fill={ivory} stroke="none" />
          <path d="M46 22L57 34L42 11ZM67 31L65 13L69 9Z" fill="#fa9a91" stroke="none" />
          <path d="M25 67Q26 50 40 56Q57 64 44 76L50 81H32" />
          <path d="M79 49L84 50L80 53" fill={ink} />
          {eye(68, 45, 4.4)}
        </>
      );
    case "drake":
      return (
        <>
          <path d="M19 31L37 39L42 30L48 38L58 19L65 30L81 14L78 34Q92 37 92 48Q86 57 66 54Q83 77 63 80L64 84H48L43 78C16 81 0 69 5 47Q15 65 30 55Z" />
          <path d="M51 53C51 32 29 11 5 13Q17 18 12 40Q26 39 28 50L39 49L44 59Z" />
          <path d="M13 18Q38 28 44 45L33 38L28 42L24 30L18 33Z" fill={ivory} stroke="none" />
          <path d="M58 56L66 54Q77 75 65 77L58 73Z" fill={ivory} stroke="none" />
          <path d="M33 68L29 81H42" />
          <path d="M82 49Q86 51 89 48" fill="none" />
          {eye(73, 40, 5)}
        </>
      );
    case "fox":
    case "cat":
      return (
        <>
          {shape === "fox" ? (
            <>
              <path d="M45 73C8 88 1 43 6 19C13 37 36 22 34 56Z" />
              <path d="M7 25Q13 35 26 37L15 43L24 50L7 46Z" stroke="none" fill={ivory} />
            </>
          ) : (
            <path d="M40 77C7 80 5 41 13 32Q23 19 26 31C8 43 24 69 40 66Z" />
          )}
          <path d="M28 66Q32 46 55 48L46 39L45 11L63 26L73 25L84 11L85 33L93 44L78 53L64 57L73 75Q85 80 77 84H33Q23 81 28 66Z" />
          <path d="M47 38Q64 44 77 39L91 44L77 51L66 55L66 62L60 70L52 51Z" fill={ivory} stroke="none" />
          <path d="M50 22L60 29L52 31Z" stroke="none" fill="#77334b" />
          <path d="M88 43H93L89 47Z" fill={ink} />
          <path d="M32 68Q36 55 46 62Q54 68 48 78L54 83H38" />
          {eye(69, 37, 4)}
          {shape === "cat" && <path d="M59 44L46 42M59 47L44 49" strokeWidth="1.6" />}
        </>
      );
  }
}
export const Beast = memo(function Beast({ w, i }: { w: number; i: number }) {
  const shape = life[w].animals[i][2],
    color = colors[w][i];
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "") + "wild";
  return (
    <svg
      className={styles.beast}
      data-species={shape}
      aria-hidden="true"
      viewBox="0 0 96 88"
      color={color}
      fill={"url(#" + uid + ")"}
      stroke={ink}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id={uid} x2=".28" y2="1">
          <stop stopColor={ivory} />
          <stop offset=".44" stopColor={color} />
          <stop offset="1" stopColor={"color-mix(in srgb, " + color + " 48%, #24233a)"} />
        </linearGradient>
      </defs>
      <Animal shape={shape} />
    </svg>
  );
});

const Bud = memo(function Bud({ w }: { w: number }) {
  const stem = (
    <>
      <path d="M25 55Q17 40 25 22" stroke="#356257" strokeWidth="4" fill="none" />
      <path d="M24 50Q8 51 3 35Q20 33 24 50M23 43Q29 28 45 32Q39 46 23 43" fill="#5bc988" />
      <path d="M11 40L23 49M36 36L24 42" strokeWidth="1.5" stroke="#cded9d" />
    </>
  );
  switch (w) {
    case 0:
    case 5:
      return (
        <>
          {stem}
          <g transform="translate(24 20)">
            {[0, 72, 144, 216, 288].map((a) => (
              <path
                key={a}
                transform={"rotate(" + a + ")"}
                d={w === 0 ? "M0 2Q-13-14 0-19Q13-14 0 2Z" : "M0 2C-17-10 -6-23 -1-15Q4-20 8-11Q11-4 0 2Z"}
              />
            ))}
            <circle r="6" fill={ivory} />
            <circle r="3" stroke="none" fill="#ffa948" />
          </g>
        </>
      );
    case 1:
      return (
        <>
          <path d="M21 54L23 29H28L30 54" fill="#a3644e" />
          <path d="M9 35Q-5 25 10 16Q17-6 33 9Q47 11 43 23Q53 37 33 36Q21 39 9 35Z" />
          <path d="M9 22Q20 9 28 12Q18 7 9 22Z" fill={ivory} stroke="none" />
          {[14, 22, 34].map((x, i) => (
            <circle cx={x} key={x} cy={27 - (i % 2) * 13} r="4" fill="#ffb951" />
          ))}
        </>
      );
    case 2:
    case 6:
      return (
        <>
          <path
            d="M24 54V11M24 37Q8 36 8 21M24 43Q41 44 40 25M34 40L33 32"
            stroke={ink}
            strokeWidth="8"
            fill="none"
          />
          <path
            d="M24 54V11M24 37Q8 36 8 21M24 43Q41 44 40 25M34 40L33 32"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
          />
          {[
            [8, 20],
            [24, 10],
            [40, 24],
          ].map(([x, y]) => (
            <g key={x} transform={"translate(" + x + " " + y + ")"}>
              <path d={w === 2 ? "M-6 0L0 -9L6 0L0 9Z" : "M0 7Q-12 0-5-7L0-4L6-8Q10 1 0 7Z"} fill={ivory} />
            </g>
          ))}
        </>
      );
    case 3:
      return (
        <>
          {stem}
          <path d="M25 34C4 27 24 17 20 3C34 8 46 32 25 34Z" />
          <path d="M24 32Q18 26 26 15Q34 25 24 32" fill={ivory} stroke="none" />
        </>
      );
    default:
      return (
        <>
          {[23, 0, -24].map((angle, i) => (
            <g
              key={angle}
              transform={
                "rotate(" +
                angle +
                " 25 52) scale(1 " +
                (i === 1 ? 1 : 0.7) +
                ") translate(0 " +
                (i === 1 ? 0 : 20) +
                ")"
              }
            >
              <path d="M16 50L14 17L25 3L35 17L33 50Z" />
              <path d="M25 6L25 49L16 18Z" fill={ivory} stroke="none" />
            </g>
          ))}
        </>
      );
  }
});
export const Grove = memo(function Grove({
  w,
  tier,
  luminous,
}: {
  w: number;
  tier: number;
  luminous: boolean;
}) {
  return (
    <div
      className={styles.plants}
      data-tier={tier}
      style={{ "--tint": luminous ? "#8efaff" : life[w].tone } as CSSProperties}
    >
      {[14, 43, 78].slice(0, tier).map((x, i) => (
        <svg
          key={x}
          aria-hidden="true"
          style={{ left: x + "%", width: [5, 3.8, 5.6][i] + "%" }}
          viewBox="0 0 48 56"
          color="var(--tint)"
          stroke="#163447"
          strokeWidth="2"
          fill="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <Bud w={w} />
        </svg>
      ))}
    </div>
  );
});
export function WildAnimal({ w, i }: { w: number; i: number }) {
  const type = life[w].animals[i][2];
  return (
    <div
      className={styles.wild}
      data-flight={["owl", "moth", "ray"].includes(type)}
      style={{ "--tint": colors[w][i] } as CSSProperties}
    >
      <Beast w={w} i={i} />
    </div>
  );
}
