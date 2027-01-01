import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { POST } from "../app/api/elyra/route";
import { type GuildView, giant, energy, victories, beginRaid, hit, armored, blow } from "../app/guildModel";

const owner = "A".repeat(32);
const guest = "B".repeat(32);
const create = {
  member: owner,
  action: "guildCreate",
  title: "Les Lucioles",
  name: "Anaëlle",
  discovery: true,
};

async function send(data: unknown) {
  const response = await POST(
    new Request("http://localhost/api/elyra", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    }),
  );
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  return response;
}
async function request(data: unknown, status = 200): Promise<GuildView> {
  const response = await send(data);
  const body = await response.json();
  assert.equal(response.status, status, body.error);
  return body;
}

test("all colossi can be beaten by a pair, and every new cycle gains health", () => {
  const camp = { hall: 0, tower: 0 };
  for (let stage = 0; stage < 6; stage++) {
    let raid = beginRaid(stage);
    assert.equal(giant(stage + 3).hp, giant(stage).hp + 45);
    while (raid.hp > 0 && raid.turn < 24) {
      const player = raid.turn % 2 === 0 ? "Eli" : "Jo";
      const attack = armored(raid) ? "pierce" : "echo";
      const previous = raid;
      raid = hit(camp, raid, player, attack);
      assert.ok(raid.hp < previous.hp && raid.hp >= 0);
      assert.equal(victories(raid), stage + Number(!raid.hp));
    }
    assert.equal(raid.hp, 0);
  }
  const marked = hit(camp, beginRaid(0), "Ana", "echo");
  assert.equal(blow(camp, marked, "Ana", "strike").damage, 18);
  assert.equal(blow(camp, marked, "Jo", "strike").damage, 44);
  assert.equal(blow({ hall: 2, tower: 1 }, marked, "Jo", "strike").damage, 54);
});

test("persistent guilds, permissions and raid turns", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "elyra-guild-"));
  const env = process.env;
  process.env = { NODE_ENV: "test", ELYRA_DATA_DIR: dir };
  t.after(async () => {
    process.env = env;
    await rm(dir, { recursive: true, force: true });
  });

  await t.test("membership is separate from expeditions, and walking guilds ignore simulation", async () => {
    await request({ ...create, name: "<script>" }, 400);
    await request({ ...create, title: "" }, 400);
    const { invite } = await request({ ...create, discovery: false });
    assert.equal(invite.length, 24);
    const join = { action: "guildJoin", name: "Léo", member: guest, invite };
    const team = await request(join);
    assert.equal(team.leader, false);
    assert.equal((await request(join)).members.length, 2);
    assert.equal(JSON.stringify(team).includes(owner), false);
    assert.equal(Object.keys(team.members[0]).includes("id"), false);
    await request({ ...join, member: "C".repeat(32), name: "léo" }, 409);
    await request({ ...join, action: "join" }, 400);
    await request({ ...join, action: "guildClose" }, 403);
    const sync = { action: "guildSync", invite, member: owner, motion: 199, demo: 800 };
    await request({ ...sync, member: "C".repeat(32) }, 403);
    await request({ ...sync, motion: -1 }, 400);
    await request({ ...sync, motion: 1.75 }, 400);
    const state = await request(sync);
    assert.equal(state.steps, 199);
    assert.equal(state.timber, 1);
    assert.equal(state.members[0].demo, 0);
    assert.equal(energy(state.members[0]), 0);
    await request({ ...sync, action: "guildHit", attack: "strike", turn: 0, stage: 0 }, 409);
    await request({ ...sync, action: "guildLeave" });
    const transferred = await request({ ...sync, member: guest, motion: 1 });
    assert.ok(transferred.leader);
    assert.equal(transferred.steps, 200);
    assert.equal(transferred.timber, 2);
    assert.equal(transferred.members.length, 1);
    await request(sync, 403);
    await request({ ...join, action: "guildLeave" });
    await request(sync, 404);
  });

  await t.test("concurrent upgrades and duplicate attacks spend exactly once", async () => {
    const { invite } = await request(create);
    await request({ action: "guildJoin", invite, name: "Jo", member: guest });
    const sync = { action: "guildSync", invite, member: owner, motion: 600, demo: 50 };
    const second = { ...sync, member: guest };
    await Promise.all([request(sync), request({ ...sync, motion: 30 }), request(second)]);
    const team = await request(sync);
    assert.equal(team.steps, 1300);
    assert.equal(team.timber, 13);
    const build = { ...sync, action: "guildUpgrade", kind: "hall", level: 0 };
    const results = await Promise.all([send(build), send({ ...build, member: guest })]);
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
    const home = await request(sync);
    assert.equal(home.timber, 7);
    assert.equal(home.hall, 1);
    await request({ ...build, kind: "tower" }, 409);
    await request({ ...build, kind: "unknown" }, 400);
    const action = { ...sync, action: "guildHit", attack: "echo", turn: 0, stage: 0 };
    await request({ ...action, attack: "unknown" }, 400);
    const hits = await Promise.all([send(action), send(action)]);
    assert.deepEqual(hits.map((r) => r.status).sort(), [200, 409]);
    const duo = await request({ ...action, member: guest, attack: "strike", turn: 1 });
    assert.equal(duo.raid.hp, 32);
    assert.ok(duo.raid.last?.combo);
    assert.equal(energy(duo.members[0]), 2);
    assert.equal(energy(duo.members[1]), 2);
    const last = { ...action, attack: "pierce", turn: 2 };
    const win = await request(last);
    assert.equal(win.raid.hp, 0);
    assert.equal(win.members[0].damage + win.members[1].damage, 90);
    assert.equal(win.timber, 13);
    assert.equal(energy(win.members[0]), 0);
    await request(last, 409);
    const next = { ...sync, action: "guildNext", stage: 0 };
    const current = await request(next);
    assert.deepEqual(current.raid, beginRaid(1));
    assert.equal(current.timber, 13);
    await request(next, 409);
    await request(action, 409);
    await request({ ...sync, action: "guildClose" });
    await request(second, 404);
  });

  await t.test("twelve member limit survives a concurrent join", async () => {
    const { invite } = await request(create);
    const results = await Promise.all(
      Array.from({ length: 12 }, (_, i) =>
        send({ action: "guildJoin", invite, name: "M" + i, member: String(i).padStart(32, "0") }),
      ),
    );
    assert.equal(results.filter((r) => r.status === 200).length, 11);
    assert.equal(results.filter((r) => r.status === 409).length, 1);
  });
});
