import test from "node:test";
import assert from "node:assert/strict";
import { UNIVERSES } from "../app/gameData";
import { charts, accepts, solved, lines, hint } from "../app/starCharts";
import {
  createDefaultSave,
  addStepsToSave,
  lightConstellation,
  equipAura,
  STAR_REWARD,
  selectUniverse,
  resolveEncounter,
  travelerLevel,
} from "../app/gameEngine";
import { parseGame } from "../app/saveGame";

test("the seven puzzles have no duplicate lines and can all be solved with the in-game hint", () => {
  for (const { id } of UNIVERSES) {
    const c = charts[id];
    const edges = lines(c).map(([a, b]) => [Math.min(a, b), Math.max(a, b)].join("-"));
    assert.equal(new Set(edges).size, edges.length, id);
    assert.equal(new Set(c.walk).size, c.stars.length, id);
    assert.ok(
      c.walk.every((i) => c.stars[i]),
      id,
    );
    const path = [c.walk[0]];
    assert.equal(accepts(c, [path[0], path[0]]), false);
    assert.equal(solved(c, path), false);
    assert.equal(accepts(c, [...path, c.walk[1], path[0]]), false);
    for (let i = 0; i < edges.length; i++) {
      const next = hint(c, path);
      assert.notEqual(next, null, id);
      path.push(next!);
      assert.ok(accepts(c, path));
    }
    assert.ok(solved(c, path), id);
    assert.equal(hint(c, path), null);
  }
  const first = charts["vallee-elyra"];
  assert.ok(solved(first, [...first.walk].reverse()));
  assert.equal(hint(first, [0, 1, 2, 5]), null);
});

test("twenty-one landmarks, fourteen encounters, seven traces and seven puzzles reach level 50", () => {
  let s = createDefaultSave();
  assert.equal(travelerLevel(s), 1);
  for (const world of UNIVERSES) {
    s = selectUniverse(s, world.id);
    assert.equal(s.activeUniverseId, world.id);
    s = addStepsToSave(s, world.routeGoal, "demo");
    for (const e of world.encounters) s = resolveEncounter(s, e.id, e.choices[0]);
    s = lightConstellation(s, world.id, charts[world.id].walk);
  }
  assert.equal(travelerLevel(s), 50);
  assert.equal(travelerLevel(addStepsToSave(s, 100000, "motion")), 50);
  assert.equal(s.totalSteps, 32000);
});

test("only complete, unlocked charts reward once and auras survive an export", () => {
  const base = createDefaultSave();
  const id = "aetheria";
  assert.equal(lightConstellation(base, id, charts[id].walk), base);
  assert.equal(equipAura(base, id), base);
  const started = addStepsToSave(base, 32000, "demo");
  let s = started;
  for (const { id } of UNIVERSES) {
    assert.equal(lightConstellation(s, id, charts[id].walk.slice(1)), s);
    const before = s;
    s = lightConstellation(s, id, charts[id].walk);
    assert.equal(s.aura, id);
    assert.equal(s.leaves, before.leaves + STAR_REWARD.leaves);
    assert.equal(s.sparks, before.sparks + STAR_REWARD.sparks);
    assert.equal(lightConstellation(s, id, charts[id].walk), s);
  }
  assert.equal(s.totalSteps, started.totalSteps);
  assert.deepEqual(parseGame(JSON.stringify(s)), s);
  const removed = equipAura(s, null);
  assert.equal(removed.aura, null);
  assert.equal(equipAura(removed, "vallee-elyra").aura, "vallee-elyra");
  assert.throws(() => parseGame(JSON.stringify({ ...base, aura: id })));
  assert.throws(() => parseGame(JSON.stringify({ ...base, constellations: [id] })));
  assert.deepEqual(parseGame(JSON.stringify({ ...base, aura: undefined, constellations: undefined })), base);
});
