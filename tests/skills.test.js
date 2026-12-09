// Every skill is checked over thousands of generated questions. Each answer is worked out again here, a second and
// separate way, from the question the child actually sees. Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { SKILLS } from "../assets/js/skills/index.js";
import { makeQuestion, check, fmt } from "../assets/js/engine.js";
import { STRANDS, YEARS } from "../assets/js/curriculum.js";
import { picture } from "../assets/js/visuals.js";
import { PROBLEMS, PROBLEMS_3 } from "../assets/js/skills/add-subtract.js";
import { MD_PROBLEMS_Y3, MD_PROBLEMS_Y4 } from "../assets/js/skills/multiply-divide.js";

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

// The second way of working out each answer, read only from what's on screen.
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

      assert.deepEqual(q.answer, SECOND_WAY[s.id](q), `${where}: the answer doesn't match the second way`);
      assert.ok(q.input === "order" ? q.answer.every(Number.isFinite) : q.input === "choice" ? q.answer !== undefined : Number.isFinite(q.answer), where);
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

      // Answers and slips
      assert.ok(check(q, q.input === "number" ? fmt(q.answer) : q.answer).right, `${where}: the right answer isn't accepted`);
      for (const m of q.mistakes) {
        assert.notDeepEqual(m.answer, q.answer, `${where}: a 'mistake' equals the right answer`);
        assert.ok(m.key && m.says && m.label, `${where}: every slip needs a key, words for the child and a label`);
        const c = check(q, q.input === "number" ? fmt(m.answer) : m.answer);
        assert.ok(!c.right && c.says === m.says, `${where}: the slip ${m.answer} isn't recognised`);
      }
      assert.equal(new Set(q.mistakes.map((m) => JSON.stringify(m.answer))).size, q.mistakes.length, `${where}: two slips give the same answer`);

      if (q.input === "order") {
        assert.equal(q.options.length, q.answer.length, where);
        assert.deepEqual(q.options.map((o) => o.value).sort((a, b) => a - b), q.answer.slice().sort((a, b) => a - b), `${where}: tiles match the answer`);
        assert.equal(new Set(q.answer).size, q.answer.length, `${where}: numbers to order must all differ`);
      }
      if (q.input === "choice") {
        const values = q.options.map((o) => o.value);
        assert.equal(new Set(values).size, values.length, `${where}: options repeat`);
        assert.equal(values.filter((v) => v === q.answer).length, 1, `${where}: exactly one right option`);
        assert.ok(values.length >= 3 && values.length <= 4, where);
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
