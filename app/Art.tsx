// The portable HTML supplies blob URLs before mounting. The PWA uses normal public paths.
export const embeddedArt = new Map<string, string>();
export function artwork(path: string) {
  return 'url("' + (embeddedArt.get(path) ?? path) + '")';
}

export function Crest() {
  return (
    <svg aria-hidden="true" width="46" height="46" viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="16" stroke="#c79248" strokeWidth="1.5" />
      <path d="m9 9 15 9L39 9l-9 15 9 15-15-9-15 9 9-15Z" fill="#d08a31" />
      <path d="m24 0 5 18 18 6-18 5-5 19-5-19-18-5 18-6Z" fill="#ffdf87" stroke="#10252a" strokeWidth="1" />
      <path d="m24 0 5 18-5 6ZM47 24l-18 5-5-5ZM24 48l-5-19 5-5ZM1 24l18-6 5 6Z" fill="#db9239" />
      <path d="m24 15 6 9-6 9-6-9Z" fill="#16383b" stroke="#fff4af" strokeWidth="1.2" />
      <path d="m24 19 3 5-3 5-3-5Z" fill="#85f8cd" />
    </svg>
  );
}

function tile(colors: string[], rows: string[]) {
  return colors.map((fill, i) => (
    <path
      key={fill}
      fill={fill}
      d={rows
        .map((row, y) =>
          [...row].map((c, x) => (Number(c) === i + 1 ? "M" + x + " " + y + "h1v1h-1Z" : "")).join(""),
        )
        .join("")}
    />
  ));
}

const amber = ["#4a2922", "#894428", "#c47534", "#f5b455", "#ffdf89", "#fff8c4"];
const pixels = {
  leaf: tile(
    ["#114e3b", "#358a42", "#79c64c", "#b3eb60", "#f4f998"],
    [
      ".............11.",
      "............141.",
      ".........111441.",
      "......111454431.",
      "....11444554331.",
      "...144433453321.",
      "..144433553321..",
      ".1433335323321..",
      ".1433353322211..",
      ".133353322211...",
      ".13353322211....",
      "..15322211......",
      "..451111........",
      ".45.............",
      "25..............",
      "................",
    ],
  ),
  crystal: tile(
    ["#533287", "#8251d6", "#b372f8", "#dbaaff", "#ffefff"],
    [
      ".........11.....",
      "........1451....",
      ".......155431...",
      "......1554431...",
      ".....154444321..",
      "....1543443321..",
      "...15434433221..",
      "..155444333221..",
      ".144455533221...",
      ".14433345221....",
      "..143334321.....",
      "..14333421......",
      "...133321.......",
      "...13321........",
      "....121.........",
      "................",
    ],
  ),
  scroll: tile(
    [...amber, "#a42a22", "#fb5326"],
    [
      "....11111111111.",
      "...1655555555541",
      "...1544444431451",
      "...1455555541331",
      "...155333354111.",
      "...1555555541...",
      "..14533355441...",
      "..1555555541....",
      "..15533577771...",
      "..15555788487...",
      "..15555778887...",
      ".111111277771...",
      "1544444177771...",
      "143333417.77....",
      ".1111111...7....",
      "................",
    ],
  ),
  boot: tile(amber, [
    ".111111111......",
    ".165555551......",
    ".144444441......",
    "..1322221.......",
    "..14322551......",
    "..14322211......",
    "..14222551......",
    "..132233311.....",
    "..12223455111...",
    ".13322333444411.",
    ".143222234455541",
    ".132211223333331",
    ".111111111111111",
    ".144444444444441",
    ".11111.11111111.",
    "................",
  ]),
  sun: tile(
    ["#f6a229", "#ffce4d", "#fff195"],
    [
      ".......22.......",
      ".......22.......",
      "..2..........2..",
      "...2..1111..2...",
      ".....133331.....",
      "....13333331....",
      "...1333333221...",
      "22.1333333221.22",
      "22.1333332221.22",
      "...1333322221...",
      "....13222221....",
      ".....122221.....",
      "...2..1111..2...",
      "..2..........2..",
      ".......22.......",
      ".......22.......",
    ],
  ),
};
export function Pixel({ name, size = 24 }: { name: keyof typeof pixels; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={"pixel " + name}
    >
      {pixels[name]}
    </svg>
  );
}

export const fmt = (n: number) => n.toLocaleString("fr-FR");
export function Reward({ leaves, sparks }: { leaves: number; sparks: number }) {
  return (
    <span className="reward">
      <span>
        <Pixel name="leaf" />+{leaves}
        <span className="sr"> feuilles</span>
      </span>
      {sparks > 0 && (
        <span>
          <Pixel name="crystal" />+{sparks}
          <span className="sr"> étincelles</span>
        </span>
      )}
    </span>
  );
}
