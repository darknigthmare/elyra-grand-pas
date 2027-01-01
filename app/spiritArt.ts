import { UNIVERSES, type UniverseId } from "./gameData";
import { guardians, friends, type FriendId } from "./rpg";

// Only static game palettes and illustrations enter these standalone SVGs.
// Keep them self-contained for CSS backgrounds, offline HTML and canvas exports.
function emblem(color: string, shade: string, body: string) {
  const src =
    '<svg xmlns="http://www.w3.org/2000/svg" width="384" height="384" viewBox="0 0 120 120" stroke="#241c39" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="url(#c)" color="' +
    color +
    '"><defs><linearGradient id="c" x2=".18" y2="1"><stop stop-color="#fff5c3"/><stop offset=".4" stop-color="' +
    color +
    '"/><stop offset=".94" stop-color="' +
    shade +
    '"/></linearGradient><radialGradient id="s" cy=".2" r=".95"><stop stop-color="' +
    shade +
    '"/><stop offset="1" stop-color="#201e43"/></radialGradient></defs>' +
    body +
    "</svg>";
  return "data:image/svg+xml," + encodeURIComponent(src);
}
function pair(part: string) {
  return part + '<g transform="translate(120) scale(-1 1)">' + part + "</g>";
}
function shape(d: string, fill?: string, line?: string) {
  return (
    '<path d="' +
    d +
    '"' +
    (fill ? ' fill="' + fill + '"' : "") +
    (line ? ' stroke="' + line + '"' : "") +
    "/>"
  );
}
const pale = "#fff1ba",
  ink = "#271e39",
  gem = "currentColor",
  gold = "#ffc96b",
  night = "url(#s)";
const eyes =
  pair(
    '<ellipse cx="46" cy="61" rx="5.6" ry="8" fill="#14152e" stroke="none"/><circle cx="48" cy="58" r="2.6" fill="white" stroke="none"/><ellipse cx="39" cy="70" rx="6" ry="2.6" fill="#ef7069" stroke="none"/>',
  ) + shape("M56 69Q60 74 64 69", "none");
const feet = pair(shape("M53 88Q32 86 31 102Q44 111 53 99Z", night));
const companions: Record<FriendId, string> = {
  mousse:
    feet +
    pair(shape("M44 47Q21 39 15 23Q38 16 53 36Z") + shape("M33 76Q10 93 9 63Q22 61 33 76Z")) +
    shape(
      "M60 26C92 26 103 58 96 76L104 80Q102 89 92 90Q84 108 60 100Q35 109 26 88Q16 90 14 80L23 74Q16 37 60 26Z",
    ) +
    shape("M32 63Q35 45 60 52Q85 45 88 63Q85 86 60 78Q36 85 32 63Z", pale, "none") +
    eyes +
    shape("M57 37Q41 35 33 12Q58 8 61 26Q71 5 90 9Q83 35 57 37Z") +
    shape("M60 33L77 17M59 32L45 20", "none", "#2e7250") +
    shape("M51 83L60 86L70 81L64 94L56 94Z", gold),
  lume:
    pair(
      shape("M53 62C20 11 2 32 6 50Q11 69 36 67Q8 71 20 86Q34 95 53 62Z", "#fff6d2") +
        shape("M18 45Q28 46 39 59L27 57Z", "#fbb391", "none"),
    ) +
    shape("M60 6Q60 28 76 34Q68 35 64 45L51 39Q36 23 60 6Z") +
    shape("M60 109C14 94 17 42 57 30C101 28 106 86 60 109Z") +
    shape("M41 81Q59 88 79 81Q74 97 60 99Q46 96 41 81", pale, "none") +
    eyes +
    shape("M59 30L63 37L72 39L65 44L64 51L57 47L50 49L52 41L48 35L56 36Z", pale),
  pico:
    feet +
    pair(shape("M35 42Q11 23 15 44L17 74L34 71Z", night) + shape("M30 74Q8 82 22 96L41 84Z")) +
    shape("M59 32L60 17", "none") +
    '<circle cx="60" cy="13" r="8" fill="#ffe997"/><rect x="22" y="29" width="76" height="62" rx="22"/><rect x="29" y="41" width="62" height="37" rx="16" fill="#102442"/>' +
    pair(shape("M40 64Q44 48 50 61", "none", "#a8ffff") + shape("M34 33Q38 22 50 35", pale, "none")) +
    shape("M56 67H64L60 70Z", gem, "none"),
  nova:
    pair(
      shape("M41 74C5 73 9 40 6 27Q11 39 28 42L24 25Q49 37 46 66Z") +
        shape("M19 48L42 61Q26 64 19 48", pale, "none"),
    ) +
    shape("M49 85Q64 102 37 111Q83 118 83 77Z", night) +
    shape("M36 80Q16 63 36 41L25 21L53 31Q56 16 74 8L71 29L96 19L84 44Q101 76 65 96L54 99Z") +
    shape("M32 48L54 56L60 68L68 55L89 46Q87 72 61 87Q34 76 32 48Z", pale, "none") +
    eyes +
    shape("M53 68L60 64L67 68L60 77Z", gold) +
    shape("M60 27L65 39L76 42L64 45L60 53L56 44L45 42L55 38Z", pale, "none"),
};
const followers = new Map(
  Object.entries(companions).map(([k, v]) => [
    k,
    emblem(
      friends[k as FriendId].color,
      { lume: "#ef591c", pico: "#247bcd", mousse: "#20846d", nova: "#ab4bb0" }[k as FriendId],
      v,
    ),
  ]),
);
export function companionSprite(id: FriendId) {
  return followers.get(id)!;
}

