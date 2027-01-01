import { memo, useId } from "react";
import { caverns, cloth, ports, woods, type Boat } from "./deep";
import styles from "./deep.module.css";

const insignia = [
  "M0-17 4-6 14-9 7 0 14 9 4 6 0 17-4 6-14 9-7 0-14-9-4-6Z",
  "M10-14A17 17 0 1 0 12 13 14 14 0 0 1 10-14Z",
  "M0-19 4-5 15 0 4 4 0 19-4 4-15 0-4-5Z",
  "M13-15Q-10-12-11 0Q-12 9-7 11L-11 16-9 18 2-1-4 12Q14 7 13-15Z",
];
export function Emblem({ mark }: { mark: number }) {
  return <path fill="currentColor" d={insignia[mark]} />;
}

function Sailboat({ boat, id }: { boat: Boat; id: string }) {
  const [wood, sail, mark] = boat;
  const hull = woods[wood][1];
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs>
        <linearGradient id={id + "silk"} x1="0%" y1="0%" x2="95%" y2="30%">
          <stop stopColor="#fff8d8" />
          <stop offset=".23" stopColor={cloth[sail][1]} />
          <stop offset=".78" stopColor={cloth[sail][1]} />
          <stop offset="1" stopColor="#435787" />
        </linearGradient>
        <linearGradient id={id + "wood"} x2="0" y2="1">
          <stop stopColor={hull} />
          <stop offset="1" stopColor="#241f3f" />
        </linearGradient>
      </defs>
      {/* Standing rigging and the pennant */}
      <path
        d="M66 142 122 9 212 136M114 26l-77 115M122 8l115 120"
        stroke="#674c4a"
        strokeWidth="1.4"
        fill="none"
      />
      <path d="M122 7v144M112 30h25" stroke="#382539" strokeWidth="6" />
      <path d="M121 7v140" stroke="#e9a155" strokeWidth="2" />
      <circle cx="122" cy="5" r="4" fill="#ffe698" stroke="#904232" />
      <path
        fill="#ed5448"
        stroke="#9e3739"
        d="M120 9Q105 1 90 8T56 4Q64 14 82 15L66 22Q77 23 98 18T120 21Z"
      />
      <path fill="none" stroke="#ffc476" strokeWidth="2" d="M119 10Q105 4 90 9T68 10" />
      {/* Three cloth panels, with a folded shadow at the leech */}
      <path d="M83 47Q55 78 19 121Q39 115 56 122Z" fill={cloth[sail][1]} stroke="#6b4c58" strokeWidth="1.4" />
      <path d="M81 52 49 116 22 120Z" fill="#843858" opacity=".22" />
      <path
        d="M128 24Q187 62 218 124Q190 109 137 119Q164 87 128 24Z"
        fill={cloth[sail][1]}
        stroke="#764954"
        strokeWidth="1.6"
      />
      <path d="M128 24Q177 90 137 119Q181 89 128 24" fill="#72385e" opacity=".36" />
      <path d="M161 67Q181 91 206 115L182 112Z" fill="#fffdf3" opacity=".46" />
      <path
        d="M119 22Q92 82 118 125Q75 100 35 132Q70 54 119 22Z"
        fill={"url(#" + id + "silk)"}
        stroke="#533753"
        strokeWidth="2"
      />
      <path
        d="M112 29Q87 58 79 113M111 30Q64 80 61 118M105 34Q82 91 95 113"
        stroke="#54374c"
        opacity=".28"
        strokeWidth="1"
        fill="none"
      />
      <path d="M42 124Q75 101 114 121M124 122 33 136" fill="none" stroke="#764024" strokeWidth="2" />
      <path d="M117 25Q73 56 42 122" fill="none" stroke="#fff7c0" strokeWidth="2" />
      <g transform="translate(82 83) skewX(-17)" color={hull}>
        <Emblem mark={mark} />
      </g>
      <path d="M32 135 114 124M133 120 222 125" stroke="#6c4638" strokeWidth="3" />
      <path d="M48 131v12M118 125v23M141 121v27M219 126v9" stroke="#6c4638" fill="none" strokeWidth="1" />
      {/* Raised transom, gold rail, glazed windows, prow and wake */}
      <path d="M23 127 77 133 91 143 78 157 27 150Z" fill={hull} stroke="#3b2b39" strokeWidth="2" />
      {[34, 46, 58, 70].map((x, i) => (
        <rect key={x} x={x} y={133 + i} width="6" height="9" rx="2" fill="#fff1a7" stroke="#7f412a" />
      ))}
      <path
        d="M33 145Q142 161 222 129L249 116Q215 159 181 172L65 171Q40 163 33 145Z"
        stroke="#22233a"
        strokeWidth="3"
        fill={"url(#" + id + "wood)"}
      />
      <path
        fill="none"
        d="M25 127 19 127M24 128 76 132 89 144Q162 152 225 126L258 112M31 146Q142 164 221 132M45 157Q150 177 217 142"
        stroke="#fac26f"
        strokeWidth="3"
      />
      <path
        d="M223 129Q223 108 240 104Q235 91 224 99Q230 87 241 88Q254 92 249 104Q244 114 235 123Z"
        fill="#daa34d"
        stroke="#734132"
        strokeWidth="1.4"
      />
      <circle cx="242" cy="95" r="2" fill="#2c3044" />
      {[86, 109, 132, 155, 178].map((x, i) => (
        <circle
          key={x}
          cx={x}
          cy={159 - Math.abs(1 - i) * 1.5}
          r="3"
          fill="#202138"
          stroke="#e3a65b"
          strokeWidth="1.4"
        />
      ))}
      <path
        d="M172 169Q217 166 232 147Q237 156 225 164L252 158Q242 171 182 175L31 174Q13 174 8 166Q40 169 53 165L68 170Z"
        fill="#c6ffef"
      />
    </g>
  );
}

