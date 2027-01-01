import test from "node:test";
import assert from "node:assert/strict";
import { addStepsToSave, createDefaultSave } from "../app/gameEngine";
import { collection, dress, normalizeWardrobe, original, outfitKey, slots } from "../app/wardrobe";
import { parseGame } from "../app/saveGame";

test("the wardrobe unlocks at each step threshold without spending steps or changing combat", () => {
  const start = createDefaultSave();
  assert.deepEqual(start.wardrobe, original);
  for (const slot of slots) {
    for (const [i, item] of collection[slot].entries()) {
      const look = { ...original, [slot]: i };
      if (item.steps) {
        const before = addStepsToSave(start, item.steps - 1, "demo");
        assert.equal(dress(before, look), before);
      }
      const ready = addStepsToSave(start, item.steps, "motion");
      const dressed = dress(ready, look);
      assert.deepEqual(dressed, { ...ready, wardrobe: look });
      assert.equal(dress(dressed, look), dressed);
      assert.deepEqual(parseGame(JSON.stringify(dressed)).wardrobe, look);
      assert.deepEqual(dress(dressed, original), ready);
    }
  }
});

test("old saves get the original outfit, invalid or locked gear cannot be imported", () => {
  const start = createDefaultSave();
  const legacy = parseGame(JSON.stringify({ ...start, wardrobe: undefined }));
  assert.deepEqual(legacy.wardrobe, original);
  for (const jacket of [3, -1, 1.3, "1", null, 999]) {
    const wardrobe = { ...original, jacket };
    assert.deepEqual(normalizeWardrobe(wardrobe, 0), original);
    assert.throws(() => parseGame(JSON.stringify({ ...start, wardrobe })));
  }
});

test("all four appearance channels combine and restore together", () => {
  const ready = addStepsToSave(createDefaultSave(), 32000, "motion");
  const look = { jacket: 5, scarf: 3, hair: 4, hat: 2 };
  const restored = parseGame(JSON.stringify(dress(ready, look)));
  assert.equal(outfitKey(restored.wardrobe), "5-3-4-2");
  assert.deepEqual(addStepsToSave(restored, 20, "demo").wardrobe, look);
});
