import test from "node:test";
import assert from "node:assert/strict";
import { ALL_ENCOUNTERS, UNIVERSES } from "../app/gameData";
import { addStepsToSave, createDefaultSave, refreshDay, type GameSave } from "../app/gameEngine";
import { portrait } from "../app/VillagerArt";
import { unlockedPiece } from "../app/legend";
import { parseGame } from "../app/saveGame";
import {
  ageGoal,
  acceptJob,
  befriend,
  cropGoal,
  earlyGoal,
  feed,
  finishJob,
  follow,
  friendRank,
  gifts,
  grown,
  harvest,
  hatch,
  hatchGoal,
  hearthReady,
  incubate,
  jobQuestion,
  petals,
  sow,
  species,
  trades,
} from "../app/hearth";
import { stories } from "../app/hearthStories";

function walk(s: GameSave, n: number) {
  return addStepsToSave(s, n, "demo");
}
function reload(s: GameSave) {
  const result = parseGame(JSON.stringify(s));
  assert.deepEqual(result.hearth, s.hearth);
  return result;
}

test("Un même trajet fait pousser trois plantes, éclore un œuf et avancer un métier", () => {
  let s = acceptJob(incubate(createDefaultSave(), 0), 0);
  for (let i = 0; i < 3; i++) s = sow(s, i, 0);
  assert.equal(incubate(s, 1), s);
  assert.equal(sow(s, 0, 0), s);
  assert.equal(acceptJob(s, 1), s);
  s = walk(s, earlyGoal(0) - 1);
  assert.equal(hearthReady(s), false);
  assert.equal(harvest(s, 0), s);
  s = walk(s, 1);
  const first = harvest(s, 0);
  assert.equal(first.leaves, s.leaves);
  assert.equal(petals(first.hearth), 1);
  s = walk(reload(first), cropGoal(0) - earlyGoal(0));
  assert.equal(hearthReady(s), true);
  assert.equal(finishJob(s, 1), s);
  assert.equal(hatch(s), s);
  const flowers = harvest(harvest(s, 1), 2);
  assert.equal(flowers.leaves, s.leaves + 4);
  assert.equal(petals(flowers.hearth), 5);
  assert.equal(harvest(flowers, 2), flowers);
  s = walk(reload(flowers), trades[0].goal - cropGoal(0));
  assert.equal(hearthReady(s), true);
  assert.equal(finishJob(s, 0), s);
  s = finishJob(s, 1);
  assert.equal(gifts(s.hearth, 0), 1);
  assert.equal(finishJob(s, 1), s);
  assert.equal(hearthReady(s), false);
  s = walk(s, hatchGoal(0) - trades[0].goal);
  assert.equal(hearthReady(s), true);
  s = reload(hatch(s));
  assert.equal(hatch(s), s);
  assert.equal(s.hearth.lead, 0);
  assert.equal(incubate(s, 0), s);
  s = feed(s, 0);
  assert.equal(petals(s.hearth), 4);
  assert.equal(feed(s, 0), s);
  s = walk(sow(s, 0, 0), ageGoal - 1);
  assert.equal(grown(s, 0), false);
  s = reload(walk(s, 1));
  assert.equal(grown(s, 0), true);
  assert.equal(harvest(s, 0).leaves, s.leaves + 3);
  assert.equal(harvest(follow(s, null), 0).leaves, s.leaves + 2);
});

test("Chaque monde débloque une espèce animale et une variété botanique", () => {
  let s = createDefaultSave();
  assert.equal(species.length, UNIVERSES.length);
  for (const [id, u] of UNIVERSES.entries()) {
    if (id) {
      s = walk(s, u.unlockAt - s.totalSteps - 1);
      assert.equal(incubate(s, id), s);
      assert.equal(sow(s, 0, id), s);
      assert.equal(befriend(s, id * 2, "talk"), s);
      s = walk(s, 1);
    }
    s = sow(incubate(s, id), 0, id);
    s = walk(s, hatchGoal(id) - 1);
    assert.equal(hatch(s), s);
    s = reload(feed(harvest(hatch(walk(s, 1)), 0), id));
    assert.equal(s.hearth.born[id], u.unlockAt + hatchGoal(id));
    assert.equal(s.hearth.blooms[id], 1);
  }
  s = walk(s, ageGoal);
  assert.ok(species.every((_, i) => grown(s, i)));
  assert.equal(petals(s.hearth), species.length);
  assert.equal(reload(follow(s, 3)).hearth.lead, 3);
});

