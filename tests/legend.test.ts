import test from "node:test";
import assert from "node:assert/strict";
import { createDefaultSave, addStepsToSave, normalizeSave } from "../app/gameEngine";
import { bonus, cost, matched, pieceName, smith, suit, thresholds, unlockedPiece } from "../app/legend";
import { parseGame } from "../app/saveGame";

const travel = (n: number) => addStepsToSave(createDefaultSave(), n, "demo");
function equipped() {
  let s = travel(900);
  for (const id of [0, 1, 2]) s = suit(smith(s, id), id);
  return s;
}
test("Lisière se gagne en chemin. Pas de doublon ni de solde négatif", () => {
  let s = travel(349);
  assert.equal(smith(s, 0), s);
  assert.equal(suit(s, 0), s);
  s = addStepsToSave(s, 1, "motion");
  for (const id of [-1, 0.25, 1, 12, NaN]) assert.equal(smith(s, id), s);
  for (const poor of [
    { ...s, leaves: 2 },
    { ...s, sparks: 0 },
  ])
    assert.equal(smith(poor, 0), poor);
  const made = smith(s, 0);
  assert.equal(smith(made, 0), made);
  assert.equal(made.leaves, s.leaves - cost(0).leaves);
  assert.equal(made.sparks, s.sparks - cost(0).sparks);
  assert.deepEqual(made.legend.worn, [-1, -1, -1]);
  assert.deepEqual(suit(suit(made, 0), 0), made);
});
test("Les douze pièces respectent leurs seuils, leurs quêtes et leurs emplacements", () => {
  const s = travel(10000);
  for (const id of [3, 6, 9]) assert.equal(unlockedPiece(s, id), false);
  s.leaves = s.sparks = 1000;
  s.climate.photos = [0];
  s.hearth.friends[0] = 5;
  s.titans.won = 3;
  assert.equal(new Set(thresholds.map((_, i) => pieceName(i))).size, 12);
  let next = s;
  for (const [id, n] of thresholds.entries()) {
    assert.equal(unlockedPiece({ ...s, totalSteps: n - 1 }, id), false);
    assert.equal(unlockedPiece({ ...s, totalSteps: n }, id), true);
    next = suit(smith(next, id), id);
    assert.equal(next.legend.worn[id % 3], id);
    assert.equal(matched(next.legend.worn), id % 3 === 2);
  }
  const mixed = suit(next, 0);
  assert.deepEqual(mixed.legend.worn, [0, 10, 11]);
  assert.deepEqual(bonus(mixed.legend), { leaves: 3, sparks: 0 });
  assert.deepEqual(mixed.rpg, s.rpg);
});
test("La marche créditée en bloc franchit chaque palier une seule fois, le retrait interrompt le compteur", () => {
  const s = equipped();
  assert.deepEqual(bonus(s.legend), { leaves: 5, sparks: 1 });
  const near = addStepsToSave(s, 499, "demo");
  assert.equal(near.leaves, s.leaves);
  const paid = addStepsToSave(near, 1001, "motion");
  assert.equal(paid.leaves, s.leaves + 15);
  assert.equal(paid.sparks, s.sparks + 3);
  assert.deepEqual(paid.legend, addStepsToSave(s, 1500, "demo").legend);
  const bare = suit(suit(suit(paid, 0), 1), 2);
  assert.deepEqual(addStepsToSave(bare, 100).legend, bare.legend);
  assert.deepEqual(parseGame(JSON.stringify(paid)).legend, paid.legend);
});
test("Une ancienne partie reçoit une garde-robe vide. Les pièces non obtenues ou incohérentes sont rejetées", () => {
  const s = equipped();
  assert.deepEqual(parseGame(JSON.stringify({ ...s, legend: undefined })).legend, createDefaultSave().legend);
  for (const broken of [
    { owned: [0, 0, 1, 2] },
    { owned: [0, 1, 2, 9] },
    { worn: [1, 0, -1] },
    { worn: [3, 1, 2] },
    { distance: s.totalSteps + 1 },
  ]) {
    const raw = { ...s, legend: { ...s.legend, ...broken } };
    assert.throws(() => parseGame(JSON.stringify(raw)));
    const repaired = normalizeSave(raw, s.dateKey);
    assert.doesNotThrow(() => parseGame(JSON.stringify(repaired)));
  }
});
