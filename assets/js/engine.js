/* The maths engine: makes questions from skills and checks answers.

   A skill is a plain object (see assets/js/skills/README.md):
     { id, year, strand, title, statement, make(rng) }
   make(rng) returns a question:
     {
       prompt,                 what the child reads
       speak?,                 how read-aloud should say it, when the prompt has symbols (e.g. "4,732")
       input: "number" | "choice" | "order" | "fraction",
       answer,                 a number for "number", the right option's value for "choice", the values in the
                               right order for "order", and { w, n, d } for "fraction" (whole, top, bottom)
       mixed?,                 for "fraction": show a box for a whole number, so 1 3⁄4 can be typed
       options?,               for "choice" and "order": [{ value, label }]
       keys?,                  extra number-pad keys, e.g. ["."] for decimals
       picture?,               { kind, ...data } drawn by visuals.js
       why,                    one short line shown when the answer is right
       hint,                   a nudge shown after a first wrong answer
       steps,                  the worked method, one step per line
       money?,                 true when the answer is in pounds: a £ is shown beside the answer
       mistakes,               [{ answer, key, says, label }]: wrong answers that come from a known slip.
                               says is for the child, label is for the grown-up corner, key groups them.
     }
   Every question is made from a seed, so the same seed always gives the same question. That lets the tests
   check thousands of questions, and lets a "similar question" be made on purpose. */

/** A small seeded random number generator (mulberry32). Returns numbers in [0, 1). */
export function seeded(seed) {
  let a = typeof seed === "number" ? seed >>> 0 : hash(String(seed));
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Helpers every generator uses, built on one rng so questions stay reproducible. */
export function tools(rng) {
  const int = (lo, hi) => lo + Math.floor(rng() * (hi - lo + 1));
  const pick = (list) => list[Math.floor(rng() * list.length)];
  const shuffle = (list) => {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };
  return { rng, int, pick, shuffle };
}

/** Numbers as children see them in school: 4,732 and 0.25. */
export const fmt = (n) => {
  const [whole, part] = String(Math.abs(n)).split(".");
  const withCommas = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return (n < 0 ? "−" : "") + withCommas + (part ? "." + part : "");
};

/** Make one question for a skill from a seed. */
export function makeQuestion(skill, seed) {
  const q = skill.make(tools(seeded(`${skill.id}:${seed}`)));
  return { ...q, skill: skill.id, seed, mistakes: q.mistakes ?? [] };
}

/** Turn what was typed into a number: accepts "4300", "4,300", " 4 300 ", "0.5", ".5", "-3" and "−3". */
export function readNumber(typed) {
  const clean = String(typed ?? "").replace(/[\s,£]/g, "").replace("−", "-");
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(clean)) return null;
  return Number(clean);
}

/* ---------- Fractions ---------- */

/** A fraction answer: w wholes and n over d. 1 3⁄4 is { w: 1, n: 3, d: 4 }. */
export const frac = (n, d, w = 0) => ({ w, n, d });
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
/** True when two fractions are worth the same, so 2⁄4 is accepted for 1⁄2 and 7⁄4 for 1 3⁄4. */
export const sameValue = (a, b) => a.d > 0 && b.d > 0 && (a.w * a.d + a.n) * b.d === (b.w * b.d + b.n) * a.d;
/** 3⁄4, 1 3⁄4 or 2. Uses the fraction slash, which the app draws as a stacked fraction. */
export const fmtFrac = ({ w, n, d }) => (w && n ? `${w} ${n}⁄${d}` : w && !n ? String(w) : `${n}⁄${d}`);

const DENOMINATORS = { 2: ["half", "halves"], 3: ["third", "thirds"], 4: ["quarter", "quarters"], 5: ["fifth", "fifths"],
  6: ["sixth", "sixths"], 7: ["seventh", "sevenths"], 8: ["eighth", "eighths"], 9: ["ninth", "ninths"], 10: ["tenth", "tenths"],
  11: ["eleventh", "elevenths"], 12: ["twelfth", "twelfths"], 20: ["twentieth", "twentieths"], 100: ["hundredth", "hundredths"] };
