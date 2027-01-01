import { memo, useId, type ReactNode } from "react";
import { TITANS } from "./titans";

// Each portrait has a mirrored silhouette and a central piece that overlaps
// both halves. Gradients are scoped to one portrait, including in the lobby.
const palettes = [
  ["#0f2430", "#123747", "#175565", "#338374", "#7ad58b", "#d8ffc5", "#76faff"],
  ["#130e33", "#291844", "#523779", "#8669ae", "#ceb0f1", "#ffedff", "#ff9fdd"],
  ["#091930", "#142950", "#1b4585", "#237cad", "#51dce8", "#d2fffa", "#ff8449"],
  ["#101e24", "#192f31", "#175449", "#277854", "#64c77a", "#b8ffbd", "#ffe85d"],
  ["#101632", "#171e4f", "#283b85", "#4273c7", "#73dfff", "#deffff", "#fff279"],
  ["#230f29", "#44203c", "#812942", "#b54439", "#ff9951", "#ffde91", "#fff178"],
];

type Paint = ReturnType<typeof paint>;
function paint(index: number, key: string, calm: boolean) {
  const [ink, shade, shadow, mid, light, rim, eye] = palettes[index];
  const ref = (name: string) => "url(#" + key + name + ")";
  return {
    ink,
    shade,
    shadow,
    mid,
    light,
    rim,
    calm,
    eye: calm ? "#86ffc1" : eye,
    coat: ref("coat"),
    blade: ref("blade"),
    gold: ref("gold"),
    iris: ref("iris"),
    glow: ref("glow"),
    gem: ref("gem"),
  };
}

function Pigments({ id, p }: { id: string; p: Paint }) {
  return (
    <defs>
      <linearGradient id={id + "coat"} x1="20%" y1="0%" x2="70%" y2="100%">
        <stop stopColor={p.light} />
        <stop offset=".37" stopColor={p.mid} />
        <stop offset=".74" stopColor={p.shadow} />
        <stop offset="1" stopColor={p.shade} />
      </linearGradient>
      <linearGradient id={id + "blade"} x1="80%" y1="0%" x2="35%" y2="90%">
        <stop stopColor={p.rim} />
        <stop offset=".3" stopColor={p.light} />
        <stop offset=".63" stopColor={p.mid} />
        <stop offset="1" stopColor={p.shadow} />
      </linearGradient>
      <linearGradient id={id + "gold"} x1="15%" y1="0%" x2="55%" y2="100%">
        <stop stopColor="#fff7c0" />
        <stop offset=".28" stopColor="#ffdc72" />
        <stop offset=".62" stopColor="#c58437" />
        <stop offset=".80" stopColor="#f4b65b" />
        <stop offset="1" stopColor="#81452c" />
      </linearGradient>
      <radialGradient id={id + "iris"} cx=".43" cy=".35" r=".7">
        <stop stopColor="#fffff8" />
        <stop offset=".33" stopColor={p.eye} />
        <stop offset=".75" stopColor={p.eye} />
        <stop offset="1" stopColor={p.shadow} />
      </radialGradient>
      <radialGradient id={id + "glow"}>
        <stop stopColor={p.eye} stopOpacity=".84" />
        <stop offset="1" stopColor={p.eye} stopOpacity="0" />
      </radialGradient>
      <radialGradient id={id + "gem"} cx=".38" cy=".25" r=".79">
        <stop stopColor="white" />
        <stop offset=".36" stopColor={p.rim} />
        <stop offset=".77" stopColor={p.light} />
        <stop offset="1" stopColor={p.mid} />
      </radialGradient>
    </defs>
  );
}

type Portrait = (p: Paint) => [ReactNode, ReactNode];

function Jewel({ p, x = 0, y, k = 1 }: { p: Paint; x?: number; y: number; k?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <path d="M0-20Q3-11 13 0Q5 8 0 20Q-5 8-13 0Q-3-11 0-20Z" fill={p.gold} stroke={p.ink} strokeWidth="2" />
      <path d="M0-13L8 0L0 13L-8 0Z" fill={p.gem} stroke={p.shade} strokeWidth="1.5" />
      <path d="M-5 0L0-10L2-1L0 4Z" fill="#ffffec" />
    </g>
  );
}

