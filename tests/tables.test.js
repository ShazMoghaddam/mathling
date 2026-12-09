// Times tables: quick rounds, check practice and tracking which facts are shaky. Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { roundFor, checkQuestions, shakyRound, factQuestion, ROUND, CHECK } from "../assets/js/tables.js";
import { strategy } from "../assets/js/skills/multiply-divide.js";
import { makeStore } from "../assets/js/store.js";
import { makeProgress, factKey } from "../assets/js/progress.js";

const memory = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) }; };
const value = (text) => { const [x, op, y] = text.split(" "); return op === "×" ? Number(x) * Number(y) : Number(x) / Number(y); };

test("every question's answer is right, worked out again from its text", () => {
  for (let i = 0; i < 500; i++) {
    for (const q of [...roundFor(2 + (i % 11), 4), ...roundFor("mixed", 3 + (i % 4)), ...checkQuestions()]) {
      assert.equal(value(q.text), q.answer, q.text);
      assert.ok(Number.isInteger(q.answer) && q.answer > 0, q.text);
    }
  }
});

test("a round of one table has 12 questions, all from that table, covering 2 to 12", () => {
  for (const t of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) {
    const round = roundFor(t, 4);
    assert.equal(round.length, ROUND);
    assert.ok(round.every((q) => q.t === t));
    for (let a = 2; a <= 12; a++) assert.ok(round.some((q) => q.a === a), `the ${t}s round should include ${a} × ${t}`);
  }
});

test("Year 3 mixed rounds stick to the 2, 3, 4, 5, 8 and 10 times tables", () => {
  for (let i = 0; i < 200; i++) for (const q of roundFor("mixed", 3)) assert.ok([2, 3, 4, 5, 8, 10].includes(q.t), q.text);
});

test("check practice follows the rules of the Year 4 check: 25 different facts from the 2 to 12 tables, no 1s", () => {
  assert.deepEqual(CHECK, { questions: 25, seconds: 6 });
  let hard = 0, total = 0;
  for (let i = 0; i < 300; i++) {
    const qs = checkQuestions();
    assert.equal(qs.length, 25);
    assert.equal(new Set(qs.map((q) => factKey(q.a, q.t))).size, 25, "each fact once, in either order");
    for (const q of qs) {
      assert.match(q.text, /^\d+ × \d+$/, "multiplication only, as in the check");
      assert.ok(q.a >= 2 && q.a <= 12 && q.t >= 2 && q.t <= 12, q.text);
      total++; if ([6, 7, 8, 9, 12].includes(q.t)) hard++;
    }
  }
  assert.ok(hard / total > 0.5, "the 6, 7, 8, 9 and 12 times tables come up most");
});

test("every fact has a worked strategy that reaches the right answer", () => {
  for (let t = 1; t <= 12; t++) for (let a = 1; a <= 12; a++) {
    const s = strategy(a, t);
    assert.ok(s.length >= 1 && s.join(" ").includes(String(a * t)), `${a} × ${t}`);
    assert.ok(!s.join(" ").includes("—"));
  }
});

test("7 × 8 and 8 × 7 are the same fact, and a slip makes it shaky until it's right twice", () => {
  const p = makeProgress(makeStore(memory()), "p1");
  p.recordFact(7, 8, false);
  assert.deepEqual(p.shakyFacts().map((f) => f.key), ["7×8"]);
  p.recordFact(8, 7, true);
  p.recordFact(7, 8, true);
  assert.deepEqual(p.shakyFacts().map((f) => f.key), ["7×8"], "still shaky: one of the last three was wrong");
  p.recordFact(7, 8, true);
  assert.deepEqual(p.shakyFacts(), []);
  assert.equal(p.tableKnown(8), 1, "7 × 8 now counts as known in the 8s");
  assert.equal(p.tableKnown(7), 1, "and in the 7s");
});

test("a facts-to-practise round includes every shaky fact", () => {
  const shaky = [{ a: 7, b: 8 }, { a: 6, b: 9 }];
  const round = shakyRound(shaky);
  assert.ok(round.length >= 6);
  for (const f of shaky) assert.ok(round.some((q) => factKey(q.a, q.t) === factKey(f.a, f.b)));
});

test("division questions in a round are the matching facts", () => {
  const q = factQuestion(7, 8, { divide: true });
  assert.equal(q.text, "56 ÷ 8");
  assert.equal(q.answer, 7);
});
