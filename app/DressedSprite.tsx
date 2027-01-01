"use client";

import { memo, useId } from "react";
import { collection, type Wardrobe } from "./wardrobe";
import { pieceSet, type Legend } from "./legend";

// One illustrated rig for the field, wardrobe, saddle, avatar and card.
// Ground anchor (80, 278), shoulder (74, 145), hips (80, 193).
const ink = "#221d35",
  gold = "#ffda82",
  shine = "#fff2b0";
function Hat({ hat, band }: { hat: number; band: string }) {
  const fabric = [band, band, "#bd3954", "#217c67", "#38467a", "#eb9633"][hat];
  return (
    <g stroke={ink} strokeWidth="3" strokeLinejoin="round" fill={fabric}>
      {hat === 1 && (
        <>
          <path d="M56 77Q35 67 22 80L31 82L28 95Q42 95 56 77M55 77Q30 84 39 105L57 85Z" />
          <path d="M46 73Q83 60 128 77L126 89Q75 75 47 89Z" />
          <path d="M54 78Q85 69 119 80" stroke={shine} fill="none" strokeWidth="2" />
          <path d="M68 77l6-9 8 8-7 9Z" fill={gold} />
        </>
      )}
      {hat === 2 && (
        <>
          <path fill={gold} d="M81 51l-5-14 8-2 6 14Z" />
          <path d="M49 85C25 84 21 54 57 47C92 35 129 50 132 75Q102 64 49 85Z" />
          <path d="M35 68Q47 41 96 48Q71 49 57 67Z" fill="#ff8490" stroke="none" />
          <path d="M49 77Q85 56 132 73L126 83Q95 68 51 86Z" fill="#6a2544" />
          <circle cx="106" cy="61" r="6" fill={gold} />
        </>
      )}
      {hat === 3 && (
        <>
          <path d="M42 70Q90 57 90 33Q129 50 121 77C152 78 151 87 124 86Q66 76 31 90Q15 81 42 70Z" />
          <path d="M40 74Q81 55 122 73L122 78Q83 64 40 80Z" fill={band} strokeWidth="1.5" />
          <path d="M59 73Q23 70 25 36Q48 38 59 73Z" fill={gold} />
          <path d="M59 73L34 47" fill="none" strokeWidth="1.5" />
          <circle cx="59" cy="73" r="5" fill="#62f6be" />
        </>
      )}
      {hat === 4 && (
        <>
          <path d="M50 72Q97 55 135 73L130 90Q92 76 52 95L43 87Z" />
          <path fill="#44eaff" d="M64 76Q97 66 130 75L126 84Q96 75 70 85Z" strokeWidth="1.5" />
          <path d="M82 74l9-1-6 7-10 2Z" fill="white" stroke="none" />
          <circle cx="55" cy="83" r="10" fill={gold} />
        </>
      )}
      {hat === 5 && (
        <>
          <path d="M49 90L43 60L65 71L69 48L89 64L108 38L116 66L135 57L126 86Q93 69 49 90Z" fill={gold} />
          <path d="M51 80Q89 66 126 78" stroke="#ad592e" fill="none" />
          <path d="M94 68L108 48L117 68L106 81Z" fill="#52e3e3" />
          <path fill="white" stroke="none" d="M101 67L109 55L106 69Z" />
        </>
      )}
    </g>
  );
}
export function HatSample({ hat, scarf }: { hat: number; scarf: number }) {
  return (
    <svg className="hat-sample" viewBox="14 27 140 86" aria-hidden="true">
      <Hat hat={hat} band={collection.scarf[scarf].color} />
    </svg>
  );
}

