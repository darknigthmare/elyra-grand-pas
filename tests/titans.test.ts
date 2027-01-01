import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { POST } from "../app/api/elyra/route";
import { addStepsToSave, createDefaultSave, type GameSave } from "../app/gameEngine";
import { parseGame } from "../app/saveGame";
import {
  TITANS,
  normalizeTitans,
  playSolo,
  setArena,
  soloBattle,
  perform,
  startBattle,
  moves,
  status,
  stamina,
  type Battle,
  type Skill,
  type TitanParty,
} from "../app/titans";

const roundTrip = (raw: unknown) => parseGame(JSON.stringify(raw));

test("titan notes, parry, armor, chains and alternating voices share the same damage forecast", () => {
  const b = startBattle(1);
  assert.equal(perform(b, "C"), b);
  assert.equal(perform(b, "D"), b);
  const ward = perform(b, "B", 1);
  assert.equal(ward.breath, stamina);
  assert.equal(ward.notes, 1);
  const call = perform(ward, "A", 2);
  assert.equal(call.last?.calm, 42);
  assert.equal(call.last?.relay, true);
  assert.equal(call.last?.combo, true);
  assert.equal(perform(call, "A", 2).last?.calm, 10);
  assert.equal(perform(call, "C", 2).last?.calm, 48);
  const full = perform(perform(call, "B", 1), "B", 2);
  assert.equal(full.notes, 3);
  const echo = perform(perform(full, "C", 1), "D", 2);
  assert.equal(echo.last?.combo, true);
  assert.equal(echo.last?.relay, true);
  assert.equal(echo.notes, 0);
  assert.equal(echo.fear, 9);
  assert.equal(echo.last?.calm, 43);
  const win = perform(echo, "A", 1);
  assert.equal(win.fear, 0);
  assert.equal(win.last?.recoil, 0);
  assert.equal(perform(win, "A"), win);
});

test("every titan has multiple solo solutions, a shorter or equal duet path and two recoverable loss conditions", () => {
  function paths(stage: number, duet: boolean) {
    let shortest = Infinity,
      wins = 0,
      timed = 0,
      tired = 0;
    function visit(b: Battle) {
      assert.ok(b.notes >= 0 && b.notes <= 3 && b.breath >= 0 && b.fear >= 0);
      if (status(b) === "won") {
        wins++;
        shortest = Math.min(shortest, b.turn);
      } else if (status(b) === "lost") {
        if (b.breath) timed++;
        else tired++;
      } else {
        for (const m of moves) {
          const next = perform(b, m, duet ? b.turn % 2 : 0);
          if (next !== b) visit(next);
        }
      }
    }
    visit(startBattle(stage));
    return { shortest, wins, timed, tired };
  }
  for (const [stage, t] of TITANS.entries()) {
    const single = paths(stage, false);
    assert.ok(single.wins > 1 && single.timed > 0 && single.tired > 0);
    assert.ok(single.shortest < t.pattern.length);
    assert.ok(paths(stage, true).shortest <= single.shortest);
  }
});

test("solo battles survive reload, retry with the same steps and grant a single trophy per titan", () => {
  const fresh = createDefaultSave();
  let s = addStepsToSave(fresh, 499, "demo");
  assert.equal(playSolo(s, "B"), s);
  assert.equal(setArena(s, 1), s);
  const load = (save: GameSave, path: string) => {
    for (const move of path) {
      const after = playSolo(save, move as Skill);
      assert.notEqual(after, save);
      save = roundTrip(after);
      assert.deepEqual(after.titans, save.titans);
    }
    return save;
  };
  s = load(addStepsToSave(s, 1, "motion"), "AAAAAA");
  assert.equal(status(soloBattle(s.titans)), "lost");
  assert.equal(playSolo(s, "B"), s);
  s = setArena(s, 0);
  assert.equal(s.totalSteps, 500);
  assert.equal(s.titans.play, "");
  const wins = ["BACC", "BACAAC", "ACBACBAC"];
  for (const [stage, path] of wins.entries()) {
    s = setArena(s, stage);
    s = addStepsToSave(s, TITANS[stage].steps - s.totalSteps, "motion");
    const previous = s;
    s = load(s, path);
    assert.equal(s.leaves, previous.leaves + 24);
    assert.equal(s.sparks, previous.sparks + 3);
    assert.equal(s.titans.won, stage + 1);
    assert.equal(status(soloBattle(s.titans)), "won");
    assert.equal(playSolo(s, "A"), s);
    assert.deepEqual(load(setArena(s, stage), path), s);
  }
  assert.equal(s.totalSteps, 2400);
  assert.deepEqual(s.titans.victories, wins);
  assert.deepEqual(roundTrip({ ...s, titans: undefined }).titans, normalizeTitans(null, s.totalSteps));
  const pending = playSolo(setArena(s, 1), "B");
  assert.equal(setArena(pending, 0), pending);
  assert.throws(() => roundTrip({ ...fresh, titans: s.titans }));
  assert.throws(() => roundTrip({ ...s, titans: { ...s.titans, play: "D" } }));
  assert.throws(() => roundTrip({ ...s, titans: { ...s.titans, victories: ["BACC", "BACC", "BACC"] } }));
});