const suns = ["#ffbc74", "#ffbc84", "#ffc8ae", "#baadea", "#ffd58d", "#ff94a0", "#ffdf9a", "#f9f4b7"];
const skies = ["#286392", "#487ab0", "#347aaa", "#373f80", "#458ac3", "#543364", "#35579d", "#4375b2"];

// The same headland carries the chart's landmark, visible from the deck.
function Landmark({ port, id }: { port: number; id: string }) {
  const halo = "url(#" + id + "sun)";
  switch (port) {
    case 1:
      return (
        <g>
          <path d="M518 165L525 88M588 165L581 88" stroke="#984551" strokeWidth="12" />
          <path d="M513 110H594M506 89H600" stroke="#f29559" strokeWidth="9" />
          <path d="M488 68Q551 87 617 68L602 85Q554 91 504 85Z" fill="#362b50" />
          <path d="M549 90H557V109H549Z" fill="#7c354b" />
          <g className={styles.clouds} fill="#fcf5dd" stroke="#655576" strokeWidth="1.5">
            <path d="M513 54Q519 31 493 21Q518 21 524 45L548 40L539 46L519 55L503 58Z" />
            <path d="M559 49Q563 39 547 32Q564 31 568 45L584 41L561 54L550 53Z" />
          </g>
        </g>
      );
    case 2:
      return (
        <g>
          {[-36, -19, 0, 23, 42].map((x, i) => (
            <g
              key={x}
              transform={
                "translate(" +
                (555 + x) +
                " 170) rotate(" +
                x +
                ") scale(" +
                [0.65, 0.85, 1, 0.75, 0.49][i] +
                ")"
              }
            >
              <path d="M-19 0V-87L0-121L19-87V0Z" fill="#cd6346" stroke="#9e4251" strokeWidth="3" />
              <path d="M-19-87L0-121L19-87L-3-77Z" fill="#ffefae" />
              <path d="M-19-87L-3-77V0H-19Z" fill="#fcb94e" />
              <path d="M0-121L-3-77L19-87Z" fill="#fc9a46" />
              <path d="M-18-65L18-82V-66L-18-48Z" fill="#fff3c4" opacity=".52" />
            </g>
          ))}
        </g>
      );
    case 3:
      return (
        <g>
          {[86, 116, 94, 58, 77, 104, 121].map((h, i) => (
            <g key={i} transform={"translate(" + (491 + 19 * i) + " " + h + ")"}>
              <path d={"M0 0L10-6L21 1V" + (177 - h) + "H0Z"} fill="#474865" />
              <path d={"M0 0L10 5V" + (177 - h) + "H0Z"} fill="#69739f" />
              <path d="M0 0L10-6L21 1L10 5Z" fill="#c7afdc" />
              <path d="M12 14H17V36H12Z" fill="#ffc996" />
            </g>
          ))}
        </g>
      );
    case 4:
      return (
        <g>
          <path
            d="M488 42Q531 134 641 54M518 86V110M603 74V110"
            fill="none"
            stroke="#7e485a"
            strokeWidth="4"
          />
          <path d="M513 108L535 140L546 132L559 157L578 126L598 118L614 108Z" fill="#424a69" />
          <path d="M527 104V77H596V104Z" fill="#ffcd91" />
          <path d="M536 106V88M560 106V88M584 106V88" stroke="#7d455f" strokeWidth="9" />
          <path d="M507 79Q535 76 560 40Q585 75 613 79ZM499 103H617L613 111H506Z" fill="#843e5a" />
          <path d="M560 45V28M515 76H605" stroke="#ffc473" strokeWidth="4" />
          <g className={styles.clouds}>
            <path
              d="M466 139Q478 128 500 132Q526 116 551 138M541 153Q554 132 594 142Q624 127 640 154"
              fill="#fff4e0"
              opacity=".8"
            />
          </g>
        </g>
      );
    case 5:
      return (
        <g>
          <path
            d="M502 163L513 65M612 175L602 65M492 57Q553 121 624 52"
            stroke="#553555"
            strokeWidth="5"
            fill="none"
          />
          <g className={styles.flakes}>
            {[
              [517, 105],
              [550, 122],
              [594, 109],
              [558, 62],
              [620, 34],
              [493, 49],
            ].map(([x, y], i) => (
              <g key={i} transform={"translate(" + x + " " + y + ") scale(" + (i > 2 ? 0.59 : 1) + ")"}>
                <circle r="38" fill={halo} />
                <rect x="-12" y="-16" width="24" height="32" fill="#ed6453" rx="8" />
                <rect x="-6" y="-16" width="12" height="32" fill="#ffbc5f" rx="6" />
                <path d="M-7-16H7M-7 16H7M0 16V24" stroke="#a03643" strokeWidth="4" />
              </g>
            ))}
          </g>
        </g>
      );
    case 6:
      return (
        <g>
          <path
            d="M514 166L537 121L546 69H572L580 126L600 166Z"
            fill="#9ad7c3"
            stroke="#375266"
            strokeWidth="7"
          />
          <path d="M512 155L584 121M534 113L574 92M540 78H577" stroke="#43658a" strokeWidth="9" />
          <path d="M532 67H588L561 19Z" fill="#46517c" />
          <ellipse cx="559" cy="68" rx="35" ry="27" fill={halo} />
          <circle cx="559" cy="68" r="13" fill="#fff4a8" stroke="#f5a74a" strokeWidth="5" />
          <path d="M559 68L443 40V76Z" fill="#fff7ae" opacity=".6" />
        </g>
      );
    case 7:
      return (
        <g>
          <path d="M520 172V94A39 39 0 0 1 598 94V172" stroke="#5b597e" strokeWidth="23" fill="none" />
          <path d="M515 172V94A39 39 0 0 1 593 94V172" stroke="#fcd997" strokeWidth="13" fill="none" />
          <path d="M498 94H532M574 94H610" stroke="#ce774f" strokeWidth="12" />
          <circle cx="555" cy="52" r="43" fill={halo} />
          <path
            d="M555 21L565 46L584 52L565 58L555 80L544 58L526 52L544 46Z"
            fill="#ffdf91"
            stroke="#89475d"
            strokeWidth="3"
          />
          <path d="M555 30L559 52L555 69L551 52Z" fill="#fffcd9" />
        </g>
      );
    default:
      return (
        <g>
          <path d="M539 165 548 90H567L576 165Z" fill="#ffcb91" />
          <path d="M561 92H567L576 164H560Z" fill="#894f5c" />
          <path d="M546 110H570M543 135H573" stroke="#bc5860" strokeWidth="12" />
          <path d="M545 91V76H570V91Z" fill="#ffe998" stroke="#824755" strokeWidth="2" />
          <path d="M538 75 557 58 577 75ZM538 90H577V95H538Z" fill="#3c354e" />
          <path d="M557 58V49" stroke="#492643" strokeWidth="3" />
          <circle cx="557" cy="83" r="22" fill={halo} />
        </g>
      );
  }
}
export const Seascape = memo(function Seascape({
  boat,
  port,
  progress,
}: {
  boat: Boat;
  port: number;
  progress: number;
}) {
  const id = useId();
  const solar = suns[port];
  return (
    <svg className={styles.art} viewBox="0 0 640 286" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={id + "sky"} x2="0" y2="1">
          <stop stopColor={skies[port]} />
          <stop offset=".61" stopColor={solar} />
          <stop offset="1" stopColor="#fff0b0" />
        </linearGradient>
        <linearGradient id={id + "sea"} x2="0" y2="1">
          <stop stopColor="#6fc8cd" />
          <stop offset=".45" stopColor="#168899" />
          <stop offset="1" stopColor="#083450" />
        </linearGradient>
        <radialGradient id={id + "sun"}>
          <stop stopColor="#fffcda" />
          <stop offset=".27" stopColor="#ffe99c" stopOpacity=".84" />
          <stop offset="1" stopColor="#ffd8b7" stopOpacity="0" />
        </radialGradient>
        <g id={id + "hill"}>
          <path
            fill="#356b77"
            d="M-15 174 0 161Q25 169 40 122 57 70 78 125T126 141Q131 111 139 133L169 174Z"
          />
          <path d="M4 168 41 143 52 117 62 120 50 151 45 172M91 166 121 150 131 138 122 172" fill="#73a88c" />
          <path d="M8 172Q73 138 138 168L178 176H0Z" fill="#163e57" />
        </g>
        <g id={id + "palm"}>
          <path d="M0 0Q8-23-8-50" stroke="#653545" strokeWidth="6" fill="none" />
          <path
            fill="#174657"
            d="M-8-48Q-37-64-41-38Q-17-52-12-44Q-32-37-23-21Q-19-40-7-43Q8-39 6-25Q16-42-2-48Q13-55 27-43Q24-64-7-53Q-5-67 13-63Q-8-79-11-55Q-29-79-34-62Q-17-65-8-48"
          />
          <path d="M-36-46Q-22-58-9-49L-8-48Q12-61 24-49" fill="none" stroke="#67bb8c" strokeWidth="2" />
        </g>
      </defs>
      <path fill={"url(#" + id + "sky)"} d="M0 0H640V186H0Z" />
      <circle fill={"url(#" + id + "sun)"} cx="444" cy="92" r="130" />
      <circle fill="#fff5cb" cx="444" cy="92" r="41" />
      <g className={styles.clouds} fill="#fff0da" opacity=".46">
        <path d="M-40 68Q30 24 48 52Q108 14 135 65Q181 56 205 70Z" />
        <path d="M316 52Q344 39 395 46Q421 19 445 43Q470 37 479 52Z" />
        <path d="M415 108Q456 94 485 101Q531 46 560 78Q607 40 648 81Q682 75 699 106Z" />
        <path d="M55 92Q77 76 124 90Q183 55 220 89Q278 80 290 94Z" />
      </g>
      <g
        className={styles.hills}
        style={{ transform: "translateX(" + (8 - port * 1.25 - progress * 8) + "px)" }}
        opacity=".55"
      >
        {[-25, 122, 280, 431, 578].map((x, i) => (
          <use
            key={x}
            href={"#" + id + "hill"}
            transform={
              "translate(" +
              x +
              " " +
              (i % 2 === 0 ? 0 : 42) +
              ") scale(1.2 " +
              (i % 2 === 0 ? 1 : 0.75) +
              ")"
            }
          />
        ))}
      </g>
      <rect x="0" y="175" width="640" height="111" fill={"url(#" + id + "sea)"} />
      <path
        fill="#ffdb8d"
        opacity=".48"
        d="M438 174 457 174 476 183 460 185 492 193 471 195 504 202 447 208 466 214 512 218 368 219 400 207 384 199 415 197 387 189 434 187 418 184Z"
      />
      <g
        className={styles.hills}
        style={{ transform: "translateX(" + (15 - port * 3 - progress * 23) + "px)" }}
      >
        <use href={"#" + id + "hill"} transform="translate(-41 -9) scale(1.3 1.15)" />
        <use href={"#" + id + "palm"} transform="translate(89 179) scale(.93)" />
        <use href={"#" + id + "palm"} transform="translate(116 180) scale(-.73 .73)" />
        <use href={"#" + id + "hill"} transform="translate(490 12)" />
        <Landmark port={port} id={id} />
        <path d="M485 189Q518 168 524 158 550 141 584 159Q611 171 672 104L680 189Z" fill="#184557" />
        <path d="M501 178Q537 141 576 157L593 161Q557 156 501 178" fill="#599877" />
      </g>
      <g className={styles.ripples}>
        {Array.from({ length: 87 }, (_, i) => (
          <path
            key={i}
            d={
              "M" +
              (((i * 53) % 700) - 30) +
              " " +
              (179 + ((i * 29) % 111)) +
              "q12 -3 " +
              (14 + (i % 6) * 5) +
              " 0"
            }
            fill="none"
            stroke={i % 4 ? "#97eee9" : "#ffe6b8"}
            opacity={0.28 + (i % 3) * 0.15}
            strokeWidth={1 + (i % 3) * 0.4}
            strokeLinecap="round"
          />
        ))}
      </g>
      <g stroke="#3b324a" fill="none" strokeWidth="2.6" strokeLinecap="round">
        {[148, 184, 394].map((x, i) => (
          <path key={x} d={"M" + x + " " + (43 + (i % 2) * 14) + "q9 -1 15 7q2 -10 14 -14"} />
        ))}
      </g>
      <g className={styles.hills} style={{ transform: "translateX(" + (-13 + progress * 26) + "px)" }}>
        <path d="M149 241Q279 221 457 238L383 248 414 255 275 263 249 253Z" fill="#17344a" opacity=".55" />
        <g transform="translate(149 7) scale(1.31)">
          <g className={styles.bob}>
            <Sailboat boat={boat} id={id} />
          </g>
        </g>
      </g>
      <path fill="#074263" d="M0 247Q44 239 70 260T195 270Q247 244 338 271Q425 236 485 257T640 251V286H0Z" />
      <path
        stroke="#78e0d1"
        strokeWidth="4"
        opacity=".8"
        fill="none"
        d="M-10 250Q40 235 72 257T196 268M329 275Q408 237 475 255T664 245"
      />
    </svg>
  );
});