// Distinct silhouettes remain legible on the small sanctuary seals.
const heads: Record<UniverseId, string> = {
  "vallee-elyra":
    shape("M48 54Q19 37 24 7M24 28Q7 24 6 14M34 40Q44 29 41 13", "none", gold) +
    shape("M46 63Q10 66 8 42Q37 43 46 63Z") +
    shape("M26 27Q12 10 15 5Q31 10 26 27ZM34 35Q29 19 35 17L38 32Z"),
  "royaumes-couronne":
    shape("M40 94Q9 89 2 104Q24 78 6 49L32 54Q5 29 15 5Q17 15 54 38Z") +
    shape("M12 56L37 70L20 83L25 68Z", night),
  "neo-arcadia":
    shape("M37 99L18 91L14 71L5 66L5 29L15 34L21 5L53 31L46 65Z", night) +
    shape("M9 35L23 48L21 66L9 60ZM25 12L27 36L40 37Z") +
    shape("M23 77L35 87L31 92Z", gem),
  "noctis-hollow":
    shape("M58 14Q14 19 17 74L5 108L30 96L41 110L48 77Z", night) +
    shape("M45 43L12 13L16 45L32 63L8 61L32 88ZM46 40L42 5L57 26Z"),
  "helios-9":
    shape("M39 98L7 80L15 56L3 41L35 26L49 7L63 32Z", night) +
    shape("M9 42L35 30L29 52L16 55ZM17 67L32 70L27 86L13 79Z") +
    shape("M15 44L25 38L21 47Z", pale),
  "xibalba-verte":
    shape("M24 52C-19 18 42 0 43 35L58 43L35 97L12 88L21 75L10 73Z") +
    shape("M20 40Q5 21 28 29L31 37Z", night) +
    shape("M10 60L34 64L17 71ZM20 81L31 77L24 88Z", gold),
  aetheria:
    shape("M40 105L12 94L26 49L11 14L43 31L60 10L63 40Z", gold) +
    shape("M31 82L16 84L15 92L38 96ZM26 69L18 71L21 61L31 59Z", night) +
    shape("M32 50Q15 48 3 19Q20 24 27 35L28 21L42 43Z"),
};
function mask(id: UniverseId) {
  const mech = id === "neo-arcadia" || id === "helios-9";
  const muzzle = mech
    ? "M40 86L50 78H70L80 86L68 102H52Z"
    : id === "noctis-hollow"
      ? "M51 88Q60 94 69 88Q61 97 51 88Z"
      : "M39 86Q38 78 60 76Q82 78 81 86Q78 102 60 100Q42 102 39 86Z";
  return (
    pair(heads[id]) +
    shape("M60 22L89 37L94 66L85 86L67 106L60 114L53 106L35 86L26 66L31 37Z", night) +
    pair(
      shape("M26 37L53 48L60 74L49 76L28 65L21 51L36 56Z") +
        shape("M31 56Q44 57 52 68Q39 70 31 56Z", pale) +
        shape("M34 73L48 83L39 84Z", gold, "none"),
    ) +
    shape(muzzle, mech ? gem : pale) +
    (mech
      ? shape("M53 87L56 96M60 87V96M67 87L64 96", "none")
      : id === "noctis-hollow"
        ? ""
        : shape("M50 82Q60 78 70 82Q60 97 50 82Z", ink)) +
    shape("M42 25L54 29L60 10L66 29L78 25L60 57Z", gold) +
    shape("M60 23L67 35L60 47L53 35Z") +
    shape("M60 28L60 38L56 35Z", "white", "none")
  );
}
const gear = {
  weapon:
    '<g transform="rotate(39 60 60)">' +
    shape("M55 113V72L46 33L60 3L74 33L65 72V113Z") +
    shape("M60 14V74L50 34Z", pale, "none") +
    shape("M29 64L60 73L91 64L77 84L60 81L43 84Z", gold) +
    shape("M50 75L60 66L70 75L60 86Z", night) +
    "</g>",
  armor:
    shape("M19 21L41 12Q60 47 79 12L101 21L91 52L95 99L60 113L25 99L29 52Z") +
    pair(shape("M6 45L17 18L44 25L25 51Z", gold) + shape("M31 58L60 73L59 94L39 83Z", night)) +
    shape("M60 36L78 57L60 82L42 57Z", gold) +
    shape("M60 45L69 56L60 70L51 56Z"),
  skin:
    shape("M6 34L34 55L40 32L60 54L80 32L86 55L114 34L99 89Q60 79 21 89Z", gold) +
    shape("M60 19L80 58L60 86L40 58Z") +
    shape("M60 30L60 64L49 56Z", pale, "none"),
};
export const sprites = Object.fromEntries(
  UNIVERSES.map(({ id }) => {
    const g = guardians[id];
    const draw = (body: string) => emblem(g.color, g.shade, body);
    return [
      id,
      { boss: draw(mask(id)), weapon: draw(gear.weapon), armor: draw(gear.armor), skin: draw(gear.skin) },
    ];
  }),
);