function Walker({
  wardrobe,
  legend,
  portrait = false,
  rider = false,
}: {
  wardrobe: Wardrobe;
  legend?: Legend;
  portrait?: boolean;
  rider?: boolean;
}) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const paint = (name: string) => "url(#" + id + name + ")";
  const coat = collection.jacket[wardrobe.jacket].color;
  const scarf = collection.scarf[wardrobe.scarf].color;
  const hair = collection.hair[wardrobe.hair].color;
  const [cape, brace, blade] = (legend?.worn ?? []).map(pieceSet);
  const metal = brace?.metal ?? gold;
  const leg = (far: boolean) => (
    <g data-limb={far ? "far-leg" : "leg"} fill={far ? "#20314c" : "#314563"}>
      <path d="M61 184Q74 174 98 184L98 209L92 235L72 236L62 212Z" />
      <path d="M68 190Q75 215 85 228L73 225Z" fill="#152037" stroke="none" />
      <path d="M66 207L97 201L96 208L68 214Z" fill="#7e4935" strokeWidth="2" />
      <g data-limb="shin">
        <path d="M72 225L95 225L90 261L69 260Z" />
        <path d="M67 236L93 237L89 259Q105 261 108 270L106 277L66 277Q61 270 69 254Z" fill={paint("boot")} />
        <path d="M65 232Q82 238 96 231L96 242Q76 247 64 242Z" fill="#9e5537" />
        <path d="M68 246Q87 253 92 245L91 252L69 255Z" fill="#dd9a51" strokeWidth="2" />
        <path d="M66 271Q86 274 108 270L107 278L65 278Z" fill="#292333" strokeWidth="2" />
        <path d="M88 262Q101 263 102 268L92 268Z" stroke="none" fill="#e1a46a" />
      </g>
    </g>
  );
  const arm = (far: boolean) => (
    <g data-limb={far ? "far-arm" : "arm"}>
      <path d="M62 145Q66 129 82 139Q92 148 87 173L67 179Z" fill={paint("jacket")} />
      <path d="M61 144Q67 130 82 135Q92 138 92 151L64 157Z" fill={brace?.shade ?? "#805035"} />
      <path d="M62 151Q80 151 91 145" fill="none" stroke={metal} strokeWidth="3" />
      <g data-limb="forearm">
        <path d="M67 168L87 164L95 190L82 200Q71 188 67 168Z" fill={paint("jacket")} />
        <path d="M76 190Q87 181 94 185L101 192Q104 199 95 206Q83 210 79 201Z" fill="#57364a" />
        <path d="M80 194L89 192L94 196" stroke="#dc985a" fill="none" strokeWidth="2" />
        <path d="M67 173L89 167L96 185L77 194Z" fill={brace?.shade ?? "#884930"} />
        <path d="M71 178L91 173M76 189L95 182" stroke={metal} strokeWidth="3.5" />
        {brace && (
          <>
            <path d="M64 164Q65 184 78 191L91 179L88 161L75 166Z" fill={brace.hue} />
            <path d="M76 166L83 175L77 184L71 175Z" fill={brace.shade} stroke={metal} strokeWidth="2" />
            <circle cx="77" cy="174" r="2" fill="white" stroke="none" />
          </>
        )}
      </g>
    </g>
  );
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      viewBox={portrait ? "29 30 120 120" : "0 0 160 320"}
      fill="none"
      stroke={ink}
      strokeWidth="3.1"
      strokeLinejoin="round"
      strokeLinecap="round"
      data-rider={rider}
    >
      <defs>
        {Object.entries({
          hair: [hair, "#1d1935"],
          jacket: [coat, "#101a39"],
          scarf: [scarf, "#4c1236"],
          skin: ["#ffdb9a", "#c46b50"],
          boot: ["#a15c39", "#39213a"],
        }).map(([name, [base, shade]]) => (
          <linearGradient key={name} id={id + name} x2=".36" y2="1">
            <stop stopColor={base} />
            <stop offset=".44" stopColor={base} />
            <stop offset="1" stopColor={shade} />
          </linearGradient>
        ))}
        <linearGradient id={id + "satin"} x2=".9" y2=".6">
          <stop stopColor="#fff" stopOpacity=".33" />
          <stop offset=".48" stopColor="#fff" stopOpacity="0" />
          <stop offset=".55" stopColor="#3b1936" stopOpacity=".12" />
          <stop offset="1" stopColor={ink} stopOpacity=".44" />
        </linearGradient>
      </defs>
      {!portrait && !rider && (
        <g transform="translate(9)" opacity=".99">
          {leg(true)}
        </g>
      )}
      {!portrait && !rider && <g transform="translate(-7)">{leg(false)}</g>}
      <g data-limb="body">
        {!portrait && (
          <>
            {arm(true)}
            {cape && (
              <g data-limb="cape">
                <path
                  d="M76 137Q51 138 36 174Q26 194 3 197L12 209L6 217Q48 223 73 190L84 150Z"
                  fill={cape.shade}
                />
                <path d="M72 149Q40 208 8 204Q48 225 75 185Z" fill={cape.hue} stroke="none" />
                <path d="M10 214Q53 217 74 172" stroke={cape.metal} strokeWidth="2.8" />
                <path d="M31 190L34 198L41 199L33 205L28 199L22 198Z" fill={cape.metal} stroke="none" />
              </g>
            )}
            <path d="M67 129Q45 125 35 142Q24 159 32 180L51 189L72 176Z" fill={paint("boot")} />
            <path d="M33 147L62 154L51 167Q21 168 33 147Z" fill="#cb7640" />
            <path d="M40 146L48 150L43 177L36 174Z" fill="#603441" strokeWidth="2" />
            <rect x="36" y="156" width="10" height="9" rx="2" fill={gold} strokeWidth="2" />
            {blade && (
              <g transform="translate(-14 1) rotate(19 55 149)">
                <path d="M49 132L60 132L65 218L54 242L44 217Z" fill={blade.hue} />
                <path d="M54 142L55 230L62 214Z" fill={blade.shade} stroke="none" />
                <path d="M47 148L51 218" stroke="#fff9cd" strokeWidth="2" />
                <path d="M51 103L58 103L60 137L49 137Z" fill={blade.shade} />
                <path d="M31 126L54 135L77 126L69 142L55 150L38 141Z" fill={blade.metal} />
                <circle cx="55" cy="137" r="6" fill={blade.hue} />
                <circle cx="54" cy="104" r="6" fill={blade.metal} />
              </g>
            )}
            <path
              d="M78 122L99 126L112 164L106 179L119 203L96 213L84 205L51 213L61 178L55 157Q51 133 78 122Z"
              fill={paint("jacket")}
            />
            <path
              d="M65 141L68 177L55 207L86 201L95 211L104 206L92 179L95 148Z"
              fill={paint("satin")}
              stroke="none"
            />
            <path d="M97 141L105 177L111 202M57 206L82 199" stroke={gold} strokeWidth="3" />
            <path d="M62 176L104 170L109 181L61 189Z" fill="#663841" />
            <path d="M94 173L106 171L109 182L97 184Z" stroke={gold} strokeWidth="3" />
            <path d="M56 138Q84 134 99 180" stroke="#553347" strokeWidth="9" />
            <path d="M56 138Q84 134 99 180" stroke="#dc9756" strokeWidth="4" />
            <path d="M53 176L74 177L72 196L51 196Z" fill="#bd7141" />
            <circle cx="63" cy="184" r="3" fill={gold} strokeWidth="1" />
          </>
        )}
        <g data-limb="head">
          <path d="M69 111L99 114L99 138L73 141Z" fill={paint("skin")} />
          <path
            fill={paint("hair")}
            d="M57 119L44 126L44 112L32 114L40 98Q21 80 37 61L28 58L48 52Q64 32 83 39L78 28Q110 30 119 49Q137 50 145 68L133 70L138 80L126 86L112 104L79 126L68 120L60 129Z"
          />
          <path
            fill={paint("skin")}
            d="M68 77Q77 50 122 68Q134 73 128 93L134 100L127 104Q126 125 110 128Q83 130 74 115L60 104Z"
          />
          <path
            d="M74 85Q84 79 94 75L104 88L112 77L129 86L125 69L90 56L66 78L68 110Q75 127 113 128Q90 121 88 114L77 101Z"
            stroke="none"
            fill="#822b4259"
          />
          <path d="M57 97C41 86 41 110 62 115L75 109L67 94Z" fill={paint("skin")} />
          <path d="M55 102Q61 98 64 108" stroke="#ac4a3f" strokeWidth="2.5" />
          <circle cx="60" cy="114" r="4.3" fill={gold} strokeWidth="2" />
          <path
            d="M45 95Q37 68 54 54Q72 38 94 47L91 36Q117 48 122 56L137 60Q136 69 127 76L141 82Q124 90 111 75L107 88Q95 86 91 72Q86 87 78 91L73 85L68 109L60 92Z"
            fill={paint("hair")}
            strokeWidth="2.4"
          />
          <path
            d="M45 84Q40 58 76 48Q61 63 58 83L68 75L67 100L58 89L49 92Z"
            fill={paint("satin")}
            stroke="none"
          />
          <path
            d="M53 69Q72 41 94 56Q79 55 75 64L71 59L62 69L62 64ZM94 48Q111 46 122 65L113 61L111 64Z"
            fill="#ffc985"
            opacity=".58"
            stroke="none"
          />
          <path d="M98 53Q105 71 116 71M45 72Q46 58 62 50" stroke="#fff0b0" strokeWidth="2.3" opacity=".72" />
          <path d="M89 95Q98 88 108 95L106 106Q94 110 90 103Z" stroke="none" fill="#fffdf3" />
          <ellipse cx="101" cy="99" rx="6" ry="8" fill="#283144" strokeWidth="2" />
          <ellipse cx="101" cy="103" rx="3.7" ry="3" fill="#19a894" stroke="none" />
          <circle cx="103" cy="96" r="2.5" stroke="none" fill="white" />
          <path d="M88 95Q95 89 107 93M91 86Q98 84 106 86M119 91L126 91" strokeWidth="3.2" />
          <ellipse cx="124" cy="98" rx="2.7" ry="5.6" fill={ink} stroke="none" />
          <circle cx="125" cy="96" r="1.2" fill="#fff" stroke="none" />
          <ellipse cx="90" cy="109" rx="8" ry="3.4" fill="#ed7461" opacity=".5" stroke="none" />
          <path d="M109 113Q115 116 120 111" stroke="#6b3540" strokeWidth="2.6" />
          <Hat hat={wardrobe.hat} band={scarf} />
        </g>
        <path
          data-limb="ribbon"
          d="M83 135Q61 130 46 137Q27 143 7 125L22 126L14 113Q35 126 47 122Q70 115 83 135Z"
          fill={paint("scarf")}
        />
        <path d="M65 123Q89 134 111 127Q118 132 111 138L109 144Q75 153 58 134Z" fill={paint("scarf")} />
        <path d="M65 130Q89 142 111 134" stroke="#ffe096" strokeWidth="2.6" />
        <path d="M90 140L97 133L105 139L99 147Z" fill={gold} strokeWidth="2.3" />
        {!portrait && arm(false)}
      </g>
    </svg>
  );
}
const Character = memo(Walker);
export function DressedSprite({
  wardrobe,
  legend,
  impulse = false,
  rider = false,
}: {
  wardrobe: Wardrobe;
  legend?: Legend;
  impulse?: boolean;
  rider?: boolean;
}) {
  return (
    <div className={"sprite" + (impulse ? " impulse" : "")}>
      <Character wardrobe={wardrobe} legend={legend} rider={rider} />
    </div>
  );
}
export function HeroPortrait({ wardrobe }: { wardrobe: Wardrobe }) {
  return (
    <span className="profile-art">
      <Character wardrobe={wardrobe} portrait />
    </span>
  );
}