test("Quatre métiers, trois indices uniques, maîtrise et rotation des réponses", () => {
  let s = createDefaultSave();
  for (const [id, t] of trades.entries()) {
    const clues = new Set<string>();
    for (let n = 0; n < 6; n++) {
      s = walk(acceptJob(s, id), t.goal - 1);
      const { answer, items, clue } = jobQuestion(s.hearth, id);
      clues.add(clue);
      assert.equal(items[answer], t.items[n % 3]);
      assert.equal(finishJob(s, answer), s);
      s = walk(s, 1);
      assert.equal(finishJob(s, (answer + 2) % 3), s);
      const success = reload(finishJob(s, answer));
      assert.equal(success.sparks - s.sparks, n === 2 ? 3 : 1);
      assert.equal(success.leaves - s.leaves, 4 + Math.min(3, n + 1));
      assert.equal(gifts(success.hearth, id), n + 1 + Math.floor((n + 1) / 3));
      s = success;
    }
    assert.equal(clues.size, 3);
  }
});

for (const branch of ["left", "right"] as const)
  test("Quatorze histoires complètes · " + (branch === "left" ? "premier choix" : "second choix"), () => {
    let s = walk(createDefaultSave(), UNIVERSES[6].unlockAt);
    const choice = branch === "left" ? 1 : 2;
    for (const [i, story] of stories.entries()) {
      assert.equal(befriend(s, i, branch), s);
      s = befriend(s, i, "talk");
      assert.equal(friendRank(s.hearth.friends[i]), 1);
      if (petals(s.hearth) === 0) {
        assert.equal(befriend(s, i, branch), s);
        s = harvest(walk(sow(s, 0, 0), cropGoal(0)), 0);
      }
      s = reload(befriend(s, i, branch));
      assert.equal(friendRank(s.hearth.friends[i]), 2);
      assert.equal(befriend(s, i, choice === 1 ? "right" : "left"), s);
      const id = story[choice][1];
      if (gifts(s.hearth, id) === 0) {
        assert.equal(befriend(s, i, "give"), s);
        s = walk(acceptJob(s, id), trades[id].goal);
        s = finishJob(s, jobQuestion(s.hearth, id).answer);
      }
      if (i === 0) assert.equal(unlockedPiece(s, 6), false);
      const done = reload(befriend(s, i, "give"));
      assert.equal(unlockedPiece(done, 6), true);
      assert.equal(gifts(done.hearth, id), gifts(s.hearth, id) - 1);
      assert.equal(done.hearth.friends[i], choice + 4);
      assert.equal(done.leaves - s.leaves, 10);
      assert.equal(done.sparks - s.sparks, 2);
      assert.equal(befriend(done, i, "give"), done);
      s = done;
    }
    assert.equal(s.hearth.friends.filter((c) => friendRank(c) === 3).length, 14);
  });

test("Lecture des anciennes sauvegardes et rejet des ressources ou dates impossibles", () => {
  const s = createDefaultSave();
  assert.deepEqual(parseGame(JSON.stringify({ ...s, hearth: undefined })).hearth, s.hearth);
  for (const patch of [
    { lead: 0 },
    { fed: 1 },
    { nest: { id: 0, start: 1 } },
    { work: { id: 15, start: 0 } },
    { friends: [5, ...s.hearth.friends.slice(1)] },
    { jobs: [1, 0, 0, 0] },
    { blooms: species.map(() => 1) },
    { born: species.map(() => 0) },
    { beds: [{ id: 1, start: 0 }, null, null] },
  ]) {
    assert.throws(() => parseGame(JSON.stringify({ ...s, hearth: { ...s.hearth, ...patch } })));
  }
  const early = walk(s, 30);
  const blooms = early.hearth.blooms.slice();
  blooms[0] = 1;
  assert.throws(() => parseGame(JSON.stringify({ ...early, hearth: { ...early.hearth, blooms } })));
  const later = walk(s, 8000);
  const born = later.hearth.born.slice();
  born[0] = 7800;
  born[1] = 8000;
  assert.throws(() => parseGame(JSON.stringify({ ...later, hearth: { ...later.hearth, born } })));
});
test("Les pas synchronisés après minuit profitent aux activités en cours", () => {
  let s = sow(acceptJob(incubate(createDefaultSave("2026-03-07"), 0), 0), 0, 0);
  s = refreshDay(s, "2026-03-08");
  s = addStepsToSave(s, 180, "motion", "2026-03-07");
  assert.equal(s.stepsToday, 0);
  assert.equal(hearthReady(s), true);
  s = reload(hatch(harvest(finishJob(s, 1), 0)));
  assert.equal(s.hearth.born[0], 180);
  assert.equal(petals(s.hearth), 2);
  assert.equal(gifts(s.hearth, 0), 1);
});

test("Chaque rencontre dispose d’un portrait vectoriel distinct et autonome", () => {
  const images = ALL_ENCOUNTERS.map((e) => portrait(e.id));
  assert.equal(new Set(images).size, ALL_ENCOUNTERS.length);
  for (const uri of images) {
    assert.match(uri, /^data:image\/svg\+xml,/);
    const svg = decodeURIComponent(uri.slice(uri.indexOf(",") + 1));
    assert.doesNotMatch(svg, /crispEdges|<image|<script/);
    assert.match(svg, /viewBox=/);
  }
});
