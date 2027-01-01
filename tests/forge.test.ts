import test from "node:test";
import assert from "node:assert/strict";
import { addStepsToSave, createDefaultSave, type GameSave } from "../app/gameEngine";
import { parseGame } from "../app/saveGame";
import { accompany, startBattle, stats, duelOf, leaveBattle, retry, takeTurn, lost } from "../app/rpg";
import {
  benefits,
  craft,
  ride,
  enchant,
  learn,
  respec,
  oreAvailable,
  mountRank,
  spare,
  nextPoint,
  talentPoints,
  normalizeWorkshop,
  mountIds,
  mounts,
} from "../app/forge";
const full = () => ({ ...addStepsToSave(createDefaultSave(), 18000, "demo"), leaves: 1000, sparks: 90 });
function roundTrip(s: GameSave) {
  const loaded = parseGame(JSON.stringify(s));
  assert.deepEqual(loaded.workshop, s.workshop);
  assert.deepEqual(loaded.rpg, s.rpg);
  return loaded;
}

test("forging debits exact costs, checks both currencies and ore, and persists equipment", () => {
  const blank = createDefaultSave();
  assert.equal(craft(blank, "tonic"), blank);
  const little = addStepsToSave(blank, 300, "motion");
  assert.equal(oreAvailable(little), 1);
  assert.equal(oreAvailable(craft(little, "tonic")), 0);
  const start = full();
  const poor = { ...start, leaves: 0 };
  assert.equal(craft(poor, "mail"), poor);
  const dark = { ...start, sparks: 0 };
  assert.equal(craft(dark, "blade"), dark);
  let s = start;
  for (let i = 0; i < 2; i++) s = craft(craft(s, "blade"), "mail");
  assert.equal(craft(s, "blade"), s);
  assert.equal(craft(s, "mail"), s);
  assert.equal(s.leaves, start.leaves - 44);
  assert.equal(s.sparks, start.sparks - 4);
  assert.equal(oreAvailable(s), oreAvailable(start) - 10);
  assert.equal(enchant(s, "tide"), s);
  s = enchant(craft(s, "tide"), "tide");
  assert.equal(benefits(s.workshop).life, 11);
  s = enchant(craft(s, "ember"), "ember");
  assert.equal(benefits(s.workshop).life, 6);
  assert.equal(benefits(s.workshop).burst, 7);
  assert.deepEqual(stats(startBattle(roundTrip(s), "vallee-elyra").rpg), {
    life: 42,
    burst: 27,
    strike: 10,
    defense: 0,
  });
  assert.equal(s.totalSteps, start.totalSteps);
});

test("nine talents share six points, with free reassignment outside combat", () => {
  assert.deepEqual([0, 599, 600, 2999, 3000, 12600, 90000].map(talentPoints), [0, 0, 1, 1, 2, 6, 6]);
  assert.equal(nextPoint(599), 1);
  let s = full();
  for (const path of [0, 0, 0, 1, 1, 1]) s = learn(s, path);
  assert.equal(spare(s), 0);
  assert.equal(learn(s, 2), s);
  const battle = startBattle(roundTrip(s), "vallee-elyra");
  assert.equal(respec(battle), battle);
  const guarded = takeTurn(takeTurn(battle, "strike"), "guard");
  assert.equal(duelOf(guarded.rpg)?.healed, 2);
  assert.equal(duelOf(takeTurn(guarded, "strike").rpg)?.dealt, 24);
  const fresh = respec(s);
  assert.equal(spare(fresh), 6);
  const mind = learn(learn(learn(fresh, 2), 2), 2);
  const focused = startBattle(mind, "vallee-elyra");
  assert.equal(duelOf(focused.rpg)?.focus, 1);
  assert.equal(duelOf(takeTurn(focused, "guard").rpg)?.focus, 3);
});

test("one potion per encounter attempt, no use at full health, no refill on retry or reload", () => {
  let s = full();
  for (let i = 0; i < 5; i++) s = craft(s, "tonic");
  assert.equal(craft(s, "tonic"), s);
  s = craft(s, "clarity");
  const active = startBattle(s, "vallee-elyra");
  assert.equal(takeTurn(active, "tonic"), active);
  assert.equal(craft(active, "blade"), active);
  const used = roundTrip(takeTurn(takeTurn(active, "strike"), "tonic"));
  assert.equal(duelOf(used.rpg)?.hp, 36);
  assert.equal(used.workshop.inventory.tonic, 4);
  assert.equal(oreAvailable(used), oreAvailable(active));
  assert.equal(takeTurn(used, "clarity"), used);
  let failed = used;
  for (let i = 0; i < 16; i++) failed = takeTurn(failed, "guard");
  assert.ok(lost(duelOf(failed.rpg)!));
  const reroll = roundTrip(retry(failed));
  assert.equal(reroll.workshop.inventory.tonic, 4);
  const focused = roundTrip(takeTurn(reroll, "clarity"));
  assert.equal(duelOf(focused.rpg)?.focus, 3);
  assert.equal(focused.workshop.inventory.clarity, 0);
  assert.equal(duelOf(focused.rpg)?.taken, 0);
});

