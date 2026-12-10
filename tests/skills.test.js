// Every skill is checked over thousands of generated questions. Each answer is worked out again here, a second and
// separate way, from the question the child actually sees. Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { SKILLS } from "../assets/js/skills/index.js";
import { makeQuestion, check, fmt, sameValue, fmtFrac, inForm, fmtTime, fmtMoney } from "../assets/js/engine.js";
import { STRANDS, YEARS } from "../assets/js/curriculum.js";
import { picture } from "../assets/js/visuals.js";
import { PROBLEMS, PROBLEMS_3 } from "../assets/js/skills/add-subtract.js";
import { MD_PROBLEMS_Y3, MD_PROBLEMS_Y4 } from "../assets/js/skills/multiply-divide.js";
import { DIVISION_CONTEXTS, RATE_PROBLEMS, FOUR_OP_PROBLEMS } from "../assets/js/skills/multiply-divide-y5-y6.js";
import { Y3_PROBLEMS, MONEY_PROBLEMS } from "../assets/js/skills/fractions.js";
import { Y5_DECIMAL_PROBLEMS, Y6_DIVISION_PROBLEMS } from "../assets/js/skills/fractions-y5-y6.js";
import { MEASURE_PROBLEMS, CONVERT_PROBLEMS } from "../assets/js/skills/measurement.js";
import { IMPERIAL, MEASURE_PROBLEMS_Y5, MULTI_STEP_Y6, RECIPES } from "../assets/js/skills/measurement-y5-y6.js";
import { SHAPES } from "../assets/js/shapes.js";
import { CUBE_NETS, NOT_CUBE_NETS } from "../assets/js/visuals.js";

const SEEDS = 3000;
const num = (s) => Number(s.replace(/,/g, ""));

// Independent helpers for the second way. None of them share code with the skills.
const WORDS = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18,
  nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
function fromWords(text) {
  let total = 0;
  for (const w of text.replace(/-/g, " ").split(" ").filter((x) => x && x !== "and")) {
    if (w === "hundred") total *= 100;
    else if (w === "thousand") total *= 1000;
    else { assert.ok(w in WORDS, `unknown word ${w}`); total += WORDS[w]; }
  }
  return total;
}
function fromRoman(text) {
  const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < text.length; i++) total += v[text[i]] < (v[text[i + 1]] ?? 0) ? -v[text[i]] : v[text[i]];
  return total;
}
const signed = (s) => Number(s.replace(/,/g, "").replace("−", "-"));
const lineAnswer = (q) => q.picture.from + q.picture.marker * (q.picture.to - q.picture.from) / q.picture.divisions;
function missingInSequence(q) {
  const items = q.picture.items;
  const gap = items.indexOf(null);
  const i = items.findIndex((v, k) => v !== null && items[k + 1] !== null && items[k + 1] !== undefined);
  const step = items[i + 1] - items[i];
  return gap > 0 ? items[gap - 1] + step : items[1] - step;
}
function moreLess(q) {
  const [, place, dir, n] = q.prompt.match(/What is ([\d,]+) (more|less) than ([\d,]+)\?/);
  return dir === "more" ? num(n) + num(place) : num(n) - num(place);
}
function digitValue(q) {
  const [, d, n] = q.prompt.match(/value of the (\d) in ([\d,]+)\?/);
  const digits = n.replace(/,/g, "");
  assert.equal(digits.split(d).length - 1, 1, `${q.prompt}: the digit must appear once`);
  return Number(d) * 10 ** (digits.length - 1 - digits.indexOf(d));
}
function ordered(q) {
  const values = q.options.map((o) => num(o.label));
  const up = values.slice().sort((a, b) => a - b);
  return /smallest first/.test(q.prompt) ? up : up.reverse();
}
function rounded(q) {
  const [, n, p] = q.prompt.match(/Round ([\d,]+) to the nearest ([\d,]+)\./).map((x, i) => (i ? num(x) : x));
  const r = n % p;
  return n - r + (2 * r >= p ? p : 0);
}

function twoNumbers(q) {
  const [, a, op, b] = q.prompt.match(/([\d,]+) ([+−]) ([\d,]+)[?.]$/);
  return op === "+" ? num(a) + num(b) : num(a) - num(b);
}
function columns(q) {
  const answer = twoNumbers(q);
  const [, a, , b] = q.prompt.match(/([\d,]+) ([+−]) ([\d,]+)\?$/);
  assert.deepEqual([q.picture.top, q.picture.bottom], [num(a), num(b)], `${q.prompt}: the column picture shows the same calculation`);
  return answer;
}
function estimateOrInverse(q) {
  const est = q.prompt.match(/^Estimate ([\d,]+) ([+−]) ([\d,]+) by rounding each number to the nearest ([\d,]+)\.$/);
  if (est) {
    const p = num(est[4]);
    const r = (n) => { const k = n % p; return n - k + (2 * k >= p ? p : 0); };
    return est[2] === "+" ? r(num(est[1])) + r(num(est[3])) : r(num(est[1])) - r(num(est[3]));
  }
  // Which calculation checks it? Exactly one option must start from the answer, use the opposite operation and
  // get back to the first number.
  const [, a, op, b, c] = q.prompt.match(/worked out ([\d,]+) ([+−]) ([\d,]+) = ([\d,]+)\./);
  assert.equal(op === "+" ? num(a) + num(b) : num(a) - num(b), num(c), `${q.prompt}: the worked example must be right`);
  const checks = q.options.filter((o) => {
    const [, x, o2, y] = o.label.match(/^([\d,]+) ([+−]) ([\d,]+)$/);
    const value = o2 === "+" ? num(x) + num(y) : num(x) - num(y);
    return num(x) === num(c) && o2 !== op && value === num(a);
  });
  assert.equal(checks.length, 1, `${q.prompt}: exactly one option is a correct inverse check`);
  return checks[0].value;
}
function missing(q) {
  const [, left, right] = q.prompt.match(/^(.+) = ([\d?]+)\. What is the missing number\?$/);
  const [, x, op, y] = left.match(/^([\d?]+) ([+−]) ([\d?]+)$/);
  const [X, Y, Z] = [x, y, right].map((v) => (v === "?" ? null : Number(v)));
  if (op === "+") return X === null ? Z - Y : Y === null ? Z - X : X + Y;
  return X === null ? Z + Y : Y === null ? X - Z : X - Y;
}
function wordProblem(q) {
  for (const t of [...PROBLEMS, ...PROBLEMS_3]) {
    const pattern = t.text.replace(/[.?£]/g, (c) => "\\" + c)
      .replace(/\{([a-d])\}/g, "(?<$1>[\\d,]+)").replace(/\{name\}/, "(?<name>\\w+)").replace(/\{name\}/g, "\\k<name>")
      .replace(/\{name2\}/g, "\\w+");
    const m = q.prompt.match(new RegExp(`^${pattern}$`));
    if (!m) continue;
    // Our own reading of the calculation, left to right.
    const tokens = t.solve.split(" ");
    let total = num(m.groups[tokens[0]]);
    for (let i = 1; i < tokens.length; i += 2) total += (tokens[i] === "+" ? 1 : -1) * num(m.groups[tokens[i + 1]]);
    return total;
  }
  assert.fail(`no word problem template matches: ${q.prompt}`);
}

/** Reads a calculation from the prompt, with "?" for one missing number, and works it out from scratch. */
function arithmetic(q) {
  const ops = { "+": (a, b) => a + b, "−": (a, b) => a - b, "×": (a, b) => a * b, "÷": (a, b) => a / b };
  const missing = q.prompt.match(/^([\d?]+) ([×÷]) ([\d?]+) = (\d+)\./);
  if (missing) {
    const [, x, op, y, z] = missing;
    const Z = Number(z);
    if (op === "×") return x === "?" ? Z / Number(y) : Z / Number(x);
    return x === "?" ? Z * Number(y) : Number(x) / Z;
  }
  const terms = q.prompt.match(/^What is (.+)\?$/)[1].split(" ");
  let total = num(terms[0]);
  for (let i = 1; i < terms.length; i += 2) total = ops[terms[i]](total, num(terms[i + 1]));
  assert.ok(Number.isInteger(total), `${q.prompt}: should have a whole-number answer`);
  return total;
}
/** "Use 4 × 3 = 12 to work out 40 × 3." Checks the fact it gives, then works out the new calculation. */
function usingAFact(q) {
  const [, a, b, c, x, op, y] = q.prompt.match(/^Use (\d+) × (\d+) = (\d+) to work out ([\d,]+) ([×÷]) ([\d,]+)\.$/);
  assert.equal(Number(a) * Number(b), Number(c), `${q.prompt}: the fact it gives must be true`);
  return op === "×" ? num(x) * num(y) : num(x) / num(y);
}
function mdWordProblem(q) {
  for (const t of [...MD_PROBLEMS_Y3, ...MD_PROBLEMS_Y4]) {
    const pattern = t.text.replace(/[.?()]/g, (c) => "\\" + c)
      .replace(/\{([abcp])\}/g, "(?<$1>[\\d,]+)").replace(/\{name\}/, "(?<name>\\w+)").replace(/\{name\}/g, "\\k<name>")
      .replace(/\{name2\}/, "(?<name2>\\w+)").replace(/\{name2\}/g, "\\k<name2>");
    const m = q.prompt.match(new RegExp(`^${pattern}$`));
    if (!m) continue;
    const g = Object.fromEntries(Object.entries(m.groups).map(([k, v]) => [k, /^[\d,]+$/.test(v) ? num(v) : v]));
    if (t.solve === "p / b") { assert.equal(g.p % g.b, 0, `${q.prompt}: shares equally with nothing left over`); return g.p / g.b; }
    return t.solve.split(" * ").reduce((acc, k) => acc * g[k], 1);
  }
  assert.fail(`no multiplication word problem template matches: ${q.prompt}`);
}


/* ---------- Years 5 and 6 multiplication and division, worked out from scratch ---------- */

const factorList = (n) => Array.from({ length: n }, (_, i) => i + 1).filter((f) => n % f === 0);
const primeCheck = (n) => factorList(n).length === 2;
const dec = (s) => Number(s.replace(/,/g, ""));
const tidyNum = (x) => Math.round(x * 1e9) / 1e9;
/** The one option that passes a test. Fails unless exactly one does. */
function onlyOption(q, passes) {
  const right = q.options.filter((o) => passes(o.value));
  assert.equal(right.length, 1, `${q.prompt}: exactly one option should be right`);
  return right[0].value;
}
function factorsAndPrimes(q) {
  let m;
  if ((m = q.prompt.match(/^How many factors does (\d+) have\?$/))) return factorList(Number(m[1])).length;
  if ((m = q.prompt.match(/^Which of these is a multiple of (\d+)\?$/))) return onlyOption(q, (v) => v % Number(m[1]) === 0);
  if ((m = q.prompt.match(/^Which of these is a common factor of (\d+) and (\d+)\?$/))) return onlyOption(q, (v) => Number(m[1]) % v === 0 && Number(m[2]) % v === 0);
  if ((m = q.prompt.match(/^Which of these is a common multiple of (\d+) and (\d+)\?$/))) return onlyOption(q, (v) => v % Number(m[1]) === 0 && v % Number(m[2]) === 0);
  if (/^Which of these (numbers )?is (a )?prime( number)?\?$/.test(q.prompt)) return onlyOption(q, primeCheck);
  if ((m = q.prompt.match(/^What are the prime factors of (\d+)\?$/))) {
    const n = Number(m[1]);
    return onlyOption(q, (v) => {
      const list = v.split(", ").map(Number);
      return list.every(primeCheck) && list.every((p) => n % p === 0) && factorList(n).filter(primeCheck).length === list.length;
    });
  }
  if (/^Which of these is a square number\?$/.test(q.prompt)) return onlyOption(q, (v) => Number.isInteger(Math.sqrt(v)));
  if ((m = q.prompt.match(/^What is (\d+)([²³])\?$/))) return Number(m[1]) ** (m[2] === "²" ? 2 : 3);
  assert.fail(`no reading for: ${q.prompt}`);
}
function decimalArithmetic(q) {
  const m = q.prompt.match(/^What is ([\d,.]+) ([×÷]) ([\d,]+)\?$/);
  return tidyNum(m[2] === "×" ? dec(m[1]) * dec(m[3]) : dec(m[1]) / dec(m[3]));
}
function mentalFacts(q) {
  const fact = q.prompt.match(/^Use (\d+) × (\d+) = (\d+) to work out ([\d.]+) × (\d+)\.$/);
  if (fact) {
    assert.equal(Number(fact[1]) * Number(fact[2]), Number(fact[3]), `${q.prompt}: the fact it gives must be true`);
    // Count in tenths so there's no decimal arithmetic at all.
    return (Math.round(Number(fact[4]) * 10) * Number(fact[5])) / 10;
  }
  return arithmetic(q);
}
function writtenMultiplication(q) {
  const answer = arithmetic(q);
  assert.equal(q.picture.top * q.picture.bottom, answer, `${q.prompt}: the column picture shows the same calculation`);
  return answer;
}
/** Division by repeated subtraction, nothing like the short division the app teaches. */
function divideBySubtracting(n, d) {
  let q = 0, r = n;
  for (let chunk = 1000; chunk >= 1; chunk /= 10) while (r >= d * chunk) { r -= d * chunk; q += chunk; }
  return { q, r };
}
function divisionAnswer(q) {
  const plain = q.prompt.match(/^What is ([\d,]+) ÷ (\d+)\?$/);
  if (plain) {
    const { q: quotient, r } = divideBySubtracting(num(plain[1]), Number(plain[2]));
    assert.equal(r, 0, `${q.prompt}: a plain division should come out exactly`);
    assert.deepEqual([q.picture.dividend, q.picture.divisor], [num(plain[1]), Number(plain[2])], `${q.prompt}: the picture matches`);
    return quotient;
  }
  for (const c of DIVISION_CONTEXTS) {
    const pattern = c.text.replace(/[.?£]/g, (x) => "\\" + x).replace(/\{n\}/g, "(?<n>[\\d,]+)").replace(/\{d\}/g, "(?<d>\\d+)")
      .replace(/\{name\}/, "(?<name>\\w+)").replace(/\{name\}/g, "\\k<name>");
    const m = q.prompt.match(new RegExp(`^${pattern}$`));
    if (!m) continue;
    const { q: quotient, r } = divideBySubtracting(num(m.groups.n), Number(m.groups.d));
    assert.ok(r > 0, `${q.prompt}: a question about remainders needs a remainder`);
    return { up: quotient + 1, down: quotient, remainder: r }[c.use];
  }
  assert.fail(`no division template matches: ${q.prompt}`);
}
function remainderFraction(q) {
  const [, n, d] = q.prompt.match(/^What is (\d+) ÷ (\d+), with the remainder/).map(Number);
  const { q: quotient, r } = divideBySubtracting(n, d);
  return onlyOption(q, (v) => {
    const m = v.match(/^(\d+) (\d+)⁄(\d+)$/);
    return !!m && Number(m[1]) === quotient && Number(m[2]) === r && Number(m[3]) === d;
  });
}
/** Order of operations, done the long way: brackets, then × and ÷ left to right, then + and − left to right. */
function evaluate(expr) {
  let e = expr.replace(/\(([^()]+)\)/g, (_, inner) => String(evaluate(inner)));
  const tokens = e.split(" ");
  const stack = [Number(tokens[0])];
  const ops = [];
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i], v = Number(tokens[i + 1]);
    if (op === "×") stack.push(stack.pop() * v);
    else if (op === "÷") stack.push(stack.pop() / v);
    else { ops.push(op); stack.push(v); }
  }
  return ops.reduce((acc, op, i) => (op === "+" ? acc + stack[i + 1] : acc - stack[i + 1]), stack[0]);
}
function rateProblem(q) {
  for (const t of RATE_PROBLEMS) {
    const pattern = t.text.replace(/[.?,]/g, (x) => "\\" + x).replace(/\{([abp])\}/g, "(?<$1>[\\d,]+)")
      .replace(/\{name\}/, "(?<name>\\w+)").replace(/\{name\}/g, "\\k<name>");
    const m = q.prompt.match(new RegExp(`^${pattern}$`));
    if (!m) continue;
    return (num(m.groups.p) * num(m.groups.b)) / num(m.groups.a);
  }
  assert.fail(`no rate template matches: ${q.prompt}`);
}
const FOUR_OP_SOLVE = { cinema: (v) => v.a * v.c + v.b * v.d, change: (v) => v.e - v.a * v.c, seats: (v) => v.a * v.c - v.d, share: (v) => v.e / v.c - v.b };
function fourOpProblem(q) {
  for (const t of FOUR_OP_PROBLEMS) {
    const pattern = t.text.replace(/[.?£]/g, (x) => "\\" + x).replace(/\{([a-e])\}/g, "(?<$1>[\\d,]+)")
      .replace(/\{name\}/, "(?<name>\\w+)").replace(/\{name\}/g, "\\k<name>");
    const m = q.prompt.match(new RegExp(`^${pattern}$`));
    if (!m) continue;
    const v = Object.fromEntries(Object.entries(m.groups).filter(([k]) => k !== "name").map(([k, x]) => [k, num(x)]));
    return FOUR_OP_SOLVE[t.id](v);
  }
  assert.fail(`no four-operations template matches: ${q.prompt}`);
}


