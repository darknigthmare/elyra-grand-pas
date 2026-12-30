import test from "node:test";
import assert from "node:assert/strict";
import { UNIVERSES } from "../app/gameData";
import {
  addStepsToSave,
  createDefaultSave,
  resolveEncounter,
  selectUniverse,
  type GameSave,
} from "../app/gameEngine";
import { parseGame } from "../app/saveGame";
import {
  accompany,
  activeCompanion,
  allies,
  assist,
  COST,
  createRpg,
  duelOf,
  equip,
  intent,
  leaveBattle,
  lost,
  MAX_TURNS,
  normalizeRpg,
  PRIZE,
  rankOf,
  recruitable,
  RESERVE,
  retry,
  slots,
  startBattle,
  stats,
  takeTurn,
  type Action,
} from "../app/rpg";

const valley = UNIVERSES[0];
function restored(s: GameSave) {
  const copy = parseGame(JSON.stringify(s));
  assert.deepEqual(copy.rpg, s.rpg);
  return copy;
}

function allPaths() {
  let s = createDefaultSave();
  for (const world of UNIVERSES) s = addStepsToSave(selectUniverse(s, world.id), world.routeGoal, "demo");
  return s;
}

function strategy(save: GameSave) {
  const duel = duelOf(save.rpg)!;
  const move = intent(save.rpg.battle!, duel);
  if (duel.focus >= 2) return "burst";
  return move.hit > 7 || move.kind === "wall" ? "guard" : "strike";
}

function play(s: GameSave, choose: (save: GameSave) => Action) {
  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const duel = duelOf(s.rpg)!;
    if (!duel.boss || lost(duel)) break;
    const updated = takeTurn(s, choose(s));
    assert.notEqual(s, updated);
    s = restored(updated);
  }
  return s;
}

test("all seven guardians can be cleared barehanded after a detour, with one reward per boss and no steps consumed", () => {
  const journey = allPaths();
  let s = journey;
  assert.equal(s.totalSteps, 32000);
  assert.equal(s.rpg.charge, RESERVE);
  const turns: number[] = [];
  const hp: number[] = [];
  for (const w of UNIVERSES) {
    const first = startBattle(s, w.id);
    assert.equal(first.rpg.charge, s.rpg.charge - COST);
    assert.equal(startBattle(first, w.id), first);
    assert.equal(takeTurn(first, "burst"), first);
    assert.equal(takeTurn(first, "assist"), first);
    const won = play(first, strategy);
    const end = duelOf(won.rpg)!;
    assert.equal(end.boss, 0, w.name);
    turns.push(end.turn);
    hp.push(end.hp);
    assert.equal(won.leaves, s.leaves + PRIZE.leaves);
    assert.equal(won.sparks, s.sparks + PRIZE.sparks);
    assert.equal(takeTurn(won, "strike"), won);
    assert.equal(retry(won), won);
    s = leaveBattle(won);
  }
  assert.deepEqual(turns, [3, 6, 6, 9, 12, 12, 13]);
  assert.deepEqual(hp, [30, 36, 29, 36, 13, 36, 22]);
  assert.equal(s.rpg.victories.length, 7);
  assert.equal(s.totalSteps, journey.totalSteps);
  assert.deepEqual(s.worldProgress, journey.worldProgress);
  assert.deepEqual(s.journal, journey.journal);
  const replay = play(startBattle(restored(s), valley.id), strategy);
  assert.equal(duelOf(replay.rpg)?.boss, 0);
  assert.equal(replay.leaves, s.leaves);
  assert.equal(replay.sparks, s.sparks);
  assert.deepEqual(replay.rpg.victories, s.rpg.victories);
});