test("mounted steps build one bond at a time and freeze battle bonuses until departure", () => {
  const begin = createDefaultSave();
  assert.equal(ride(begin, "fern"), begin);
  let s = full();
  for (const id of mountIds) {
    const first = ride(s, id);
    const mid = addStepsToSave(addStepsToSave(first, 899, "motion"), 1, "demo");
    assert.equal(mountRank(mid.workshop, id), 1);
    const active = startBattle(mid, "vallee-elyra");
    assert.equal(ride(active, null), active);
    const late = roundTrip(addStepsToSave(active, 3200, "motion"));
    assert.deepEqual(duelOf(late.rpg), duelOf(active.rpg));
    assert.equal(mountRank(late.workshop, id), 2);
    s = ride(leaveBattle(late), null);
    assert.equal(addStepsToSave(s, 4200, "demo").workshop.bond[id], 4100);
  }
  s = accompany(ride(enchant(craft(s, "echo"), "echo"), "mist"), "mousse");
  assert.equal(duelOf(takeTurn(startBattle(s, "vallee-elyra"), "assist").rpg)?.dealt, 10);
  assert.equal(benefits(ride(s, "ash").workshop).burst, 6);
});

test("older saves migrate without bonuses, impossible inventory and snapshots are rejected", () => {
  const initial = full();
  const old = parseGame(JSON.stringify({ ...initial, workshop: undefined }));
  assert.deepEqual(old.workshop, normalizeWorkshop(undefined, initial));
  const b = startBattle(initial, "vallee-elyra");
  const restored = parseGame(
    JSON.stringify({
      ...b,
      workshop: undefined,
      exploration: undefined,
      echo: undefined,
      rpg: { ...b.rpg, battle: { ...b.rpg.battle, kit: undefined } },
    }),
  );
  assert.ok(restored.rpg.battle);
  assert.deepEqual(duelOf(restored.rpg), duelOf(b.rpg));
  const wrong = {
    ...b,
    rpg: { ...b.rpg, battle: { ...b.rpg.battle, kit: { ...b.rpg.battle?.kit, life: 1000 } } },
  };
  assert.throws(() => parseGame(JSON.stringify(wrong)));
  assert.throws(() =>
    parseGame(JSON.stringify({ ...initial, workshop: { ...initial.workshop, talents: [3, 3, 3] } })),
  );
  const dayOne = { totalSteps: mounts.fern.unlock };
  const invalid = normalizeWorkshop(
    { ...initial.workshop, mount: "ash", bond: { fern: 700, ash: 600 }, inventory: { mail: 4, blade: 8 } },
    dayOne,
  );
  assert.equal(invalid.mount, null);
  assert.equal(invalid.bond.fern, 0);
  assert.equal(invalid.inventory.blade, 0);
  assert.equal(invalid.inventory.mail, 1);
});
test("each steed transforms three times, caps its bond, and preserves earlier duel snapshots", () => {
  for (const id of mountIds) {
    let save = ride(full(), id);
    assert.equal(new Set(mounts[id].forms).size, 4);
    for (const [rank, threshold] of [900, 3200, 6400].entries()) {
      save = roundTrip(addStepsToSave(save, threshold - save.workshop.bond[id] - 1, "demo"));
      assert.equal(mountRank(save.workshop, id), rank);
      const battle = startBattle(save, "vallee-elyra");
      const next = roundTrip(addStepsToSave(battle, 1, "motion"));
      assert.equal(mountRank(next.workshop, id), rank + 1);
      assert.deepEqual(duelOf(next.rpg), duelOf(battle.rpg));
      save = leaveBattle(next);
    }
    const final = roundTrip(addStepsToSave(save, 50000, "motion"));
    assert.equal(final.workshop.bond[id], 6400);
    const bonus = benefits(final.workshop);
    assert.equal(id === "fern" ? bonus.life : id === "ash" ? bonus.burst : bonus.assistHit, 8);
  }
});
