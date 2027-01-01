import { companionSprite } from "./spiritArt";

// Draw in the same 200-unit frame for the little terrace guests and full-screen
// dialogue. Paths, colours and SVG references are local game constants only.
const ink = "#221c39",
  white = "#fff7df",
  gold = "url(#gold)",
  night = "url(#night)",
  silver = "url(#silver)",
  cyan = "url(#cyan)",
  violet = "url(#violet)",
  leaf = "url(#leaf)";
function p(fill: string, d: string, stroke = ink, width = 4) {
  return '<path fill="' + fill + '" d="' + d + '" stroke="' + stroke + '" stroke-width="' + width + '"/>';
}
function line(stroke: string, d: string, width = 3) {
  return p("none", d, stroke, width);
}
function dot(x: number, y: number, rx: number, fill: string, ry = rx, stroke = "none", width = 4) {
  return (
    '<ellipse cx="' +
    x +
    '" cy="' +
    y +
    '" rx="' +
    rx +
    '" ry="' +
    ry +
    '" fill="' +
    fill +
    '" stroke="' +
    stroke +
    '" stroke-width="' +
    width +
    '"/>'
  );
}
function star(x: number, y: number, r: number, c = white) {
  return (
    '<g transform="translate(' +
    x +
    " " +
    y +
    ") scale(" +
    r / 10 +
    ')">' +
    p(c, "M0 -12Q1 -2 9 0Q1 2 0 12Q-1 2 -9 0Q-1 -2 0 -12Z", "none") +
    "</g>"
  );
}
function pair(part: string) {
  return part + '<g transform="translate(200) scale(-1 1)">' + part + "</g>";
}
function gradient(key: string, top: string, mid: string, bottom: string) {
  return (
    '<linearGradient id="' +
    key +
    '" x1=".15" y1="0" x2=".28" y2="1"><stop stop-color="' +
    top +
    '"/><stop offset=".45" stop-color="' +
    mid +
    '"/><stop offset="1" stop-color="' +
    bottom +
    '"/></linearGradient>'
  );
}
const palette = [
  gradient("gold", "#fff9ac", "#ffbc4c", "#b24b20"),
  gradient("night", "#58548d", "#353255", "#18182e"),
  gradient("silver", "#fff9e2", "#acddea", "#486488"),
  gradient("leaf", "#b4ec67", "#429861", "#1a5d53"),
  gradient("violet", "#ebe2ff", "#a787fa", "#5944ba"),
  gradient("cyan", "#d1fffc", "#54edef", "#287fd3"),
].join("");
function drawing(body: string, extra = "") {
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 200 200" stroke-linecap="round" stroke-linejoin="round"><defs>' +
        palette +
        extra +
        "</defs>" +
        body +
        "</svg>",
    )
  );
}
function eye(x: number, y: number, iris: string) {
  return (
    dot(x, y, 10, ink, 14) +
    dot(x, y + 3, 7, iris, 9) +
    dot(x, y, 5, ink, 9) +
    dot(x - 4, y - 5, 3.8, white) +
    dot(x + 4, y + 7, 2, white)
  );
}