function Eye({
  p,
  x,
  y,
  angle = 0,
  k = 1,
  slit = false,
}: {
  p: Paint;
  x: number;
  y: number;
  angle?: number;
  k?: number;
  slit?: boolean;
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${p.calm ? angle * 0.35 : angle}) scale(${k})`}>
      <path d="M-29 1C-11-18 17-11 31-5Q28 0 22 1Q-1 24-29 1Z" fill={p.ink} />
      <ellipse rx="37" ry="19" fill={p.glow} opacity=".53" />
      <path d="M-20 1Q-4-8 21-4Q8 10-7 7Z" fill={p.iris} />
      <path d={slit && !p.calm ? "M-2-6Q5-3 0 8Q-6 3-2-6" : "M-7-5Q-10 5 0 7Q8 6 6-5Z"} fill={p.ink} />
      <path d="M-26-1Q-5-15 32-9Q29-6 28-5Q-6-10-26-1" fill={p.ink} />
      <ellipse cx={slit ? -6 : -4} cy="-2" rx="3.3" ry="2.4" fill="white" />
      <path d="M-15 9Q-3 17 10 10Q-4 21-15 9" fill={p.rim} />
    </g>
  );
}

function Spark({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${k})`}
      d="M0-12Q1-1 8 0Q1 1 0 12Q-1 1-8 0Q-1-1 0-12"
      fill="#ffffdd"
    />
  );
}

