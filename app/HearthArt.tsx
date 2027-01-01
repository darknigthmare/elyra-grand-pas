import { memo, useId } from "react";
import type { GameSave } from "./gameEngine";
import { species, grown } from "./hearth";
import styles from "./hearth.module.css";

const gold = "#ffcf72",
  outline = "#14203a",
  cream = "#fff3cd";
const mirror = ["", "translate(200) scale(-1 1)"];
function spark(x: number, y: number, n: number) {
  return (
    <path
      fill={cream}
      stroke="#ffc658"
      strokeWidth="1.5"
      transform={"translate(" + x + " " + y + ") scale(" + n + ")"}
      d="M0 -12Q1 -1 9 0Q1 1 0 12Q-1 1 -9 0Q-1 -1 0 -12"
    />
  );
}

function ear(i: number) {
  if (i === 0) return "M61 74C27 61 24 11 38 8S82 42 79 73Z";
  if (i === 1) return "M43 84Q20 62 22 17Q65 26 82 66Z";
  if (i === 2) return "M43 88Q29 62 43 27Q61 32 82 62Z";
  if (i === 3) return "M53 82Q30 69 26 38Q44 47 54 45L85 64Z";
  if (i === 4) return "M44 87Q20 78 19 52L38 59L36 42L74 67Z";
  if (i === 5) return "M48 90C9 79 30 39 56 52Q74 58 76 72Z";
  return "M58 90Q17 84 14 49Q57 48 76 79Z";
}
const tails = [
  "M63 165Q38 181 28 158C4 139 24 115 45 131Q65 130 72 147Z",
  "M78 164Q21 194 17 141Q12 101 4 97Q61 105 53 131Z",
  "M70 167C19 197 8 128 19 111C27 101 40 104 37 118Q23 172 64 148Z",
  "M50 142L10 150L23 155L16 166L54 164Z",
  "M62 167Q19 178 14 135L6 139Q3 107 17 99L32 112L24 118Q31 140 68 142Z",
  "M82 170C39 203 4 173 5 148C7 131 26 154 66 137Z",
  "M62 165Q19 159 14 117Q59 108 73 145Z",
];
export const Familiar = memo(function Familiar({
  id,
  adult = false,
  egg = false,
  crack = false,
}: {
  id: number;
  adult?: boolean;
  egg?: boolean;
  crack?: boolean;
}) {
  const key = useId();
  const { shade, coat, flower } = species[id];
  const fur = "url(#" + key + "fur)";
  const earPath = ear(id);
  const bird = id === 3;
  return (
    <svg
      viewBox="0 0 200 200"
      width="100%"
      height="100%"
      aria-hidden="true"
      fill={fur}
      strokeLinejoin="round"
      strokeLinecap="round"
      stroke={outline}
      strokeWidth="4"
    >
      <defs>
        <radialGradient id={key + "fur"} cx=".37" cy=".2" r=".83">
          <stop stopColor="#fff7cd" />
          <stop offset=".35" stopColor={coat} />
          <stop offset="1" stopColor={shade} />
        </radialGradient>
        <linearGradient id={key + "eye"} x2="0" y2="1">
          <stop stopColor="#1c1031" />
          <stop offset=".6" stopColor="#172844" />
          <stop offset="1" stopColor={coat} />
        </linearGradient>
      </defs>
      {egg ? (
        <g>
          <path d="M100 18C139 18 170 99 161 139C150 194 50 194 39 139C30 99 61 18 100 18Z" />
          <path d="M67 58Q51 83 51 115" stroke="#fff5da" strokeWidth="10" opacity=".8" />
          <ellipse cx="76" cy="45" rx="4" ry="7" stroke="none" fill="#fff" transform="rotate(32 76 45)" />
          <path fill={shade} d="M50 142Q99 166 152 142Q147 164 101 169Q61 167 50 142" stroke="none" />
          <path fill="none" d="M43 124Q101 156 157 124M44 104Q99 135 156 104" stroke={gold} />
          <path fill={cream} d="M100 91L117 124L100 152L83 124Z" stroke={gold} />
          <path fill={shade} stroke="none" d="M100 104L109 124L100 139L91 124Z" />
          <circle cx="71" cy="121" r="6" fill={flower} stroke={gold} />
          <circle cx="130" cy="121" r="6" fill={flower} stroke={gold} />
          {crack ? <path d="M100 19L85 40L104 46L90 67L113 69L129 92" fill="none" /> : spark(113, 64, 1.3)}
          {spark(151, 42, 0.9)}
          {spark(31, 82, 0.6)}
        </g>
      ) : (
        <g>
          <path d={tails[id]} />
          {adult && id === 1 && <path d="M120 159Q127 106 192 88L186 111Q198 155 140 171Z" fill={coat} />}
          {(id === 1 || id === 6) && (
            <path fill={cream} stroke="none" d="M18 120Q43 124 51 142L35 137L34 151L24 140Z" />
          )}
          {((adult && id !== 1 && id !== 5) || id === 4) &&
            mirror.map((v, i) => (
              <g key={v} transform={v}>
                <path fill={adult ? cream : shade} d="M67 156Q16 162 9 105L29 118L26 95Q64 103 85 147Z" />
                <path fill={coat} d="M69 150Q36 142 30 116Q65 135 73 144" stroke="none" />
                {i === 1 && spark(23, 174, 0.85)}
              </g>
            ))}
          <path d="M71 112C39 126 36 173 77 179L122 180Q165 176 135 120Z" />
          <ellipse fill={cream} stroke="none" cx="105" cy="153" rx="29" ry="23" />
          {mirror.map((v) => (
            <g key={v} transform={v}>
              <path d="M55 170C46 192 94 192 91 175C89 162 66 159 55 170Z" />
              <path d="M66 183V179M77 184V180" stroke={shade} strokeWidth="3" />
              <path d={earPath} />
              <path d={earPath} transform="translate(24 30) scale(.57)" stroke={shade} fill={flower} />
            </g>
          ))}
          {id === 6 &&
            mirror.map((v) => (
              <g key={v} transform={v} fill="none">
                <path d="M75 66Q57 30 78 13M65 39Q50 34 49 24" stroke={outline} strokeWidth="13" />
                <path d="M75 66Q57 30 78 13M65 39Q50 34 49 24" stroke={gold} strokeWidth="8" />
              </g>
            ))}
          <path d="M33 95C33 60 74 42 102 44C142 43 166 63 170 95C181 136 138 144 102 143C52 144 24 128 33 95Z" />
          {adult && id === 0 && (
            <g>
              <path d="M96 48Q71 46 69 21Q92 20 96 48Z" fill="#c6f275" />
              <path d="M97 48Q97 17 130 13Q127 44 97 48Z" fill="#90db79" />
              <path d="M81 31L98 48L116 27" fill="none" stroke="#347645" strokeWidth="2" />
            </g>
          )}
          {adult && id === 1 && (
            <g>
              <path d="M98 54Q76 46 86 25L97 30L101 8Q134 41 98 54Z" fill="#f66c37" />
              <path d="M99 48Q89 39 104 28Q111 42 99 48Z" fill={cream} stroke="none" />
            </g>
          )}
          {adult && id === 2 && (
            <g fill="#e1c4fc">
              <path d="M39 69Q18 64 21 86L24 105Q39 110 43 102Z" />
              <path d="M163 68Q184 63 181 85L178 104Q163 111 159 101Z" />
              <path d="M29 79L32 96M173 79L170 96" stroke="#4feeff" fill="none" />
            </g>
          )}
          {adult && id === 3 && (
            <path d="M56 42L74 46L78 25L98 36L122 24L126 47L144 42L130 59Q101 49 69 59Z" fill={gold} />
          )}
          {adult && id === 5 && (
            <g>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse
                  key={a}
                  cx="133"
                  cy="45"
                  rx="8"
                  ry="15"
                  transform={"rotate(" + a + " 133 60)"}
                  fill="#fff3df"
                  strokeWidth="2"
                />
              ))}
              <circle cx="133" cy="60" r="8" fill={gold} strokeWidth="2" />
            </g>
          )}
          {id === 1 && <path d="M40 107L29 111L52 126M162 108L176 110L157 125" fill={coat} />}
          <path
            d={
              bird
                ? "M100 84C64 26 16 117 67 129Q100 154 136 129C190 102 131 32 100 84Z"
                : "M38 102Q64 118 81 108Q100 94 119 108Q138 119 166 101Q171 138 101 139Q44 140 38 102Z"
            }
            stroke="none"
            fill={cream}
          />
          <path d="M66 62Q78 48 110 50" fill="none" stroke="#fff" opacity=".54" strokeWidth="3" />
          {mirror.map((v) => (
            <g key={v} transform={v}>
              <ellipse cx="54" cy="113" rx="9" ry="4" fill="#fe8678" stroke="none" opacity=".7" />
              <g className={styles.eye}>
                <ellipse
                  cx="73"
                  cy="96"
                  rx={bird ? 17 : 11}
                  ry={bird ? 19 : 14}
                  fill={"url(#" + key + "eye)"}
                  strokeWidth="2"
                />
                <circle fill="white" cx="70" cy="90" r="4" stroke="none" />
                <circle fill="white" cx="76" cy="100" r="1.8" stroke="none" />
              </g>
            </g>
          ))}
          {bird ? (
            <path d="M91 110Q100 103 109 110L100 123Z" fill={gold} strokeWidth="2.5" />
          ) : (
            <>
              <path d="M94 111Q100 108 106 111Q100 119 94 111" fill={outline} strokeWidth="2" />
              <path d="M89 119Q94 124 100 116Q106 124 111 119" fill="none" strokeWidth="2.5" />
            </>
          )}
          {(id === 2 || id === 5) && (
            <path
              d="M50 117L25 112M51 121L25 125M151 117L176 112M150 121L175 125"
              stroke="#fff5be"
              strokeWidth="2"
            />
          )}
          {id === 4 ? (
            <path d="M87 58L78 25L98 34L116 11L121 51" fill={flower} />
          ) : (
            spark(100, 68, adult ? 1.4 : 0.75)
          )}
          <path
            d="M63 138Q97 151 139 138L135 149Q102 165 67 149Z"
            fill={adult ? gold : shade}
            strokeWidth="3"
          />
          <circle cx="100" cy="155" r={adult ? 10 : 7} fill={adult ? flower : gold} strokeWidth="2" />
          {adult && spark(100, 154, 0.57)}
          {adult && spark(16, 87, 0.9)}
        </g>
      )}
    </svg>
  );
});

