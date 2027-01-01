import test from "node:test";
import assert from "node:assert/strict";
import { createDefaultSave, addStepsToSave, refreshDay, normalizeSave } from "../app/gameEngine";
import { UNIVERSES } from "../app/gameData";
import {
  adjacent,
  boardFor,
  visit,
  normalizeExploration,
  mask,
  route,
  accessible,
  monday,
  type Board,
  type Site,
} from "../app/explore";
import { parseGame } from "../app/saveGame";

const island = (index: number): Site => ({ kind: "explore", index });
const floor = (index: number): Site => ({ kind: "dungeon", index });

function checkBoard(board: Board) {
  const markers = [board.start, ...board.beacons, board.gate];
  if (board.chest >= 0) markers.push(board.chest);
  assert.equal(new Set(markers).size, markers.length);
  for (const tile of markers) assert.ok(board.tiles[tile]);
  board.tiles.forEach((open, i) => {
    const path = route(board, board.start, i);
    if (!open) return assert.equal(path.length, 0);
    assert.equal(path[0], board.start);
    assert.equal(path.at(-1), i);
    path.slice(1).forEach((to, index) => {
      const from = path[index];
      assert.ok(board.tiles[to] && adjacent(from).includes(to));
      assert.ok(Math.abs(from - to) === 9 || Math.floor(from / 9) === Math.floor(to / 9));
    });
  });
}
test("every island and 52 weekly sets connect all cells, beacons, gates and optional treasure", () => {
  const layouts = new Set<string>();
  UNIVERSES.forEach((_, i) => checkBoard(boardFor(island(i), "")));
  for (let i = 0; i < 52; i++) {
    const week = new Date(Date.UTC(2026, 0, 5 + i * 7)).toISOString().slice(0, 10);
    const boards = [0, 1, 2].map((n) => boardFor(floor(n), week));
    boards.forEach(checkBoard);
    layouts.add(JSON.stringify(boards));
    boardFor(floor(0), "2028-04-03");
    boards.forEach((b, n) => assert.deepEqual(boardFor(floor(n), week), b));
  }
  assert.equal(layouts.size, 52);
});

test("only voyage steps activate island crystals, discoveries pay once and survive reload", () => {
  let s = createDefaultSave();
  const first = island(0),
    b = boardFor(first, s.exploration.week);
  assert.equal(visit(s, island(1), 10), s);
  assert.equal(visit(s, first, -1), s);
  assert.equal(visit(s, first, b.tiles.indexOf(false)), s);
  for (const k of [1, 2, 0]) s = visit(s, first, b.beacons[k]);
  s = visit(s, first, b.gate);
  assert.equal(s.exploration.isles[0].lit, 1);
  assert.equal(s.exploration.isles[0].cleared, false);
  assert.equal(s.totalSteps, 0);
  s = addStepsToSave(s, 150, "motion");
  s = visit(s, first, b.beacons[1]);
  assert.equal(s.exploration.isles[0].lit, 3);
  s = addStepsToSave(s, 450, "demo");
  s = visit(s, first, b.beacons[2]);
  const before = s;
  s = visit(s, first, b.gate);
  assert.equal(s.leaves, before.leaves + 12);
  assert.equal(s.sparks, before.sparks + 2);
  assert.equal(s.totalSteps, 600);
  assert.deepEqual(parseGame(JSON.stringify(s)), s);
  assert.equal(visit(s, first, b.gate), s);
});

test("wrong orders and reversible switches, optional chest, exit cost and reset", () => {
  let s = createDefaultSave("2026-12-31");
  const { week } = s.exploration;
  assert.equal(week, "2026-12-28");
  assert.equal(monday("2027-01-03"), week);
  const before = s;
  for (let i = 0; i < 3; i++) {
    const place = floor(i),
      board = boardFor(place, week);
    if (i) {
      assert.equal(accessible(s, place), false);
      assert.equal(visit(s, place, board.chest), s);
      s = addStepsToSave(s, i === 1 ? 300 : 600, "demo");
    }
    assert.equal(accessible(s, place), true);
    s = visit(s, place, board.gate);
    assert.equal(s.exploration.halls[i].cleared, false);
    s = visit(s, place, board.chest);
    assert.equal(visit(s, place, board.chest), s);
    if (i < 2) assert.equal(accessible(s, floor(i + 1)), false);
    if (i === 1) {
      s = visit(s, place, board.beacons[2]);
      assert.equal(s.exploration.halls[i].lit, 0);
    }
    if (i === 2) {
      s = visit(s, place, board.beacons[3]);
      assert.equal(s.exploration.halls[i].lit, 9);
      s = visit(s, place, board.beacons[3]);
      assert.equal(s.exploration.halls[i].lit, 0);
    }
    for (const k of [
      [1, 0],
      [0, 1, 2],
      [0, 2],
    ][i]) {
      s = visit(s, place, board.beacons[k]);
      assert.deepEqual(normalizeSave(s, s.dateKey).exploration, s.exploration);
    }
    assert.equal(s.exploration.halls[i].lit, mask(board));
    s = visit(s, place, board.gate);
    assert.ok(s.exploration.halls[i].cleared);
    assert.equal(visit(s, place, board.gate), s);
  }
  assert.equal(s.leaves, before.leaves + 45);
  assert.equal(s.sparks, before.sparks + 3);
  assert.deepEqual(refreshDay(s, "2027-01-03").exploration, s.exploration);
  const mondaySave = refreshDay(s, "2027-01-04");
  assert.equal(mondaySave.exploration.baseline, 900);
  assert.ok(mondaySave.exploration.halls.every((t) => !t.cleared && !t.treasure && !t.lit));
  assert.equal(mondaySave.leaves, s.leaves);
});
test("unsupported positions, masked switches and locked map progress are discarded", () => {
  const save = createDefaultSave();
  const raw = structuredClone(save.exploration);
  const invalid = { at: 99, lit: 123, treasure: true, cleared: true };
  raw.isles[0] = invalid;
  raw.isles[2] = invalid;
  raw.halls[1] = invalid;
  assert.deepEqual(normalizeExploration(raw, save), save.exploration);
});
test("weekly keys exclude late imports from the previous week and never consume steps", () => {
  const initial = createDefaultSave("2027-01-05");
  const previous = addStepsToSave(initial, 500, "motion", "2027-01-03");
  const floorOne = floor(0),
    board = boardFor(floorOne, previous.exploration.week);
  const completed = [...board.beacons, board.gate].reduce((s, to) => visit(s, floorOne, to), previous);
  assert.equal(completed.totalSteps, 500);
  assert.equal(accessible(completed, floor(1)), false);
  const thisWeek = addStepsToSave(completed, 300, "motion", "2027-01-04");
  assert.equal(thisWeek.stepsToday, 0);
  assert.equal(accessible(thisWeek, floor(1)), true);
  assert.equal(thisWeek.totalSteps, 800);
});