type Person = "milo" | "brann" | "nyx" | "agathe" | "sagan" | "tala" | "ael";
type Material = [string, string, string];
type Costume = { skin: Material; hair: Material; cloth: Material; accent: string; iris: string };
const copper: Material = ["#ffdda0", "#df895c", "#a34136"];
const dark: Material = ["#ffc78d", "#af5f41", "#6a2c35"];
const fair: Material = ["#fff2c6", "#ffca90", "#e17458"];
const brown: Material = ["#9c5437", "#613241", "#321d35"];
const suits: Record<Person, Costume> = {
  milo: {
    skin: copper,
    hair: brown,
    cloth: ["#b5ea63", "#399475", "#1a464f"],
    accent: "#ffbd52",
    iris: "#66d5a5",
  },
  brann: {
    skin: dark,
    hair: brown,
    cloth: ["#fffbdd", "#99cbe4", "#234676"],
    accent: "#d24545",
    iris: "#eda646",
  },
  nyx: {
    skin: dark,
    hair: ["#8152bd", "#432763", "#1c2036"],
    cloth: ["#9665c3", "#56438b", "#242149"],
    accent: "#58ecf8",
    iris: "#5eedff",
  },
  agathe: {
    skin: fair,
    hair: ["#fff9e2", "#e4c8b7", "#957584"],
    cloth: ["#dd8caa", "#875580", "#4a2d59"],
    accent: "#88b4c8",
    iris: "#889b64",
  },
  sagan: {
    skin: dark,
    hair: ["#80584f", "#4e3649", "#252136"],
    cloth: ["#bde6fe", "#8c8ed5", "#3d3867"],
    accent: "#7be2ff",
    iris: "#fac767",
  },
  tala: {
    skin: copper,
    hair: brown,
    cloth: ["#b5e26f", "#439a73", "#133f43"],
    accent: "#ff7053",
    iris: "#f5ba66",
  },
  ael: {
    skin: fair,
    hair: ["#fdf1ff", "#b5a4f6", "#6956cc"],
    cloth: ["#b3a5f8", "#7155ab", "#2d275d"],
    accent: "#ffd769",
    iris: "#ad88f5",
  },
};
const hair = "url(#hair)",
  skin = "url(#skin)",
  cloth = "url(#cloth)";