async function post(data: unknown, expected = 200): Promise<TitanParty> {
  const response = await POST(
    new Request("http://localhost/api/elyra", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    }),
  );
  const payload = await response.json();
  assert.equal(response.status, expected, payload.error);
  assert.match(response.headers.get("cache-control") ?? "", /no-store/);
  return payload;
}

test("a private circle pools new steps, rejects stale moves and keeps a retry and relay consistent across clients", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "elyra-titans-"));
  const old = process.env;
  process.env = { NODE_ENV: "test", ELYRA_DATA_DIR: dir };
  t.after(async () => {
    process.env = old;
    await rm(dir, { recursive: true, force: true });
  });
  const a = "A".repeat(32),
    b = "B".repeat(32);
  const first = await post({ action: "titanCreate", name: "Bise", member: a, discovery: false });
  assert.equal(JSON.stringify(first).includes(a), false);
  const { invite } = first;
  const joiner = { action: "titanJoin", invite, name: "Éole", member: b, discovery: false };
  await post({ ...joiner, discovery: true }, 409);
  await post({ ...joiner, name: "bise" }, 409);
  const second = await post(joiner);
  assert.notEqual(second.voice, first.voice);
  assert.deepEqual(await post(joiner), second);
  const left = { action: "titanSync", invite, member: a, motion: 600, demo: 900 };
  const right = { ...left, member: b, motion: 400 };
  await post({ ...left, member: "F".repeat(32) }, 403);
  const leftSeat = await post(left);
  assert.equal(leftSeat.demo, 0);
  await post({ ...left, action: "titanPlay", move: "A", revision: leftSeat.revision }, 409);
  let group = await post(right);
  assert.equal(group.motion, 1000);
  assert.equal((await post({ ...right, motion: 200 })).motion, 1000);
  await post({ ...right, motion: 4801 }, 400);
  const play = (member: string, move: string, expected = 200) =>
    post(
      { invite, member, action: "titanPlay", move, revision: group.revision, motion: 0, demo: 0 },
      expected,
    );
  await play(a, "D", 409);
  await play(a, "Z", 400);
  const stale = { ...left, action: "titanPlay", move: "B", revision: group.revision };
  group = await post(stale);
  await post(stale, 409);
  assert.equal(group.battle.turn, 1);
  for (let n = 0; n < 6; n++) group = await play(a, "B");
  assert.equal(status(group.battle), "lost");
  group = await post({ ...right, action: "titanRetry", revision: group.revision });
  await post(stale, 409);
  assert.equal(group.battle.turn, 0);
  for (const [idx, move] of [..."AAAD"].entries()) {
    group = await play(idx % 2 ? b : a, move);
    assert.equal(group.battle.last?.relay, idx > 0);
  }
  assert.equal(group.won, 1);
  group = await post({ ...right, action: "titanNext", revision: group.revision });
  await play(b, "A", 409);
  group = await post({ ...left, motion: 4400 });
  for (const [stage, path] of ["BAAADC", "ACBACBAC"].entries()) {
    for (const move of path) group = await play(a, move);
    assert.equal(group.won, stage + 2);
    if (!stage) group = await post({ ...left, action: "titanNext", revision: group.revision });
  }
  await post({ ...left, action: "titanNext", revision: group.revision }, 409);
  await post({ ...left, action: "titanLeave" });
  await post(left, 403);
  const last = await post(right);
  assert.equal(last.motion, 4800);
  assert.equal(last.won, 3);
  assert.equal(last.members.length, 1);
  assert.doesNotMatch(JSON.stringify(last), /Bise/);
  await post({ ...right, action: "titanLeave" });
  await post(right, 404);
  const demo = await post({ action: "titanCreate", name: "Fleur", member: a, discovery: true });
  assert.equal((await post({ ...left, invite: demo.invite })).demo, 900);
});