const stag: Portrait = (p) => [
  <>
    {/* Tall antler tines, spring leaves and suspended seed. */}
    <path
      d="M41 128C48 95 73 87 81 71Q97 47 84 17Q100 30 98 50C111 37 120 25 120 5Q133 18 123 37L138 29Q134 42 116 49Q100 60 94 78C125 68 152 77 165 51Q173 35 163 14Q178 25 178 45Q193 37 199 17Q205 41 179 56L201 53Q190 66 170 65Q148 89 116 89Q83 90 61 131Z"
      fill={p.gold}
      stroke={p.ink}
      strokeWidth="4"
    />
    <path
      d="M49 120Q73 82 109 81Q161 79 174 51M85 81Q90 62 108 49Q125 35 123 17"
      fill="none"
      stroke="#fff4b1"
      strokeWidth="2.5"
    />
    <path
      d="M122 78Q122 62 113 55Q132 54 135 73Q145 43 159 43Q160 65 134 76"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="2.7"
    />
    <path d="M132 76L152 51L137 74ZM127 77L120 61L131 75" fill={p.rim} />
    <Spark x={103} y={80} k={0.84} />
    <Spark x={188} y={39} k={0.53} />
    <path d="M173 64V90M152 79V94" stroke="#ffdf8d" strokeWidth="1.7" />
    <Jewel p={p} x={173} y={99} k={0.62} />
    <circle cx="152" cy="96" r="3" fill="#fff49e" />
    <path
      d="M47 125Q97 96 144 106Q123 113 116 131Q100 155 65 147Q107 174 132 158L119 177L135 175Q115 218 55 215L72 224Q51 234 0 246V99Z"
      fill={p.coat}
      stroke={p.ink}
      strokeWidth="5"
    />
    <path d="M69 131Q90 111 127 111Q107 118 105 130Q89 145 68 141" fill={p.shade} />
    <path
      d="M72 137Q100 132 113 120Q105 141 72 141M37 190Q104 199 129 171Q111 203 44 206L61 214L20 226"
      fill={p.shadow}
    />
    <path d="M40 190Q97 195 113 175Q88 189 69 175L88 175Q70 159 62 151Z" fill={p.light} />
    <path
      d="M0 94Q58 84 77 142Q86 162 106 164Q90 180 65 165Q65 197 29 208L16 231L0 242"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="4.5"
    />
    <path d="M0 106Q20 78 46 72Q24 96 67 114Q37 109 22 128Z" fill={p.coat} stroke={p.ink} strokeWidth="3.5" />
    <path d="M0 110Q24 137 69 116Q67 132 82 146L56 143Q47 165 23 169Q14 183 0 218Z" fill={p.shade} />
    <path
      d="M0 104Q41 144 72 107Q59 138 35 134L0 126ZM72 149Q60 170 31 182L21 204Q62 199 69 181Q40 197 44 184Q68 168 72 149Z"
      fill={p.gold}
    />
    <path d="M51 165Q65 161 76 157Q69 174 51 174Z" fill={p.rim} />
    <path d="M90 124Q98 116 111 116L91 130L96 124ZM56 203Q105 211 128 181Q112 207 56 203" fill={p.light} />
    <path
      d="M83 183Q93 190 113 184L104 190Q93 192 83 183M15 102Q22 94 32 91Q26 98 32 106Q24 95 15 102"
      fill={p.rim}
    />
    <path d="M8 119Q41 140 64 116" fill="none" stroke="#fff9bf" strokeWidth="1.8" />
    <circle cx="66" cy="170" r="3" fill="#ffefbb" />
    <circle cx="57" cy="175" r="1.8" fill="#fffdee" />
    <Eye p={p} x={36} y={145} angle={-11} k={0.93} />
    <path
      d="M0 112Q19 131 15 155L30 184Q42 200 26 215L0 224"
      fill={p.coat}
      stroke={p.ink}
      strokeWidth="3.5"
    />
    <path d="M5 137Q9 170 25 186Q12 180 5 182" fill={p.rim} />
  </>,
  <>
    <path d="M0 115Q8 127 4 153L0 179L-4 153Q-8 127 0 115Z" fill={p.blade} />
    <path
      d="M-26 193C-25 173 25 173 26 193Q23 214 0 216Q-23 214-26 193"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="3"
    />
    <path d="M-23 191Q0 183 23 191Q18 204 0 205Q-18 204-23 191" fill={p.ink} />
    <path d="M-14 191Q0 185 13 191L-4 194" fill={p.mid} />
    <path d="M-15 203Q0 222 15 203Q0 216-15 203" fill={p.rim} />
    <path d="M-24 85Q0 110 24 85Q23 108 0 118Q-23 108-24 85" fill={p.gold} stroke={p.ink} strokeWidth="3" />
    <Jewel p={p} y={107} k={0.86} />
    <Jewel p={p} y={235} k={1.04} />
  </>,
];
const owl: Portrait = (p) => [
  <>
    {/* A fan of glass feathers behind each owl cheek. */}
    <path
      d="M0 75Q116 26 186 32Q159 45 147 74Q192 64 200 44Q209 77 176 100Q201 102 211 93Q206 121 171 136L201 128Q187 158 151 166L173 165Q154 189 123 195L140 197Q107 222 62 224L69 232Q23 232 0 258Z"
      fill={p.coat}
      stroke={p.ink}
      strokeWidth="5"
    />
    {[0, 1, 2, 3].map((i) => (
      <g key={i} transform={`rotate(${i * 15} 0 84) translate(${-i * 9} 0)`}>
        <path d="M84 98Q157 102 185 58Q173 106 88 122" fill={p.blade} stroke={p.shade} strokeWidth="3.5" />
        <path d="M121 105Q151 96 173 80Q152 105 121 105" fill={p.rim} />
      </g>
    ))}
    <path
      d="M0 63Q45 21 117 17L99 39Q139 36 156 14Q155 53 131 75Q169 107 136 153L159 146Q148 166 122 176L138 178Q118 201 85 194Q60 217 0 226"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="5"
    />
    <path d="M5 176Q49 214 104 177L83 200L65 194L46 213L21 202L0 222Z" fill={p.shade} />
    <path
      d="M0 81Q24 47 83 45Q126 43 146 29Q131 60 97 70Q144 90 132 137Q120 174 75 182Q41 188 0 149Z"
      fill={p.coat}
      stroke={p.ink}
      strokeWidth="3.5"
    />
    <path d="M8 123Q67 168 106 140Q90 187 42 172L24 167" fill={p.light} />
    <circle cx="66" cy="122" r="52" fill={p.shade} stroke={p.gold} strokeWidth="5" />
    <circle cx="66" cy="122" r="42" fill={p.ink} />
    <circle cx="66" cy="122" r="35" fill={p.glow} />
    <circle cx="66" cy="122" r="25" fill={p.iris} stroke={p.ink} strokeWidth="3" />
    <circle cx="64" cy="122" r="13" fill={p.ink} />
    <path d="M71 100Q71 112 83 112Q71 113 71 125Q70 113 59 112Q70 112 71 100" fill="#ffffec" />
    <circle cx="55" cy="131" r="3.5" fill="#fff3ba" />
    <path
      d="M8 109Q10 63 84 54Q131 46 154 12Q161 61 110 75Q50 64 21 116Z"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="4"
    />
    <path d="M20 92Q42 63 97 60Q139 52 148 31Q119 58 79 56Q38 58 20 92" fill={p.rim} />
    <path d="M0 80Q53 59 76 8Q79 55 42 71L14 95Z" fill={p.gold} stroke={p.ink} strokeWidth="3.6" />
    <path d="M4 197L22 217L46 209Q19 233 0 241" fill={p.blade} />
    <path
      d="M5 183Q42 212 85 191Q71 203 51 203L44 208Q22 204 5 183M77 180Q118 171 128 125Q125 177 77 180"
      fill={p.rim}
    />
    <path d="M26 179Q51 186 66 181L55 194ZM104 20L88 43L109 32L99 41L72 44Z" fill={p.light} />
    <path d="M74 210Q93 211 119 196Q96 218 74 210M124 181L151 160L147 169Z" fill={p.light} />
    <Spark x={119} y={57} k={0.74} />
    <Spark x={143} y={147} k={0.48} />
    <Jewel p={p} x={107} y={179} k={0.52} />
  </>,
  <>
    <path d="M-19 132Q0 108 19 132L0 179Z" fill={p.gold} stroke={p.ink} strokeWidth="5" />
    <path d="M-13 133Q-1 116 10 132L-2 137L0 166" fill="#fff2b0" />
    <path
      d="M-37 52Q-24 69 0 42Q22 69 37 52Q43 89 0 108Q-43 89-37 52"
      fill={p.coat}
      stroke={p.ink}
      strokeWidth="4"
    />
    <Jewel p={p} y={75} k={1.3} />
    <Jewel p={p} y={210} k={0.77} />
  </>,
];