function costume(id: Person, accent: string) {
  const shoulders = p(cloth, "M18 185Q23 151 74 137H124Q175 141 183 185Z");
  const scarf =
    p(accent, "M48 143Q52 127 72 129L145 135Q157 151 132 158L119 174Q70 172 48 143Z") +
    line(white, "M60 142Q71 150 88 153", 3);
  if (id === "brann" || id === "sagan")
    return (
      shoulders +
      scarf +
      pair(
        p(cloth, "M10 184L15 158Q35 139 59 148L76 174L72 185Z") +
          line(id === "brann" ? "#ffc04a" : "#92e8ff", "M16 178L23 163Q44 151 59 168", 5),
      ) +
      p(gold, "M86 165L100 159L114 165L111 180L100 187L89 180Z") +
      star(100, 172, 8)
    );
  if (id === "ael")
    return (
      shoulders +
      p(cloth, "M31 127Q80 127 108 157Q127 134 165 129L154 157Q118 164 108 182Q77 159 45 159Z") +
      line(accent, "M41 137Q78 141 107 168Q139 143 154 141") +
      star(107, 172, 13, accent) +
      star(53, 169, 6) +
      star(153, 170, 7)
    );
  return (
    shoulders +
    scarf +
    p(accent, "M46 147Q59 155 94 162L87 175L35 155Z") +
    dot(88, 168, 10, gold, 10, ink) +
    star(88, 168, 5) +
    line(white, "M32 170L29 179")
  );
}
function features(id: Person, accent: string, iris: string) {
  const beard = id === "brann" || id === "sagan";
  return (
    p(
      skin,
      "M51 88Q39 83 36 100Q35 116 56 119Q65 144 114 147Q162 144 164 103L159 64Q127 29 82 44Q46 51 51 88Z",
    ) +
    line("#a34740", "M45 99L50 106") +
    dot(78, 117, 11, "#ef6f6790", 5) +
    dot(150, 116, 8, "#ef6f6790", 4) +
    (beard
      ? p(hair, "M58 93Q71 130 88 125Q113 111 132 123Q149 130 161 110Q164 145 122 159Q66 155 58 122Z")
      : "") +
    line(
      id === "ael" ? "#7664a8" : "#583142",
      beard ? "M82 84L103 90M133 89L148 83" : "M83 86Q92 79 102 85M132 84Q140 79 147 84",
      4,
    ) +
    eye(94, 103, iris) +
    eye(140, 102, iris) +
    line("#a94f3f", "M119 110L122 114L118 115", 2.5) +
    line(beard ? "#ffd7af" : ink, "M106 126Q117 135 128 125", 3) +
    (id === "tala" || id === "milo"
      ? [73, 81, 148].map((x, i) => dot(x, i === 1 ? 116 : 119, 1.8, "#9f4b39")).join("")
      : "") +
    (id === "nyx" || id === "agathe" ? dot(51, 120, 5, accent, 7, ink, 2) : "")
  );
}
function props(id: Person) {
  const cap = p(
    hair,
    "M38 102C4 18 127 1 158 45Q182 58 163 97Q158 65 134 65Q107 84 80 77L85 70Q74 71 60 97Q46 87 38 102Z",
  );
  switch (id) {
    case "milo":
      return (
        cap +
        p(leaf, "M25 67L51 48Q94 -6 157 40L189 52Q157 63 105 59Q57 64 25 79Z") +
        p(gold, "M58 49Q114 31 179 49Q122 41 59 61Z", ink, 3) +
        p("#e55743", "M67 52Q45 57 34 36L41 37Q21 27 24 11Q54 11 67 52Z") +
        line("#ffe79e", "M34 22Q57 40 71 62", 4) +
        dot(64, 58, 8, gold, 8, ink, 3) +
        p(
          gold,
          "M160 184Q139 167 144 143Q141 130 152 131Q165 134 156 144Q150 160 166 171Q181 158 176 144Q166 137 177 131Q189 129 188 144Q192 164 173 184Z",
        ) +
        line(white, "M154 144H180M162 145V160M170 145V159", 2) +
        star(25, 118, 11, "#ffdd84")
      );
    case "brann":
      return (
        p("#b32942", "M102 39Q84 16 53 24Q28 29 16 67Q40 44 58 48L52 55Q79 43 105 56Z") +
        line("#ff864b", "M37 39Q61 20 85 34", 5) +
        p(cloth, "M42 130Q26 100 41 61Q60 18 115 24Q165 27 173 67L165 85Q151 73 125 73L78 78L68 120Z") +
        p(gold, "M38 79Q78 49 173 57L174 72Q113 64 40 94Z") +
        p(gold, "M112 24L125 23L131 58L146 67L125 92L106 66L116 56Z") +
        p("#f64943", "M124 54L135 66L125 80L116 66Z", ink, 2) +
        dot(51, 103, 16, cloth, 18, ink) +
        dot(51, 103, 7, gold, 8, ink, 2) +
        line(white, "M57 55Q73 33 97 34", 5)
      );
    case "nyx":
      return (
        p(
          hair,
          "M39 158Q19 131 31 80L23 56L39 61Q47 27 80 32Q135 -8 167 46L181 45L165 63Q183 93 164 119Q158 75 136 62L70 96L78 81Q49 117 85 151Q55 147 48 133Z",
        ) +
        p("#eb55cc", "M35 69Q86 16 140 30L113 41L130 40Q77 65 61 95Z", "none") +
        line("#ffb3de", "M44 70Q69 47 93 41", 4) +
        line("#5df0fa", "M47 64L26 34L31 87", 6) +
        p(cyan, "M22 79L50 76L59 109L46 120L22 118L16 100Z") +
        line(ink, "M30 88L35 109M44 86L49 109", 4) +
        line("#6ffbe7", "M48 116Q52 135 99 133", 5) +
        dot(98, 133, 5, cyan, 4, ink, 2) +
        line("#ff78eb", "M78 122L85 118M88 122L94 118", 3)
      );
    case "agathe":
      return (
        cap +
        line("#fff1d8", "M50 61Q72 31 115 39", 6) +
        dot(93, 104, 22, "#fff9df2b", 21, "#74404c", 4) +
        dot(141, 102, 20, "#fff9df2b", 20, "#74404c", 4) +
        line("#74404c", "M113 101L121 100M50 91L70 100", 4) +
        line(white, "M79 98L86 91M129 97L135 92") +
        p(gold, "M134 186V147L139 139H176L182 147V186Z") +
        p(
          white,
          "M133 148Q130 134 156 134Q184 133 182 148Q183 164 174 158L167 146L162 161Q154 167 153 145Z",
          ink,
          2,
        ) +
        p("#ff9438", "M157 135C135 128 163 116 161 100Q186 126 163 135Z", ink, 3) +
        star(160, 126, 9)
      );
    case "sagan":
      return (
        cap +
        p("#abfaff19", "M33 95A79 74 0 1 0 191 95A79 74 0 1 0 33 95Z", "#afa7f0", 7) +
        p(cloth, "M22 76L46 71L54 110L35 130L16 115Z") +
        dot(33, 101, 12, cyan, 14, ink, 3) +
        p(cyan, "M59 91L110 88Q123 95 114 114L84 119L63 111Z") +
        line(white, "M86 95L74 109M97 95L87 109M60 49Q88 18 130 32", 5) +
        star(154, 43, 9) +
        star(143, 47, 4) +
        line("#9cefff", "M36 72L28 38", 4) +
        dot(28, 37, 8, cyan, 8, ink, 3)
      );
    case "tala":
      return (
        cap +
        p(gold, "M33 66C36 9 139 5 154 57L166 65L27 80Z") +
        p("#bd5635", "M41 52Q77 36 152 42L158 58L36 68Z") +
        p(gold, "M7 86Q34 46 159 53Q181 53 191 66Q109 66 64 84Z") +
        p(leaf, "M66 62C27 61 42 38 22 17Q58 13 66 62Z") +
        line("#c7ff9a", "M38 30L64 63") +
        dot(65, 64, 7, gold, 7, ink, 3) +
        p(leaf, "M161 179Q129 173 148 142L166 124Q198 163 171 179Z") +
        line("#92ffd7", "M165 139L159 167L172 158", 4) +
        star(170, 148, 8)
      );
    case "ael":
      return (
        p(
          hair,
          "M40 143Q34 123 22 121L40 110L13 97L34 87L23 62L46 64Q36 36 62 34L84 16L90 26Q126 6 147 34L176 28L166 47L186 55L171 65L177 96Q154 75 146 60Q120 89 92 81L107 62Q96 77 63 89Q49 108 66 133Z",
        ) +
        line("#fff9ff", "M49 73Q62 44 102 39M111 37L126 39", 5) +
        star(61, 74, 16, "#ffca4b") +
        star(61, 74, 9) +
        star(178, 19, 12, "#ffe076") +
        star(24, 138, 10, "#92f3ff")
      );
  }
}
function human(id: Person) {
  const suit = suits[id];
  const back =
    id === "agathe"
      ? dot(60, 47, 41, hair, 37, ink) + line(white, "M31 48Q37 24 62 20", 5)
      : id === "tala" || id === "nyx"
        ? p(hair, "M45 61Q18 89 23 138Q20 151 37 168L65 148L56 65Z")
        : "";
  return drawing(
    back + costume(id, suit.accent) + features(id, suit.accent, suit.iris) + props(id),
    gradient("hair", ...suit.hair) + gradient("skin", ...suit.skin) + gradient("cloth", ...suit.cloth),
  );
}
function wylla() {
  const scales = "url(#scales)";
  return drawing(
    p(gold, "M98 68Q60 57 42 13Q45 57 56 74L72 98ZM129 62Q148 56 158 18Q170 50 146 79Z") +
      p(scales, "M103 166C55 162 44 131 15 134Q26 113 51 115L26 86L50 95L46 65Q83 77 103 166Z") +
      p(gold, "M75 132Q54 111 47 110L61 110L55 91Q78 105 75 132Z", ink, 3) +
      p(
        scales,
        "M135 139Q153 167 119 177Q73 194 51 170Q33 154 44 128Q45 151 73 148Q99 147 91 113Q73 79 113 61L143 83Q117 91 135 139Z",
      ) +
      p(gold, "M128 114Q102 106 108 83L129 81Q116 92 141 117Z", ink, 2) +
      dot(128, 140, 41, gold, 37, ink) +
      dot(138, 138, 26, "#ffefb0", 32) +
      star(147, 131, 12) +
      p(
        scales,
        "M60 66L39 49Q57 44 82 48Q103 19 135 43Q160 55 158 77Q190 72 187 93Q182 109 155 108L105 107Q76 107 66 85L47 77L73 77Z",
      ) +
      p(scales, "M88 64L43 22Q39 53 73 68Z") +
      line("#ffd463", "M55 38L77 59", 6) +
      p("#a4f5c2", "M125 97Q144 82 182 88Q180 109 148 105Z", "none") +
      eye(118, 72, "#fbd44d") +
      dot(168, 91, 3, ink) +
      line(ink, "M148 95Q161 99 168 96", 2) +
      line("#d4ffc4", "M100 48Q121 37 135 52", 4) +
      p(scales, "M61 155Q81 165 118 159L150 154Q134 183 94 180Q64 180 47 160") +
      dot(103, 128, 15, scales, 10, ink) +
      line(white, "M108 132L110 124M101 132L103 125", 2) +
      star(174, 50, 12, "#ffdb6a") +
      star(33, 101, 8, "#a5fff2"),
    gradient("scales", "#c4f9d1", "#37a4a5", "#204064"),
  );
}
function pixel() {
  return drawing(
    line(ink, "M100 60V31", 10) +
      line("#80c6e7", "M100 60V31", 4) +
      dot(100, 27, 13, "#fb438c", 9, ink) +
      line(white, "M95 24H101") +
      pair(
        p(night, "M40 107L26 54L50 57L68 86L60 110Z") +
          dot(36, 52, 29, silver, 8, ink, 3) +
          dot(36, 47, 10, gold, 8, ink, 3) +
          p(silver, "M50 71L30 86L20 83L18 112L39 128L63 120Z") +
          line("#ff57ad", "M27 95V107", 6) +
          line("#50f2ff", "M38 84V114", 3) +
          p(night, "M49 138L30 159L46 171L70 145Z") +
          dot(40, 163, 14, gold, 8, ink, 3),
      ) +
      p(silver, "M42 70Q100 44 158 70L164 128Q161 148 144 153L57 153Q40 144 38 124Z") +
      p(night, "M58 84Q103 74 142 84L139 123Q135 132 122 133H76Q61 132 59 122Z") +
      pair(dot(79, 106, 9, cyan, 15) + dot(76, 99, 4, white) + line("#ff6faf", "M66 119L74 120", 4)) +
      line("#9ef9ff", "M92 117Q100 123 108 117", 4) +
      line(white, "M58 74Q92 61 118 67", 5) +
      p(night, "M70 154H130L117 171H83Z") +
      line("#64ffff", "M88 163H112", 4) +
      p(cyan, "M88 174H112L100 192Z", ink, 3) +
      star(174, 84, 8) +
      star(58, 16, 6, "#82f8ff"),
  );
}
function corvus() {
  return drawing(
    line("#b87642", "M79 161L70 179H86M107 155L106 173H119", 7) +
      p(
        night,
        "M17 183L40 131Q54 98 50 75Q47 64 36 51L54 53L51 31L68 43C115 12 159 38 158 69Q155 92 134 104Q145 166 75 167L64 182Z",
      ) +
      p("#48457e", "M82 61Q102 31 136 49Q106 43 90 68L109 60Q107 84 78 92Z", "none") +
      p(night, "M66 95C99 79 117 126 78 149L43 167L53 154L21 171Q24 133 66 95Z") +
      line("#5d659d", "M44 145Q64 114 76 114M60 143L84 122", 5) +
      p(silver, "M140 67Q178 70 189 105L166 96Q152 108 130 90Z") +
      line(ink, "M143 85Q169 87 188 104", 3) +
      eye(118, 69, "#ffb340") +
      line("#989edf", "M84 48Q104 33 132 44", 5) +
      line("#a75387", "M84 95Q108 115 133 105", 5) +
      dot(111, 111, 5, gold) +
      p(
        gold,
        "M157 111L170 118L167 135L156 141L146 133L145 119ZM157 119L153 123L153 128L158 132L162 127L162 123Z",
        ink,
        3,
      ) +
      line("#ffde78", "M158 95V113M157 137V176L143 173M156 162H146", 6) +
      star(39, 77, 11, "#7abaff") +
      star(168, 44, 9, "#f8ce96") +
      star(58, 77, 4),
  );
}
function io() {
  return drawing(
    dot(100, 100, 73, night, 73, ink) +
      dot(100, 100, 66, "none", 66, "#655baa", 6) +
      dot(100, 100, 54, night, 54, "#a598f9", 4) +
      pair(
        p(violet, "M28 66L42 78V122L28 134L10 122V78Z") +
          dot(24, 100, 8, cyan, 20, ink, 2) +
          line("#83f3ff", "M45 47Q55 34 71 33M59 150L70 156", 5),
      ) +
      p(violet, "M100 9L125 34L100 62L75 34ZM100 144L126 165L100 193L74 165Z") +
      p(cyan, "M100 17L114 34L100 50L86 34ZM100 154L114 165L100 183L86 165Z", ink, 2) +
      dot(100, 101, 42, violet, 39, ink) +
      p(night, "M66 94Q99 78 134 94L130 116Q100 126 70 116Z") +
      pair(dot(84, 105, 6, cyan, 12) + dot(82, 102, 3, white)) +
      star(100, 75, 8) +
      star(25, 38, 10, "#c19aff") +
      star(174, 160, 12, "#67fcff") +
      line("#b4fff3", "M93 131H107", 4),
  );
}
function olm() {
  const stone = "url(#stone)";
  return drawing(
    p(stone, "M12 180V157L36 145L51 150V124L147 126L150 147L178 144L188 155V180Z") +
      p(stone, "M36 58L60 32H144L165 59V136L142 157H59L33 129Z") +
      p(
        leaf,
        "M34 59Q36 23 62 32Q74 9 103 26Q123 26 132 33Q164 23 169 66L152 58V89Q138 96 138 67L111 59Q98 88 90 60L59 73L50 102H33Z",
      ) +
      pair(
        p(stone, "M33 76L22 87V123L42 135L47 79Z") +
          p("#183340", "M53 85L90 91V123H80V134H63L70 120H81V114H53Z", ink, 2) +
          line("#69ffd2", "M62 102L79 103", 8) +
          line("#eeffb7", "M64 99H75", 3) +
          p(leaf, "M11 174V153Q19 134 42 149Q63 138 62 167L45 162L22 169Z") +
          line("#abf18a", "M22 155L31 153", 4),
      ) +
      p(stone, "M94 84H106L112 126H88Z") +
      line(ink, "M80 140H120", 5) +
      p(gold, "M100 49L117 67L100 86L83 67Z") +
      star(100, 66, 9) +
      dot(140, 32, 14, "#ff9861", 13, ink) +
      dot(140, 32, 5, white) +
      line("#b3ee71", "M52 48Q56 38 74 42L84 35", 6) +
      star(103, 168, 10, "#7bfff7"),
    gradient("stone", "#d8d69c", "#668c7c", "#33585f"),
  );
}
function orion() {
  const blue = "url(#whale)";
  return drawing(
    p(
      blue,
      "M82 118C45 118 59 83 36 75Q20 67 11 42Q28 40 46 58Q44 32 73 22Q75 56 55 74Q70 102 89 86C123 60 176 74 186 112Q194 142 142 155C105 166 70 151 52 117Z",
    ) +
      p("#ffdfbf", "M75 124Q120 139 185 118Q173 150 138 157Q106 160 75 124Z", ink, 3) +
      line("#c582ad", "M107 134L112 149M128 133L131 152M149 132L149 146M165 129L163 138", 3) +
      p(blue, "M108 120Q84 118 76 139Q71 161 55 170Q91 178 113 137", ink, 4) +
      line("#dce8ff", "M91 96Q109 75 138 82M47 64L29 52M55 54L63 40", 4) +
      eye(146, 109, "#83eff8") +
      line("#7feaff", "M120 59Q120 29 90 40M126 59Q144 25 163 47", 6) +
      star(120, 26, 12, "#ffcc6d") +
      star(172, 45, 11, "#ffd063") +
      star(31, 130, 16, "#dfbaff") +
      star(84, 111, 6) +
      star(106, 99, 8, "#ffcf68") +
      star(119, 109, 4) +
      line("#ffd779", "M84 111L106 99L119 109", 1.5),
    gradient("whale", "#cbbeff", "#7962d2", "#403075"),
  );
}

// Build only when encountered. Repeated renders keep a stable browser cache key.
const cast = new Map<string, () => string>([
  ["lume", () => companionSprite("lume")],
  ["wylla", wylla],
  ["pixel", pixel],
  ["corvus", corvus],
  ["io", io],
  ["olm", olm],
  ["orion", orion],
]);
for (const id of Object.keys(suits) as Person[]) cast.set(id, () => human(id));
const portraits = new Map<string, string>();
export function portrait(id: string): string {
  const draw = cast.get(id);
  if (!draw) return companionSprite("lume");
  const cached = portraits.get(id);
  if (cached) return cached;
  const image = draw();
  portraits.set(id, image);
  return image;
}