/** How a fraction is said aloud: 3⁄4 is "3 quarters", 1⁄2 is "1 half". */
export function fracWords(n, d) {
  const name = DENOMINATORS[d];
  if (!name || n === "?" || d === "?") return `${n} over ${d}`;
  return `${n} ${Number(n) === 1 ? name[0] : name[1]}`;
}
/** Every fraction in a piece of text, in words, for read-aloud. */
export const sayFractions = (text) => text.replace(/(\d+) (\d+)⁄(\d+)/g, (_, w, n, d) => `${w} and ${fracWords(n, Number(d))}`)
  .replace(/(\d+|\?)⁄(\d+|\?)/g, (_, n, d) => fracWords(n, d === "?" ? "?" : Number(d)));

/** What a child typed in the fraction boxes, as numbers. An empty whole box means no wholes. */
export function readFraction(given) {
  if (!given || typeof given !== "object") return null;
  const box = (v) => (String(v ?? "").trim() === "" ? null : /^\d+$/.test(String(v).trim()) ? Number(v) : NaN);
  const w = box(given.w), n = box(given.n), d = box(given.d);
  if ([w, n, d].some(Number.isNaN)) return null;
  if (n === null && d === null) return w === null ? null : frac(0, 1, w); // just a whole number
  if (n === null || d === null) return null;
  return frac(n, d, w ?? 0);
}

/** Money is always shown with pence: £1.50, never £1.5. */
export const fmtMoney = (v) => (Number.isInteger(v) ? fmt(v) : fmt(Math.round(v * 100) / 100).replace(/\.(\d)$/, (_, d) => `.${d}0`));
/** An answer as the child sees it: £1.50, 3⁄4 or 4,732. */
export function answerText(q, value) {
  if (q.input === "fraction") return fmtFrac(value);
  if (q.input === "order") return value.map(fmt).join(", ");
  if (q.input === "choice") return q.options.find((o) => o.value === value)?.label ?? String(value);
  return q.money ? `£${fmtMoney(value)}` : fmt(value);
}

/** Check an answer. Returns { right, says, key, label }: for a wrong answer that matches a known slip, says is
    what to tell the child and key and label describe the slip for the grown-up corner. Otherwise they're null. */
export function check(question, given) {
  if (question.input === "fraction") {
    const value = given && typeof given === "object" && "d" in given && typeof given.d === "number" ? given : readFraction(given);
    if (!value) return { right: false, empty: true, says: null, key: null, label: null };
    if (value.d === 0) return { right: false, says: "The bottom number can't be 0: you can't split something into 0 equal parts.", key: null, label: null };
    if (sameValue(question.answer, value)) return { right: true, says: null, key: null, label: null };
    const known = question.mistakes.find((m) => sameValue(m.answer, value));
    return { right: false, says: known?.says ?? null, key: known?.key ?? null, label: known?.label ?? null };
  }
  const value = question.input === "number" ? readNumber(given) : given;
  if (value === null || value === undefined || value === "" || (Array.isArray(value) && value.length < (question.answer?.length ?? 0))) {
    return { right: false, empty: true, says: null, key: null, label: null };
  }
  const same = (x) => {
    if (Array.isArray(x)) return Array.isArray(value) && x.length === value.length && x.every((v, i) => v === value[i]);
    return typeof x === "number" && typeof value === "number" ? Math.abs(x - value) < 1e-9 : x === value;
  };
  if (same(question.answer)) return { right: true, says: null, key: null, label: null };
  const known = question.mistakes.find((m) => same(m.answer));
  return { right: false, says: known?.says ?? null, key: known?.key ?? null, label: known?.label ?? null };
}