export function OceanChart({
  selected,
  from,
  seen,
}: {
  selected: number | null;
  from: number;
  seen: number[];
}) {
  return (
    <svg aria-hidden="true" className={styles.mapArt} viewBox="0 0 640 390" preserveAspectRatio="none">
      <path fill="#0a344e" stroke="#266c83" strokeWidth="3" d="M0 0H640V390H0Z" />
      <g fill="none" stroke="#64929a" strokeWidth="1" opacity=".25">
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={"M" + i * 64 + " 0v390M0 " + i * 39 + "h640"} />
        ))}
      </g>
      {ports.map(({ x, y }, i) => (
        <g key={x} transform={"translate(" + x * 6.4 + " " + (y - 25) * 5 + ") rotate(" + i * 24 + ")"}>
          <path
            d="M-54-12 Q-38-48-15-35Q11-51 26-28 Q57-18 50 7Q48 30 16 28Q-7 44-21 26Q-48 24-54-12Z"
            fill={seen.includes(i) ? "#589c7b" : "#315975"}
            stroke={i === selected ? "#ffcb71" : i === from ? "#c4fff3" : "#7ed8e2"}
            strokeWidth="2"
          />
          <path
            d="M-33-10Q-15-43 26-20Q52 0 24 19Q5 10 0 16Q-15 21-33-10Z"
            fill={seen.includes(i) ? "#215950" : "#2b445f"}
          />
        </g>
      ))}
    </svg>
  );
}
export function Crystal({ tone }: { tone: string }) {
  return (
    <g>
      <path d="M0-29 17-11 13 14 0 29-14 14-17-11Z" fill={tone} stroke="#153656" strokeWidth="2" />
      <path d="M0-29-7-8-17-11ZM0-29 17-11 7-8ZM-7-8 7-8-4 9Z" fill="#ffffff" opacity=".8" />
      <path d="M17-11 13 14 0 29 7-8ZM-14 14-4 9 0 29Z" fill="#17265e" opacity=".58" />
      <path d="M-17-11-7-8-4 9-14 14Z" fill="#f3fdff" opacity=".42" />
      <path
        fill="none"
        stroke="#fff9dc"
        strokeWidth="1.5"
        d="M-14-10-7-8 0-27 7-8-7-8-4 9 0 26M7-8 4 9-4 9"
      />
    </g>
  );
}