/* ---------- Fractions and decimals, worked out from scratch ---------- */

// Fractions as [top, bottom] pairs, so nothing here uses the app's own fraction code.
const F = (n, d, w = 0) => ({ w, n, d });
const readFrac = (t) => { const [n, d] = t.split("⁄").map(Number); return [n, d]; };
const fracNum = (t) => { const [n, d] = readFrac(t); return n / d; };
/** Adds and takes away fractions with the same bottom number, and whole numbers, left to right. */
function fractionSum(expr, d) {
  const tokens = expr.split(" ");
  const tops = (t) => (t.includes("⁄") ? (assert.equal(readFrac(t)[1], d, `${expr}: same bottom numbers`), readFrac(t)[0]) : Number(t) * d);
  let total = tops(tokens[0]);
  for (let i = 1; i < tokens.length; i += 2) total += (tokens[i] === "+" ? 1 : -1) * tops(tokens[i + 1]);
  return F(total, d);
}
function fractionArithmetic(q) {
  const expr = q.prompt.match(/^What is (.+)\?$/)[1];
  const d = readFrac(expr.match(/\d+⁄\d+/)[0])[1];
  return fractionSum(expr, d);
}
function ofAnAmount(q) {
  let m = q.prompt.match(/^What is (\d+)⁄(\d+) of ([\d,]+)\?$/);
  if (m) {
    const [n, d, t] = [Number(m[1]), Number(m[2]), num(m[3])];
    assert.equal((t * n) % d, 0, `${q.prompt}: should come out whole`);
    if (q.picture) assert.deepEqual([q.picture.groups, q.picture.groups * q.picture.each], [d, t], `${q.prompt}: the counters match`);
    return (t * n) / d;
  }
  m = q.prompt.match(/^(\d+)⁄(\d+) of a number is (\d+)\. What is the number\?$/);
  return (Number(m[3]) * Number(m[2])) / Number(m[1]);
}
const pictureFraction = (q) => F(q.picture.kind === "bars" ? q.picture.rows[0].shaded : q.picture.shaded, q.picture.kind === "bars" ? q.picture.rows[0].parts : q.picture.kind === "hundred" ? 100 : q.picture.parts);
function missingInEquivalent(q) {
  const [, a, b, x, y] = q.prompt.match(/^(\d+)⁄(\d+) = ([\d?]+)⁄([\d?]+)\. What is the missing number\?$/);
  return x === "?" ? (Number(a) * Number(y)) / Number(b) : (Number(b) * Number(x)) / Number(a);
}
function biggestOrSmallest(q, value) {
  const big = /biggest/.test(q.prompt);
  const values = q.options.map((o) => value(o.value));
  const target = big ? Math.max(...values) : Math.min(...values);
  assert.equal(values.filter((v) => v === target).length, 1, `${q.prompt}: one clear answer`);
  return q.options[values.indexOf(target)].value;
}
function y3FractionProblem(q) {
  for (const t of Y3_PROBLEMS) {
    // The first time a placeholder appears it captures; after that it must match the same text again.
    const seen = new Set();
    const pattern = t.text.replace(/[.?,]/g, (x) => "\\" + x).replace(/\{(\w+)\}/g, (_, k) => {
      if (seen.has(k)) return `\\k<${k}>`;
      seen.add(k);
      return k.startsWith("name") ? `(?<${k}>\\w+)` : `(?<${k}>[\\d,]+)`;
    });
    const m = q.prompt.match(new RegExp(`^${pattern}$`));
    if (!m) continue;
    const g = Object.fromEntries(Object.entries(m.groups).filter(([k]) => !k.startsWith("name")).map(([k, v]) => [k, num(v)]));
    if (t.id === "pizza") { assert.notEqual(m.groups.name, m.groups.name2, `${q.prompt}: two different children`); return F(g.a + g.b, g.d); }
    if (t.id === "chocolate") return F(g.d - g.a, g.d);
    if (t.id === "sweets") return (g.t * g.a) / g.d;
    return g.t - g.t / g.d;
  }
  assert.fail(`no fraction problem template matches: ${q.prompt}`);
}
function moneyProblem(q) {
  const pence = (v) => Math.round(Number(v.replace(/,/g, "")) * 100);
  for (const t of MONEY_PROBLEMS) {
    const pattern = t.text.replace(/[.?£,]/g, (x) => "\\" + x).replace(/\{([ab])\}/g, "(?<$1>[\\d,.]+)").replace(/\{n\}/, "(?<n>\\d+)")
      .replace(/\{name\}/, "(?<name>\\w+)").replace(/\{name\}/g, "\\k<name>");
    const m = q.prompt.match(new RegExp(`^${pattern}$`));
    if (!m) continue;
    if (t.money) for (const k of ["a", "b"]) if (m.groups[k]?.includes(".")) assert.match(m.groups[k], /\.\d\d$/, `${q.prompt}: money shows pence`);
    const a = pence(m.groups.a), b = m.groups.b ? pence(m.groups.b) : 0;
    if (t.id === "share") { assert.equal(a % Number(m.groups.n), 0, `${q.prompt}: shares exactly`); return a / Number(m.groups.n) / 100; }
    return (t.id === "change" || t.id === "plank" ? a - b : a + b) / 100;
  }
  assert.fail(`no money or measure template matches: ${q.prompt}`);
}


/* ---------- Years 5 and 6 fractions, decimals and percentages ---------- */

const gcdT = (a, b) => (b ? gcdT(b, a % b) : a);
/** A fraction or mixed number as text ("2 3⁄4", "7⁄4", "3") to [top, bottom] as an improper fraction. */
function readMixed(t) {
  const m = t.match(/^(?:(\d+) )?(\d+)⁄(\d+)$/);
  if (!m) return [Number(t), 1];
  const [w, n, d] = [Number(m[1] ?? 0), Number(m[2]), Number(m[3])];
  return [w * d + n, d];
}
/** Adds or takes away fractions with any bottom numbers, by cross-multiplying. Returns [top, bottom]. */
function anyFractionSum(expr) {
  const parts = expr.split(/ ([+−]) /);
  let [n, d] = readMixed(parts[0]);
  for (let i = 1; i < parts.length; i += 2) {
    const [n2, d2] = readMixed(parts[i + 1]);
    [n, d] = [parts[i] === "+" ? n * d2 + n2 * d : n * d2 - n2 * d, d * d2];
  }
  return [n, d];
}
const asF = ([n, d]) => F(n, d);
function textProblem(list, q, solve) {
  for (const t of list) {
    const seen = new Set();
    const pattern = t.text.replace(/[.?,£]/g, (x) => "\\" + x).replace(/\{(\w+)\}/g, (_, k) => {
      if (seen.has(k)) return `\\k<${k}>`;
      seen.add(k);
      return k === "name" ? `(?<${k}>\\w+)` : `(?<${k}>[\\d,.]+)`;
    });
    const m = q.prompt.match(new RegExp(`^${pattern}$`));
    if (m) return solve(t, m.groups);
  }
  assert.fail(`no template matches: ${q.prompt}`);
}


/* ---------- Measurement, worked out from scratch ---------- */

const T = (h, m) => ({ h, m });
const readClock = (t) => { const [h, m] = t.split(":").map(Number); return T(h, m); };
/** Everything in the smallest unit, so comparing and converting is just numbers. */
const IN_SMALL = { mm: 1, cm: 10, m: 1000, km: 1000000, g: 1, kg: 1000, ml: 1, l: 1000, seconds: 1, minute: 60, minutes: 60, hour: 3600, hours: 3600 };
function measureAmount(label) {
  const mins = label.match(/^(\d+) minutes? (\d+) seconds$/);
  if (mins) return Number(mins[1]) * 60 + Number(mins[2]);
  const [n, u] = label.split(" ");
  return Number(n.replace(/,/g, "")) * IN_SMALL[u];
}
const PENCE = (t) => (t.startsWith("£") ? Math.round(Number(t.slice(1)) * 100) : Number(t.replace("p", "")));
/** Counts the outside edges of the shaded squares. */
function gridPerimeter(cells) {
  const has = new Set(cells.map(([c, r]) => `${c},${r}`));
  return cells.reduce((sum, [c, r]) => sum + [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dc, dr]) => !has.has(`${c + dc},${r + dr}`)).length, 0);
}


/* ---------- Shape and angles, worked out from scratch ---------- */

// Plain geometry on the corner lists, written separately from shapes.js.
const sides = (pts) => pts.map((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
// A square corner: the two sides meet at 90 degrees, and the corner points outwards (not a 270 degree reflex corner).
const squareCorners = (pts) => {
  const area = pts.reduce((t, p, i) => t + p[0] * pts[(i + 1) % pts.length][1] - pts[(i + 1) % pts.length][0] * p[1], 0);
  return pts.filter((p, i) => {
    const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
    const square = Math.abs((a[0] - p[0]) * (b[0] - p[0]) + (a[1] - p[1]) * (b[1] - p[1])) < 1e-9;
    const turn = (p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0]);
    return square && Math.sign(turn) === Math.sign(area);
  }).length;
};
const equalSides = (pts) => { const l = sides(pts); return Math.max(...l.map((x) => l.filter((y) => Math.abs(x - y) < 1e-9).length)); };
function mirrorLines(pts) {
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  let count = 0;
  for (let t = 0; t < 180; t += 0.5) {
    const a = (t * Math.PI) / 180, c = Math.cos(2 * a), s2 = Math.sin(2 * a);
    const ok = pts.every(([x, y]) => { const dx = x - cx, dy = y - cy; const rx = cx + dx * c + dy * s2, ry = cy + dx * s2 - dy * c; return pts.some(([qx, qy]) => Math.hypot(qx - rx, qy - ry) < 1e-6); });
    if (ok) count++;
  }
  return count;
}
const SOLID_COUNTS = { cube: [6, 12, 8], cuboid: [6, 12, 8], "square-based pyramid": [5, 8, 5], "triangular prism": [5, 9, 6], "triangular-based pyramid": [4, 6, 4] };
const SIDE_NAMES = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 8: "octagon" };
const optionWhere = (q, test) => { const hits = q.options.filter((o) => test(o.pic ?? o.value)); assert.equal(hits.length, 1, `${q.prompt}: exactly one option should be right`); return hits[0].value; };


