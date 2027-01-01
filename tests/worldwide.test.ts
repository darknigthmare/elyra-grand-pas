import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { POST } from "../app/api/elyra/route";
import {
  countWorld,
  total,
  worldMonth,
  worldCampaign,
  worldLimit,
  type WorldSeat,
  type WorldView,
} from "../app/worldwide";

async function post(data: unknown, status = 200) {
  const result = await POST(
    new Request("http://localhost/api/elyra", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    }),
  );
  const body = await result.json();
  assert.equal(result.status, status, body.error);
  assert.match(result.headers.get("cache-control") ?? "", /no-store/);
  return body;
}

test("UTC rollover, four unlocks and voluntary contributions stay separate from the local campaign", () => {
  const month = worldMonth(Date.parse("2028-02-29T23:59:59Z"));
  assert.equal(month, "2028-02");
  assert.equal(worldMonth(worldCampaign(month).end), "2028-03");
  for (const [month, goal] of [
    ["2028-01", 2_000_000],
    ["2028-02", 3_000_000],
    ["2028-03", 5_000_000],
  ] as const) {
    const c = worldCampaign(month);
    assert.deepEqual(
      c.chapters.map((x) => x.at),
      [goal / 10, goal / 4, goal / 2, goal],
    );
  }
  const view: WorldView = { month, revision: 0, participants: 0, motion: 0, demo: 0 };
  const seat: WorldSeat = {
    view,
    member: "A".repeat(32),
    motion: 0,
    demo: 0,
    discovery: false,
    leaving: false,
    received: 0,
    updated: 0,
  };
  assert.equal(countWorld(seat, 0, 500, month), seat);
  assert.equal(total(countWorld(seat, 20, 500, month)), 20);
  assert.equal(countWorld(seat, 21, 0, "2028-03"), seat);
  assert.equal(countWorld(seat, -1, 0, month), seat);
  assert.equal(total(countWorld({ ...seat, leaving: true }, 20, 500, month)), 0);
  const accepted = countWorld({ ...seat, discovery: true }, 1000, 90000, month);
  assert.equal(total(accepted), 91000);
  assert.equal(total(countWorld(accepted, 2500, 10000, month)), worldLimit);
});

test("global contributions are opt-in, cumulative, anonymous and expire on the server clock", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "elyra-world-"));
  const original = process.env;
  process.env = { NODE_ENV: "test", ELYRA_DATA_DIR: directory };
  t.after(async () => {
    process.env = original;
    await rm(directory, { force: true, recursive: true });
  });
  let now = Date.parse("2027-01-31T23:59:30Z");
  t.mock.method(Date, "now", () => now);
  const month = worldMonth(now);
  const read = () => post({ action: "worldRead" });
  const joinWorld = (discovery: boolean) => post({ action: "worldJoin", discovery, month });
  const send = (member: string, motion: number, demo: number, status = 200) =>
    post({ action: "worldSync", member, motion, demo, month }, status);
  const initial = { month, revision: 0, participants: 0, motion: 0, demo: 0 };
  assert.deepEqual(await read(), initial);
  await post({ action: "worldJoin", discovery: "yes", month }, 400);
  await post({ action: "worldJoin", discovery: false, month: "2026-02" }, 409);
  await post({ action: "worldHack" }, 400);
  const one = await joinWorld(false);
  const two = await joinWorld(true);
  assert.notEqual(one.member, two.member);
  assert.deepEqual(await read(), initial);
  await send("A".repeat(32), 30, 0, 403);
  await send(one.member, 1.5, 0, 400);
  await send(one.member, -1, 0, 400);
  await send(two.member, 100000, 1, 400);
  await send(two.member, 0, Number.MAX_SAFE_INTEGER + 1, 400);
  await Promise.all([
    send(one.member, 1600, 2000),
    send(one.member, 20, 0),
    send(two.member, 1000, 1400),
    send(two.member, 1000, 1400),
  ]);
  const view = await read();
  assert.equal(view.motion, 2600);
  assert.equal(view.demo, 1400);
  assert.equal(view.participants, 2);
  assert.deepEqual(Object.keys(view).sort(), Object.keys(initial).sort());
  assert.deepEqual(await send(one.member, 1600, 4000), { view, motion: 1600, demo: 0 });
  assert.deepEqual(await send(two.member, 100, 40), { view, motion: 1000, demo: 1400 });
  assert.deepEqual(await read(), view);
  const data = async () => readFile(join(directory, (await readdir(directory))[0]), "utf8");
  assert.ok(!(await data()).includes(one.member));
  const leave = { action: "worldLeave", month, member: one.member };
  assert.deepEqual(await post(leave), view);
  assert.deepEqual(await post(leave), view);
  await send(one.member, 1700, 0, 403);
  assert.deepEqual(await read(), view);
  for (let i = 0; i < 20; i++) {
    const { member } = await joinWorld(false);
    await send(member, worldLimit, 0);
  }
  const complete = await read();
  assert.equal(total(complete), 2_004_000);
  assert.ok(total(complete) >= worldCampaign(month).goal);
  now += 60000;
  await send(two.member, 4000, 0, 409);
  assert.deepEqual(await read(), { ...initial, month: "2027-02" });
  assert.equal(Object.keys(JSON.parse(await data()).members).length, 0);
  await post({ action: "worldSync", month: "2027-02", member: two.member, motion: 200, demo: 0 }, 403);
  process.env.VERCEL = "1";
  await post({ action: "worldRead" }, 503);
});