function Facade({ tone }: { tone: string }) {
  return (
    <g strokeLinejoin="round">
      <path d="M0 0V-77L27-103 52-77V0Z" fill="#243663" stroke="#0a1c3e" strokeWidth="4" />
      <path d="M2-68Q16-75 24-105L26-129 30-102Q33-81 51-68Z" fill="#53699c" />
      <path d="M26-116Q20-81 4-68H26Z" fill={tone} opacity=".42" />
      <path d="M-5-67H55L49-61H2ZM-3-18H54V-13H-3Z" fill="#a5897b" />
      {[6, 21, 36].map((x, i) => (
        <g key={i} transform={"translate(" + x + " 0)"}>
          <path d="M0-26V-46Q0-60 5-60T10-46V-26Z" fill="#0c1932" />
          <path d="M3-28V-47L5-54 7-47V-28Z" fill={tone} />
        </g>
      ))}
      <circle cx="26" cy="-123" r="3.5" fill="#fff3ba" />
    </g>
  );
}

function Bell({ id }: { id: string }) {
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M-9-67Q-9-84 0-84T9-67" stroke="#ffdb92" strokeWidth="5" fill="none" />
      <path
        d="M-49 42V-16Q-49-69 0-69T49-16V42Z"
        stroke="#512e43"
        strokeWidth="4"
        fill={"url(#" + id + "metal)"}
      />
      <path d="M-42-34Q-28-67 4-61T37-36Z" fill="#7d493b" />
      <path d="M-39-36Q-25-57-14-57L-23-36ZM10-58Q19-55 23-36H15Z" fill="#ffe9a7" />
      <path d="M-52-28H53M-54 35H54" stroke="#774332" strokeWidth="12" />
      <path d="M-52-31H53M-54 32H54" stroke="#ffdf92" strokeWidth="4" />
      <circle r="33" fill="#1e243b" stroke="#99542e" strokeWidth="5" />
      <circle r="29" fill={"url(#" + id + "glass)"} stroke="#ffdc8d" strokeWidth="4" />
      <path d="M-22-9Q-14-24 0-22" stroke="#ffefc9" strokeWidth="4" opacity=".89" fill="none" />
      <g fill="#36485e" stroke="#1b2b4d" strokeWidth="2">
        <path d="M-23 13Q-18 6-7 6H5Q16 6 22 14Q16 27 0 27T-23 13" />
        <circle r="11" />
      </g>
      <path d="M-10-8Q3-20 12-6L17-4H-11Z" fill="#fff0bd" />
      <path d="M-17 8Q0 22 14 5L17 11Q10 19-2 17T-17 8" fill="#ff845a" />
      {[-41, 41].map((x) => (
        <g key={x}>
          <path d={"M" + x + "-15v40"} stroke="#64323b" strokeWidth="4" />
          <circle cx={x} r="5" cy="12" fill="#ffdc7f" stroke="#a96138" />
          <path d={"M" + (x - 10) + " 44h20l-5 10h-10z"} fill="#8d513e" stroke="#382944" strokeWidth="2" />
        </g>
      ))}
    </g>
  );
}

