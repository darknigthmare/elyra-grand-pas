import { memo, type CSSProperties } from "react";
import { life, type Shape } from "./wilds";
import styles from "./wilds.module.css";

// Small indexed sprites. Each path covers a single colour, including the outline.
const figures: Record<Shape, string[]> = {
  hare: [
    "       ##  ##",
    "      #43##44#",
    "      #43##34#",
    "      #42#34#",
    "       #343#",
    "      #34443#",
    "    ##3344#43#",
    "   #434434555#",
    "  #334332555#",
    "##33322233##",
    "#532223255#",
    " ##22555#5#",
    "  #2233#55#",
    "   #### ###",
  ],
  owl: [
    "  ##        ##",
    "  #3########3#",
    "  #2443333442#",
    " #234555455543#",
    " #2345#545#543#",
    " #233454345433#",
    "  #2333#43332#",
    " #432455554234#",
    " #332534435233#",
    " #232545545232#",
    " #223355553322#",
    "  ##22333322##",
    "   ##222222##",
    "    #44##44#",
    "     ##  ##",
  ],
  moth: [
    "      #   #",
    "       # #",
    " ###   ###   ###",
    "#443## #4# ##344#",
    "#45433#333#33454#",
    "#344423#4#324443#",
    " #33322#4#22333#",
    "  #2233#3#3322#",
    "  #3332#3#2333#",
    " #34543#2#34543#",
    " #34432###23443#",
    " #332##   ##233#",
    "  #3#       #3#",
    "   #         #",
  ],
  fox: [
    "        #   #",
    "       #3# #3#",
    "       #43#34#",
    " ##    #44443#",
    "#55#  #3433#33##",
    "#45#  #43355555#",
    "#34#   #33555##",
    "#333###34335#",
    " #2333332455#",
    "  #222433255#",
    "   #2233223#",
    "   #23# #32#",
    "   #22# #22#",
    "   #### ####",
  ],
  drake: [
    "        # ##",
    "    #  #3#4#",
    "   #4# #4433##",
    "   #43#2333#43#",
    "  ##333#345555#",
    "  #33322333##",
    " ##23#22435#",
    " #32#222355#",
    " #2#2333555#",
    "#2#23223345#",
    "#2322#22#32#",
    " ### #33##33#",
    "     #######",
  ],
  cat: [
    "       #    #",
    "      #3#  #3#",
    "      #43##34#",
    " ##   #344443#",
    "#34# #33#33#33#",
    "#34# #34355543#",
    "#2#   #334543#",
    "#3#  #334355#",
    " #3##3332345#",
    " #2322343255#",
    "  #222333225#",
    "   #22323#25#",
    "   #3333##33#",
    "    #### ###",
  ],
  ray: [
    "       #",
    "      #3#",
    "      #43#",
    "     #444#",
    "   ##33433##",
    "###333344343##",
    "  ###233345#43#",
    "     ##2345555#",
    "      #22333##",
    "     #233###",
    "    #234#",
    "   #23##",
    "  #2##",
    "  ##",
  ],
};
function paths(rows: string[]) {
  const width = Math.max(...rows.map((s) => s.length));
  const data = Array.from({ length: 5 }, () => "");
  rows.forEach((s, y) =>
    Array.from(s).forEach((ch, x) => {
      const i = ch === "#" ? 0 : Number(ch) - 1;
      if (i >= 0) data[i] += "M" + x + " " + y + "h1v1h-1z";
    }),
  );
  return { width, height: rows.length, data };
}
const animals = Object.fromEntries(Object.entries(figures).map(([k, v]) => [k, paths(v)]));
const colors = [
  ["#397966", "#ff9c65", "#c37bfd"],
  ["#ffbd50", "#ee8062", "#8cc8ee"],
  ["#a781ff", "#fa75ce", "#5ceaff"],
  ["#c894f5", "#97d9db", "#da92b7"],
  ["#f0a471", "#9fbcff", "#f9d174"],
  ["#8bdf7b", "#74ebe2", "#ee8970"],
  ["#8fbaff", "#e6a3fe", "#ffc982"],
];
export const Beast = memo(function Beast({ w, i }: { w: number; i: number }) {
  const shape = life[w].animals[i][2],
    model = animals[shape];
  const color = colors[w][i];
  const palette = [
    "#171b34",
    "color-mix(in srgb, " + color + " 45%, #15132a)",
    color,
    "color-mix(in srgb," + color + " 62%,white)",
    "#fff5cd",
  ];
  return (
    <svg
      className={styles.beast}
      data-species={shape}
      shapeRendering="crispEdges"
      aria-hidden="true"
      viewBox={"0 0 " + model.width + " " + model.height}
    >
      {model.data.map((d, k) => (
        <path d={d} fill={palette[k]} key={k} />
      ))}
    </svg>
  );
});