test("insufficient energy, aborted runs and failed duels leave the ledger intact. Retries are free", () => {
  const early = addStepsToSave(createDefaultSave(), 2399, "demo");
  assert.equal(startBattle(early, valley.id), early);
  assert.equal(equip(early, "weapon", valley.id), early);
  const full = addStepsToSave(early, 1, "motion");
  const started = startBattle(full, valley.id);
  // Waste the opening, then attack straight into the second heavy blow.
  const defeat = play(started, (s) => (duelOf(s.rpg)!.turn === 2 ? "guard" : "strike"));
  assert.ok(lost(duelOf(defeat.rpg)!));
  assert.equal(defeat.leaves, full.leaves);
  assert.equal(defeat.sparks, full.sparks);
  const passive = play(retry(defeat), () => "guard");
  assert.equal(duelOf(passive.rpg)?.turn, MAX_TURNS);
  assert.ok(lost(duelOf(passive.rpg)!));
  assert.deepEqual(retry(passive), started);
  assert.equal(duelOf(play(retry(passive), strategy).rpg)?.boss, 0);
  let exhausted = full;
  for (let i = 0; i < 8; i++) exhausted = leaveBattle(startBattle(exhausted, valley.id));
  assert.equal(exhausted.rpg.charge, 0);
  assert.equal(startBattle(exhausted, valley.id), exhausted);
  assert.equal(addStepsToSave(exhausted, COST, "motion").rpg.charge, COST);
});

test("the first answer can recruit Lume. The second keeps her on the river. Only the current companion evolves", () => {
  const start = createDefaultSave();
  assert.equal(activeCompanion(start), null);
  assert.equal(accompany(start, "nova"), start);
  const arrived = addStepsToSave(start, 2000, "demo");
  const named = resolveEncounter(arrived, "lume", valley.encounters[0].choices[0]);
  const boat = resolveEncounter(arrived, "lume", valley.encounters[0].choices[1]);
  assert.equal(activeCompanion(named), "lume");
  assert.equal(activeCompanion(boat), null);
  assert.equal(accompany(boat, "lume"), boat);
  const walk = addStepsToSave(named, 600, "motion");
  assert.equal(rankOf(walk.rpg.bonds.lume), 1);
  const paired = restored(addStepsToSave(accompany(walk, "mousse"), 20000, "demo"));
  assert.equal(paired.rpg.bonds.lume, 600);
  assert.equal(rankOf(paired.rpg.bonds.mousse), 2);
  assert.equal(paired.rpg.bonds.pico, 0);
  assert.equal(activeCompanion(accompany(paired, null)), null);
  for (const id of allies) {
    assert.ok(recruitable(paired, id));
    const withFriend = accompany(paired, id);
    const s = startBattle(withFriend, valley.id);
    const rank = rankOf(s.rpg.bonds[id]);
    const spell = assist(id, rank);
    const after = restored(takeTurn(takeTurn(s, "strike"), "assist"));
    const turn = duelOf(after.rpg)!;
    assert.equal(turn.taken, 0);
    assert.equal(turn.dealt, spell.hit);
    assert.equal(turn.healed, Math.min(6, spell.heal));
    assert.equal(turn.focus, 1 + spell.focus);
    assert.equal(takeTurn(after, "assist"), after);
    assert.equal(accompany(after, null), after);
    const walking = restored(addStepsToSave(after, 5000, "demo"));
    assert.deepEqual(duelOf(walking.rpg), turn);
  }
});

test("loadout changes survive export, are frozen in a duel and cannot unlock missing gear", () => {
  const save = allPaths();
  const won = leaveBattle(play(startBattle(save, valley.id), strategy));
  let dressed = won;
  for (const slot of slots) dressed = equip(dressed, slot, valley.id);
  assert.deepEqual(stats(restored(dressed).rpg), { life: 42, defense: 0, strike: 10, burst: 21 });
  assert.equal(equip(dressed, "armor", "aetheria"), dressed);
  const active = startBattle(dressed, "aetheria");
  assert.equal(equip(active, "weapon", null), active);
  const invalid = normalizeRpg(
    {
      ...active.rpg,
      armor: "abc",
      weapon: "aetheria",
      battle: { ...active.rpg.battle, actions: ["burst"] },
      charge: Infinity,
    },
    save,
  );
  assert.equal(invalid.battle, null);
  assert.equal(invalid.armor, null);
  assert.equal(invalid.weapon, null);
  assert.equal(invalid.charge, 0);
  const blank = createDefaultSave();
  assert.deepEqual(normalizeRpg({ ...active.rpg, companion: "lume" }, blank), createRpg());
  const legacy = normalizeRpg(undefined, save);
  assert.equal(legacy.charge, RESERVE);
  assert.deepEqual(legacy.victories, []);
});