const dragon: Portrait = (p) => [
  <>
    <path
      d="M30 90Q46 45 54 12Q83 51 79 78Q129 50 142 6Q157 47 125 82Q167 78 183 49Q186 85 149 102Q188 103 196 80Q195 128 157 137Q184 141 189 128Q172 169 135 175L152 185L112 196L136 201Q104 235 59 228L86 236L0 255V126Z"
      fill={p.coat}
      stroke={p.ink}
      strokeWidth="5.5"
    />
    <path
      d="M50 72Q55 48 54 21Q73 52 66 66L61 53ZM74 102Q109 76 142 16Q149 69 74 102"
      fill={p.blade}
      stroke={p.shade}
      strokeWidth="3"
    />
    <path d="M90 95Q117 66 137 37Q120 81 90 95M40 107Q59 70 41 45L17 78" fill={p.gold} />
    {[0, 1, 2].map((i) => (
      <g key={i} transform={`translate(${-i * 8} ${i * 34})`}>
        <path
          d="M53 109Q142 108 178 65Q170 110 104 123L130 126Q99 149 60 142"
          fill={p.blade}
          stroke={p.ink}
          strokeWidth="4"
        />
        <path d="M71 117Q151 107 167 84Q137 105 78 109" fill={p.rim} />
      </g>
    ))}
    <path
      d="M0 65Q91 62 126 116L111 116Q87 165 136 161L116 176L87 182Q101 205 125 201Q99 226 51 222Q43 245 0 244"
      fill={p.coat}
      stroke={p.ink}
      strokeWidth="5"
    />
    <path d="M24 128Q44 94 109 106Q78 116 83 149Q84 174 47 184L14 166Z" fill={p.shade} />
    <path d="M67 149L94 127Q89 150 102 157L74 161L55 187L47 182L56 158Z" fill={p.gold} />
    <path
      d="M0 93Q49 109 68 85Q109 67 124 69Q120 85 94 102Q69 100 19 139L0 136Z"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="4"
    />
    <path d="M27 120Q42 101 74 89L103 81Q87 96 65 96" fill={p.rim} />
    <Eye p={p} x={49} y={135} angle={-14} slit k={1.05} />
    <path
      d="M55 199Q75 166 109 159L99 173L126 168Q103 198 61 213"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="4"
    />
    <path
      d="M0 126Q18 120 31 163Q44 187 84 190Q104 199 56 226Q38 244 0 247"
      fill={p.coat}
      stroke={p.ink}
      strokeWidth="4"
    />
    <path d="M0 164Q44 171 43 192L94 180Q76 224 0 220Z" fill={p.ink} />
    <path d="M48 193L66 190L57 223Q49 218 48 193" fill="#fff6cb" stroke={p.ink} strokeWidth="3" />
    <path d="M98 143L122 153L109 154ZM95 88L113 72L102 86ZM74 125L94 111L89 121Z" fill={p.rim} />
    <path d="M88 156L109 131L103 144ZM102 187L120 174L112 185Z" fill={p.light} />
    <Spark x={147} y={99} k={0.79} />
    <Spark x={139} y={36} k={0.6} />
    <path d="M0 216Q33 226 69 210Q49 237 0 231" fill={p.mid} />
  </>,
  <>
    <path d="M-35 77Q-16 67 0 33Q17 66 35 77L0 137Z" fill={p.gold} stroke={p.ink} strokeWidth="4" />
    <path d="M-27 79Q0 68 27 79L0 122Z" fill={p.blade} />
    <Jewel p={p} y={79} k={1.16} />
    <path
      d="M0 140L-18 159Q-52 167-48 195Q0 221 48 195Q51 167 18 159Z"
      fill={p.coat}
      stroke={p.ink}
      strokeWidth="4"
    />
    <path d="M-32 174Q-16 171-12 190Q-22 192-32 174M32 174Q16 171 12 190Q22 192 32 174" fill={p.ink} />
    <path d="M-12 200Q0 210 12 200Q0 215-12 200" fill={p.light} />
    <path d="M-14 219L0 220L14 219L9 231L0 238L-9 231Z" fill={p.mid} />
    <path d="M-15 225L0 228L15 225L0 233Z" fill={p.light} />
    <path d="M-14 166L0 156L14 166L0 165Z" fill={p.rim} />
  </>,
];
const aldor: Portrait = (p) => [
  <>
    {/* A split oak crown, root whiskers and hanging vines. */}
    <path
      d="M37 110Q65 89 65 54L81 23L78 75Q102 61 108 30L113 5Q126 15 117 45L122 54Q165 52 162 12Q180 17 174 49Q189 40 192 22L200 57Q180 91 120 77L101 76Q82 115 56 136Z"
      fill={p.coat}
      stroke={p.ink}
      strokeWidth="5"
    />
    <path
      d="M44 117Q59 99 72 88L112 60L113 28L119 61Q167 61 168 30Q164 68 125 69L181 69L115 73Q71 89 44 117"
      fill={p.light}
    />
    <path
      d="M97 86Q108 59 145 77Q150 112 173 116Q145 116 135 95L136 126Q117 114 121 92L102 111"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="3.5"
    />
    <path
      d="M43 149Q102 112 154 110Q138 129 116 138Q148 139 171 169L191 215Q164 186 130 186L143 230Q109 210 96 181Q91 209 83 234L50 206Z"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="5"
    />
    <path d="M61 159Q148 128 173 193Q146 146 97 164L124 193L133 213L98 180L77 165Z" fill={p.shade} />
    <path
      d="M0 81L15 51L22 78L55 53L46 90L82 81L76 117L110 103L98 126L127 129L101 160Q95 178 113 198L85 190L66 221L71 247L41 225L24 252L0 261"
      fill={p.coat}
      stroke={p.ink}
      strokeWidth="4.7"
    />
    <path d="M0 117Q32 109 88 135L78 172L65 170Q78 209 42 220L37 189L0 201" fill={p.shade} />
    <path d="M5 178L9 137L19 157L34 168L20 176L36 182L21 200L2 192Z" fill={p.blade} />
    <path d="M22 215L63 196L62 210L45 212L29 239Z" fill={p.blade} />
    <path
      d="M0 129L38 89L56 98L94 90L72 125L104 112L71 143Q31 114 0 145Z"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="4.3"
    />
    <path d="M9 127L45 99L55 104L85 95L58 112L43 107Z" fill={p.rim} />
    <Eye p={p} x={43} y={147} angle={-15} k={1.12} />
    <path d="M30 160L69 159L112 133Q94 161 70 164L79 179Q61 189 42 173L58 183Z" fill={p.light} />
    <path d="M45 168L58 162L68 173L58 188Z" fill={p.gold} />
    <path
      d="M87 176Q150 201 156 155Q165 219 87 176M140 183Q156 197 160 219L171 219Q165 194 140 183Z"
      fill={p.light}
      stroke={p.shade}
      strokeWidth="2"
    />
    <path
      d="M98 79Q120 44 170 62Q122 55 98 79ZM122 84L137 82L140 106ZM58 216L39 228L53 208ZM78 178Q99 175 112 157Q91 169 78 165ZM82 203L96 192L88 216Z"
      fill={p.mid}
    />
    <path
      d="M82 153L98 148L86 161ZM64 114L83 101L73 111ZM118 71Q155 55 189 60Q136 61 118 71M109 65Q117 26 111 19Q112 54 109 65"
      fill={p.rim}
    />
    <Spark x={153} y={65} k={0.71} />
    <circle cx="165" cy="219" r="6" fill={p.gem} stroke={p.ink} strokeWidth="2.5" />
  </>,
  <>
    <path d="M0 65L28 100L0 144L-28 100Z" fill={p.coat} stroke={p.ink} strokeWidth="4" />
    <path d="M0 81L15 103L0 130L-15 103Z" fill="none" stroke={p.rim} strokeWidth="3" />
    <Jewel p={p} y={102} k={0.63} />
    <path d="M-23 169L0 133L23 169L0 184Z" fill={p.coat} stroke={p.ink} strokeWidth="4" />
    <path d="M-11 164L0 145L-2 176ZM-38 192Q0 183 38 192L0 203Z" fill={p.rim} />
    <path d="M-27 202L0 217L27 202L0 249Z" fill={p.shade} />
    <Jewel p={p} y={225} k={0.79} />
  </>,
];

