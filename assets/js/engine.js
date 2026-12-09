/* The maths engine: makes questions from skills and checks answers.

   A skill is a plain object (see assets/js/skills/README.md):
     { id, year, strand, title, statement, make(rng) }
   make(rng) returns a question:
     {
       prompt,                 what the child reads
       speak?,                 how read-aloud should say it, when the prompt has symbols (e.g. "4,732")
       input: "number" | "choice" | "order",
       answer,                 a number for "number", the right option's value for "choice", the values in the
                               right order for "order"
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

/** Check an answer. Returns { right, says, key, label }: for a wrong answer that matches a known slip, says is
    what to tell the child and key and label describe the slip for the grown-up corner. Otherwise they're null. */
export function check(question, given) {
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