export function PetFollower({ save, quiet }: { save: GameSave; quiet: boolean }) {
  const id = save.hearth.lead;
  if (id === null) return null;
  return (
    <div className={styles.follower} data-still={quiet} data-mount={!!save.workshop.mount}>
      <Familiar id={id} adult={grown(save, id)} />
    </div>
  );
}

const petalPaths = [
  "M0 1C-11 -7 -10 -28 0 -28S11 -7 0 1Z",
  "M0 1C-22 -8 -21 -33 -7 -29L0 -25L8 -29C18 -34 22 -6 0 1Z",
  "M0 1Q-20 -7 -13 -18L-18 -30Q10 -42 12 -23Q19 -7 0 1Z",
  "M0 1Q-16 -19 0 -33Q16 -19 0 1Z",
  "M0 1Q-9 -19 3 -32Q11 -15 0 1Z",
  "M0 1C-12 -17 -2 -23 -9 -34Q22 -24 0 1Z",
  "M0 1Q-25 -9 -11 -21Q11 -37 18 -15Q20 -1 0 1Z",
];
export function Plant({ id, stage = 3 }: { id: number; stage?: number }) {
  const key = useId();
  const { flower, shade } = species[id] ?? species[0];
  const n = [10, 5, 4, 6, 16, 6, 7][id] ?? 6;
  const life = stage === 0 ? 0.34 : stage === 1 ? 0.7 : 1;
  return (
    <svg
      viewBox="0 0 140 164"
      aria-hidden="true"
      width="100%"
      height="100%"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <defs>
        <linearGradient id={key + "petal"} x2=".2" y2="1">
          <stop stopColor={cream} />
          <stop stopColor={flower} offset=".3" />
          <stop stopColor={shade} offset="1" />
        </linearGradient>
        <linearGradient id={key + "pot"}>
          <stop stopColor="#743f38" />
          <stop offset=".24" stopColor="#f4a962" />
          <stop offset=".8" stopColor="#af6752" />
          <stop offset="1" stopColor="#552840" />
        </linearGradient>
      </defs>
      <ellipse cx="70" cy="150" rx="46" ry="8" fill="#14233988" />
      <path
        fill={"url(#" + key + "pot)"}
        stroke="#4e2f42"
        strokeWidth="3"
        d="M33 113L43 145Q70 155 97 145L107 113Z"
      />
      <path d="M30 109Q70 98 110 109V119Q70 129 30 119Z" stroke="#623749" strokeWidth="3" fill="#daa468" />
      <ellipse cx="70" cy="109" rx="37" ry="6" fill="#512b35" />
      <path fill="none" d="M41 128Q70 137 99 128" stroke="#ffea9d" strokeWidth="3" />
      <path d="M70 126L79 134L70 143L61 134Z" fill={id >= 0 ? flower : gold} stroke={cream} strokeWidth="2" />
      {id >= 0 && (
        <g transform={"translate(70 110) scale(" + life + ") translate(-70 -110)"}>
          <path fill="none" stroke="#234a41" strokeWidth="8" d="M70 106 Q83 76 71 47" />
          <path fill="none" stroke="#92d65a" strokeWidth="4" d="M70 106 Q83 76 71 47" />
          <path
            fill="#438e58"
            stroke="#1b5b54"
            strokeWidth="2.5"
            d="M71 102Q34 105 15 73L23 75L18 68Q60 57 71 102M75 90Q87 55 125 64Q112 90 75 90"
          />
          <path fill="#a5da57" d="M70 101Q47 75 20 73Q58 62 70 101M75 89Q98 67 123 64Q90 57 75 89" />
          {stage === 2 && (
            <>
              <path
                d="M71 64Q43 52 59 29L69 21L83 29Q99 48 71 64Z"
                fill={"url(#" + key + "petal)"}
                stroke={shade}
                strokeWidth="2"
              />
              <path d="M70 69L49 48L68 55L76 46L79 54L93 43L80 66Z" fill="#78af53" />
            </>
          )}
          {stage >= 3 && (
            <g transform="translate(70 44)">
              {Array.from({ length: n }, (_, i) => (
                <path
                  key={i}
                  transform={"rotate(" + (360 * i) / n + ")"}
                  fill={"url(#" + key + "petal)"}
                  stroke={shade}
                  strokeWidth="1.2"
                  d={petalPaths[id]}
                />
              ))}
              {id === 6 &&
                [0, 90, 180, 270].map((n) => (
                  <path
                    key={n}
                    d={petalPaths[6]}
                    transform={"rotate(" + n + ") scale(.63)"}
                    fill={"url(#" + key + "petal)"}
                    stroke={shade}
                  />
                ))}
              <circle
                r={id === 4 ? 15 : 10}
                fill={id === 4 ? "#68332e" : "#ffb32f"}
                stroke="#a25133"
                strokeWidth="2"
              />
              {Array.from({ length: 8 }, (_, i) => (
                <circle
                  key={i}
                  transform={"rotate(" + 45 * i + ")"}
                  cy={id === 4 ? -10 : -6}
                  r="1.8"
                  fill={cream}
                />
              ))}
              {spark(1, -2, 0.56)}
            </g>
          )}
        </g>
      )}
    </svg>
  );
}
const hairStyles = [
  "#a34731",
  "#4c332e",
  "#6c3e33",
  "#ebb568",
  "#793ead",
  "#255287",
  "#866288",
  "#bd4332",
  "#32233c",
  "#465a94",
  "#352744",
  "#6c3329",
  "#d9c8ec",
  "#864473",
];
const coats = [
  "#d75e41",
  "#4a9980",
  "#4d596f",
  "#f1a74a",
  "#996dcb",
  "#108bb2",
  "#604579",
  "#dba35d",
  "#68a8a2",
  "#467ac2",
  "#628d4a",
  "#b47738",
  "#966ab3",
  "#44779f",
];
export function ResidentArt({ id }: { id: number }) {
  const key = useId();
  const hair = hairStyles[id];
  const coat = coats[id];
  const skin = ["#ffbc82", "#ce8355", "#ffdfa7", "#ad664c"][(Math.floor(id / 2) + (id % 2)) % 4];
  const temple = id === 6 || id === 7;
  const braid = [0, 3, 7, 10, 12].includes(id);
  const hat = [0, 1, 5, 8, 11, 13].includes(id);
  const specs = [1, 4, 6, 8].includes(id);
  return (
    <svg
      viewBox="0 0 124 162"
      aria-hidden="true"
      width="100%"
      height="100%"
      stroke="#151932"
      strokeWidth="3.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <defs>
        <linearGradient id={key + "coat"} x2=".8" y2="1">
          <stop stopColor={coat} />
          <stop offset="1" stopColor="#17203a" />
        </linearGradient>
        <radialGradient id={key + "skin"} cx=".6" cy=".29" r=".72">
          <stop stopColor="#fff5c3" />
          <stop offset=".6" stopColor={skin} />
          <stop offset="1" stopColor="#b7694b" />
        </radialGradient>
        <linearGradient id={key + "hair"} x2=".3" y2="1">
          <stop stopColor={hair} />
          <stop stopColor={hair} offset=".52" />
          <stop offset="1" stopColor="#23152d" />
        </linearGradient>
      </defs>
      {braid && (
        <path
          d="M37 41Q6 21 9 53Q-2 66 8 81Q-2 90 8 98L5 116Q16 110 17 98Q28 93 23 78L31 57L39 49Z"
          fill={hair}
        />
      )}
      <path d="M42 117L36 145Q21 156 44 156H56L63 131L67 155H94Q103 146 84 143L82 119Z" fill="#594052" />
      <path d="M35 145L54 146M70 145L86 143" stroke={gold} strokeWidth="4" />
      <path d="M41 88Q18 91 19 124L34 127L42 106M85 89Q105 91 106 124L94 127L79 105" fill={coat} />
      <circle cx="27" cy="126" r="8" fill={skin} />
      <circle cx="99" cy="126" r="8" fill={skin} />
      <path fill={"url(#" + key + "coat)"} d="M40 84Q65 78 87 88L94 130Q67 141 31 130Z" />
      {braid && <path d="M49 89L80 90L82 126Q63 133 43 126Z" fill={cream} strokeWidth="2" />}
      <path d="M40 101L73 117L90 116L91 126Q65 126 36 109Z" fill="#995432" strokeWidth="2.5" />
      <circle cx="65" cy="117" r="5" fill={gold} />
      <path
        d="M33 87L45 80L90 86Q92 106 68 101L62 109L52 100L58 96Z"
        fill={temple ? "#dfaa70" : id % 2 === 0 ? "#eb7947" : "#58cbb6"}
      />
      <path d="M63 16Q17 14 15 54L21 82L42 79L92 82Q121 63 102 37Q100 19 63 16" fill={hair} />
      <ellipse cx="22" cy="69" rx="8" ry="11" fill={skin} />
      <path d="M29 36C23 82 32 92 64 92Q109 92 101 40Z" fill={"url(#" + key + "skin)"} />
      <path
        d="M15 66Q4 47 26 24Q11 14 35 18Q44 6 69 13Q85 0 91 23Q113 29 107 56Q87 55 74 35Q69 51 48 53L53 42Q37 58 31 56L25 79Z"
        fill={"url(#" + key + "hair)"}
      />
      <path
        d="M35 26Q47 15 68 19M38 31Q51 19 63 25"
        stroke="#ffe0a2"
        strokeWidth="4"
        opacity=".37"
        fill="none"
      />
      {hat && (
        <g>
          <path
            d={
              id === 0
                ? "M23 32Q8 10 39 12Q58 -4 73 10Q102 1 101 29L93 36Z"
                : "M26 31L31 16Q50 2 82 10L96 32Z"
            }
            fill={id === 0 ? cream : coat}
          />
          <path d="M19 30Q57 21 102 31L113 38Q75 32 18 42Z" fill={id === 0 ? cream : gold} />
          <path
            d="M78 26Q67 16 81 15Q94 11 89 21L83 29Z"
            fill={id === 0 ? "#d77b52" : coat}
            strokeWidth="2"
          />
        </g>
      )}
      {temple && spark(25, 63, 0.95)}
      {id === 2 && <path d="M28 66L54 84L83 83L102 70Q89 111 57 99L49 105Q29 88 28 66" fill={hair} />}
      {[49, 85].map((cx) => (
        <g key={cx}>
          <path d={"M" + (cx - 5) + " 58q5 -4 11 0"} stroke={hair} fill="none" />
          <ellipse cx={cx} cy="68" rx="4" ry="6" fill={outline} strokeWidth="1.5" />
          <circle cx={cx} cy="65" r="1.7" fill="#fff" stroke="none" />
          <ellipse cx={cx - 2} cy="78" rx="6" ry="2.8" fill="#d65d54" opacity=".46" stroke="none" />
          {specs && <circle cx={cx} cy="68" r="13" strokeWidth="2" fill="#96eaff2b" />}
        </g>
      ))}
      {specs && <path d="M62 65Q67 62 72 65" fill="none" strokeWidth="2" />}
      <path d="M60 79Q67 85 74 79" fill="none" strokeWidth="2.4" />
      {braid && (
        <g transform="translate(22 46)">
          {[0, 72, 144, 216, 288].map((d) => (
            <ellipse
              key={d}
              transform={"rotate(" + d + ")"}
              cy="-6"
              rx="4"
              ry="6"
              fill={cream}
              strokeWidth="1.2"
            />
          ))}
          <circle r="4" fill={gold} strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}