const ourka: Portrait = (p) => [
  <>
    {/* Lightning edged pinions. */}
    <path
      d="M47 125L85 38L100 82Q150 72 180 9L173 76L200 55Q190 108 132 118L186 105L152 143L205 166Q144 165 120 185L177 210L113 204L138 249L70 213L0 226V119Z"
      fill={p.coat}
      stroke={p.ink}
      strokeWidth="5"
    />
    <path d="M76 104L84 59L95 94Q149 79 174 34L149 91L187 74Q168 113 110 112L136 88Z" fill={p.blade} />
    <path d="M84 113L148 85L127 102L179 84L160 102L89 126Z" fill={p.ink} />
    <path d="M70 128Q117 107 183 119L148 144Q112 160 73 154Z" fill={p.blade} stroke={p.ink} strokeWidth="4" />
    <path d="M68 151L116 121L153 127L145 135L187 164L128 151L139 139L114 134Z" fill={p.rim} />
    <path
      d="M66 159L132 173L120 184L159 206L96 189L125 230L64 199"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="4"
    />
    <path
      d="M0 52L24 36L29 70L61 24L61 81L112 46L90 99Q92 137 126 152L96 156L111 174L56 189L85 204L55 203L0 249"
      fill={p.coat}
      stroke={p.ink}
      strokeWidth="5"
    />
    <path d="M26 185Q34 132 108 145L76 157L90 163L35 185L55 203L41 196L0 223V155Z" fill={p.shade} />
    <path
      d="M0 99L46 67L34 91L71 74L58 103L82 109L54 135L18 142L10 135Z"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="4"
    />
    <path d="M11 111L52 88L29 110L53 114L44 123L86 95L107 105L74 136L15 143Z" fill={p.light} />
    <path
      d="M6 138L32 121L86 94L91 79L166 49L149 88L158 89Q128 121 84 120L17 153Z"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="5"
    />
    <path d="M42 126L99 89L152 61L101 99L126 89L90 115L89 106" fill={p.rim} />
    <Eye p={p} x={50} y={151} angle={-21} k={1.25} />
    <path d="M43 176L79 155L68 175L102 164L52 192L56 179L12 211Z" fill={p.light} />
    <path d="M10 214L55 189L38 206L67 198L15 233Z" fill={p.rim} />
    <path
      d="M80 185L109 193L117 208L105 198L110 202ZM80 128L141 107L119 110ZM58 65L63 47L66 59L87 41L72 65Z"
      fill={p.light}
    />
    <Spark x={125} y={76} k={0.86} />
    <Spark x={86} y={185} k={0.47} />
    <path d="M139 55L148 11L139 27L122 8L125 59Z" fill={p.gem} stroke={p.ink} strokeWidth="3.5" />
  </>,
  <>
    <path d="M0 13L27 84L19 130L0 160L-19 130L-27 84Z" fill={p.blade} stroke={p.ink} strokeWidth="5" />
    <path d="M-8 71L0 34L8 71L0 63Z" fill={p.rim} />
    <Jewel p={p} y={91} k={1.27} />
    <path
      d="M0 126Q17 138 28 171Q18 191 0 217Q-18 191-28 171Q-17 138 0 126"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="5"
    />
    <path d="M0 148L18 166L0 202Z" fill={p.shade} />
    <path d="M-18 166L0 148L-3 192Z" fill={p.rim} />
    <path d="M-4 228L0 221L4 228L0 235Z" fill={p.gem} />
  </>,
];

