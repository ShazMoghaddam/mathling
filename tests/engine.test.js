// The engine: seeded randomness, reading typed numbers and checking answers. Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { seeded, tools, fmt, readNumber, check, frac, fmtFrac, readFraction, sameValue, sayFractions, fmtMoney, answerText, fracWords } from "../assets/js/engine.js";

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

test("fractions are marked by value, so 2⁄4 is right for 1⁄2 and 7⁄4 is right for 1 3⁄4", () => {
  const q = { input: "fraction", answer: frac(3, 4, 1), mistakes: [{ answer: frac(6, 8), key: "added-denominators", says: "x", label: "y" }] };
  assert.equal(check(q, { w: "1", n: "3", d: "4" }).right, true);
  assert.equal(check(q, { w: "", n: "7", d: "4" }).right, true);
  assert.equal(check(q, { w: "1", n: "6", d: "8" }).right, true);
  assert.equal(check(q, { w: "", n: "3", d: "4" }).key, "added-denominators", "3⁄4 is worth the same as the slip 6⁄8");
  assert.equal(check(q, { w: "", n: "3", d: "" }).empty, true, "a fraction needs a top and a bottom");
  assert.equal(check(q, { w: "", n: "", d: "" }).empty, true);
  assert.match(check(q, { w: "", n: "3", d: "0" }).says, /can't be 0/);
  assert.equal(check({ input: "fraction", answer: frac(0, 1, 2), mistakes: [] }, { w: "2", n: "", d: "" }).right, true, "a whole number on its own");
});

test("fractions are written and read aloud the way children say them", () => {
  assert.equal(fmtFrac(frac(3, 4)), "3⁄4");
  assert.equal(fmtFrac(frac(3, 4, 2)), "2 3⁄4");
  assert.equal(fmtFrac(frac(0, 1, 2)), "2");
  assert.deepEqual(readFraction({ w: "", n: "5", d: "8" }), frac(5, 8));
  assert.equal(readFraction({ w: "", n: "a", d: "8" }), null);
  assert.ok(sameValue(frac(1, 2), frac(50, 100)));
  assert.ok(!sameValue(frac(1, 2), frac(2, 3)));
  assert.equal(sayFractions("What is 3⁄4 + 1⁄4?"), "What is 3 quarters + 1 quarter?");
  assert.equal(sayFractions("2 1⁄2 and 7⁄13"), "2 and 1 half and 7 thirteenths");
});

test("money always shows pence", () => {
  assert.equal(fmtMoney(1.5), "1.50");
  assert.equal(fmtMoney(1.05), "1.05");
  assert.equal(fmtMoney(1234.5), "1,234.50");
  assert.equal(fmtMoney(3), "3");
  assert.equal(answerText({ input: "number", money: true }, 2.4), "£2.40");
});

test("when a question asks for a form, the right amount in another form is nearly there, not wrong", () => {
  const simplify = { input: "fraction", form: "simplest", start: frac(6, 8), answer: frac(3, 4), mistakes: [] };
  assert.equal(check(simplify, { w: "", n: "3", d: "4" }).right, true);
  const back = check(simplify, { w: "", n: "6", d: "8" });
  assert.ok(back.nearly && !back.right && /started with/.test(back.says), "typing the question back gets its own hint");
  const half = check({ ...simplify, start: frac(12, 16) }, { w: "", n: "6", d: "8" });
  assert.ok(half.nearly && /simplify it further/.test(half.says), "part simplified");
  assert.equal(check(simplify, { w: "", n: "2", d: "3" }).right, false);
  assert.ok(!check(simplify, { w: "", n: "2", d: "3" }).nearly, "a different amount is just not yet");
  const mixed = { input: "fraction", form: "mixed", start: frac(9, 4), answer: frac(1, 4, 2), mistakes: [] };
  assert.equal(check(mixed, { w: "2", n: "1", d: "4" }).right, true);
  assert.ok(check(mixed, { w: "", n: "9", d: "4" }).nearly);
  assert.ok(check(mixed, { w: "1", n: "5", d: "4" }).nearly, "1 5⁄4 is the right amount but not a proper mixed number");
  const improper = { input: "fraction", form: "improper", start: frac(1, 4, 2), answer: frac(9, 4), mistakes: [] };
  assert.equal(check(improper, { w: "", n: "9", d: "4" }).right, true);
  assert.ok(check(improper, { w: "2", n: "1", d: "4" }).nearly);
});

test("fraction names are said the way children say them", () => {
  assert.equal(fracWords(1, 2), "1 half");
  assert.equal(fracWords(3, 2), "3 halves");
  assert.equal(fracWords(5, 24), "5 twenty-fourths");
  assert.equal(fracWords(7, 40), "7 fortieths");
  assert.equal(fracWords(1, 1000), "1 thousandth");
  assert.equal(fracWords(3, 101), "3 over 101");
  assert.equal(answerText({ input: "number", percent: true }, 40), "40%");
  assert.equal(readNumber("40%"), 40);
});
