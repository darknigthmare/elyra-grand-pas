import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { POST } from "../app/api/elyra/route";
import { createDefaultSave } from "../app/gameEngine";
import { displayFestival, festivalTier, plantFestival, quarter, solsticeSave } from "../app/solstice";

test("winter spans December through February UTC, including leap day", () => {
  for (const [month, index, end] of [
    ["2027-12", 0, "2028-02-29"],
    ["2028-01", 0, "2028-02-29"],
    ["2028-02", 0, "2028-02-29"],
    ["2028-03", 1, "2028-05-31"],
    ["2028-08", 2, "2028-08-31"],
    ["2028-09", 3, "2028-11-30"],
  ] as const) {
    const season = quarter(month);
    assert.equal(season.index, index);
    assert.equal(new Date(season.end).toISOString(), end + "T23:59:59.999Z");
  }
});

test("permanent decorations require both confirmed personal and collective contributions", () => {
  const s = createDefaultSave("2028-07-14");
  const v = { month: "2028-07", mine: 1199, motion: 18000, demo: 0, participants: 3 };
  assert.equal(festivalTier(v, false), 3);
  assert.equal(festivalTier(v, true), 2);
  assert.equal(festivalTier({ ...v, participants: 1 }, true), 1);
  assert.equal(festivalTier({ ...v, mine: 89 }, true), 0);
  assert.equal(plantFestival(s, { ...v, mine: 0 }), s);
  assert.equal(displayFestival(s, 2), s);
  const before = plantFestival(s, v);
  assert.deepEqual(before.solstice, { levels: [0, 0, 2, 0], sky: 2 });
  const done = plantFestival(before, { ...v, mine: 1200 });
  assert.deepEqual(done.solstice, { levels: [0, 0, 3, 0], sky: 2 });
  assert.equal(plantFestival(done, v), done);
  const hidden = displayFestival(done, null);
  assert.deepEqual(hidden.solstice, { levels: [0, 0, 3, 0], sky: null });
  assert.deepEqual(displayFestival(hidden, 2), done);
  assert.deepEqual(solsticeSave({ levels: [-1, 4, 1.3, 1], sky: 2 }), { levels: [0, 0, 0, 1], sky: null });
  assert.deepEqual(solsticeSave(done.solstice), done.solstice);
});

test("festival API rolls up anonymous totals only, erases personal access, expires on season change", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "elyra-feasts-"));
  const original = process.env;
  process.env = { NODE_ENV: "test", ELYRA_DATA_DIR: directory };
  t.after(async () => {
    process.env = original;
    await rm(directory, { force: true, recursive: true });
  });
  let now = Date.parse("2027-12-31T23:59:10Z");
  t.mock.method(Date, "now", () => now);
  const request = async (action: string, data: object = {}) => {
    const response = await POST(
      new Request("http://localhost/api/elyra", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action, ...data }),
      }),
    );
    const payload = await response.json();
    assert.equal(response.status, 200, payload.error);
    return payload;
  };
  const month = "2027-12";
  const { member } = await request("worldJoin", { month, discovery: false });
  await request("worldSync", { month, member, motion: 1200, demo: 999 });
  assert.deepEqual(await request("worldFestival"), {
    month,
    motion: 1200,
    demo: 0,
    participants: 1,
    mine: 0,
  });
  assert.equal((await request("worldFestival", { member })).mine, 1200);
  now = Date.parse("2028-01-01T00:00:00Z");
  assert.deepEqual(await request("worldFestival", { member }), {
    month: "2028-01",
    motion: 1200,
    demo: 0,
    participants: 1,
    mine: 0,
  });
  const second = await request("worldJoin", { month: "2028-01", discovery: true });
  const seat = { member: second.member, month: "2028-01" };
  for (let i = 0; i < 2; i++) await request("worldSync", { ...seat, motion: 0, demo: 2400 });
  const report = { month: "2028-01", motion: 1200, demo: 2400, participants: 2, mine: 2400 };
  assert.deepEqual(await request("worldFestival", seat), report);
  await request("worldLeave", seat);
  assert.deepEqual(await request("worldFestival", seat), { ...report, mine: 0 });
  now = Date.parse("2028-02-29T23:59:59Z");
  assert.deepEqual(await request("worldFestival"), { ...report, month: "2028-02", mine: 0 });
  now += 1000;
  assert.deepEqual(await request("worldFestival"), {
    month: "2028-03",
    motion: 0,
    demo: 0,
    participants: 0,
    mine: 0,
  });
});