const vesper: Portrait = (p) => [
  <>
    {/* Membrane stays visible behind the horned mask. */}
    <path
      d="M15 183Q85 81 123 31L135 41L152 7Q158 67 183 94Q207 147 173 222Q168 179 143 174Q125 179 126 224Q110 197 91 203Q71 204 55 245L0 227Z"
      fill={p.shade}
      stroke={p.ink}
      strokeWidth="5"
    />
    <path
      d="M161 92Q197 135 176 195Q169 175 151 166ZM144 64Q174 87 153 94Q123 161 117 200Q102 184 90 193ZM70 198Q90 126 124 98Q63 136 42 175Z"
      fill={p.coat}
    />
    <path
      d="M43 146Q138 87 143 49L151 19Q153 66 168 81Q183 94 189 137L166 98L159 138L152 113L139 154L141 108L91 149L110 125Z"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="4"
    />
    <path d="M136 92L150 57L160 86L150 78Z" fill={p.rim} />
    <path
      d="M0 50L17 71Q44 65 53 6Q87 44 69 84Q113 88 120 74L108 117L130 126L103 139L118 154L72 186L92 222L49 209Q21 243 0 254"
      fill={p.coat}
      stroke={p.ink}
      strokeWidth="5"
    />
    <path d="M38 81Q60 57 56 20Q85 72 44 97Z" fill={p.blade} stroke={p.ink} strokeWidth="3.5" />
    <path d="M42 125Q91 70 110 90Q105 117 86 122Q83 143 111 146L73 172L79 198L0 226V138Z" fill={p.shade} />
    <path
      d="M0 97L48 108L87 92Q83 115 99 129L77 122Q54 140 60 162L33 152L22 166L0 135Z"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="4"
    />
    <path d="M15 129Q66 115 110 96L99 117L48 135Z" fill={p.ink} />
    <Eye p={p} x={39} y={145} k={1.02} angle={-22} slit />
    <path
      d="M11 180L49 160L82 143L66 169L86 169L38 198L52 171Z"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="4"
    />
    <path d="M11 122Q42 105 85 102L92 88Q67 96 51 84L65 97L20 101Z" fill={p.gold} />
    <path
      d="M29 193Q71 170 109 161Q93 187 52 211L62 202L0 229V198Z"
      fill={p.shadow}
      stroke={p.ink}
      strokeWidth="4"
    />
    <path d="M0 186L57 181Q58 221 0 223Z" fill={p.ink} />
    <path d="M136 101L120 167L111 152L99 168ZM169 120Q180 134 177 167L163 139Z" fill={p.mid} />
    <path
      d="M45 75Q67 54 62 37Q64 68 45 75M59 102L86 98L80 108L74 104L55 108ZM50 192L82 177L58 197Z"
      fill={p.light}
    />
    <Spark x={149} y={73} k={0.9} />
    <Spark x={50} y={71} k={0.56} />
    <path d="M24 193L43 182L35 219Q22 208 24 193" fill="#fff4da" stroke={p.ink} strokeWidth="3.2" />
  </>,
  <>
    <path d="M0 29L15 76L39 84L0 141L-39 84L-15 76Z" fill={p.coat} stroke={p.ink} strokeWidth="4" />
    <path d="M-22 84L0 67L22 84L0 121Z" fill={p.shade} />
    <Jewel p={p} y={89} k={1.02} />
    <path
      d="M0 135Q12 158 36 168L25 190Q0 204-25 190L-36 168Q-12 158 0 135"
      fill={p.blade}
      stroke={p.ink}
      strokeWidth="4"
    />
    <path d="M-27 174L-8 179L0 188L8 179L27 174L19 186L0 192L-19 186Z" fill={p.ink} />
    <path d="M-23 219L0 229L23 219L0 247Z" fill={p.gold} />
  </>,
];

