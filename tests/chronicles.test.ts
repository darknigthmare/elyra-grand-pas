import assert from "node:assert/strict";
import test from "node:test";
import sharp from "sharp";
import { chapters, consequence, finale, lumeStory } from "../app/chronicles";
import { ALL_ENCOUNTERS, UNIVERSES } from "../app/gameData";

test("each journal choice recalls its own consequence without inventing lost choices", () => {
  const memories = new Set<string>();
  for (const { id, choices } of ALL_ENCOUNTERS) {
    for (const choice of choices) {
      const memory = consequence(id, choice);
      assert.ok(memory.trim(), `${id} has no outcome for ${choice}`);
      assert.ok(!memories.has(memory), `${id} repeats another memory`);
      memories.add(memory);
    }
    assert.equal(consequence(id, "Choix inconnu"), "");
  }
  assert.equal(consequence("inconnu", "L’appeler Lume"), "");
});

test("Lume remembers the first choice on the road and at the gate", () => {
  const { id, choices } = ALL_ENCOUNTERS.find((e) => e.id === "lume")!;
  const [named, sailed] = choices.map((choice) => lumeStory([{ encounterId: id, choice }]));
  assert.equal(named?.companion, true);
  assert.equal(sailed?.companion, false);
  assert.notEqual(named?.arrival, sailed?.arrival);
  assert.equal(lumeStory([]), null);
  assert.equal(lumeStory([{ encounterId: id, choice: "?" }]), null);
});

test("each route leaves a distinct souvenir and the gate opens in both directions", () => {
  const traces = new Set<string>();
  for (const { id } of UNIVERSES) {
    const { trace, epilogue, opening } = chapters[id];
    assert.ok(opening && trace && epilogue);
    traces.add(trace);
  }
  assert.equal(traces.size, UNIVERSES.length);
  assert.notEqual(finale.home.choice, finale.road.choice);
  assert.notEqual(finale.home.text, finale.road.text);
});

test("every encounter has a visible portrait with a transparent background", async () => {
  for (const { id } of ALL_ENCOUNTERS) {
    const portrait = sharp(`public/portraits/${id}.svg`);
    const { channels } = await portrait.ensureAlpha().stats();
    assert.equal(channels[3].min, 0, `${id} has no transparent background`);
    assert.equal(channels[3].max, 255, `${id} has no opaque pixels`);
  }
});
