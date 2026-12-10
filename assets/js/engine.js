/* The maths engine: makes questions from skills and checks answers.

   A skill is a plain object (see assets/js/skills/README.md):
     { id, year, strand, title, statement, make(rng) }
   make(rng) returns a question:
     {
       prompt,                 what the child reads
       speak?,                 how read-aloud should say it, when the prompt has symbols (e.g. "4,732")
       input: "number" | "choice" | "order" | "fraction" | "time" | "coord" | "pair",
       answer,                 a number for "number", the right option's value for "choice", the values in the
                               right order for "order", { w, n, d } for "fraction" (whole, top, bottom), and
                               { h, m } for "time" (hours 0 to 23, minutes), and { x, y } for "coord" and "pair"
       names?,                 for "pair": the two letters, such as ["a", "b"]. x is the first, y the second
       fits?,                  for "pair", when any pair that fits an equation is right: { x, y, total } for
                               x × first + y × second = total (y can be negative, for a − b), or { product } for
                               first × second = product. Both numbers must be whole numbers, 0 or more. answer
                               is then one pair that fits, shown when the child asks to see how
       mixed?,                 for "fraction": show a box for a whole number, so 1 3⁄4 can be typed
       form?,                  for "fraction", when the question asks for a particular way of writing the answer:
                               "simplest", "mixed" or "improper". The right amount in another form is "nearly
                               there": not marked wrong, and the child gets another go (see check)
       start?,                 for "fraction" with a form: the fraction the question starts from, so typing it
                               straight back gets its own hint
       percent?,               true when the answer is a percentage: a % is shown beside the answer
       unit?,                  a unit shown beside the answer box, such as "cm" or "kg"
       options[].pic?,         for "choice": a picture (as for picture, below) shown on the option instead of its
                               label. The label is still read to screen readers and used in feedback
       clock?,                 for "time" answers, typed with a colon key: "any" for a clock face, where 3:45 and
                               15:45 are both right; "12" for a 12-hour time; "24" for a 24-hour time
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
  const clean = String(typed ?? "").replace(/[\s,£%]/g, "").replace("−", "-");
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

const SMALL_ORDINALS = ["", "", "half", "third", "quarter", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth", "eleventh",
  "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth", "seventeenth", "eighteenth", "nineteenth"];
const TENS = ["", "", "twent", "thirt", "fort", "fift", "sixt", "sevent", "eight", "ninet"];
const UNITS = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
/** The name of one part: 4 is "quarter", 24 is "twenty-fourth", 100 is "hundredth". Null if there isn't a simple one. */
function partName(d) {
  if (d < 20) return SMALL_ORDINALS[d] || null;
  if (d === 100) return "hundredth";
  if (d === 1000) return "thousandth";
  if (d > 100) return null;
  const t = Math.floor(d / 10), u = d % 10;
  if (!u) return `${TENS[t]}ieth`;
  return `${TENS[t]}y-${u === 4 ? "fourth" : SMALL_ORDINALS[u]}`;
}
/** How a fraction is said aloud: 3⁄4 is "3 quarters", 1⁄2 is "1 half", 5⁄24 is "5 twenty-fourths". */
export function fracWords(n, d) {
  const name = typeof d === "number" ? partName(d) : null;
  if (!name || n === "?") return `${n} over ${d}`;
  const plural = name === "half" ? "halves" : `${name}s`;
  return `${n} ${Number(n) === 1 ? name : plural}`;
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

/* ---------- Times ---------- */

export const time = (h, m) => ({ h, m });
/** A time as children write it: 3:45 on a 12-hour clock, 15:45 or 09:05 on a 24-hour clock. */
export function fmtTime({ h, m }, clock = "12") {
  const mm = String(m).padStart(2, "0");
  if (clock === "24") return `${String(h).padStart(2, "0")}:${mm}`;
  return `${h % 12 === 0 ? 12 : h % 12}:${mm}`;
}
/** A typed time: "3:45", "15:45", "03:45", "3.45" or "1545". Null if it isn't a real time. */
export function readTime(typed) {
  const t = String(typed ?? "").trim().replace(".", ":");
  const m = t.match(/^(\d{1,2}):(\d{2})$/) ?? t.match(/^(\d{1,2})(\d{2})$/);
  if (!m) return null;
  const [h, mins] = [Number(m[1]), Number(m[2])];
  if (h > 23 || mins > 59) return null;
  return time(h, mins);
}
/** Two times match on a clock face when the minutes match and the hours match, ignoring am and pm. */
const sameOnClock = (a, b) => a.m === b.m && a.h % 12 === b.h % 12;

/* ---------- Coordinates ---------- */

export const coord = (x, y) => ({ x, y });
export const fmtCoord = ({ x, y }) => `(${fmt(x)}, ${fmt(y)})`;
/** What a child typed in the two coordinate boxes, as numbers. Null unless both are filled in. */
export function readCoord(given) {
  if (!given || typeof given !== "object") return null;
  const box = (v) => { const t = String(v ?? "").trim().replace("−", "-"); return /^-?\d+$/.test(t) ? Number(t) : null; };
  const x = typeof given.x === "number" ? given.x : box(given.x), y = typeof given.y === "number" ? given.y : box(given.y);
  return x === null || y === null ? null : coord(x, y);
}

/** Does a pair of whole numbers fit the question's equation? */
export function pairFits(fits, { x, y }) {
  if (!fits || x < 0 || y < 0) return false;
  return fits.product !== undefined ? x * y === fits.product : fits.x * x + fits.y * y === fits.total;
}
export const fmtPair = ({ x, y }, names = ["a", "b"]) => `${names[0]} = ${fmt(x)}, ${names[1]} = ${fmt(y)}`;

/** Money is always shown with pence: £1.50, never £1.5. */
export const fmtMoney = (v) => (Number.isInteger(v) ? fmt(v) : fmt(Math.round(v * 100) / 100).replace(/\.(\d)$/, (_, d) => `.${d}0`));
/** An answer as the child sees it: £1.50, 3⁄4 or 4,732. */
export function answerText(q, value) {
  if (q.input === "fraction") return fmtFrac(value);
  if (q.input === "time") return fmtTime(value, q.clock === "24" ? "24" : "12");
  if (q.input === "coord") return fmtCoord(value);
  if (q.input === "pair") return fmtPair(value, q.names);
  if (q.unit) return `${q.money ? "£" : ""}${q.money ? fmtMoney(value) : fmt(value)}${q.unit === "°" ? "" : " "}${q.unit}`;
  if (q.input === "order") return value.map(fmt).join(", ");
  if (q.input === "choice") return q.options.find((o) => o.value === value)?.label ?? String(value);
  return q.money ? `£${fmtMoney(value)}` : q.percent ? `${fmt(value)}%` : fmt(value);
}

/** True when a fraction is written the way the question asked. */
export function inForm({ w, n, d }, form) {
  if (form === "simplest") return n === 0 || (gcd(n, d) === 1 && (n < d || w === 0));
  if (form === "mixed") return w > 0 && n < d;
  if (form === "improper") return w === 0;
  return true;
}
/** What to say when a child has the right amount but not in the form the question asked for. Null if it's fine. */
function formMessage(q, value) {
  if (!q.form || inForm(value, q.form)) return null;
  const same = q.start && value.w === q.start.w && value.n === q.start.n && value.d === q.start.d;
  if (q.form === "simplest") return same
    ? "That's the fraction you started with. Find a number that divides into both the top and the bottom."
    : "That's the right amount. Can you simplify it further?";
  if (q.form === "mixed") return same
    ? "That's the fraction you started with. How many wholes can you make from it?"
    : "That's the right amount. Can you write it as a mixed number, with the wholes in the big box?";
  return same
    ? "That's the number you started with. Turn the wholes into parts too."
    : "That's the right amount. Can you write it as an improper fraction, with no whole number?";
}

/** Check an answer. Returns { right, says, key, label }: for a wrong answer that matches a known slip, says is
    what to tell the child and key and label describe the slip for the grown-up corner. Otherwise they're null. */
export function check(question, given) {
  if (question.input === "coord" || question.input === "pair") {
    const value = readCoord(given);
    if (!value) return { right: false, empty: true, says: null, key: null, label: null };
    if ((value.x === question.answer.x && value.y === question.answer.y) || pairFits(question.fits, value)) return { right: true, says: null, key: null, label: null };
    const known = question.mistakes.find((m) => m.answer.x === value.x && m.answer.y === value.y);
    return { right: false, says: known?.says ?? null, key: known?.key ?? null, label: known?.label ?? null };
  }
  if (question.input === "time") {
    const value = typeof given === "object" && given ? given : readTime(given);
    if (!value) return { right: false, empty: !String(given ?? "").trim(), says: String(given ?? "").trim() ? "Write the time with a colon, like 3:45." : null, key: null, label: null };
    const q = question;
    const match = (a) => (q.clock === "24" ? a.h === value.h && a.m === value.m : sameOnClock(a, value));
    if (match(q.answer)) {
      // A 12-hour answer written as a 24-hour time is the right time in the wrong form.
      if (q.clock === "12" && (value.h > 12 || value.h === 0)) return { right: false, nearly: true, says: "That's the right time written as a 24-hour time. Can you write it as a 12-hour time?", key: null, label: null };
      return { right: true, says: null, key: null, label: null };
    }
    if (q.clock === "24" && sameOnClock(q.answer, value)) {
      return { right: false, says: q.answer.h >= 12 ? "That's the right time, but in the morning. On a 24-hour clock, afternoon hours go on from 12." : "That's the right time, but in the afternoon. Morning hours on a 24-hour clock are 00 to 11.", key: "am-pm-24", label: "Forgets to change the hour for pm on a 24-hour clock" };
    }
    const known = q.mistakes.find((x) => match(x.answer));
    return { right: false, says: known?.says ?? null, key: known?.key ?? null, label: known?.label ?? null };
  }
  if (question.input === "fraction") {
    const value = given && typeof given === "object" && "d" in given && typeof given.d === "number" ? given : readFraction(given);
    if (!value) return { right: false, empty: true, says: null, key: null, label: null };
    if (value.d === 0) return { right: false, says: "The bottom number can't be 0: you can't split something into 0 equal parts.", key: null, label: null };
    if (sameValue(question.answer, value)) {
      const nearly = formMessage(question, value);
      if (nearly) return { right: false, nearly: true, says: nearly, key: null, label: null };
      return { right: true, says: null, key: null, label: null };
    }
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