/** Folds a net of squares by rolling a cube over it, square to square. It's a cube net when every square lands on a
    different face. Nothing here is shared with the app, which just lists nets. */
function foldsToCube(cells) {
  const key = (c) => c.join(",");
  const have = new Set(cells.map(key));
  // Faces as [up, down, north, south, east, west]; the face on the ground is "down".
  const start = { pos: cells[0], faces: { down: "D", up: "U", n: "N", s: "S", e: "E", w: "W" } };
  const seen = new Map([[key(cells[0]), "D"]]);
  const todo = [start];
  const roll = (f, dir) => ({
    e: { down: f.e, up: f.w, e: f.up, w: f.down, n: f.n, s: f.s },
    w: { down: f.w, up: f.e, w: f.up, e: f.down, n: f.n, s: f.s },
    n: { down: f.n, up: f.s, n: f.up, s: f.down, e: f.e, w: f.w },
    s: { down: f.s, up: f.n, s: f.up, n: f.down, e: f.e, w: f.w },
  })[dir];
  while (todo.length) {
    const { pos, faces } = todo.pop();
    for (const [dir, [dc, dr]] of Object.entries({ e: [1, 0], w: [-1, 0], n: [0, -1], s: [0, 1] })) {
      const next = [pos[0] + dc, pos[1] + dr];
      if (!have.has(key(next)) || seen.has(key(next))) continue;
      const f = roll(faces, dir);
      seen.set(key(next), f.down);
      todo.push({ pos: next, faces: f });
    }
  }
  return seen.size === 6 && new Set(seen.values()).size === 6;
}
const NET_FACES = { "square-based pyramid": "square-based pyramid", "triangular prism": "triangular prism", "triangular-based pyramid": "triangular-based pyramid", cuboid: "cuboid" };


/* ---------- Statistics, read from the chart or table on screen ---------- */

/** The data a picture shows: { label: value } from a chart, or from a table's rows. */
function shownData(pic) {
  if (pic.kind === "table") return Object.fromEntries(pic.rows.map((r) => [r[0], r[1]]));
  return Object.fromEntries(pic.labels.map((l, i) => [l, pic.values[i]]));
}
const itemIn = (q) => {
  const m = q.prompt.match(/chose (.+?)\?$/) ?? q.prompt.match(/did (.+) read\?$/) ?? q.prompt.match(/how many (.+) were seen\?$/) ?? q.prompt.match(/bar for (.+) show\?$/);
  const labels = Object.keys(shownData(q.picture));
  return labels.find((l) => l.toLowerCase() === m[1].toLowerCase());
};
const CONTINUOUS_TEST = ["temperature", "height", "how long it takes", "mass", "amount of water"];


function statQuestion(q) {
  const d = shownData(q.picture);
  const p = q.prompt;
  let m;
  if ((m = p.match(/How many more \w+ chose (.+) than (.+) and (.+) put together\?$/))) return d[m[1]] - d[m[2]] - d[m[3]];
  if ((m = p.match(/How many more \w+ chose (.+) than (.+)\?$/))) return d[m[1]] - d[m[2]];
  if ((m = p.match(/How many fewer \w+ chose (.+) than (.+)\?$/))) return d[m[2]] - d[m[1]];
  if ((m = p.match(/chose (.+) or (.+) altogether\?$/))) return d[m[1]] + d[m[2]];
  if (/are shown altogether\?$/.test(p)) return Object.values(d).reduce((a, b) => a + b, 0);
  assert.fail(`no reading for: ${p}`);
}
function timeGraphAnswer(q) {
  const { labels, values } = q.picture;
  const p = q.prompt;
  let m;
  if ((m = p.match(/^What was the .+? at (.+)\?$/))) return values[labels.indexOf(m[1])];
  if (/highest\?$/.test(p)) return labels[values.indexOf(Math.max(...values))];
  if ((m = p.match(/^At (.+), how much more was the .+ for (.+) than for (.+)\?$/))) {
    const i = labels.indexOf(m[1]);
    const [s0, s1] = q.picture.series;
    const v = { [s0]: values[0][i], [s1]: values[1][i] };
    return v[m[2]] - v[m[3]];
  }
  m = p.match(/between (.+) and (.+)\?$/);
  return Math.abs(values[labels.indexOf(m[2])] - values[labels.indexOf(m[1])]);
}

// The second way of working out each answer, read only from what's on screen.

// Problem solving: each multi-step story worked out from its own words.
function multiStepAnswer(q) {
  const p = q.prompt.replace(/,(\d{3})/g, "$1");
  const n = (re) => { const m = p.match(re); return m ? m.slice(1).map((v) => (Number.isNaN(Number(v)) ? v : Number(v))) : null; };
  let m;
  if ((m = n(/has £(\d+)\. \w+ buys a book for £(\d+) and a game for £(\d+)\./))) return m[0] - m[1] - m[2];
  if ((m = n(/buys (\d+) packs of stickers\. Each pack has (\d+) stickers\. \w+ gives (\d+) stickers/))) return m[0] * m[1] - m[2];
  if ((m = n(/There are (\d+) people on a bus\. At the next stop, (\d+) people get off and (\d+) people get on/))) return m[0] - m[1] + m[2];
  if ((m = n(/saves £(\d+) every week for (\d+) weeks, then spends £(\d+)/))) return m[0] * m[1] - m[2];
  if ((m = n(/buys (\d+) pens at (\d+)p each and pays with a £(\d+) coin/))) return m[2] * 100 - m[0] * m[1];
  if ((m = n(/A ribbon is (\d+) m long\. (\d+) pieces, each (\d+) cm long/))) return m[0] * 100 - m[1] * m[2];
  if ((m = n(/A bag holds (\d+) kg of flour\. (\d+) cakes are baked, each using (\d+) g/))) return m[0] * 1000 - m[1] * m[2];
  if ((m = n(/A theatre has (\d+) seats\. (\d+)⁄(\d+) of them are sold in the morning, and (\d+) more/))) return m[0] - (m[0] / m[2]) * m[1] - m[3];
  if ((m = n(/for (\d+) minutes every day from Monday to Friday, and (\d+) minutes on Saturday\. How many more minutes does \w+ need to reach (\d+) hours/))) return m[2] * 60 - 5 * m[0] - m[1];
  if ((m = n(/cost £([\d.]+) for an adult and £(\d+) for a child\. (\d+) adults? and (\d+) children go, and they pay with £(\d+)\./))) return Math.round((m[4] - m[0] * m[2] - m[1] * m[3]) * 100) / 100;
  if ((m = n(/A coat costs £(\d+)\. In the sale it has (\d+)% off, and then a £(\d+) voucher/))) return m[0] - (m[0] * m[1]) / 100 - m[2];
  if ((m = n(/uses (\d+) g of flour for each person\. Flour comes in (\d+) g bags\. How many bags are needed to make bread for (\d+) people/))) { let bags = 0; while (bags * m[1] < m[0] * m[2]) bags++; return bags; }
  if ((m = n(/In a class of (\d+) children, there are (\d+) boys? for every (\d+) girls\. 1⁄(\d+) of the girls/))) return ((m[0] / (m[1] + m[2])) * m[2]) / m[3];
  if ((m = n(/saves £(\d+) a week for (\d+) weeks, then spends (\d+)% of the savings/))) return m[0] * m[1] * (1 - m[2] / 100);
  throw new Error(`No second way for: ${q.prompt}`);
}

function thinkAnswer(q) {
  const [, steps, end] = q.prompt.match(/^I think of a number\. I (.+)\. The answer is (\d+)\./);
  const ops = steps.replace(", then ", ", ").split(", ").map((w) => {
    let m;
    if ((m = w.match(/^add (\d+)$/))) return (v) => v + +m[1];
    if ((m = w.match(/^take away (\d+)$/))) return (v) => v - +m[1];
    if ((m = w.match(/^multiply it by (\d+)$/))) return (v) => v * +m[1];
    if ((m = w.match(/^divide it by (\d+)$/))) return (v) => v / +m[1];
    if (w === "double it") return (v) => v * 2;
    if (w === "halve it") return (v) => v / 2;
    throw new Error(`Unknown step: ${w}`);
  });
  // Try every starting number and follow the steps forwards.
  for (let v = 0; v <= 1000; v++) if (ops.reduce((x, f) => f(x), v) === +end) return v;
  return null;
}

// The truth of each "always, sometimes or never" statement, decided here from the statement's own words.
function reasoningAnswer(q) {
  const t = q.prompt.replace(/^“|” Is this always, sometimes or never true\?$/g, "");
  const A = "Always true", S = "Sometimes true", N = "Never true";
  let m;
  if ((m = t.match(/^A multiple of (\d+), like (\d+), is also a multiple of (\d+)\.$/))) return +m[1] % +m[3] === 0 ? A : S;
  if ((m = t.match(/^A multiple of (\d+), like \d+, is a factor of \d+\.$/))) return S;
  const table = [
    [/^Adding two odd numbers/, A], [/^Adding an odd number and an even number/, N], [/^Adding two even numbers.+4 times table/, S],
    [/^A number in the 10 times table.+5 times table/, A], [/^A number in the 5 times table.+10 times table/, S], [/^A number in the 4 times table.+odd/, N],
    [/^A 3-digit number/, A], [/^Adding 10 to a number/, N], [/^When you multiply two whole numbers/, S], [/^Multiplying two odd numbers/, A],
    [/^The digits of a number in the 9 times table/, A], [/^A rectangle/, A], [/^A quadrilateral/, S], [/by 1 makes it bigger/, N],
    [/^A prime number/, S], [/^A square number.+odd number of factors/, A], [/^Adding two prime numbers/, S], [/top number is bigger than its bottom number/, A],
    [/^Multiplying a number by 10.+one place to the left/, A], [/^A number ending in 5.+prime/, S], [/^A whole number ending in 0/, A],
    [/2n is even/, A], [/3n is bigger than n \+ 3/, S], [/two obtuse angles/, N], [/^An isosceles triangle.+right angle/, S],
    [/by 10%, then decreasing the answer by 10%/, N], [/gives less than the amount you started with/, A], [/^The mean of a set of numbers/, S], [/^Halving a number.+doubling/, A],
  ];
  const hit = table.find(([re]) => re.test(t));
  if (!hit) throw new Error(`No second way for: ${t}`);
  return hit[1];
}

