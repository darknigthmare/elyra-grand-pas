import test from "node:test";
import assert from "node:assert/strict";
import {
  createDefaultSave,
  addStepsToSave,
  normalizeSave,
  refreshDay,
  type GameSave,
} from "../app/gameEngine";
import { parseGame } from "../app/saveGame";
import {
  connected,
  dressShip,
  series,
  ports,
  plotCourse,
  dock,
  sailing,
  underOpen,
  harmonize,
  tuneHint,
  lift,
  resetDials,
  finishDepths,
  caverns,
  tryDoor,
  resetVault,
} from "../app/deep";
import { mazeFor, solution, rooms, entrance, exit, columns, complete } from "../app/deepVault";

function restored(save: GameSave) {
  const copy = JSON.stringify(save);
  parseGame(copy);
  assert.deepEqual(normalizeSave(JSON.parse(copy), save.dateKey), save);
}
function reject(save: GameSave, delta: Partial<GameSave["deep"]>) {
  assert.throws(() => parseGame(JSON.stringify({ ...save, deep: { ...save.deep, ...delta } })));
}
test("a plotted crossing advances with real or simulated walking and keeps the outfitted ship", () => {
  let s = createDefaultSave();
  assert.equal(plotCourse(s, 3), s);
  for (const [part, options] of series.entries()) {
    for (let option = 0; option < options.length; option++) s = dressShip(s, part, option);
  }
  assert.deepEqual(s.deep.boat, [3, 3, 3]);
  assert.equal(dressShip(s, 0, 9), s);
  s = plotCourse(s, 1);
  s = addStepsToSave(s, 60, "demo");
  assert.equal(sailing(s).remaining, 60);
  assert.equal(dock(s), s);
  restored(s);
  s = plotCourse(s, 2);
  assert.equal(sailing(s).remaining, 120);
  s = addStepsToSave(s, 120, "motion");
  assert.equal(sailing(s).remaining, 0);
  const old = s;
  s = dock(s);
  assert.equal(dock(s), s);
  assert.equal(s.totalSteps, old.totalSteps);
  assert.equal(s.leaves - old.leaves, 8);
  assert.equal(s.sparks - old.sparks, 1);
  assert.equal(s.deep.port, 2);
  assert.equal(sailing(s).wind, 0);
  s = dock(plotCourse(s, 0));
  s = dock(plotCourse(s, 2));
  assert.equal(s.deep.port, 2);
  assert.equal(s.leaves - old.leaves, 8);
  assert.equal(sailing(s).wind, 0);
  restored(s);
  reject(s, { ports: [0, 1, 2] });
  reject(s, { boat: [0, 10, 1] });
  reject(s, { port: 4 });
});