const flora = [
  [
    "     #",
    "    #5#",
    "  ##434##",
    " #4445444#",
    "  ##434##",
    "    #3#  ##",
    " ## #2# #43#",
    "#43##2##33#",
    " #33#2343#",
    "  ##232##",
    "    #2#",
  ],
  [
    "     #",
    "    #4#",
    "   #454#",
    "  #45443#",
    " #4433343#",
    "  #32433#",
    " #3444443#",
    "#443543343#",
    " #3322232#",
    "  ###2###",
    "    #3#",
    "    #2#",
  ],
  [
    "      ##",
    "     #54#",
    " ##   ##",
    "#54#  #2#",
    " ##  ##2#",
    " #2# #42###",
    " #4# #23#5#",
    " #23##22###",
    " #344442#",
    "  ###32#",
    "    #32#",
    "    #22#",
  ],
  [
    "     #",
    "    #4#",
    "    #34# #",
    "  # #43##3#",
    " #4##45443#",
    " #34455543#",
    " #23555532#",
    "  #233332#",
    "   ######",
  ],
  [
    "      #",
    "     #5#",
    "    #544#",
    "    #543#",
    " #  #543#",
    "#4# #433# #",
    "#54##432##5#",
    " #54#332#43#",
    " #43323233#",
    "  #3332233#",
    "   #22222#",
  ],
  [
    "  ##    ##",
    " #34#  #43#",
    " #344##443#",
    "  #345554#",
    " #44454544#",
    "  ##3433##",
    "    #2#",
    " ## #3#   #",
    "#43##2# ##4#",
    " #3332##43#",
    "  ###234##",
    "    #2#",
  ],
  [
    "    ##",
    "   #54#  ##",
    " ## #3# #54#",
    "#54##3# #3#",
    " #3##43##3#",
    " #344#344#",
    "  ###343# ##",
    "  ## #34##54#",
    " #54##33333#",
    "  #33433###",
    "   ###32#",
    "    #332#",
  ],
].map(paths);
export const Grove = memo(function Grove({
  w,
  tier,
  luminous,
}: {
  w: number;
  tier: number;
  luminous: boolean;
}) {
  const model = flora[w];
  const palette = [
    "#102138",
    "#24675b",
    luminous ? "#63caff" : "#68b964",
    luminous ? "#b6cbff" : life[w].tone,
    "#fff4bf",
  ];
  return (
    <div className={styles.plants} data-tier={tier} style={{ "--tint": palette[3] } as CSSProperties}>
      {[14, 43, 78].slice(0, tier).map((x, i) => (
        <svg
          key={x}
          shapeRendering="crispEdges"
          aria-hidden="true"
          style={{ left: x + "%", width: [6, 4, 8][i] + "%" }}
          viewBox={"0 0 " + model.width + " " + model.height}
        >
          {model.data.map((d, k) => (
            <path d={d} fill={palette[k]} key={k} />
          ))}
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