const portraits = [stag, owl, dragon, aldor, ourka, vesper];
const PortraitArt = memo(function PortraitArt({
  index,
  calm = false,
  label,
  className,
}: {
  index: number;
  calm?: boolean;
  label?: string;
  className?: string;
}) {
  const id = useId().replace(/:/g, "");
  const p = paint(index, id, calm);
  const [half, center] = portraits[index](p);
  return (
    <svg
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      viewBox="-218 -2 436 270"
      strokeLinejoin="round"
      strokeLinecap="round"
      shapeRendering="geometricPrecision"
    >
      <Pigments id={id} p={p} />
      <g id={id + "side"}>{half}</g>
      <use href={"#" + id + "side"} transform="translate(.25 0) scale(-1 1)" />
      {center}
      {calm &&
        [-1, 1].map((side) => (
          <g key={side} transform={`scale(${side} 1)`}>
            <path d="M61 236Q161 222 197 150Q178 217 61 236" fill={p.eye} />
            <Spark x={131} y={220} k={1.4} />
            <Spark x={159} y={206} k={0.55} />
            <Spark x={181} y={185} />
            <circle cx="106" cy="232" r="3" fill={p.eye} />
          </g>
        ))}
    </svg>
  );
});
export function TitanArt({ stage, calm = false }: { stage: number; calm?: boolean }) {
  return <PortraitArt index={stage} calm={calm} label={TITANS[stage].name} />;
}
export function GiantArt({ stage, className }: { stage: number; className: string }) {
  return <PortraitArt index={3 + (stage % 3)} className={className} />;
}