test("all ports are reachable, any first four unlock the bell, all five dials have a hint sequence", () => {
  const paths: number[][] = [];
  const search = (path: number[]) => {
    if (path.length === 4) {
      paths.push(path);
      return;
    }
    for (let i = 1; i < ports.length; i++)
      if (!path.includes(i) && path.some((id) => connected(id, i))) search([...path, i]);
  };
  search([0]);
  assert.ok(paths.length > 4);
  const minimum = Math.min(...paths.map((p) => p.reduce((sum, id) => sum + ports[id].wind, 0)));
  assert.equal(minimum, 540);
  let s = addStepsToSave(createDefaultSave(), 4480, "demo");
  assert.equal(lift(s, 1), s);
  assert.equal(harmonize(s, 1), s);
  for (const id of [1, 3, 5, 6, 7, 4, 3, 2]) {
    assert.ok(connected(s.deep.port, id));
    s = dock(plotCourse(s, id));
    assert.equal(underOpen(s), s.deep.ports.length >= 4);
    restored(s);
  }
  assert.equal(s.deep.ports.length, ports.length);
  assert.equal(s.totalSteps - sailing(s).wind, 2240);
  assert.equal(lift(s, 1), s);
  assert.equal(finishDepths(s, 0), s);
  reject(s, { floor: 1 });
  for (let i = 0; i < 5; i++) {
    const path = caverns[i].puzzle;
    assert.equal(tuneHint([...path]).distance, i + 1);
    assert.deepEqual(resetDials(harmonize(s, 2)).deep.puzzle, path);
    for (let left = i + 1; left > 0; left--) {
      const hint = tuneHint(s.deep.puzzle);
      assert.equal(hint.distance, left);
      s = harmonize(s, hint.index);
      restored(s);
    }
    assert.equal(s.deep.stones, i + 1);
    assert.equal(harmonize(s, 0), s);
    s = lift(s, i + 1);
    restored(s);
  }
  assert.equal(s.deep.floor, 5);
  for (const choice of [0, 1] as const) {
    const done = finishDepths(s, choice);
    assert.equal(done.deep.ending, choice);
    assert.equal(done.leaves - s.leaves, 70);
    assert.equal(finishDepths(done, 0), done);
    assert.equal(finishDepths(done, 1), done);
    assert.equal(lift(lift(done, 0), 5).deep.ending, choice);
    restored(done);
  }
});
test("the bell waits for first steps, retries are free and every dial state is solvable", () => {
  let s = addStepsToSave(createDefaultSave(), 540, "demo");
  for (const i of [1, 2, 3]) s = dock(plotCourse(s, i));
  assert.ok(underOpen(s));
  s = harmonize(s, 0);
  assert.equal(s.deep.stones, 1);
  assert.equal(lift(s, 1), s);
  s = lift(addStepsToSave(s, 360, "motion"), 1);
  assert.equal(s.deep.floor, 1);
  for (let state = 1; state < 27; state++) {
    let t = {
      ...s,
      deep: { ...s.deep, puzzle: [state % 3, Math.floor(state / 3) % 3, Math.floor(state / 9)] },
    };
    for (let n = 0; n < 6 && t.deep.stones === 1; n++) t = harmonize(t, tuneHint(t.deep.puzzle).index);
    assert.equal(t.deep.stones, 2);
  }
});
test("every daily maze has connected symmetric passages and a full route over a leap year", () => {
  const layouts = new Set<string>();
  const d = new Date("2028-01-01");
  for (let i = 0; i < 366; i++) {
    const date = d.toISOString().slice(0, 10),
      maze = mazeFor(date);
    layouts.add(JSON.stringify(maze));
    const seen = new Set([entrance]);
    for (const at of seen) {
      for (const n of maze.links[at]) {
        assert.ok(
          Math.abs(n - at) === columns ||
            (Math.abs(n - at) === 1 && Math.floor(n / columns) === Math.floor(at / columns)),
        );
        assert.ok(maze.links[n].includes(at));
        seen.add(n);
      }
    }
    assert.equal(seen.size, rooms);
    assert.equal(new Set([entrance, ...maze.keys, exit]).size, 5);
    const path = [entrance, ...solution(maze, [entrance])];
    assert.ok(complete(maze, path));
    assert.equal(path.length, maze.par + 1);
    assert.ok(maze.par >= 9 && maze.par < rooms * 4);
    d.setUTCDate(d.getUTCDate() + 1);
  }
  assert.equal(layouts.size, 366);
});
test("daily chest pays once, improvements only add one perfect bonus, rollback cannot reopen it", () => {
  const date = "2028-02-29",
    maze = mazeFor(date);
  let s = createDefaultSave(date);
  const move = solution(maze, [entrance]);
  assert.equal(tryDoor(s, exit), s);
  reject(s, { vault: { day: date, best: [entrance, exit], path: [entrance] } });
  s = tryDoor(tryDoor(s, move[0]), entrance);
  for (const cell of move) s = tryDoor(s, cell);
  assert.equal(s.leaves, 22);
  assert.equal(s.sparks, 4);
  restored(s);
  for (let i = 0; i < 2; i++) {
    s = resetVault(s);
    for (const cell of move) s = tryDoor(s, cell);
    assert.equal(s.leaves, 22);
    assert.equal(s.sparks, 5);
    restored(s);
  }
  const past = refreshDay(s, "2028-02-28");
  assert.equal(resetVault(past), past);
  assert.deepEqual(refreshDay(past, date).deep, s.deep);
  const next = refreshDay(s, "2028-03-01");
  assert.deepEqual(next.deep.vault, { day: "2028-03-01", path: [entrance], best: [] });
  restored(next);
});
test("the maze notebook fills safely and can start over independently of the sea crossing", () => {
  const sail = plotCourse(addStepsToSave(createDefaultSave("2028-04-04"), 50, "demo"), 1);
  let s = sail;
  const maze = mazeFor(s.dateKey),
    neighbor = maze.links[entrance][0];
  const limit = rooms * 8 - 1;
  for (let turn = 0; turn < limit; turn++) s = tryDoor(s, turn % 2 === 0 ? neighbor : entrance);
  assert.equal(s.deep.vault.path.length, limit + 1);
  assert.equal(tryDoor(s, entrance), s);
  restored(s);
  assert.deepEqual(resetVault(s), sail);
  const tomorrow = refreshDay(s, "2028-04-05");
  assert.equal(tomorrow.deep.course, 1);
  assert.equal(sailing(tomorrow).remaining, 70);
  assert.deepEqual(tomorrow.deep.vault.path, [entrance]);
});
