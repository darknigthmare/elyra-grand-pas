import test from "node:test";
import assert from "node:assert/strict";
import { cameraFrame, projectTile, routeCamera, speed } from "../app/routeCamera";
import { UNIVERSES } from "../app/gameData";
import { startEcho, branchEcho, echoStage, sealEcho, finishEcho } from "../app/echo";
import {
  createDefaultSave,
  finishJourney,
  resolveEncounter,
  selectUniverse,
  addStepsToSave,
} from "../app/gameEngine";
import { parseGame } from "../app/saveGame";
import { localWeather, forecastUrl } from "../app/weather";

test("the ground keeps moving after arrival and each plane has a distinct velocity", () => {
  assert.ok(speed.far < speed.mid && speed.mid < speed.terrain && speed.terrain < speed.near);
  for (const w of UNIVERSES) {
    const at = routeCamera(w.routeGoal, w.routeGoal);
    assert.equal(at, 19);
    assert.ok(routeCamera(w.routeGoal + 1, w.routeGoal) > at);
    for (const n of [0, 1, 7, 18, 19, 21]) {
      const before = routeCamera((n * w.routeGoal) / 19, w.routeGoal);
      const after = routeCamera((n * w.routeGoal) / 19 + 1, w.routeGoal);
      for (const p of ["mid", "terrain", "near"] as const) {
        const pool = [0, 1, 2].map((i) => projectTile(p, i, before));
        const atCenter = pool.find((t) => t.center >= 0 && t.center <= 1)!;
        const updated = projectTile(p, pool.indexOf(atCenter), after);
        assert.ok(Math.abs(atCenter.center - updated.center - (after - before) * speed[p]) < 1e-10);
      }
    }
  }
});
test("no visible tile is recycled, including at a 30-step tick on the shortest route", () => {
  for (const plane of ["mid", "terrain", "near"] as const) {
    const radius = plane === "terrain" ? 0.585 : plane === "mid" ? 0.26 : 0.16;
    for (let n = 0; n < 8000; n++) {
      const start = n / 200;
      const pool = [0, 1, 2].map((s) => projectTile(plane, s, start));
      assert.equal(new Set(pool.map((t) => t.index)).size, 3);
      for (const [slot, tile] of pool.entries()) {
        const after = projectTile(plane, slot, start + (30 * 19) / 2400);
        if (after.index !== tile.index) {
          assert.ok(tile.center + radius < 0);
          assert.ok(after.center - radius > 1);
        }
      }
      if (plane === "terrain") {
        const centers = pool.map((t) => t.center).sort((a, b) => a - b);
        assert.ok(centers[0] <= radius && centers[2] >= 1 - radius);
        assert.ok(centers[1] - centers[0] < 2 * radius && centers[2] - centers[1] < 2 * radius);
      }
    }
  }
});
test("camera interpolation is time-based and has a fixed target across frame rates", () => {
  for (const fps of [20, 30, 60, 90, 120]) {
    let last = 0;
    for (let i = 0; i < fps; i++) {
      const current = cameraFrame(0, 0.15, (i * 1000) / fps, 360);
      assert.ok(current >= last && current <= 0.15);
      last = current;
    }
    assert.equal(last, 0.15);
    assert.equal(cameraFrame(0.15, 0.55, 0, 360), last);
  }
});

function firstEnd() {
  let s = createDefaultSave();
  for (const w of UNIVERSES) {
    s = addStepsToSave(selectUniverse(s, w.id), w.routeGoal, "demo");
    for (const e of w.encounters) s = resolveEncounter(s, e.id, e.choices[0]);
  }
  return finishJourney(s, "road");
}
test("a second journey keeps the first ending and journal, persists forks and pays once", () => {
  const start = createDefaultSave();
  assert.equal(startEcho(start), start);
  for (const choice of ["direct", "secret"] as const) {
    let s = startEcho(firstEnd());
    assert.equal(s.totalSteps, 32000);
    for (const w of UNIVERSES) {
      s = selectUniverse(s, w.id);
      assert.equal(branchEcho(s, choice), s);
      s = addStepsToSave(s, echoStage(s).remaining, "motion");
      const paused = startEcho(s);
      assert.deepEqual(addStepsToSave(paused, 250, "demo").echo, paused.echo);
      s = branchEcho(parseGame(JSON.stringify(s)), choice);
      assert.equal(branchEcho(s, "direct"), s);
      assert.equal(sealEcho(s), s);
      s = sealEcho(addStepsToSave(s, echoStage(s).remaining, "motion"));
      assert.equal(sealEcho(s), s);
    }
    if (choice === "direct") assert.equal(finishEcho(s, "child"), s);
    for (const coda of choice === "direct" ? (["bridge", "dawn"] as const) : (["child"] as const)) {
      const result = parseGame(JSON.stringify(finishEcho(s, coda)));
      assert.equal(result.ending, "road");
      assert.equal(result.echo.ending, coda);
      assert.equal(result.echo.active, false);
      assert.equal(result.journal.length, 14);
      assert.equal(result.totalSteps, choice === "direct" ? 43200 : 46000);
      assert.equal(startEcho(result), result);
    }
  }
});
test("a long walk before the fork is credited once, including a health import", () => {
  const s = addStepsToSave(startEcho(firstEnd()), 3500, "motion");
  assert.equal(sealEcho(s), s);
  const chosen = branchEcho(s, "secret");
  assert.equal(echoStage(chosen).remaining, 0);
  assert.equal(neverDuplicate(sealEcho(chosen)), 35500);
  function neverDuplicate(saved: typeof s) {
    return sealEcho(saved).totalSteps;
  }
});
test("walking after sealing a thread moves the landscape without changing its reward", () => {
  const started = startEcho(firstEnd());
  const world = UNIVERSES.find((w) => w.id === started.activeUniverseId)!;
  const position = (s: typeof started) => routeCamera(s.worldProgress[world.id].steps, world.routeGoal);
  const sealed = sealEcho(branchEcho(addStepsToSave(started, 3500, "motion"), "secret"));
  assert.ok(echoStage(sealed).path.sealed);
  const extra = parseGame(JSON.stringify(addStepsToSave(sealed, 10, "demo")));
  assert.ok(position(extra) > position(sealed));
  assert.deepEqual(extra.echo, sealed.echo);
  assert.equal(extra.leaves, sealed.leaves);
  assert.equal(extra.sparks, sealed.sparks);
});
test("weather requests round coordinates and handle the main WMO families", () => {
  const url = forecastUrl(48.8763, -2.208);
  assert.ok(url.includes("latitude=48.9&longitude=-2.2"));
  assert.throws(() => forecastUrl(100, 0));
  for (const [code, expected] of [
    [0, "clear"],
    [3, "cloud"],
    [48, "fog"],
    [61, "rain"],
    [85, "snow"],
    [95, "rain"],
  ]) {
    assert.equal(localWeather({ current: { temperature_2m: 4.7, weather_code: code } }).ambient, expected);
  }
  assert.throws(() => localWeather({ current: { temperature_2m: null, weather_code: 0 } }));
});
