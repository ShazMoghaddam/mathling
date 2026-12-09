// Progress: mastery, streaks and planning a session. Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { makeStore } from "../assets/js/store.js";
import { makeProgress, status, streak, planSession, addSimilar, commonMistake, ringFill, SESSION } from "../assets/js/progress.js";
import { seeded } from "../assets/js/engine.js";

const memory = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const fresh = () => makeProgress(makeStore(memory()), "p1");

test("a skill is new, then learning, then mastered after 4 of the last 5 first tries are right on 2 or more days", () => {
  const p = fresh();
  assert.equal(p.status("s"), "new");
  for (const r of [true, false, true, true]) p.record("s", { firstTry: r, day: "2026-12-09" });
  assert.equal(p.status("s"), "learning");
  p.record("s", { firstTry: true, day: "2026-12-09" });
  assert.equal(p.status("s"), "learning", "one good session isn't mastery yet");
  p.record("s", { firstTry: true, day: "2026-12-10" });
  assert.equal(p.status("s"), "mastered");
});

test("two slips in the last four first tries means it's worth more practice", () => {
  const p = fresh();
  for (const r of [true, false, true, false]) p.record("s", { firstTry: r });
  assert.equal(p.status("s"), "practise");
});

test("the slip that keeps coming up is remembered for the grown-up corner", () => {
  const p = fresh();
  const slip = { key: "no-exchange", label: "Forgets to exchange" };
  p.record("s", { firstTry: false, mistake: slip });
  assert.equal(commonMistake(p.load().skills.s), null, "one slip isn't a pattern yet");
  p.record("s", { firstTry: false, mistake: slip });
  assert.equal(commonMistake(p.load().skills.s), "Forgets to exchange");
});

test("streaks count days in a row, and today isn't lost until it's over", () => {
  assert.equal(streak([], "2026-12-09"), 0);
  assert.equal(streak(["2026-12-08", "2026-12-09"], "2026-12-09"), 2);
  assert.equal(streak(["2026-12-07", "2026-12-08"], "2026-12-09"), 2, "yesterday still counts before today's practice");
  assert.equal(streak(["2026-12-06", "2026-12-08"], "2026-12-09"), 1);
  assert.equal(streak(["2026-11-30", "2026-12-01"], "2026-12-01"), 2, "crosses the end of a month");
});

test("finishing a session twice in a day counts the day once", () => {
  const p = fresh();
  p.finishSession("2026-12-09");
  assert.equal(p.finishSession("2026-12-09"), 1);
  assert.equal(p.load().sessions, 2);
});

test("a session has 8 questions and never repeats a skill twice in a row when there's a choice", () => {
  const skills = [{ id: "a" }, { id: "b" }, { id: "c" }];
  for (let i = 0; i < 200; i++) {
    const plan = planSession({ skills, progress: { skills: {} }, rng: seeded(i) });
    assert.equal(plan.length, SESSION);
    for (let j = 1; j < plan.length; j++) assert.notEqual(plan[j].skillId, plan[j - 1].skillId);
  }
  assert.equal(planSession({ skills: [{ id: "only" }], progress: { skills: {} } }).length, SESSION);
  assert.deepEqual(planSession({ skills: [], progress: { skills: {} } }), []);
});

test("skills that need practice come up more often than mastered ones", () => {
  const progress = { skills: { weak: { recent: [true, false, true, false] }, strong: { recent: [true, true, true, true, true], days: ["2026-12-08", "2026-12-09"] } } };
  const count = { weak: 0, strong: 0 };
  for (let i = 0; i < 300; i++) for (const q of planSession({ skills: [{ id: "weak" }, { id: "strong" }, { id: "x" }], progress, rng: seeded(i) })) count[q.skillId] = (count[q.skillId] ?? 0) + 1;
  assert.ok(count.weak > count.strong * 2, JSON.stringify(count));
});

test("a similar question comes back three questions later, at most three times a session", () => {
  let plan = Array.from({ length: 8 }, (_, i) => ({ skillId: `s${i}`, seed: i }));
  plan = addSimilar(plan, 1, "s1", 99);
  assert.deepEqual(plan[4], { skillId: "s1", seed: 99, similar: true });
  plan = addSimilar(plan, 6, "s6", 1);
  plan = addSimilar(plan, 7, "s7", 2);
  assert.equal(addSimilar(plan, 0, "s0", 3).length, plan.length, "no more than three extras");
});

test("a strand's ring shows the share of its skills mastered", () => {
  const skills = [{ id: "a" }, { id: "b" }];
  assert.equal(ringFill(skills, { skills: {} }), 0);
  assert.equal(ringFill(skills, { skills: { a: { recent: [true, true, true, true, true], days: ["2026-12-08", "2026-12-09"] } } }), 0.5);
  assert.equal(ringFill([], { skills: {} }), 0);
});

test("status() handles a skill with no history", () => {
  assert.equal(status(undefined), "new");
  assert.equal(status({ recent: [] }), "new");
});
