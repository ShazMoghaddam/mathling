// The engine: seeded randomness, reading typed numbers and checking answers. Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { seeded, tools, fmt, readNumber, check } from "../assets/js/engine.js";

test("the same seed always gives the same numbers", () => {
  const a = seeded("y3:42"), b = seeded("y3:42"), c = seeded("y3:43");
  const run = (r) => Array.from({ length: 5 }, r);
  const first = run(a);
  assert.deepEqual(first, run(b));
  assert.notDeepEqual(first, run(c));
  assert.ok(first.every((x) => x >= 0 && x < 1));
});

test("int() covers its whole range, ends included", () => {
  const { int } = tools(seeded(1));
  const seen = new Set(Array.from({ length: 2000 }, () => int(3, 7)));
  assert.deepEqual([...seen].sort(), [3, 4, 5, 6, 7]);
});

test("numbers are shown the way children see them in school", () => {
  assert.equal(fmt(4732), "4,732");
  assert.equal(fmt(999), "999");
  assert.equal(fmt(1000000), "1,000,000");
  assert.equal(fmt(0.25), "0.25");
  assert.equal(fmt(-3), "−3");
});

test("typed answers are read kindly: commas, spaces and minus signs are fine", () => {
  assert.equal(readNumber("4300"), 4300);
  assert.equal(readNumber("4,300"), 4300);
  assert.equal(readNumber(" 4 300 "), 4300);
  assert.equal(readNumber(".5"), 0.5);
  assert.equal(readNumber("£155"), 155);
  assert.equal(readNumber("−3"), -3);
  assert.equal(readNumber("4..3"), null);
  assert.equal(readNumber("abc"), null);
  assert.equal(readNumber(""), null);
});

test("check() spots the right answer, known slips and empty answers", () => {
  const q = { input: "number", answer: 4300, mistakes: [{ answer: 4030, key: "step", says: "Each step is 100.", label: "Step size" }] };
  assert.equal(check(q, "4,300").right, true);
  assert.deepEqual(check(q, "4030"), { right: false, says: "Each step is 100.", key: "step", label: "Step size" });
  assert.deepEqual(check(q, "17"), { right: false, says: null, key: null, label: null });
  assert.equal(check(q, "").empty, true);
  const c = { input: "choice", answer: 700, options: [], mistakes: [{ answer: 70, key: "col", says: "x", label: "y" }] };
  assert.equal(check(c, 700).right, true);
  assert.equal(check(c, 70).key, "col");
});
