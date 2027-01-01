import test from "node:test";
import assert from "node:assert/strict";
import { createDefaultSave, addStepsToSave, refreshDay } from "../app/gameEngine";
import { sow, species, harvest } from "../app/hearth";
import { setDailyGoal } from "../app/activity";
import { widgetData, hostForWidget, discoveries } from "../app/widget";
test("widget shows next actual milestone, separates motion from gameplay, shares exactly seven fields", () => {
  const s = setDailyGoal(createDefaultSave("2028-02-29"), 3500);
  assert.deepEqual(widgetData(s, false), {
    day: "2028-02-29",
    steps: 0,
    goal: 3500,
    detected: false,
    place: "Vallée d’Élyra",
    next: "Lièvre de rosée",
    remaining: 90,
  });
  const mixed = addStepsToSave(addStepsToSave(s, 25, "demo"), 15, "motion");
  assert.equal(widgetData(mixed, false).steps, 40);
  assert.equal(widgetData(mixed, true).steps, 15);
  assert.equal(widgetData(mixed, true).remaining, 50);
  const next = addStepsToSave(mixed, 50, "demo");
  assert.notEqual(widgetData(next, true).next, "Lièvre de rosée");
  const list = discoveries(next);
  assert.ok(list.every((d, i) => d.remaining >= 0 && (!i || list[i - 1].remaining <= d.remaining)));
});
test("scheduled activities become available, and late imports never inflate the new day", () => {
  const started = sow(createDefaultSave("2028-02-29"), 0, 0);
  const nextDay = refreshDay(addStepsToSave(started, 25, "motion"), "2028-03-01");
  const imported = addStepsToSave(nextDay, 65, "motion", "2028-02-29");
  const card = widgetData(imported, true);
  assert.equal(card.day, "2028-03-01");
  assert.equal(card.steps, 0);
  assert.equal(card.next, species[0].plant);
  assert.equal(card.remaining, 0);
  assert.ok(widgetData(harvest(imported, 0), true).remaining > 0);
});
test("widget bridge posts structured iOS snapshots, Android JSON and local erasure only", () => {
  const data = widgetData(createDefaultSave(), false);
  const messages: unknown[] = [];
  assert.equal(hostForWidget({}), null);
  const ios = hostForWidget({
    webkit: { messageHandlers: { elyraWidget: { postMessage: (v) => messages.push(v) } } },
  });
  const android = hostForWidget({ ElyraWidget: { postMessage: (v) => messages.push(v) } });
  for (const bridge of [ios, android]) {
    bridge?.send(data);
    bridge?.send({ clear: true });
  }
  assert.deepEqual(messages, [data, { clear: true }, JSON.stringify(data), JSON.stringify({ clear: true })]);
});