export const Descent = memo(function Descent({ floor, ending }: { floor: number; ending: 0 | 1 | null }) {
  const id = useId();
  const tone = caverns[floor].tone;
  return (
    <svg viewBox="0 0 480 380" className={styles.art} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient id={id + "depth"} cx=".57" cy=".52" r=".7">
          <stop stopColor={tone} />
          <stop offset=".25" stopColor={tone} stopOpacity=".33" />
          <stop offset=".72" stopColor="#0d193a" />
          <stop offset="1" stopColor="#090c29" />
        </radialGradient>
        <radialGradient id={id + "glass"} cx=".29" cy=".23" r=".78">
          <stop stopColor="#fdfed1" />
          <stop offset=".45" stopColor="#7bf9ea" />
          <stop offset="1" stopColor="#0796b2" />
        </radialGradient>
        <linearGradient id={id + "metal"} x1="0" x2="1" y2=".08">
          <stop stopColor="#6d3143" />
          <stop offset=".16" stopColor="#de7f36" />
          <stop offset=".43" stopColor="#ffdc82" />
          <stop offset=".89" stopColor="#af5b3e" />
          <stop offset="1" stopColor="#51203a" />
        </linearGradient>
        <linearGradient id={id + "beam"} x1="0" x2="1">
          <stop stopColor={tone} stopOpacity=".28" />
          <stop offset="1" stopColor={tone} stopOpacity="0" />
        </linearGradient>
        <g id={id + "tower"}>
          <Facade tone={tone} />
        </g>
        <g id={id + "gem"}>
          <Crystal tone={tone} />
        </g>
      </defs>
      <rect width="480" height="380" fill="#10254a" />
      <rect width="480" height="380" fill={"url(#" + id + "depth)"} />
      <g className={styles.shaft} style={{ transform: "translateY(" + -floor * 24 + "px)" }}>
        {Array.from({ length: 5 }, (_, i) => (
          <path
            key={i}
            transform={"translate(0 " + (i * 110 - 70) + ")"}
            fill="#191936"
            opacity=".53"
            d="M0 14 47 28 91 3 120 31 130 75 172 25 197 68 247 22 291 28 315 9 343 52 365 27 440 48 480 17V40L440 69 365 35 340 78 312 26 296 55 245 39 192 82 169 44 131 86 83 21 51 46 0 31Z"
          />
        ))}
      </g>
      <g className={styles.shaft} style={{ transform: "translateY(" + -floor * 53 + "px)" }}>
        {caverns.map((c, i) => (
          <g key={c.name} transform={"translate(0 " + (160 + i * 75) + ")"}>
            {Array.from({ length: 6 }, (_, n) => (
              <use
                key={n}
                href={"#" + id + "tower"}
                transform={
                  "translate(" +
                  (n * 80 + ((i * 73 + n * 3) % 23)) +
                  " " +
                  (75 + (((n + i) * 13) % 23)) +
                  ") scale(" +
                  (0.45 + ((n + i) % 5) * 0.11) +
                  ")"
                }
                opacity={0.23 + i * 0.09}
              />
            ))}
          </g>
        ))}
      </g>
      <path d="M0 360V200Q220 382 480 175V368Z" fill="#1b3258" />
      <g className={styles.shaft} style={{ transform: "translateY(" + -floor * 62 + "px)" }}>
        {Array.from({ length: 6 }, (_, n) => (
          <use
            key={n}
            href={"#" + id + "tower"}
            transform={
              "translate(" + n * 88 + " " + (625 + ((n * 53) % 65)) + ") scale(" + (1 + (n % 3) * 0.51) + ")"
            }
          />
        ))}
        <path d="M-44 630H524L490 660 415 643 37 662Z" fill="#1f2552" />
      </g>
      <g className={styles.shaft} style={{ transform: "translateY(" + -floor * 169 + "px)" }}>
        {caverns.map((c, i) => (
          <g key={c.name} transform={"translate(0 " + i * 169 + ")"}>
            <path
              d="M-10 0H43L56 51 84 78 51 102 101 127 48 155 43 169H-10ZM500 0H437L404 32 425 54 380 73 419 92 387 135 442 153 437 169H500Z"
              fill="#0a112e"
            />
            <path
              d="M15 17 42 13 48 63 76 77 30 82M39 121 63 119 95 129 30 156M453 20 427 43 448 53 398 74 468 69M439 92 403 128 463 99Z"
              fill="#254272"
            />
            <path
              d="M118 185 66 137H22M442 37H373L341 61"
              stroke={tone}
              opacity=".62"
              strokeWidth="3"
              fill="none"
            />
            <use
              href={"#" + id + "gem"}
              transform={"translate(75 124) rotate(" + (i * 7 + 22) + ") scale(1.05)"}
            />
            <use
              href={"#" + id + "gem"}
              transform={"translate(397 40) rotate(" + (-i * 7 - 20) + ") scale(.68)"}
            />
          </g>
        ))}
      </g>
      <g className={styles.shaft} style={{ transform: "translateY(" + floor * 11 + "px)" }}>
        <path d="M236-90V123M245-90V123" stroke="#131d32" strokeWidth="4" />
        <path d="M238-90V123M247-90V123" stroke="#c08054" strokeWidth="1.5" />
        <path d="M114 246 189 174 187 202Z" fill={"url(#" + id + "beam)"} />
        <path d="M342 224 287 173 293 195Z" fill={"url(#" + id + "beam)"} />
        <g transform="translate(241 192)">
          <g className={styles.bob}>
            <Bell id={id} />
          </g>
        </g>
      </g>
      {ending === 1 && floor === 5 && (
        <g transform="translate(352 144) scale(.5)">
          <g className={styles.bob}>
            <Bell id={id} />
          </g>
        </g>
      )}
      <path
        d="M-3 276 46 312 73 297 87 330 136 329 171 356 229 348 282 370 300 339 386 329 423 276 438 299 493 284V390H-3Z"
        fill="#0b132c"
      />
      {[44, 90, 132, 165, 331, 357, 412, 439].map((x, i) => (
        <use
          key={x}
          href={"#" + id + "gem"}
          transform={
            "translate(" +
            x +
            " " +
            (343 - Math.abs(x - 240) * 0.17) +
            ") rotate(" +
            (((i * 73) % 72) - 31) +
            ") scale(" +
            (0.43 + ((i * 3) % 5) * 0.17) +
            ")"
          }
        />
      ))}
      <g className={styles.flakes}>
        {Array.from({ length: 59 }, (_, i) => {
          const x = 20 + ((i * 79) % 436),
            y = 18 + ((i * 119) % 365);
          return ending === 0 && floor === 5 ? (
            <path key={i} d={"M" + x + " " + y + "q5-10 10-7q-2 8-10 7"} fill="#d2ff74" />
          ) : (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={i % 4 === 0 ? 3 : 1.55}
              stroke={i % 4 === 0 ? tone : "none"}
              fill={i % 4 === 0 ? "none" : "#fff7dd"}
              opacity={0.38 + (i % 6) * 0.09}
            />
          );
        })}
      </g>
    </svg>
  );
});
