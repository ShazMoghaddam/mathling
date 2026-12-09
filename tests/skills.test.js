// Every skill is checked over thousands of generated questions. Each answer is worked out again here, a second and
// separate way, from the question the child actually sees. Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { SKILLS } from "../assets/js/skills/index.js";
import { makeQuestion, check, fmt } from "../assets/js/engine.js";
import { STRANDS, YEARS } from "../assets/js/curriculum.js";
import { picture } from "../assets/js/visuals.js";

const SEEDS = 3000;
const num = (s) => Number(s.replace(/,/g, ""));

// The second way of working out each answer, read only from what's on screen.
const SECOND_WAY = {
  "y3-pv-number-line": (q) => q.picture.from + q.picture.marker * (q.picture.to - q.picture.from) / q.picture.divisions,
  "y4-pv-number-line": (q) => q.picture.from + q.picture.marker * (q.picture.to - q.picture.from) / q.picture.divisions,
  "y4-pv-digit-value": (q) => {
    const [, d, n] = q.prompt.match(/value of the (\d) in ([\d,]+)\?/);
    const digits = n.replace(/,/g, "");
    return Number(d) * 10 ** (digits.length - 1 - digits.indexOf(d));
  },
  "y5-pv-rounding": (q) => {
    const [, n, p] = q.prompt.match(/Round ([\d,]+) to the nearest ([\d,]+)\./).map((x, i) => (i ? num(x) : x));
    const r = n % p;
    return n - r + (2 * r >= p ? p : 0);
  },
  "y3-as-column-add": (q) => {
    const [, a, b] = q.prompt.match(/What is (\d+) \+ (\d+)\?/).map(Number);
    assert.deepEqual([q.picture.top, q.picture.bottom], [a, b], "the column picture shows the same sum");
    return a + b;
  },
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

      assert.equal(q.answer, SECOND_WAY[s.id](q), `${where}: the answer doesn't match the second way`);
      assert.ok(Number.isFinite(q.answer) && q.answer >= 0, where);
      assert.deepEqual(makeQuestion(s, seed), q, `${where}: the same seed must give the same question`);
      prompts.add(q.prompt + JSON.stringify(q.picture ?? null));

      // Words
      assert.match(q.prompt, /[?.]$/, where);
      for (const text of [q.prompt, q.why, q.hint, ...q.steps, ...q.mistakes.map((m) => m.says + m.label)]) {
        assert.ok(text && !text.includes("—"), `${where}: missing text or an em dash`);
        assert.ok(!/undefined|NaN|\[object/.test(text), `${where}: broken text: ${text}`);
      }
      assert.ok(q.steps.length >= 2, `${where}: the worked method needs at least two steps`);
      assert.ok(q.steps.join(" ").includes(fmt(q.answer)) || q.input === "choice", `${where}: the worked method should reach the answer`);

      // Answers and slips
      assert.ok(check(q, q.input === "number" ? fmt(q.answer) : q.answer).right, `${where}: the right answer isn't accepted`);
      for (const m of q.mistakes) {
        assert.notEqual(m.answer, q.answer, `${where}: a 'mistake' equals the right answer`);
        assert.ok(m.key && m.says && m.label, `${where}: every slip needs a key, words for the child and a label`);
        const c = check(q, q.input === "number" ? String(m.answer) : m.answer);
        assert.ok(!c.right && c.says === m.says, `${where}: the slip ${m.answer} isn't recognised`);
      }
      assert.equal(new Set(q.mistakes.map((m) => m.answer)).size, q.mistakes.length, `${where}: two slips give the same answer`);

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
