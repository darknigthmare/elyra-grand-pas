import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { POST } from "../app/api/elyra/route";
import { createDefaultSave, addStepsToSave } from "../app/gameEngine";
import { tally } from "../app/onlineModel";

async function post(data: unknown, status?: number) {
  const res = await POST(
    new Request("http://localhost/api/elyra", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    }),
  );
  const body = await res.json();
  assert.match(res.headers.get("cache-control") ?? "", /no-store/);
  if (status) assert.equal(res.status, status, body.error);
  return { status: res.status, ...body };
}

test("online progression and private backups", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "elyra-"));
  const old = process.env;
  process.env = { NODE_ENV: "test", ELYRA_DATA_DIR: dir };
  t.after(async () => {
    process.env = old;
    await rm(dir, { recursive: true, force: true });
  });

  await t.test("cloud saves preserve the player's local day and reject stale edits", async () => {
    const save = addStepsToSave(createDefaultSave("2026-03-26"), 472, "motion");
    const { key } = await post({ action: "create", save }, 200);
    const original = await post({ action: "read", key }, 200);
    assert.deepEqual(original.save, save);
    await post({ action: "read", key: "B".repeat(32) }, 404);
    const put = { action: "push", key, revision: 1, save };
    const results = await Promise.all([post(put), post(put)]);
    assert.deepEqual(results.map((x) => x.status).sort(), [200, 409]);
    await post({ ...put, save: {}, revision: 2 }, 400);
    await post({ action: "delete", key, revision: 1 }, 409);
    await post({ action: "delete", key, revision: 2 }, 200);
    await post({ action: "read", key }, 404);
  });

  const member = "A".repeat(32);
  const found = { action: "found", name: "Nia", member, goal: 2000, discovery: true };
  await t.test("independent concurrent members, retries, roles, privacy and leaving", async () => {
    const { invite } = await post(found, 200);
    const join = { action: "join", invite, member: "B".repeat(32), name: "Léo" };
    const guest = await post(join, 200);
    assert.equal(guest.members.length, 2);
    assert.equal(guest.leader, false);
    assert.ok(guest.members[1].mine);
    assert.equal(guest.members[0].id, undefined);
    assert.equal(guest.members[0].member, undefined);
    assert.equal((await post(join, 200)).members.length, 2);
    await post({ ...join, member: "F".repeat(32) }, 409);
    await post({ action: "read", key: invite }, 400);
    const sync = { action: "sync", invite, member, motion: 759, demo: 53 };
    await post({ ...sync, member: "D".repeat(32) }, 403);
    await Promise.all([
      post(sync, 200),
      post({ ...sync, member: join.member }, 200),
      post({ ...sync, motion: 200 }, 200),
    ]);
    const status = await post(sync, 200);
    assert.equal(tally(status), 1624);
    assert.equal(status.leader, true);
    await post({ ...sync, motion: -1 }, 400);
    await post({ ...join, action: "leave" }, 200);
    assert.equal(tally(await post(sync, 200)), 812);
    await post({ action: "leave", invite, member }, 200);
    await post(sync, 404);
  });
  await t.test("walking expeditions ignore simulation", async () => {
    const { invite } = await post({ ...found, discovery: false }, 200);
    assert.equal(tally(await post({ action: "sync", invite, member, motion: 73, demo: 998 }, 200)), 73);
    await post({ ...found, name: "<script>" }, 400);
    await post({ ...found, name: "a".repeat(65537) }, 413);
  });
  await t.test("an invitation is limited to eight seats even under concurrent joins", async () => {
    const { invite } = await post(found, 200);
    const results = await Promise.all(
      Array.from({ length: 8 }, (_, i) =>
        post({
          action: "join",
          invite,
          member: String(i).repeat(32),
          name: "Milo" + i,
        }),
      ),
    );
    assert.equal(results.filter((item) => item.status === 200).length, 7);
    assert.equal(results.filter((item) => item.status === 409).length, 1);
  });
  await t.test("no volatile fallback on serverless", async () => {
    process.env.VERCEL = "1";
    await post(found, 503);
  });
  await t.test(
    "REST contract handles concurrent writes and unavailable storage without local fallback",
    async (t) => {
      process.env.UPSTASH_REDIS_REST_URL = "https://example.invalid";
      process.env.UPSTASH_REDIS_REST_TOKEN = "example-only";
      let entry: string | null = null;
      let calls = 0;
      let outage = false;
      t.mock.method(globalThis, "fetch", async (url: string, init: RequestInit) => {
        assert.equal(url, "https://example.invalid");
        assert.equal(new Headers(init.headers).get("authorization"), "Bearer example-only");
        const [op, key, n, actualKey, previous, value] = JSON.parse(init.body as string);
        if (outage) return new Response(null, { status: 503 });
        if (op === "GET") {
          assert.match(key, /^elyra:[0-9a-f]{64}$/);
          return Response.json({ result: entry });
        }
        assert.equal(op, "EVAL");
        assert.equal(n, "1");
        assert.match(actualKey, /^elyra:[0-9a-f]{64}$/);
        if (!calls++ || (entry ?? "") !== previous) return Response.json({ result: 0 });
        entry = value || null;
        return Response.json({ result: 1 });
      });
      const save = createDefaultSave();
      const { key } = await post({ action: "create", save }, 200);
      assert.equal(calls, 2);
      assert.deepEqual((await post({ action: "read", key }, 200)).save, save);
      await post({ action: "delete", key, revision: 1 }, 200);
      assert.equal(entry, null);
      outage = true;
      await post({ action: "create", save }, 503);
    },
  );
});
