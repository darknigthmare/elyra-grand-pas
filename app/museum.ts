import type { GameSave } from "./gameEngine";
import { UNIVERSES } from "./gameData";
import { guardians, slots } from "./rpg";
import { chapters, consequence } from "./chronicles";
import { scoutSouvenirs } from "./scouts";
import { mountIds, mountRank, mounts } from "./forge";
import { TITANS } from "./titans";
import { migrants, passages } from "./climate";
import { habitat, life } from "./wilds";
import { finales } from "./oreane";

export const rooms = ["Trophées", "Reliques", "Souvenirs", "Voyages"] as const;
export type Piece = {
  id: string;
  name: string;
  text: string;
  color: string;
  found: boolean;
  room: number;
  glyph: number;
  hint: string;
};
export function collection(s: GameSave) {
  const all: Piece[] = [];
  function add(
    room: number,
    glyph: number,
    id: string,
    found: boolean,
    name: string,
    text: string,
    color: string,
    hint: string,
  ) {
    all.push({ room, glyph, id, name, text, color, found, hint });
  }
  add(
    0,
    0,
    "ticket",
    true,
    "Boussole du départ",
    "Milo a ôté l’aiguille. Elle pointait toujours vers la maison.",
    "#ffce79",
    "Commencer le voyage.",
  );
  TITANS.forEach((t, i) =>
    add(
      0,
      1,
      "titan-" + i,
      s.titans.won > i,
      t.relic,
      t.ending,
      t.glow,
      "Apaiser " + t.name + " en solo dans le Chant des titans.",
    ),
  );
  mountIds.forEach((id) => {
    const m = mounts[id];
    add(
      0,
      7,
      "ride-" + id,
      mountRank(s.workshop, id) >= 3,
      m.forms[3],
      m.story,
      m.color,
      "Parcourir 6 400 pas sur " + m.name + ".",
    );
  });
  for (const [w, u] of UNIVERSES.entries()) {
    const g = guardians[u.id],
      chapter = chapters[u.id];
    const achieved =
      s.worldProgress[u.id].steps >= u.routeGoal &&
      u.encounters.every((e) => s.resolvedEncounters.includes(e.id));
    add(
      0,
      0,
      "trace-" + w,
      achieved,
      chapter.trace,
      chapter.epilogue,
      u.accent,
      "Obtenir la trace de " + u.name + ".",
    );
    add(
      0,
      5,
      "grove-" + w,
      habitat(s, w).tier === 3,
      life[w].plant,
      life[w].habitat + " · Le sceau de ce sanctuaire abrite une graine du Grand Arbre.",
      life[w].tone,
      "Restaurer le sanctuaire de " + u.name + ".",
    );
    slots.forEach((slot, i) =>
      add(
        1,
        2 + i,
        slot + "-" + w,
        s.rpg.victories.includes(u.id),
        g[slot],
        g.name + " · " + g.release,
        g.color,
        "Apaiser le gardien de " + u.name + ".",
      ),
    );
    for (const e of u.encounters) {
      const entry = s.journal.find((j) => j.encounterId === e.id);
      add(
        2,
        6,
        "memory-" + e.id,
        s.resolvedEncounters.includes(e.id),
        e.title,
        entry ? "« " + entry.choice + " » " + consequence(e.id, entry.choice) : e.text,
        u.accent,
        "Rencontrer un voyageur à " + e.at + " pas dans " + u.name + ".",
      );
    }
    const p = passages[w],
      m = migrants[w];
    add(
      3,
      8,
      "pass-" + w,
      !!s.climate.paths[w].finish,
      p.treasure,
      p.name + " · " + p.omen,
      p.tint,
      "Achever un passage secret de " + u.name + ".",
    );
    add(
      3,
      7,
      "bird-" + w,
      s.climate.photos.includes(w),
      m.name,
      m.story,
      m.tint,
      "Photographier cet oiseau pendant les migrations.",
    );
  }
  for (const [i, t] of scoutSouvenirs(s).entries())
    add(2, [8, 5, 0][i % 3], t.id, t.found, t.name, t.text, t.color, t.hint);
  add(
    3,
    1,
    "beacon",
    s.oreane.solved,
    "Le cœur du phare",
    finales[s.oreane.choices[2] ?? 0][1],
    "#90fff0",
    "Rallumer le phare du huitième monde.",
  );
  return all;
}
export function normalizeDisplay(raw: unknown, s: GameSave) {
  if (!Array.isArray(raw) || !raw.length) return [];
  const visible = new Set(
    collection(s)
      .filter((a) => a.found)
      .map((a) => a.id),
  );
  return [...new Set(raw.filter((x): x is string => typeof x === "string" && visible.has(x)))].slice(0, 3);
}
export function exhibit(s: GameSave, id: string, replace?: number): GameSave {
  const next = [...s.showcases];
  if (next.includes(id)) next.splice(next.indexOf(id), 1);
  else if (!collection(s).some((p) => p.id === id && p.found)) return s;
  else if (next.length < 3) next.push(id);
  else if (replace === 0 || replace === 1 || replace === 2) next[replace] = id;
  else return s;
  return { ...s, showcases: next };
}