const SECOND_WAY = {
  "y3-pv-counting": missingInSequence,
  "y3-pv-more-less": moreLess,
  "y3-pv-digit-value": digitValue,
  "y3-pv-partition": (q) => {
    const sum = q.prompt.match(/^What is (\d+) \+ (\d+) \+ (\d+)\?$/);
    if (sum) return Number(sum[1]) + Number(sum[2]) + Number(sum[3]);
    const [, n, a, b] = q.prompt.match(/^(\d+) = (\d+) \+ \? \+ (\d+)\./).map(Number);
    return n - a - b;
  },
  "y3-pv-order": ordered,
  "y3-pv-number-line": lineAnswer,
  "y3-pv-words": (q) => {
    const toWords = q.prompt.match(/How do you write ([\d,]+) in words\?/);
    if (toWords) {
      assert.equal(fromWords(q.options.find((o) => o.value === q.answer).label), num(toWords[1]), `${q.prompt}: the right option's words`);
      for (const o of q.options) assert.equal(fromWords(o.label), o.value, `${q.prompt}: option words match their values`);
      return num(toWords[1]);
    }
    return fromWords(q.prompt.match(/Which number is (.+)\?/)[1]);
  },
  "y4-pv-counting": missingInSequence,
  "y4-pv-more-less": moreLess,
  "y4-pv-negative": missingInSequence,
  "y4-pv-digit-value": digitValue,
  "y4-pv-order": ordered,
  "y4-pv-number-line": lineAnswer,
  "y4-pv-rounding": rounded,
  "y4-pv-roman": (q) => fromRoman(q.prompt.match(/What number is ([IVXLCDM]+)\?/)[1]),
  "y5-pv-digit-value": digitValue,
  "y5-pv-order": ordered,
  "y5-pv-powers-of-ten": moreLess,
  "y5-pv-negative": (q) => {
    const [, t, k, dir] = q.prompt.match(/temperature is ([−\d]+) °C\. It gets (\d+) degrees (warmer|colder)/);
    return dir === "warmer" ? signed(t) + Number(k) : signed(t) - Number(k);
  },
  "y5-pv-rounding": rounded,
  "y5-pv-roman": (q) => fromRoman(q.prompt.match(/What number is ([IVXLCDM]+)\?/)[1]),
  "y6-pv-digit-value": digitValue,
  "y6-pv-order": ordered,
  "y6-pv-rounding": rounded,
  "y6-pv-intervals": (q) => {
    const [, a, b] = q.prompt.match(/it was ([−\d]+) °C\. In the afternoon it was ([−\d]+) °C/);
    return signed(b) - signed(a);
  },
  "y3-as-mental": twoNumbers,
  "y3-as-complements": (q) => 100 - Number(q.prompt.match(/^(\d+) \+ \? = 100\./)[1]),
  "y3-as-column-add": columns,
  "y3-as-column-subtract": columns,
  "y3-as-estimate-check": estimateOrInverse,
  "y3-as-missing": missing,
  "y4-as-column-add": columns,
  "y4-as-column-subtract": columns,
  "y4-as-estimate-check": estimateOrInverse,
  "y4-as-two-step": wordProblem,
  "y5-as-columns": columns,
  "y5-as-mental": twoNumbers,
  "y5-as-rounding-check": estimateOrInverse,
  "y5-as-multi-step": wordProblem,
  "y6-as-mental": twoNumbers,
  "y6-as-related": (q) => {
    const [, a, b, c, x, op, y] = q.prompt.match(/^([\d,]+) \+ ([\d,]+) = ([\d,]+)\. Use this to find ([\d,]+) ([+−]) ([\d,]+)\./);
    assert.equal(num(a) + num(b), num(c), `${q.prompt}: the calculation it gives must be true`);
    return op === "+" ? num(x) + num(y) : num(x) - num(y);
  },
  "y6-as-multi-step": wordProblem,
  "y6-as-estimate": estimateOrInverse,
  "y3-md-tables": arithmetic,
  "y3-md-tens": usingAFact,
  "y3-md-two-digit": arithmetic,
  "y3-md-missing": arithmetic,
  "y3-md-problems": mdWordProblem,
  "y4-md-tables": arithmetic,
  "y4-md-mental": arithmetic,
  "y4-md-scaled": usingAFact,
  "y4-md-factor-pairs": (q) => {
    const turned = q.prompt.match(/^(\d+) × (\d+) = (\d+)\. What is (\d+) × (\d+)\?$/);
    if (turned) return Number(turned[4]) * Number(turned[5]);
    const n = Number(q.prompt.match(/factor pair of (\d+)\?/)[1]);
    const right = q.options.filter((o) => { const [x, y] = o.label.split(" × ").map(Number); return x * y === n; });
    assert.equal(right.length, 1, `${q.prompt}: exactly one option multiplies to ${n}`);
    return right[0].value;
  },
  "y4-md-short-mult": (q) => {
    const answer = arithmetic(q);
    assert.equal(q.picture.top * q.picture.bottom, answer, `${q.prompt}: the column picture shows the same calculation`);
    return answer;
  },
  "y4-md-problems": mdWordProblem,
  "y5-md-factors": factorsAndPrimes,
  "y5-md-primes": factorsAndPrimes,
  "y5-md-prime-factors": factorsAndPrimes,
  "y5-md-squares-cubes": factorsAndPrimes,
  "y5-md-powers-of-ten": decimalArithmetic,
  "y5-md-mental": mentalFacts,
  "y5-md-short-mult": writtenMultiplication,
  "y5-md-long-mult": writtenMultiplication,
  "y5-md-short-div": divisionAnswer,
  "y5-md-equals": (q) => {
    const [, a, rhs] = q.prompt.match(/^(\d+) × \? = (.+)\. What is the missing number\?$/);
    return evaluate(rhs) / Number(a);
  },
  "y5-md-rates": rateProblem,
  "y6-md-long-mult": writtenMultiplication,
  "y6-md-long-div": divisionAnswer,
  "y6-md-remainder-fractions": remainderFraction,
  "y6-md-short-div": divisionAnswer,
  "y6-md-common": factorsAndPrimes,
  "y6-md-order-ops": (q) => evaluate(q.prompt.match(/^What is (.+)\?$/)[1]),
  "y6-md-problems": fourOpProblem,
  "y3-fr-tenths": (q) => {
    const gap = q.prompt.match(/^Count (up|down) in tenths: (.+)\. What is the missing fraction\?$/);
    if (gap) {
      const items = gap[2].split(", ");
      const i = items.indexOf("?");
      const known = items.map((t, j) => (t === "?" ? null : [j, readFrac(t)[0]])).filter(Boolean);
      const step = (known[known.length - 1][1] - known[0][1]) / (known[known.length - 1][0] - known[0][0]);
      return F(known[0][1] + step * (i - known[0][0]), 10);
    }
    const tenthOf = q.prompt.match(/^What is (\d)⁄10 of (\d+)\?$/);
    if (tenthOf) return (Number(tenthOf[1]) * Number(tenthOf[2])) / 10;
    const count = q.prompt.match(/^Count (up|down) in tenths\. What comes after (.+)\?$/);
    if (count) {
      const tops = count[2].split(", ").map((t) => readFrac(t)[0]);
      return F(tops[2] + (count[1] === "up" ? 1 : -1), 10);
    }
    const div = q.prompt.match(/^What is (\d) ÷ 10\?/);
    if (div) return F(Number(div[1]), 10);
    return pictureFraction(q);
  },
  "y3-fr-shaded": pictureFraction,
  "y3-fr-of-amount": ofAnAmount,
  "y3-fr-number-line": (q) => {
    assert.deepEqual([q.picture.from, q.picture.to], [0, 1]);
    const at = F(q.picture.marker, q.picture.divisions);
    return /makes 1 whole/.test(q.prompt) ? F(at.d - at.n, at.d) : at;
  },
  "y3-fr-equivalent": (q) => {
    const answer = missingInEquivalent(q);
    const [top, bottom] = q.picture.rows;
    assert.equal(top.shaded * bottom.parts, bottom.shaded * top.parts, `${q.prompt}: the bars show equal amounts`);
    return answer;
  },
  "y3-fr-add-subtract": fractionArithmetic,
  "y3-fr-compare": (q) => biggestOrSmallest(q, fracNum),
  "y3-fr-problems": y3FractionProblem,
  "y4-fr-equivalent": (q) => {
    const which = q.prompt.match(/^Which fraction is equivalent to (\d+⁄\d+)\?$/);
    if (which) return onlyOption(q, (v) => Math.abs(fracNum(v) - fracNum(which[1])) < 1e-12);
    return missingInEquivalent(q);
  },
  "y4-fr-hundredths": (q) => {
    const count = q.prompt.match(/^Count (up|down) in hundredths\. What comes after (.+)\?$/);
    if (count) {
      const h = count[2].split(", ").map((v) => Math.round(Number(v) * 100));
      assert.deepEqual([h[1] - h[0], h[2] - h[1]], count[1] === "up" ? [1, 1] : [-1, -1], `${q.prompt}: steps of a hundredth`);
      return (h[2] + h[2] - h[1]) / 100;
    }
    const div = q.prompt.match(/^What is (\d+)⁄10 ÷ 10\?$/);
    if (div) return F(Number(div[1]), 100);
    return pictureFraction(q);
  },
  "y4-fr-of-amount": ofAnAmount,
  "y4-fr-add-subtract": fractionArithmetic,
  "y4-fr-decimals": (q) => {
    const toDec = q.prompt.match(/^Write (\d+)⁄(\d+) as a decimal\.$/);
    if (toDec) return Number(toDec[1]) / Number(toDec[2]);
    const v = q.prompt.match(/^Write ([\d.]+) as a fraction\.$/)[1];
    const places = v.split(".")[1].length;
    return F(Number(v.replace(".", "")), 10 ** places);
  },
  "y4-fr-quarters": (q) => {
    const toDec = q.prompt.match(/^Write (\d+)⁄(\d+) as a decimal\.$/);
    if (toDec) return Number(toDec[1]) / Number(toDec[2]);
    const v = Number(q.prompt.match(/same as ([\d.]+)\?$/)[1]);
    return onlyOption(q, (o) => Math.abs(fracNum(o) - v) < 1e-12);
  },
  "y4-fr-divide-10-100": (q) => {
    const div = q.prompt.match(/^What is (\d+) ÷ (\d+)\?$/);
    if (div) return Number(div[1]) / Number(div[2]);
    const [, n, v, digit] = q.prompt.match(/^(\d+) ÷ 100 = ([\d.]+)\. What is the value of the (\d) in/);
    assert.equal(Number(n) / 100, Number(v), `${q.prompt}: the division it gives must be right`);
    const [ones, after] = v.split(".");
    const place = after.indexOf(digit) === 0 ? "tenths" : after.indexOf(digit) === 1 ? "hundredths" : ones.includes(digit) ? "ones" : null;
    return `${digit} ${place}`;
  },
  "y4-fr-rounding": (q) => {
    const x = Number(q.prompt.match(/^Round ([\d.]+) to/)[1]);
    const tenths = Math.round(x * 10) % 10;
    return Math.floor(x) + (tenths >= 5 ? 1 : 0);
  },
  "y4-fr-compare-decimals": (q) => biggestOrSmallest(q, (v) => v),
  "y4-fr-money-measure": moneyProblem,
  "y5-fr-compare": (q) => biggestOrSmallest(q, fracNum),
  "y5-fr-equivalent": missingInEquivalent,
  "y5-fr-mixed-improper": (q) => {
    const toMixed = q.prompt.match(/^Write (\d+)⁄(\d+) as a mixed number\.$/);
    if (toMixed) { const [n, d] = toMixed.slice(1).map(Number); return F(n % d, d, Math.floor(n / d)); }
    const [, w, n, d] = q.prompt.match(/^Write (\d+) (\d+)⁄(\d+) as an improper fraction\.$/).map(Number);
    return F(w * d + n, d);
  },
  "y5-fr-add-subtract": (q) => asF(anyFractionSum(q.prompt.match(/^What is (.+)\?$/)[1])),
  "y5-fr-multiply-whole": (q) => { const [, a, k] = q.prompt.match(/^What is (.+) × (\d+)\?$/); const [n, d] = readMixed(a); return F(n * Number(k), d); },
  "y5-fr-decimals-as-fractions": (q) => { const v = q.prompt.match(/^Write ([\d.]+) as a fraction\.$/)[1]; return F(Number(v.replace(".", "")), 10 ** v.split(".")[1].length); },
  "y5-fr-thousandths": (q) => {
    let m = q.prompt.match(/^Write (\d+)⁄1000 as a decimal\.$/);
    if (m) return Number(m[1]) / 1000;
    m = q.prompt.match(/^Count (up|down) in thousandths\. What comes after (.+)\?$/);
    if (m) { const t = m[2].split(", ").map((v) => Math.round(Number(v) * 1000)); return (t[2] + (t[2] - t[1])) / 1000; }
    const [, digit, v] = q.prompt.match(/^What is the value of the (\d) in ([\d.]+)\?$/);
    const place = ["tenths", "hundredths", "thousandths"][v.split(".")[1].indexOf(digit)];
    return `${digit} ${place}`;
  },
  "y5-fr-rounding": (q) => {
    const [, x, to] = q.prompt.match(/^Round ([\d.]+) to (.+)\.$/);
    const p = to === "1 decimal place" ? 10 : 1;
    return Math.floor(Math.round(Number(x) * 100) * p / 100 + 0.5) / p;
  },
  "y5-fr-order-decimals": (q) => q.options.map((o) => o.value).sort((a, b) => (/smallest first/.test(q.prompt) ? a - b : b - a)),
  "y5-fr-decimal-problems": (q) => textProblem(Y5_DECIMAL_PROBLEMS, q, (t, g) => {
    const [a, b] = [g.a, g.b].map((v) => Math.round(Number(v) * 1000));
    return (t.op === "+" ? a + b : a - b) / 1000;
  }),
  "y5-fr-percent": (q) => {
    if (q.picture?.kind === "hundred") return q.picture.shaded;
    let m = q.prompt.match(/^Write (\d+)% as a (fraction|decimal)\.$/);
    if (m) return m[2] === "fraction" ? F(Number(m[1]), 100) : Number(m[1]) / 100;
    m = q.prompt.match(/^Write ([\d.]+) as a percentage\.$/);
    return Math.round(Number(m[1]) * 100);
  },
  "y5-fr-percent-equivalents": (q) => {
    let m = q.prompt.match(/^Write (\d+)⁄(\d+) as a percentage\.$/);
    if (m) return (Number(m[1]) * 100) / Number(m[2]);
    m = q.prompt.match(/has read (\d+)% of a book/);
    if (m) return 100 - Number(m[1]);
    const [, a, p] = q.prompt.match(/^Which is bigger: (\d+⁄\d+) or (\d+)%\?$/);
    return fracNum(a) * 100 > Number(p) ? a : `${p}%`;
  },
  "y6-fr-simplify": (q) => {
    const [n, d] = readFrac(q.prompt.match(/^Simplify (\d+⁄\d+)\./)[1]);
    const g = gcdT(n, d);
    return F(n / g, d / g);
  },
  "y6-fr-common-denominator": (q) => {
    const [a, b] = [...q.prompt.matchAll(/(\d+)⁄(\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    let L = Math.max(a[1], b[1]);
    while (L % a[1] || L % b[1]) L++;
    const m = q.prompt.match(/with (\d+) as the denominator\. What is (\d+)⁄(\d+) in/);
    if (m) { assert.equal(Number(m[1]), L); return (Number(m[2]) * L) / Number(m[3]); }
    return L;
  },
  "y6-fr-compare": (q) => biggestOrSmallest(q, (v) => { const [n, d] = readMixed(v); return n / d; }),
  "y6-fr-add-subtract": (q) => asF(anyFractionSum(q.prompt.match(/^What is (.+)\?$/)[1])),
  "y6-fr-multiply": (q) => {
    const [x, y] = [...q.prompt.matchAll(/(\d+)⁄(\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
    const [n, d] = [x[0] * y[0], x[1] * y[1]];
    const g = gcdT(n, d);
    return F(n / g, d / g);
  },
  "y6-fr-divide": (q) => { const [, n, d, k] = q.prompt.match(/^What is (\d+)⁄(\d+) ÷ (\d+)\?$/).map(Number); return F(n, d * k); },
  "y6-fr-as-division": (q) => {
    const share = q.prompt.match(/^(\d+) pizzas are shared equally between (\d+) people/);
    if (share) return F(Number(share[1]), Number(share[2]));
    const [n, d] = readFrac(q.prompt.match(/^Write (\d+⁄\d+) as a decimal\.$/)[1]);
    return n / d;
  },
  "y6-fr-place-value": (q) => {
    const calc = q.prompt.match(/^What is ([\d.,]+) ([×÷]) ([\d,]+)\?$/);
    if (calc) {
      // Count in thousandths so no decimal arithmetic is needed.
      const t = Math.round(num(calc[1]) * 1000), p = num(calc[3]);
      return calc[2] === "×" ? (t * p) / 1000 : t / p / 1000;
    }
    const [, digit, v] = q.prompt.match(/^What is the (\d) in ([\d.]+) worth\?$/);
    const [whole, after] = v.split(".");
    const i = whole.indexOf(digit) >= 0 && !after.includes(digit) ? whole.length - 1 - whole.indexOf(digit) : -1 - after.indexOf(digit);
    return fmt(Math.round(Number(digit) * 10 ** i * 1000) / 1000);
  },
  "y6-fr-multiply-decimals": (q) => { const [, x, k] = q.prompt.match(/^What is ([\d.]+) × (\d+)\?$/); return (Math.round(Number(x) * 100) * Number(k)) / 100; },
  "y6-fr-division-decimals": (q) => {
    const plain = q.prompt.match(/^What is (\d+) ÷ (\d+)\?/);
    if (plain) return Number(plain[1]) / Number(plain[2]);
    return textProblem(Y6_DIVISION_PROBLEMS, q, (t, g) => Number(g.n) / Number(g.d));
  },
  "y6-fr-rounding": (q) => {
    const x = Math.round(Number(q.prompt.match(/([\d.]+)/)[1]) * 1000);
    const places = /nearest whole/.test(q.prompt) ? 0 : /2 decimal places/.test(q.prompt) ? 2 : 1;
    const unit = 10 ** (3 - places);
    return (Math.floor((x + unit / 2) / unit) * unit) / 1000;
  },
  "y3-me-measure": (q) => {
    const p = q.picture;
    if (p.kind === "ruler") return /millimetres/.test(q.prompt) ? Math.round(p.value * 10) : p.value;
    if (p.kind === "jug") return p.value;
    return (p.to * p.marker) / p.divisions;
  },
  "y3-me-add-subtract": (q) => {
    const which = q.prompt.match(/^Which (?:is \w+|holds more): (.+) or (.+)\?$/);
    if (which) { assert.notEqual(measureAmount(which[1]), measureAmount(which[2]), `${q.prompt}: not equal`); return measureAmount(which[1]) > measureAmount(which[2]) ? which[1] : which[2]; }
    return textProblem(MEASURE_PROBLEMS, q, (t, g) => (t.op === "+" ? num(g.a) + num(g.b) : num(g.a) - num(g.b)));
  },
  "y3-me-perimeter": (q) => {
    const known = q.picture.sides.filter((x) => x !== null);
    if (q.picture.sides.length === 4 && known.length === 1) return 4 * known[0];
    if (q.picture.sides.length === 4 && known.length === 2) return 2 * (known[0] + known[1]);
    return known.reduce((a, b) => a + b, 0);
  },
  "y3-me-money": (q) => {
    const prices = [...q.prompt.matchAll(/(£\d+(?:\.\d\d)?|\d+p)/g)].map((m) => PENCE(m[1]));
    return (/change/.test(q.prompt) ? prices[1] - prices[0] : prices[0] + prices[1]) / 100;
  },
  "y3-me-clock": (q) => {
    if (q.picture) return T(q.picture.h, q.picture.m);
    const said = q.prompt.match(/^Which clock shows (.+)\?$/);
    if (said) {
      const words = said[1];
      let h, m;
      const n = (w) => Number(w);
      let x;
      if ((x = words.match(/^(\d+) o'clock$/))) [h, m] = [n(x[1]), 0];
      else if ((x = words.match(/^quarter past (\d+)$/))) [h, m] = [n(x[1]), 15];
      else if ((x = words.match(/^half past (\d+)$/))) [h, m] = [n(x[1]), 30];
      else if ((x = words.match(/^quarter to (\d+)$/))) [h, m] = [n(x[1]) - 1 || 12, 45];
      else if ((x = words.match(/^(\d+) minutes? past (\d+)$/))) [h, m] = [n(x[2]), n(x[1])];
      else if ((x = words.match(/^(\d+) minutes? to (\d+)$/))) [h, m] = [n(x[2]) - 1 || 12, 60 - n(x[1])];
      return optionWhere(q, (pic) => pic.h % 12 === h % 12 && pic.m === m);
    }
    const [, t, ampm] = q.prompt.match(/^What is ([\d:]+) (am|pm) on a 24-hour clock\?$/);
    const { h, m } = readClock(t);
    return T(ampm === "pm" ? h + 12 : h, m);
  },
  "y3-me-nearest-minute": (q) => {
    if (q.picture) return T(q.picture.h, q.picture.m);
    const evening = /bed|dinner|bath|lunch/.test(q.prompt);
    return evening ? "pm" : "am";
  },
  "y3-me-units-of-time": (q) => {
    const two = q.prompt.match(/days are there in (\w+) and (\w+) together( in a leap year)?/);
    const DAYS = { January: 31, February: 28, March: 31, April: 30, May: 31, June: 30, July: 31, August: 31, September: 30, October: 31, November: 30, December: 31 };
    if (two) return [two[1], two[2]].reduce((sum, mo) => sum + DAYS[mo] + (mo === "February" && two[3] ? 1 : 0), 0);
    let m = q.prompt.match(/days are there in (\w+)( in a leap year)?/);
    if (/leap year\?$/.test(q.prompt) && /in a leap year/.test(q.prompt) && !m?.[1].match(/^[A-Z]/)) return 366;
    if (/isn't a leap year/.test(q.prompt)) return 365;
    if (m && /^[A-Z]/.test(m[1])) {
      const days = { January: 31, February: 28, March: 31, April: 30, May: 31, June: 30, July: 31, August: 31, September: 30, October: 31, November: 30, December: 31 }[m[1]];
      return m[1] === "February" && m[2] ? 29 : days;
    }
    m = q.prompt.match(/^How many (seconds|minutes|days) are there in (\d+) (minutes|hours|weeks)\?$/);
    return Number(m[2]) * { minutes: 60, hours: 60, weeks: 7 }[m[3]];
  },
  "y3-me-durations": (q) => {
    const which = q.prompt.match(/^Which takes longer: (.+) or (.+)\?$/);
    if (which) { assert.notEqual(measureAmount(which[1]), measureAmount(which[2]), `${q.prompt}: not equal`); return measureAmount(which[1]) > measureAmount(which[2]) ? which[1] : which[2]; }
    const [, a, b] = q.prompt.match(/starts at ([\d:]+) and finishes at ([\d:]+)\./);
    const [s, e] = [readClock(a), readClock(b)];
    return (e.h * 60 + e.m) - (s.h * 60 + s.m);
  },
  "y4-me-convert": (q) => {
    const [, n, from, to] = q.prompt.match(/^([\d,.]+) (\w+) = how many (\w+)\?$/);
    return Math.round((num(n) * IN_SMALL[from]) / IN_SMALL[to] * 1e6) / 1e6;
  },
  "y4-me-convert-problems": (q) => textProblem(CONVERT_PROBLEMS, q, (t, g) => (t.id === "walk" ? num(g.a) * t.k + num(g.b) : num(g.a) * t.k - num(g.b))),
  "y4-me-perimeter": (q) => {
    if (q.picture.kind === "grid-shape") return gridPerimeter(q.picture.cells);
    const known = q.picture.sides.filter((x) => x !== null);
    return known.length === 1 ? 4 * known[0] : 2 * (known[0] + known[1]);
  },
  "y4-me-area": (q) => q.picture.cells.length,
  "y4-me-money": (q) => {
    const est = q.prompt.match(/costing (£[\d.]+) and (£[\d.]+)\. Estimate/);
    if (est) return [est[1], est[2]].reduce((sum, p) => sum + Math.floor(PENCE(p) / 100 + 0.5), 0);
    const each = q.prompt.match(/(?:cost|at) (£[\d.]+|\d+p) each/);
    const n = Number(q.prompt.match(/(?:do|buys) (\d+) /)[1]);
    const total = PENCE(each[1]) * n;
    const paid = q.prompt.match(/pays with a (£\d+)/);
    return (paid ? PENCE(paid[1]) - total : total) / 100;
  },
  "y4-me-estimate-compare": (q) => {
    const which = q.prompt.match(/^Which (?:is \w+|holds more): (.+) or (.+)\?$/);
    if (which) { assert.notEqual(measureAmount(which[1]), measureAmount(which[2]), `${q.prompt}: not equal`); return measureAmount(which[1]) > measureAmount(which[2]) ? which[1] : which[2]; }
    // The best estimate: the option closest to a sensible size, checked against known sizes in the smallest unit.
    const SENSIBLE = { pencil: 150, door: 2000, apple: 150, sugar: 1000, mug: 300, bath: 150000, Brighton: 75000000, fingernail: 10, football: 100000, car: 1200000 };
    const key = Object.keys(SENSIBLE).find((k) => q.prompt.includes(k));
    return q.options.map((o) => o.value).sort((a, b) => Math.abs(Math.log(measureAmount(a) / SENSIBLE[key])) - Math.abs(Math.log(measureAmount(b) / SENSIBLE[key])))[0];
  },
  "y4-me-analogue-digital": (q) => {
    if (q.picture) return T(q.picture.h + (/afternoon|evening/.test(q.prompt) ? 12 : 0), q.picture.m);
    let m = q.prompt.match(/^Write ([\d:]+) as a 12-hour time\.$/);
    if (m) { const t = readClock(m[1]); return T(t.h - 12, t.m); }
    m = q.prompt.match(/^Write ([\d:]+) (am|pm) as a 24-hour time\.$/);
    const t = readClock(m[1]);
    return T(m[2] === "pm" ? t.h + 12 : t.h, t.m);
  },
  "y4-me-time-conversions": (q) => {
    const mixed = q.prompt.match(/^How many (\w+) are there in (\d+) (\w+) and (\d+) \w+\?$/);
    if (mixed) return (Number(mixed[2]) * IN_SMALL[mixed[3]]) / IN_SMALL[mixed[1]] + Number(mixed[4]);
    const [, want, n, have] = q.prompt.match(/^How many (\w+) are there in ([\d,]+) (\w+)\?$/);
    const SIZE = { ...IN_SMALL, days: 1, weeks: 7, months: 1, years: 12 };
    if (want === "months" || have === "years") return num(n) * 12;
    if (want === "years") return num(n) / 12;
    return (num(n) * SIZE[have]) / SIZE[want];
  },
  "y5-me-convert": (q) => {
    const [, n, from, to] = q.prompt.match(/^([\d,.]+) (\w+) = how many (\w+)\?$/);
    return Math.round((num(n) * IN_SMALL[from] / IN_SMALL[to]) * 1e6) / 1e6;
  },
  "y5-me-imperial": (q) => {
    const [, a, b, c] = q.prompt.match(/^Use 1 \w+ ≈ ([\d.]+) (\w+)\. About how many (\w+) is/) ?? [];
    const rule = IMPERIAL.find((r) => q.prompt.includes(r.rule));
    const [, given, unit] = q.prompt.match(/is ([\d,.]+) (\w+)\?$/);
    return unit === rule.big ? Math.round(num(given) * rule.k * 100) / 100 : Math.round((num(given) / rule.k) * 100) / 100;
  },
  "y5-me-perimeter": (q) => {
    const { W, H } = q.picture;
    const [top, right, across, down, bottom, left] = q.picture.labels;
    // The two missing sides follow from the others; the perimeter of any L shape is also 2 × (W + H).
    if (top !== null && bottom !== null && across !== null) assert.equal(bottom + across, top);
    if (left !== null && right !== null && down !== null) assert.equal(right + down, left);
    return 2 * (W + H);
  },
  "y5-me-area": (q) => {
    const which = q.prompt.match(/^Which rectangle has the bigger area: (\d+) \w+ by (\d+) \w+ or (\d+) \w+ by (\d+) \w+\?$/);
    if (which) { const [a, b, c, d] = which.slice(1).map(Number); return a * b > c * d ? q.prompt.match(/area: (.+) or/)[1] : q.prompt.match(/ or (.+)\?$/)[1]; }
    const known = q.picture.sides.filter((x) => x !== null);
    return known.length === 1 ? known[0] ** 2 : known[0] * known[1];
  },
  "y5-me-irregular-area": (q) => q.picture.cells.length + q.picture.halves.length / 2,
  "y5-me-volume": (q) => {
    if (q.picture?.kind === "cubes") return q.picture.l * q.picture.w * q.picture.h;
    const SENSIBLE = { teaspoon: 5, "can of drink": 330, bucket: 10000, "kitchen sink": 20000, bath: 150000, mug: 300 };
    const key = Object.keys(SENSIBLE).find((k) => q.prompt.includes(k));
    return q.options.map((o) => o.value).find((v) => measureAmount(v) === SENSIBLE[key]);
  },
  "y5-me-time-problems": (q) => {
    const tt = q.picture?.kind === "timetable" ? q.picture : null;
    const mins = (t) => { const [h, m] = t.split(":").map(Number); return h * 60 + m; };
    let m = q.prompt.match(/the ([\d:]+) bus take to get from (.+) to (.+)\?$/);
    if (m) { const col = tt.times.find((c) => c[0] === mins(m[1])); return col[tt.stops.indexOf(m[3])] - col[tt.stops.indexOf(m[2])]; }
    m = q.prompt.match(/at the Station by ([\d:]+)\./);
    if (m) { const ok = tt.times.filter((c) => c[c.length - 1] <= mins(m[1])); const c = ok[ok.length - 1]; return T(Math.floor(c[0] / 60), c[0] % 60); }
    m = q.prompt.match(/in (\d+) minutes (\d+) seconds\. A friend takes (\d+) seconds/);
    if (m) return Math.abs(Number(m[1]) * 60 + Number(m[2]) - Number(m[3]));
    return Number(q.prompt.match(/lasts (\d+) minutes/)[1]) % 60;
  },
  "y5-me-problems": (q) => textProblem(MEASURE_PROBLEMS_Y5, q, (t, g) => {
    const c = (k) => Math.round(num(g[k]) * 100);
    if (t.id === "plank" || t.id === "share") return c("a") / Number(g.n) / 100;
    if (t.id === "bottles") return (c("a") * Number(g.n)) / 100;
    if (t.id === "parcels") return (c("a") + c("b") + c("c")) / 100;
    return (c("a") - c("b")) / 100;
  }),
  "y5-me-scaling": (q) => {
    const [, people, amount, want] = q.prompt.match(/for (\d+) people uses ([\d,]+) \w+ of \w+\. How much \w+ is needed for (\d+) people/).map((x, i) => (i ? num(x) : x));
    assert.ok(RECIPES.some((r) => q.prompt.includes(r.food)));
    return (amount * want) / people;
  },
  "y6-me-convert": (q) => {
    const unit = q.prompt.match(/^([\d,.]+) (\w+) = how many (\w+)\?/);
    return Math.round((num(unit[1]) * IN_SMALL[unit[2]] / IN_SMALL[unit[3]]) * 1e6) / 1e6;
  },
  "y6-me-problems": (q) => textProblem(MULTI_STEP_Y6, q, (t, g) => {
    if (t.id === "jug") return num(g.a) * 1000 - Number(g.n) * num(g.b);
    if (t.id === "school") return Math.round(num(g.a) * 10 * 2 * Number(g.n)) / 10;
    if (t.id === "ribbon") return num(g.a) * 100 - Number(g.n) * num(g.b);
    return Math.floor((num(g.a) * 1000) / num(g.b));
  }),
  "y6-me-miles-km": (q) => {
    const [, n, unit] = q.prompt.match(/is (\d+) (miles|km)\?$/);
    return unit === "miles" ? (Number(n) / 5) * 8 : (Number(n) / 8) * 5;
  },
  "y6-me-same-area": (q) => {
    const [, a, b, c, d] = q.prompt.match(/: (\d+) cm by (\d+) cm or (\d+) cm by (\d+) cm\?$/).map(Number);
    const first = `${a} cm by ${b} cm`, second = `${c} cm by ${d} cm`;
    if (/bigger area/.test(q.prompt)) return a * b > c * d ? first : second;
    const big = /bigger perimeter/.test(q.prompt);
    return (a + b > c + d) === big ? first : second;
  },
  "y6-me-formulae": (q) => {
    const p = q.picture;
    const want = p.kind === "cuboid" ? p.l * p.w * p.h : p.kind === "polygon" ? p.sides[0] * p.sides[1] : p.kind === "triangle" ? (p.base * p.height) / 2 : p.base * p.height;
    // The right calculation gives the right value; a wrong one that happens to give the same number would be a bad question.
    return onlyOption(q, (v) => evaluate(v) === want);
  },
  "y6-me-area": (q) => (q.picture.kind === "triangle" ? (q.picture.base * q.picture.height) / 2 : q.picture.base * q.picture.height),
  "y6-me-volume": (q) => {
    if (q.picture) return q.picture.l * q.picture.w * q.picture.h;
    const [, v, l, w] = q.prompt.match(/volume of (\d+) \w+³\. Its length is (\d+) \w+ and its width is (\d+)/).map(Number);
    return v / (l * w);
  },
  "y3-ge-2d-shapes": (q) => {
    if (q.picture) return SIDE_NAMES[SHAPES[q.picture.name].length];
    let m = q.prompt.match(/^How many (sides|vertices) .*does an? (\w+) have\?$/);
    if (m) return Number(Object.entries(SIDE_NAMES).find(([, v]) => v === m[2])[0]);
    m = q.prompt.match(/with (\d+) straight sides/);
    return SIDE_NAMES[m[1]];
  },
  "y3-ge-3d-shapes": (q) => {
    const m = q.prompt.match(/^How many (faces|edges|vertices)/);
    if (m) return SOLID_COUNTS[q.picture.name][["faces", "edges", "vertices"].indexOf(m[1])];
    return q.picture.name;
  },
  "y3-ge-angles-in-shapes": (q) => squareCorners(SHAPES[q.picture.name]),
  "y3-ge-turns": (q) => {
    const m = q.prompt.match(/^You face (\w+) and turn (clockwise|anticlockwise) through (\d) right angles?\./);
    if (m) { const order = ["north", "east", "south", "west"]; const step = m[2] === "clockwise" ? 1 : 3; return order[(order.indexOf(m[1]) + step * Number(m[3])) % 4]; }
    return { "a quarter turn": 1, "a half turn": 2, "a three-quarter turn": 3, "a full turn": 4 }[q.prompt.match(/make (.+)\?$/)[1]];
  },
  "y3-ge-right-angles": (q) => {
    if (q.picture) { const d = q.picture.deg; return d < 90 ? "Less than a right angle" : d === 90 ? "A right angle" : "Greater than a right angle"; }
    return optionWhere(q, (pic) => pic.deg === 90);
  },
  "y3-ge-lines": (q) => ({ horizontal: "Horizontal", vertical: "Vertical", slanted: "Neither", parallel: "Parallel", perpendicular: "Perpendicular", neither: "Neither" })[q.picture.show],
  "y4-ge-triangles": (q) => ({ 3: "Equilateral", 2: "Isosceles", 1: "Scalene" })[equalSides(SHAPES[q.picture.name])],
  "y4-ge-quadrilaterals": (q) => {
    if (q.picture) return q.picture.name;
    if (/regular polygon/.test(q.prompt)) return optionWhere(q, (pic) => {
      const pts = SHAPES[pic.name];
      const cosines = pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length]; const u = [a[0] - p[0], a[1] - p[1]], v = [b[0] - p[0], b[1] - p[1]]; return (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v)); });
      return equalSides(pts) === pts.length && cosines.every((c) => Math.abs(c - cosines[0]) < 1e-9);
    });
    const facts = { "4 equal sides and 4 right angles": "square", "2 pairs of equal sides and 4 right angles": "rectangle", "4 equal sides but no right angles": "rhombus",
      "2 pairs of parallel sides but no right angles": "parallelogram", "just 1 pair of parallel sides": "trapezium", "2 pairs of equal sides next to each other": "kite" };
    return facts[q.prompt.match(/with (.+)\. What am I\?$/)[1]];
  },
  "y4-ge-angles": (q) => {
    if (q.picture) { const d = q.picture.deg; return d < 90 ? "Acute" : d === 90 ? "Right angle" : "Obtuse"; }
    const degs = q.options.map((o) => o.pic.deg);
    const target = /biggest/.test(q.prompt) ? Math.max(...degs) : Math.min(...degs);
    return optionWhere(q, (pic) => pic.deg === target);
  },
  "y4-ge-symmetry": (q) => {
    if (q.picture) return mirrorLines(SHAPES[q.picture.name]);
    return optionWhere(q, (pic) => {
      // Reflect the turned shape in the drawn line, both turned the same way.
      const a = (pic.rotate * Math.PI) / 180;
      const pts = SHAPES[pic.name].map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)]);
      const cx = pts.reduce((t, p) => t + p[0], 0) / pts.length, cy = pts.reduce((t, p) => t + p[1], 0) / pts.length;
      const b = (pic.line * Math.PI) / 180, c = Math.cos(2 * b), s2 = Math.sin(2 * b);
      return pts.every(([x, y]) => { const dx = x - cx, dy = y - cy; const rx = cx + dx * c + dy * s2, ry = cy + dx * s2 - dy * c; return pts.some(([qx, qy]) => Math.hypot(qx - rx, qy - ry) < 1e-6); });
    });
  },
  "y4-ge-complete-symmetry": (q) => {
    const { cols, rows, cells, mirror } = q.picture;
    const want = new Set([...cells, ...cells.map(([c, r]) => (mirror === "v" ? [cols - 1 - c, r] : [c, rows - 1 - r]))].map((p) => p.join(",")));
    return optionWhere(q, (pic) => pic.cells.length === want.size && pic.cells.every((p) => want.has(p.join(","))));
  },
  "y4-ge-coordinates": (q) => {
    const pts = q.picture.points;
    const which = q.prompt.match(/^What are the coordinates of point (\w)\?$/);
    if (which) { const p = pts.find((x) => x.label === which[1]); return { x: p.x, y: p.y }; }
    const [, x, y] = q.prompt.match(/at \((\d+), (\d+)\)\?$/).map(Number);
    return pts.find((p) => p.x === x && p.y === y).label;
  },
  "y4-ge-translation": (q) => {
    const m = q.prompt.match(/^Point A is at \((\d+), (\d+)\)\. It moves (.+)\. What are its new coordinates\?$/);
    if (m) {
      let [x, y] = [Number(m[1]), Number(m[2])];
      for (const [, n, d] of m[3].matchAll(/(\d+) (right|left|up|down)/g)) ({ right: () => (x += Number(n)), left: () => (x -= Number(n)), up: () => (y += Number(n)), down: () => (y -= Number(n)) })[d]();
      return { x, y };
    }
    const [a, b] = q.picture.points;
    const dir = q.prompt.match(/squares (\w+) does/)[1];
    return dir === "right" || dir === "left" ? Math.abs(b.x - a.x) : Math.abs(b.y - a.y);
  },
  "y4-ge-plot": (q) => {
    const pts = q.picture.points;
    const lonely = (vals) => vals.find((v) => vals.filter((w) => w === v).length === 1);
    return { x: lonely(pts.map((p) => p.x)), y: lonely(pts.map((p) => p.y)) };
  },
  "y5-ge-3d-from-2d": (q) => {
    if (q.picture) return q.picture.name;
    const faces = { "6 square faces": "cube", "6 rectangular faces": "cuboid", "1 square face and 4 triangular faces": "square-based pyramid", "2 triangular faces and 3 rectangular faces": "triangular prism",
      "4 triangular faces": "triangular-based pyramid", "2 circular faces and 1 curved surface": "cylinder", "1 circular face and 1 curved surface": "cone", "1 curved surface and no flat faces": "sphere" };
    return faces[q.prompt.match(/has (.+)\?$/)[1]];
  },
  "y5-ge-angle-types": (q) => {
    if (q.picture) return `${q.picture.deg}°`;
    const d = Number(q.prompt.match(/is (\d+)°\?$/)[1]);
    return d < 90 ? "Acute" : d === 90 ? "Right angle" : d < 180 ? "Obtuse" : "Reflex";
  },
  "y5-ge-protractor": (q) => q.picture.deg,
  "y5-ge-line-point": (q) => {
    const m = q.prompt.match(/degrees are there in (.+)\?$/);
    if (m) return { "a quarter turn": 90, "a half turn": 180, "a three-quarter turn": 270, "a whole turn": 360 }[m[1]];
    const known = q.picture.labels.filter((l) => l !== "?").map((l) => Number(l.replace("°", "")));
    return (q.picture.type === "line" ? 180 : 360) - known.reduce((a, b) => a + b, 0);
  },
  "y5-ge-rectangles": (q) => {
    let m = q.prompt.match(/angle of (\d+)° with one side/);
    if (m) return 90 - Number(m[1]);
    m = q.prompt.match(/perimeter of (\d+) cm\. One side is (\d+) cm/);
    if (m) return (Number(m[1]) - 2 * Number(m[2])) / 2;
    return q.picture.sides[0];
  },
  "y5-ge-regular": (q) => {
    const m = q.prompt.match(/^A regular (\w+) has sides of (\d+) cm/);
    if (m) return { triangle: 3, quadrilateral: 4, pentagon: 5, hexagon: 6, octagon: 8 }[m[1]] * Number(m[2]);
    const sidesEqual = /(\d+) equal sides/.test(q.prompt) && !/two of its sides are longer/.test(q.prompt);
    const anglesEqual = /equal angles|angles of 60°/.test(q.prompt) && !/not all equal/.test(q.prompt);
    return sidesEqual && anglesEqual ? "Yes: its sides and angles are all equal" : sidesEqual ? "No: its angles aren't all equal" : "No: its sides aren't all equal";
  },
  "y5-ge-reflect-translate": (q) => {
    if (/What changes\?$/.test(q.prompt)) return "Its position";
    const corner = q.picture.points.find((p) => p.label === q.prompt.match(/corner (\w) end up/)[1]);
    const t = q.prompt.match(/translated (\d+) right and (\d+) (up|down)/);
    if (t) return { x: corner.x + Number(t[1]), y: corner.y + (t[3] === "up" ? 1 : -1) * Number(t[2]) };
    const mirror = q.picture.mirror;
    return mirror.x !== undefined ? { x: 2 * mirror.x - corner.x, y: corner.y } : { x: corner.x, y: 2 * mirror.y - corner.y };
  },
  "y6-ge-draw": (q) => { const d = Number(q.prompt.match(/angle of (\d+)°/)[1]); return optionWhere(q, (pic) => pic.deg === d); },
  "y6-ge-nets": (q) => {
    if (q.picture) return NET_FACES[q.picture.solid];
    for (const o of q.options) assert.ok(Object.values({ ...CUBE_NETS, ...NOT_CUBE_NETS }).some((n) => JSON.stringify(n) === JSON.stringify(o.pic.cells)));
    return optionWhere(q, (pic) => foldsToCube(pic.cells));
  },
  "y6-ge-missing-angles": (q) => {
    const reg = q.prompt.match(/each angle inside an? (.+)\?$/);
    if (reg) { const n = { "equilateral triangle": 3, square: 4, "regular pentagon": 5, "regular hexagon": 6, "regular octagon": 8 }[reg[1]]; return ((n - 2) * 180) / n; }
    const top = q.prompt.match(/angle at the top is (\d+)°/);
    if (top) return (180 - Number(top[1])) / 2;
    const known = q.picture.labels.filter((l) => l && l !== "?").map((l) => Number(l.replace("°", "")));
    return (q.picture.pts.length === 3 ? 180 : 360) - known.reduce((a, b) => a + b, 0);
  },
  "y6-ge-classify": (q) => {
    const m = q.prompt.match(/pairs of parallel sides does an? (\w+) have/);
    if (m) return { parallelogram: 2, rectangle: 2, square: 2, rhombus: 2, trapezium: 1, kite: 0 }[m[1]];
    const clues = { "exactly one pair of parallel sides": "trapezium", "4 equal sides and 4 right angles": "square", "4 equal sides, opposite angles equal, but no right angles": "rhombus",
      "2 pairs of parallel sides, opposite sides equal, and no right angles": "parallelogram", "2 pairs of equal sides next to each other": "kite", "4 right angles, but my sides are not all equal": "rectangle",
      "one right angle and two equal sides": "right-angled isosceles triangle", "All my sides are different lengths": "scalene triangle", "All my angles are 60°": "equilateral triangle", "two equal angles and two equal sides, and no right angle": "isosceles triangle" };
    return Object.entries(clues).find(([c]) => q.prompt.includes(c))[1];
  },
  "y6-ge-circles": (q) => {
    if (/called\?$/.test(q.prompt)) return { radius: "Radius", diameter: "Diameter", circumference: "Circumference" }[q.picture.show];
    const r = q.prompt.match(/radius of ([\d.]+) cm/), d = q.prompt.match(/diameter of ([\d.]+) cm/);
    return r ? Number(r[1]) * 2 : Number(d[1]) / 2;
  },
  "y6-ge-vertically-opposite": (q) => {
    const { angles, labels } = q.picture;
    const known = labels.findIndex((l) => l && l !== "?"), asked = labels.indexOf("?");
    const value = Number(labels[known].replace("°", ""));
    return (asked - known) % 2 === 0 ? value : 180 - value;
  },
  "y6-ge-four-quadrants": (q) => {
    const pts = q.picture.points;
    const which = q.prompt.match(/^What are the coordinates of point (\w)\?$/);
    if (which) { const p = pts.find((x) => x.label === which[1]); return { x: p.x, y: p.y }; }
    const [, x, y] = q.prompt.match(/at \((−?\d+), (−?\d+)\)\?$/).map((v) => Number(String(v).replace("−", "-")));
    return pts.find((p) => p.x === x && p.y === y).label;
  },
  "y6-ge-reflect-axes": (q) => {
    const n = (v) => Number(v.replace("−", "-"));
    const [, px, py] = q.prompt.match(/at \((−?\d+), (−?\d+)\)/);
    let [x, y] = [n(px), n(py)];
    if (/x-axis/.test(q.prompt)) return { x, y: -y };
    if (/y-axis/.test(q.prompt)) return { x: -x, y };
    for (const [, k, d] of q.prompt.matchAll(/(\d+) (right|left|up|down)/g)) ({ right: () => (x += Number(k)), left: () => (x -= Number(k)), up: () => (y += Number(k)), down: () => (y -= Number(k)) })[d]();
    return { x, y };
  },
  "y3-st-pictograms": (q) => shownData(q.picture)[itemIn(q)],
  "y3-st-bar-charts": (q) => shownData(q.picture)[itemIn(q)],
  "y3-st-present": (q) => {
    const table = Object.fromEntries(q.picture.table.rows.map((r) => [r[0], r[1]]));
    const wrong = q.picture.labels.filter((l, i) => q.picture.values[i] !== table[l]);
    assert.equal(wrong.length, 1, `${q.prompt}: exactly one bar should be wrong`);
    return wrong[0];
  },
  "y3-st-questions": (q) => statQuestion(q),
  "y4-st-problems": (q) => statQuestion(q),
  "y4-st-time-graphs": (q) => timeGraphAnswer(q),
  "y5-st-line-graphs": (q) => timeGraphAnswer(q),
  "y4-st-graph-choice": (q) => {
    if (/Which of these is continuous data/.test(q.prompt)) return optionWhere(q, (v) => CONTINUOUS_TEST.some((c) => v.includes(c)));
    return "A time graph (line graph)";
  },
  "y5-st-tables": (q) => {
    const rows = q.picture.rows;
    const gap = rows.find((r) => r.includes("?"));
    if (gap) { const nums = gap.slice(1, -1).filter((v) => v !== "?"); return gap[gap.length - 1] - nums.reduce((a, b) => a + b, 0); }
    const vals = rows.map((r) => r[1]).sort((a, b) => b - a);
    return vals[0] - vals[1];
  },
  "y6-st-pie-charts": (q) => {
    const data = shownData(q.picture);
    const sum = Object.values(data).reduce((a, b) => a + b, 0);
    const item = Object.keys(data).find((l) => q.prompt.endsWith(`chose ${l}?`));
    const part = data[item];
    if (q.input === "fraction") return { w: 0, n: part, d: sum };
    if (q.percent) return (100 * part) / sum;
    const total = Number(q.prompt.match(/^(\d+) /)[1]);
    return (total * part) / sum;
  },
  "y6-st-line-graphs": (q) => {
    const { labels, values } = q.picture;
    const num = (t) => Number(String(t).replace(/[£€,]/g, ""));
    const m = q.prompt.match(/How much is (.+?) in /)[1];
    const amount = num(m.split(" ")[0]);
    const xi = labels.findIndex((l) => num(l) === amount);
    const yi = values.findIndex((v) => v === amount);
    // Which axis did the amount come from? Its unit says.
    // Which axis did the amount come from? The unit it's turned into says: the bottom axis's unit means read down.
    const bottomUnit = { "kilometres to miles": "km", "pounds to euros": "pounds", "litres to pints": "litres", "kilograms to pounds": "kg", "centimetres to inches": "cm" }[q.picture.heading.replace("Converting ", "")];
    return q.prompt.endsWith(`in ${bottomUnit}?`) ? num(labels[yi]) : values[xi];
  },
  "y6-st-mean": (q) => {
    const all = q.prompt.match(/scored ([\d, ]+) in (\d+) games/);
    if (all) { const v = all[1].split(", ").map(Number); assert.equal(v.length, Number(all[2])); return v.reduce((a, b) => a + b, 0) / v.length; }
    const [, n, m, rest] = q.prompt.match(/mean of (\d+) numbers is (\d+)\. \d+ of the numbers are ([\d, ]+)\./);
    return Number(n) * Number(m) - rest.split(", ").map(Number).reduce((a, b) => a + b, 0);
  },
  "y6-fr-fdp": (q) => {
    if (q.input === "order") {
      const value = (label) => (label.endsWith("%") ? Number(label.slice(0, -1)) / 100 : label.includes("⁄") ? fracNum(label) : Number(label));
      for (const o of q.options) assert.ok(Math.abs(value(o.label) - o.value) < 1e-12, `${q.prompt}: ${o.label} is worth ${o.value}`);
      return q.options.map((o) => o.value).sort((a, b) => a - b);
    }
    const [n, d] = readFrac(q.prompt.match(/(\d+⁄\d+)/)[1]);
    const pct = Math.round((n / d) * 100000) / 1000;
    return q.input === "choice" ? `${fmt(pct)}%` : pct;
  },

  // Ratio and algebra
  "y6-ra-scaling": (q) => {
    const [, from, have, to] = q.prompt.match(/for (\d+) people uses ([\d,]+) .*?for (\d+) people/).map((x, i) => (i ? num(x) : x));
    return (have * to) / from;
  },
  "y6-ra-for-every": (q) => {
    const [, a, b] = q.prompt.match(/^For every (\d+) .+? there (?:is|are) (\d+) /).map(Number);
    const firstGroup = q.prompt.replace(/^For every \d+ /, "");
    const asked = q.prompt.match(/How many (.+?) are there\?$/)[1];
    const isFirst = firstGroup.startsWith(asked.replace(/(ren|s)$/, ""));
    const known = q.prompt.match(/There are (\d+) (?!altogether)/);
    if (known) return (num(known[1]) / b) * a;
    const total = num(q.prompt.match(/There are (\d+) altogether/)[1]);
    return (total / (a + b)) * (isFirst ? a : b);
  },
  "y6-ra-percent-of": (q) => {
    const toSmall = { kg: 1000, m: 100, litres: 1000, km: 1000 };
    const m = q.prompt.match(/What is (\d+)% of ([\d,]+) (kg|m|litres|km)\?/);
    if (m) return (Number(m[1]) / 100) * num(m[2]) * toSmall[m[3]];
    const plain = q.prompt.match(/What is (\d+)% of ([\d,]+)\?/);
    if (plain) return (Number(plain[1]) * num(plain[2])) / 100;
    const [, price, off] = q.prompt.match(/costs £([\d,]+)\. There's (\d+)% off/);
    return (num(price) * Number(off)) / 100;
  },
  "y6-ra-percent-compare": (q) => {
    const one = q.prompt.match(/scored (\d+) out of (\d+) in .+\. What percentage is that\?$/);
    if (one) return (100 * Number(one[1])) / Number(one[2]);
    const [, n1, s1, o1, n2, s2, o2] = q.prompt.match(/, (\w+) scored (\d+) out of (\d+) and (\w+) scored (\d+) out of (\d+)\./);
    const r1 = s1 / o1, r2 = s2 / o2;
    return Math.abs(r1 - r2) < 1e-9 ? "They did equally well" : r1 > r2 ? n1 : n2;
  },
  "y6-ra-similar": (q) => {
    const { a, b } = q.picture;
    const pairs = [[a.top, b.top], [a.side, b.side]];
    const full = pairs.find(([x, y]) => x !== null && y !== null);
    const sf = full[1] / full[0];
    if (/scale factor\?$/.test(q.prompt)) return sf;
    const gap = pairs.find(([x, y]) => x === null || y === null);
    return gap[0] === null ? gap[1] / sf : gap[0] * sf;
  },
  "y6-ra-sharing": (q) => {
    const multi = { twice: 2, half: 2, "a third": 3, "a quarter": 4 };
    const m = q.prompt.match(/^(\w+) has (twice|\d+ times|half|a third|a quarter) as many .+? as (\w+)\. They have (\d+) .+ altogether\. How many .+ does (\w+) have\?$/);
    const k = multi[m[2]] ?? Number(m[2].split(" ")[0]);
    const bigger = /twice|times/.test(m[2]) ? m[1] : m[3];
    const part = Number(m[4]) / (k + 1);
    return m[5] === bigger ? part * k : part;
  },
  "y6-al-formulae": (q) => {
    // Evaluate the formula by putting the given values in place of its letter, as a calculator would.
    const rhs = q.prompt.match(/(?:cost|P|T|y|c) = (.+?)(?:,| where|\. |\.$)/)[1];
    const values = {};
    const tickets = q.prompt.match(/cost of (\d+) tickets/); if (tickets) values.n = +tickets[1];
    const lw = q.prompt.match(/l = (\d+) cm and w = (\d+) cm/); if (lw) { values.l = +lw[1]; values.w = +lw[2]; }
    const kg = q.prompt.match(/a (\d+) kg chicken/); if (kg) values.k = +kg[1];
    const x = q.prompt.match(/when x = (\d+)/); if (x) values.x = +x[1];
    const tables = q.prompt.match(/round (\d+) tables/); if (tables) values.n = +tables[1];
    const expr = rhs.replace(/×/g, "*").replace(/−/g, "-").replace(/(\d)([a-z])/g, "$1*$2").replace(/[a-z]/g, (v) => `(${values[v]})`);
    return Function(`return ${expr}`)();
  },
  "y6-al-sequence-term": (q) => {
    const n = Number(q.prompt.match(/the (\d+)(?:st|nd|rd|th) term\?$/)[1]);
    const rule = q.prompt.match(/starts at (\d+) and goes up by (\d+)/);
    const terms = rule ? [+rule[1], +rule[1] + +rule[2]] : q.prompt.match(/sequence: ([\d, ]+), …/)[1].split(", ").map(Number);
    const list = [terms[0]];
    while (list.length < n) list.push(list[list.length - 1] + (terms[1] - terms[0]));
    return list[n - 1];
  },
  "y6-al-sequence-rule": (q) => {
    const terms = q.prompt.match(/(-?\d+), (-?\d+), (-?\d+), (-?\d+), …/).slice(1).map(Number);
    const makes = (rule) => {
      const add = rule.match(/^Start at (\d+) and add (\d+) each time$/);
      if (add) return terms.every((t, i) => t === +add[1] + i * +add[2]);
      const dbl = rule.match(/^Start at (\d+) and double each time$/);
      if (dbl) return terms.every((t, i) => t === +dbl[1] * 2 ** i);
      const nth = rule.match(/^(\d*)n(?: ([+−]) (\d+))?$/);
      const k = nth[1] === "" ? 1 : +nth[1], c = nth[2] ? (nth[2] === "+" ? +nth[3] : -nth[3]) : 0;
      return terms.every((t, i) => t === k * (i + 1) + c);
    };
    return optionWhere(q, (v) => makes(v));
  },
  "y6-al-missing": (q) => {
    const prompt = q.prompt.replace(/\u00a0/g, " ");
    if (q.input === "choice") {
      const letter = prompt.match(/if (\w) is the/)[1];
      let start;
      const given = prompt.match(/was given (\d+) more and now has (\d+)\./);
      const gave = prompt.match(/gave (\d+) away\. \w+ has (\d+) left\./);
      const packs = prompt.match(/^(\d+) packs of cards have (\d+) cards altogether/);
      if (given) start = given[2] - given[1];
      else if (gave) start = +gave[2] + +gave[1];
      else start = packs[2] / packs[1];
      const holds = (eq) => {
        const [l, r] = eq.split(" = ");
        return Function(`return ${l.replace(/×/g, "*").replace(/−/g, "-").replace(/÷/g, "/").replace(new RegExp(letter, "g"), `(${start})`)}`)() === Number(r);
      };
      return optionWhere(q, holds);
    }
    const eq = prompt.match(/^(\d+)\w ([+−]) (\d+) = (\d+)\./);
    const think = prompt.match(/multiply it by (\d+), then (add|take away) (\d+)\. The answer is (\d+)\./);
    const [m, plus, c, total] = eq ? [+eq[1], eq[2] === "+", +eq[3], +eq[4]] : [+think[1], think[2] === "add", +think[3], +think[4]];
    for (let v = 0; v <= 100; v++) if (m * v + (plus ? c : -c) === total) return v;
    return null;
  },
  "y6-al-two-unknowns": (q) => {
    const prompt = q.prompt.replace(/\u00a0/g, " ");
    const [A, B] = q.names;
    const fits = prompt.match(/fits: (\d*)\w \+ (\d*)\w = (\d+)\.$/);
    if (fits) {
      const [ca, cb, total] = [fits[1] === "" ? 1 : +fits[1], fits[2] === "" ? 1 : +fits[2], +fits[3]];
      assert.equal(ca * q.answer.x + cb * q.answer.y, total, `${prompt}: the example pair doesn't fit`);
      for (const m of q.mistakes) assert.notEqual(ca * m.answer.x + cb * m.answer.y, total, `${prompt}: a slip fits the equation`);
      return q.answer;
    }
    const sd = prompt.match(/= (\d+) and \w − \w = (\d+)\./);
    if (sd) return { x: (+sd[1] + +sd[2]) / 2, y: (+sd[1] - +sd[2]) / 2 };
    const t = prompt.match(/= (\d+), and \w is (twice|\d+ times) /);
    const k = t[2] === "twice" ? 2 : Number(t[2].split(" ")[0]);
    assert.ok(A && B);
    return { x: (+t[1] / (k + 1)) * k, y: +t[1] / (k + 1) };
  },
  "y6-al-combinations": (q) => {
    const pairs = q.prompt.replace(/\u00a0/g, " ").match(/a \+ b = (\d+)/);
    if (pairs) { let count = 0; for (let a = 1; a < +pairs[1]; a++) count++; return count; }
    const [, m, n] = q.prompt.match(/has (\d+) .+ and (\d+) /).map(Number);
    return m * n;
  },
  // Problem solving
  "y3-ps-multi-step": (q) => multiStepAnswer(q),
  "y4-ps-multi-step": (q) => multiStepAnswer(q),
  "y5-ps-multi-step": (q) => multiStepAnswer(q),
  "y6-ps-multi-step": (q) => multiStepAnswer(q),
  "y3-ps-missing-digits": (q) => {
    // Try every pair of digits and keep the one that makes the sum true. There must be exactly one.
    const [, x, op, y, r] = q.prompt.replace(/ /g, " ").match(/^(\S+) ([+−]) (\S+) = (\d+)\./);
    const fits = [];
    for (let t = 0; t <= 9; t++) for (let s = 1; s <= 9; s++) {
      const X = Number(x.replace("▲", t)), Y = Number(y.replace("■", s));
      if ((op === "+" ? X + Y : X - Y) === Number(r)) fits.push({ x: t, y: s });
    }
    assert.equal(fits.length, 1, `${q.prompt}: the puzzle must have exactly one answer`);
    return fits[0];
  },
  "y5-ps-missing-digits": (q) => {
    const [, l, r, p] = q.prompt.replace(/ /g, " ").match(/^(\S+) × (\S+) = ([\d,]+)\./);
    const fits = [];
    for (let g = 0; g <= 9; g++) {
      const [a, b] = [l, r].map((v) => v.replace("■", g));
      if ([a, b].some((v) => v.length > 1 && v.startsWith("0"))) continue;
      if (Number(a) * Number(b) === num(p)) fits.push(g);
    }
    assert.equal(fits.length, 1, `${q.prompt}: the puzzle must have exactly one answer`);
    return fits[0];
  },
  "y4-ps-work-backwards": (q) => thinkAnswer(q),
  "y6-ps-work-backwards": (q) => {
    const spent = q.prompt.match(/spends (half|a third|a quarter) of their money on .+?, then £(\d+) on lunch, and has £(\d+) left\./);
    if (!spent) return thinkAnswer(q);
    const part = { half: 2, "a third": 3, "a quarter": 4 }[spent[1]];
    // Try every starting amount and follow the story forwards.
    for (let m = 1; m <= 500; m++) if (m - m / part - +spent[2] === +spent[3]) return m;
    return null;
  },
  "y3-ps-reasoning": (q) => reasoningAnswer(q),
  "y4-ps-reasoning": (q) => reasoningAnswer(q),
  "y5-ps-reasoning": (q) => reasoningAnswer(q),
  "y6-ps-reasoning": (q) => reasoningAnswer(q),
};

test("every skill has a second way of checking its answers", () => {
  for (const s of SKILLS) assert.ok(SECOND_WAY[s.id], `add a second-way check for ${s.id} in tests/skills.test.js`);
});

test("every skill is tagged with a real year and strand, with a curriculum statement", () => {
  assert.equal(new Set(SKILLS.map((s) => s.id)).size, SKILLS.length, "skill ids are unique");
  for (const s of SKILLS) {
    assert.ok(YEARS.includes(s.year), s.id);
    const strand = STRANDS.find((x) => x.id === s.strand);
    assert.ok(strand, `${s.id}: unknown strand ${s.strand}`);
    assert.ok(strand.years.includes(s.year), `${s.id}: ${s.strand} isn't taught in Year ${s.year}`);
    assert.ok(s.id.startsWith(`y${s.year}-`), `${s.id}: id should start with its year`);
    assert.ok(s.title && s.statement.endsWith("."), `${s.id}: needs a title and a full statement`);
  }
});

for (const s of SKILLS) {
  test(`${s.id}: ${SEEDS} questions, every answer right and every explanation in place`, () => {
    const prompts = new Set();
    for (let seed = 0; seed < SEEDS; seed++) {
      const q = makeQuestion(s, seed);
      const where = `${s.id} seed ${seed}: ${q.prompt}`;

      const second = SECOND_WAY[s.id](q);
      if (q.input === "fraction") assert.ok(sameValue(q.answer, second), `${where}: the answer doesn't match the second way`);
      else if (typeof q.answer === "number") assert.ok(Math.abs(q.answer - second) < 1e-9, `${where}: the answer ${q.answer} doesn't match the second way (${second})`);
      else assert.deepEqual(q.answer, second, `${where}: the answer doesn't match the second way`);
      assert.ok(q.input === "order" ? q.answer.every(Number.isFinite) : q.input === "choice" ? q.answer !== undefined
        : q.input === "fraction" ? [q.answer.w, q.answer.n, q.answer.d].every(Number.isInteger) && q.answer.d > 0
        : q.input === "coord" || q.input === "pair" ? Number.isInteger(q.answer.x) && Number.isInteger(q.answer.y)
        : q.input === "time" ? Number.isInteger(q.answer.h) && q.answer.h >= 0 && q.answer.h < 24 && Number.isInteger(q.answer.m) && q.answer.m >= 0 && q.answer.m < 60
        : Number.isFinite(q.answer), where);
      if (q.input === "number" && !Number.isInteger(q.answer)) assert.ok(q.keys?.includes("."), `${where}: a decimal answer needs the decimal point key`);
      if (q.answer < 0) assert.ok(q.keys?.includes("−"), `${where}: a negative answer needs the minus key`);
      assert.deepEqual(makeQuestion(s, seed), q, `${where}: the same seed must give the same question`);
      prompts.add(q.prompt + JSON.stringify(q.picture ?? null) + JSON.stringify(q.options?.map((o) => o.label) ?? null));

      // Words
      assert.match(q.prompt, /[?.]$/, where);
      for (const text of [q.prompt, q.why, q.hint, ...q.steps, ...q.mistakes.map((m) => m.says + m.label)]) {
        assert.ok(text && !text.includes("—"), `${where}: missing text or an em dash`);
        assert.ok(!/undefined|NaN|\[object/.test(text), `${where}: broken text: ${text}`);
      }
      assert.ok(q.steps.length >= 2, `${where}: the worked method needs at least two steps`);
      if (q.input === "number") assert.ok(q.steps.join(" ").includes(fmt(q.answer)), `${where}: the worked method should reach the answer`);
      if (q.input === "fraction") assert.ok(q.steps.join(" ").includes(fmtFrac(q.answer)), `${where}: the worked method should reach the answer`);
      if (q.picture?.kind === "chart") {
        const svg = picture(q.picture).replace(/<table class="sr-only">[\s\S]*?<\/table>/, "");
        assert.ok(!/aria-label="[^"]*\d/.test(svg), `${where}: the chart's name mustn't give a value away`);
        assert.ok(!/data-tip=/.test(svg), `${where}: the chart mustn't carry tooltips`);
      }
      if (q.input === "coord") assert.ok(q.steps.join(" ").includes(`(${fmt(q.answer.x)}, ${fmt(q.answer.y)})`), `${where}: the worked method should reach the answer`);
      if (q.input === "pair") {
        assert.ok(q.names?.length === 2, `${where}: a pair needs its two letters`);
        assert.ok(q.steps.join(" ").includes(`${q.names[0]} = ${fmt(q.answer.x)}`) && q.steps.join(" ").includes(`${q.names[1]} = ${fmt(q.answer.y)}`), `${where}: the worked method should reach the answer`);
        assert.ok(q.answer.x >= 0 && q.answer.y >= 0, `${where}: pairs are whole numbers, 0 or more`);
      }
      if (q.input === "coord" && (q.answer.x < 0 || q.answer.y < 0)) assert.ok(q.keys?.includes("−"), `${where}: negative coordinates need the minus key`);
      if (q.input === "time") assert.ok(q.steps.join(" ").includes(fmtTime(q.answer, q.clock === "24" ? "24" : "12")), `${where}: the worked method should reach the answer`);
      if (q.money && q.input === "number" && !Number.isInteger(q.answer)) assert.ok(q.steps.join(" ").includes(fmtMoney(q.answer)), `${where}: money in the method shows pence`);

      // Answers and slips
      const typed = (v) => (q.input === "number" ? fmt(v) : q.input === "time" ? fmtTime(v, q.clock === "24" ? "24" : "12") : v);
      assert.ok(check(q, typed(q.answer)).right, `${where}: the right answer isn't accepted`);
      for (const m of q.mistakes) {
        assert.notDeepEqual(m.answer, q.answer, `${where}: a 'mistake' equals the right answer`);
        assert.ok(m.key && m.says && m.label, `${where}: every slip needs a key, words for the child and a label`);
        const c = check(q, typed(m.answer));
        assert.ok(!c.right && c.says === m.says, `${where}: the slip ${m.answer} isn't recognised`);
      }
      assert.equal(new Set(q.mistakes.map((m) => JSON.stringify(m.answer))).size, q.mistakes.length, `${where}: two slips give the same answer`);
      if (q.form) {
        assert.ok(inForm(q.answer, q.form), `${where}: the answer itself must be in the form asked for`);
        if (q.start) {
          assert.ok(sameValue(q.start, q.answer) && !inForm(q.start, q.form), `${where}: the starting fraction must be worth the answer but not in its form`);
          const nearly = check(q, q.start);
          assert.ok(nearly.nearly && !nearly.right, `${where}: typing the question straight back is "nearly there"`);
        }
      }
      if (q.input === "fraction") for (const [i, m] of q.mistakes.entries()) {
        assert.ok(!q.mistakes.slice(i + 1).some((x) => sameValue(x.answer, m.answer)), `${where}: two slips are worth the same`);
        assert.ok(!sameValue(m.answer, q.answer), `${where}: a slip is worth the same as the answer`);
      }

      if (q.input === "order") {
        assert.equal(q.options.length, q.answer.length, where);
        assert.deepEqual(q.options.map((o) => o.value).sort((a, b) => a - b), q.answer.slice().sort((a, b) => a - b), `${where}: tiles match the answer`);
        assert.equal(new Set(q.answer).size, q.answer.length, `${where}: numbers to order must all differ`);
      }
      if (q.input === "choice") {
        const values = q.options.map((o) => o.value);
        assert.equal(new Set(values).size, values.length, `${where}: options repeat`);
        assert.equal(values.filter((v) => v === q.answer).length, 1, `${where}: exactly one right option`);
        // Two options only for am or pm, where there really are just two answers.
        assert.ok((values.length >= 3 && values.length <= 4) || values.join() === "am,pm", where);
        for (const v of values.filter((x) => x !== q.answer)) assert.ok(q.mistakes.some((m) => m.answer === v), `${where}: wrong option ${v} has no explanation`);
      }

      // Pictures draw, and never give the answer away as a label
      const html = picture(q.picture);
      assert.ok(q.picture ? html.length > 0 : true, where);
      if (q.picture?.kind === "number-line" && q.picture.marker !== null) assert.ok(!html.includes(`>${fmt(q.answer)}<`), `${where}: the picture shows the answer`);
    }
    assert.ok(prompts.size > 50, `${s.id}: only ${prompts.size} different questions; children would see repeats`);
  });
}

test("Year 5 rounding rounds a halfway number up, as taught in school", () => {
  const s = SKILLS.find((x) => x.id === "y5-pv-rounding");
  let halfway = 0;
  for (let seed = 0; seed < SEEDS; seed++) {
    const q = makeQuestion(s, seed);
    const [, n, p] = q.prompt.match(/Round ([\d,]+) to the nearest ([\d,]+)\./).map((x, i) => (i ? num(x) : x));
    if (Math.floor((n % p) / (p / 10)) === 5) { halfway++; assert.ok(q.answer > n, q.prompt); }
  }
  assert.ok(halfway > 0, "some questions should test the halfway case");
});
