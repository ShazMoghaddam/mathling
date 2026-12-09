/* Fractions (including decimals), Years 3 and 4: tenths and hundredths, fractions of shapes, amounts and number
   lines, equivalent fractions, adding and taking away fractions, decimal equivalents, rounding and comparing
   decimals, and money and measure problems.

   Every skill quotes its statement from the DfE mathematics programmes of study word for word, and carries its
   ready-to-progress code from the DfE's mathematics guidance (2020) where one clearly applies.

   Fraction answers are { w, n, d } (see frac in engine.js) and are marked by value, so 2⁄4 is accepted for 1⁄2. */

import { fmt, frac, gcd, sameValue, fmtMoney, fracWords } from "../engine.js";
import { NAMES } from "./add-subtract.js";

/** A fraction as text: 3⁄4. The app draws it stacked. */
export const f = (n, d) => `${n}⁄${d}`;
export const round = (x) => Math.round(x * 1e9) / 1e9;
/** The name of the parts: quarters, sixths, ninths. */
export const parts = (d) => fracWords(2, d).replace(/^2 /, "");

/** Drop fraction slips worth the same as the answer or as each other, or that make no sense. */
export function tidyFrac(mistakes, answer) {
  return mistakes
    .filter((m) => m.answer.d > 0 && m.answer.n >= 0 && !sameValue(m.answer, answer))
    .filter((m, i, all) => all.findIndex((x) => sameValue(x.answer, m.answer)) === i);
}
/** Drop number slips equal to the answer or each other. */
export function tidy(mistakes, answer) {
  return mistakes
    .filter((m) => Number.isFinite(m.answer) && m.answer >= 0 && round(m.answer) !== round(answer))
    .filter((m, i, all) => all.findIndex((x) => round(x.answer) === round(m.answer)) === i);
}
export const twoNames = (pick) => { const a = pick(NAMES); return [a, pick(NAMES.filter((n) => n !== a))]; };

const UPSIDE_DOWN = { key: "upside-down", label: "Writes a fraction upside down" };
const ADDED_BOTTOMS = { key: "added-denominators", label: "Adds (or takes away) the bottom numbers when adding fractions" };
const PART_TO_PART = { key: "part-to-part", label: "Compares shaded parts with unshaded parts instead of with the whole" };

/* ---------- Year 3 ---------- */

function tenths({ int, pick }) {
  const kind = pick(["count", "count", "shaded", "divide", "of-amount"]);
  if (kind === "of-amount") {
    const n = int(1, 9), each = int(2, 10), total = each * 10, answer = n * each;
    return {
      prompt: `What is ${f(n, 10)} of ${total}?`,
      input: "number",
      answer,
      why: `${total} ÷ 10 = ${each}${n > 1 ? `, and ${n} × ${each} = ${answer}` : ""}.`,
      hint: `Tenths come from dividing by 10. Find ${f(1, 10)} of ${total} first.`,
      steps: [`${f(1, 10)} of ${total} is ${total} ÷ 10 = ${each}.`, ...(n > 1 ? [`${f(n, 10)} is ${n} of those: ${n} × ${each} = ${answer}.`] : []), `So ${f(n, 10)} of ${total} is ${answer}.`],
      mistakes: tidy([...(n > 1 ? [{ answer: each, key: "unit-only", label: "Finds one part but forgets to multiply by the top number", says: `That's ${f(1, 10)}. You need ${n} tenths.` }] : []),
        { answer: total - answer, key: "found-the-rest", label: "Works out the part that's left instead of the fraction asked for", says: `That's the rest. You need ${f(n, 10)}.` }], answer),
    };
  }
  if (kind === "count") {
    const up = pick([true, false]);
    const start = up ? int(1, 5) : int(5, 9);
    const step = up ? 1 : -1;
    const seq = [0, 1, 2].map((i) => start + i * step);
    const next = start + 3 * step;
    if (pick([true, false])) {
      // A gap in the middle: 3⁄10, ?, 5⁄10, 6⁄10.
      const gap = int(1, 2);
      const all = [...seq, next];
      const missing = all[gap];
      return {
        prompt: `Count ${up ? "up" : "down"} in tenths: ${all.map((n, i) => (i === gap ? "?" : f(n, 10))).join(", ")}. What is the missing fraction?`,
        input: "fraction",
        answer: frac(missing, 10),
        why: `Each step ${up ? "adds" : "takes away"} 1 tenth, so the gap is ${f(missing, 10)}.`,
        hint: "The bottom number stays 10. What happens to the top number each time?",
        steps: [`The bottom number is always 10, because these are tenths.`, `The top numbers go ${up ? "up" : "down"} by 1: ${all.map((n, i) => (i === gap ? "?" : n)).join(", ")}.`, `So the missing fraction is ${f(missing, 10)}.`],
        mistakes: tidyFrac([
          { answer: frac(missing, 10 + step), key: "changed-denominator", label: "Changes the bottom number when counting in fractions", says: "The bottom number stays 10: we're still counting tenths." },
          { answer: frac(all[gap - 1] + 2 * step, 10), key: "skipped", label: "Skips a step in a sequence", says: "Check each step: it's only 1 tenth at a time." },
        ], frac(missing, 10)),
      };
    }
    return {
      prompt: `Count ${up ? "up" : "down"} in tenths. What comes after ${seq.map((n) => f(n, 10)).join(", ")}?`,
      input: "fraction",
      answer: frac(next, 10),
      picture: { kind: "bars", rows: [{ parts: 10, shaded: seq[2] }] },
      why: `Each step ${up ? "adds" : "takes away"} 1 tenth: ${f(seq[2], 10)} ${up ? "+" : "−"} ${f(1, 10)} = ${f(next, 10)}.`,
      hint: `The bottom number stays 10. What happens to the top number each time?`,
      steps: [`The bottom number is always 10, because these are tenths.`, `The top number goes ${up ? "up" : "down"} by 1 each time: ${seq.join(", ")}.`, `So the next one is ${f(next, 10)}.`],
      mistakes: tidyFrac([
        { answer: frac(seq[1], 10), key: "wrong-direction", label: "Counts the wrong way in a sequence", says: `That goes the other way. The fractions are getting ${up ? "bigger" : "smaller"}.` },
        { answer: frac(next, 10 + 3 * step), key: "changed-denominator", label: "Changes the bottom number when counting in fractions", says: "The bottom number stays 10: we're still counting tenths." },
      ], frac(next, 10)),
    };
  }
  if (kind === "shaded") {
    const n = int(1, 9);
    return {
      prompt: "The bar is split into 10 equal parts. What fraction is shaded?",
      input: "fraction",
      answer: frac(n, 10),
      picture: { kind: "bars", rows: [{ parts: 10, shaded: n }] },
      why: `${n} of the 10 equal parts are shaded: ${f(n, 10)}.`,
      hint: "Count the shaded parts for the top number. How many parts are there altogether?",
      steps: [`There are 10 equal parts, so the bottom number is 10.`, `${n} ${n === 1 ? "part is" : "parts are"} shaded, so the top number is ${n}.`, `The fraction is ${f(n, 10)}.`],
      mistakes: tidyFrac([
        { answer: frac(10 - n, 10), key: "counted-unshaded", label: "Counts the parts that aren't shaded", says: `That's the part that isn't shaded. Count the shaded parts.` },
        { answer: frac(n, 10 - n), ...PART_TO_PART, says: "The bottom number is all the parts, shaded and not shaded." },
        { answer: frac(10, n), ...UPSIDE_DOWN, says: "Upside down! The shaded parts go on top, and all the parts go on the bottom." },
      ], frac(n, 10)),
    };
  }
  const n = int(1, 9);
  return {
    prompt: `What is ${n} ÷ 10? Write it as a fraction.`,
    speak: `What is ${n} divided by 10? Write it as a fraction.`,
    input: "fraction",
    answer: frac(n, 10),
    picture: { kind: "bars", rows: [{ parts: 10, shaded: n }] },
    why: `Share ${n} into 10 equal parts and each part is ${n} tenths: ${f(n, 10)}.`,
    hint: `Dividing by 10 makes tenths. How many tenths?`,
    steps: [`Dividing by 10 splits each whole into 10 equal parts: tenths.`, `${n} wholes make ${n * 10} tenths, shared between 10: ${n} tenths each.`, `So ${n} ÷ 10 = ${f(n, 10)}.`],
    mistakes: tidyFrac([
      { answer: frac(10, n), ...UPSIDE_DOWN, says: `Upside down! ${n} ÷ 10 is ${n} over 10.` },
      { answer: frac(1, n), key: "unit-fraction", label: "Writes 1 over the number instead of dividing by 10", says: `That's 1 ÷ ${n}. We want ${n} ÷ 10: ${n} on top, 10 on the bottom.` },
    ], frac(n, 10)),
  };
}

function shaded({ int, pick }) {
  const d = pick([2, 3, 4, 5, 6, 8, 10]);
  const n = int(1, d - 1);
  const shape = d <= 8 && pick([true, false]) ? "pie" : "bars";
  const thing = shape === "pie" ? "circle" : "bar";
  return {
    prompt: `What fraction of the ${thing} is shaded?`,
    input: "fraction",
    answer: frac(n, d),
    picture: shape === "pie" ? { kind: "pie", parts: d, shaded: n } : { kind: "bars", rows: [{ parts: d, shaded: n }] },
    why: `${n} of the ${d} equal parts ${n === 1 ? "is" : "are"} shaded, so ${f(n, d)} is shaded.`,
    hint: "The bottom number is how many equal parts there are. The top number is how many are shaded.",
    steps: [`Count all the equal parts: ${d}. That's the bottom number.`, `Count the shaded parts: ${n}. That's the top number.`, `So ${f(n, d)} is shaded.`],
    mistakes: tidyFrac([
      { answer: frac(d - n, d), key: "counted-unshaded", label: "Counts the parts that aren't shaded", says: "That's the part that isn't shaded. Count the shaded parts for the top number." },
      { answer: frac(n, d - n), ...PART_TO_PART, says: "The bottom number is all the parts, shaded and not shaded." },
      { answer: frac(d, n), ...UPSIDE_DOWN, says: "Upside down! The shaded parts go on top and all the parts on the bottom." },
    ], frac(n, d)),
  };
}

/** A fraction of an amount: divide by the bottom number, then multiply by the top. */
function ofAmount({ int, pick }, { year }) {
  const d = pick(year === 3 ? [2, 3, 4, 5, 8, 10] : [3, 4, 5, 6, 7, 8, 9, 10, 12]);
  const n = year === 3 && pick([true, false]) ? 1 : int(1, d - 1);
  const each = int(2, year === 3 ? 10 : 12);
  const total = d * each, answer = n * each;
  const picture = year === 3 && total <= 40 ? { kind: "set", groups: d, each } : undefined;
  return {
    prompt: `What is ${f(n, d)} of ${fmt(total)}?`,
    input: "number",
    answer,
    picture,
    why: `${fmt(total)} ÷ ${d} = ${each}${n > 1 ? `, and ${n} lots of ${each} is ${fmt(answer)}` : ""}.`,
    hint: `Split ${fmt(total)} into ${d} equal groups first.${n > 1 ? ` Then take ${n} of the groups.` : ""}`,
    steps: [
      `Split ${fmt(total)} into ${d} equal groups: ${fmt(total)} ÷ ${d} = ${each}.`,
      ...(n > 1 ? [`${f(n, d)} is ${n} of those groups: ${n} × ${each} = ${fmt(answer)}.`] : [`${f(1, d)} is one of those groups.`]),
      `So ${f(n, d)} of ${fmt(total)} is ${fmt(answer)}.`,
    ],
    mistakes: tidy([
      ...(n > 1 ? [{ answer: each, key: "unit-only", label: "Finds one part but forgets to multiply by the top number", says: `That's ${f(1, d)}. You need ${n} of those parts.` }] : []),
      ...(total % n === 0 && n > 1 ? [{ answer: total / n, key: "divided-by-top", label: "Divides by the top number instead of the bottom", says: `Divide by the bottom number, ${d}, to find one part.` }] : []),
      { answer: total - answer, key: "found-the-rest", label: "Works out the part that's left instead of the fraction asked for", says: `That's the rest. ${f(n, d)} is ${n} of the ${d} groups.` },
    ], answer),
  };
}

function numberLine({ int, pick }) {
  const d = pick([2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const k = int(1, d - 1);
  if (pick([true, false, false])) {
    // How far from the arrow to 1?
    return {
      prompt: "How much more than the arrow's fraction makes 1 whole?",
      input: "fraction",
      answer: frac(d - k, d),
      picture: { kind: "number-line", from: 0, to: 1, divisions: d, marker: k },
      why: `The arrow is at ${f(k, d)}, and ${f(k, d)} + ${f(d - k, d)} = ${f(d, d)}, which is 1 whole.`,
      hint: "Count the steps from the arrow to 1.",
      steps: [`Count the equal gaps between 0 and 1: ${d}. So each step is ${f(1, d)}.`, `The arrow is at ${f(k, d)}. From there to 1 is ${d - k} step${d - k > 1 ? "s" : ""}.`, `So ${f(d - k, d)} more makes 1 whole.`],
      mistakes: tidyFrac([
        { answer: frac(k, d), key: "gave-the-arrow", label: "Gives the arrow's fraction instead of the distance to 1", says: `That's where the arrow is. How far is it from there to 1?` },
        { answer: frac(d - k, d + 1), key: "counted-lines", label: "Counts the lines on a number line instead of the gaps", says: `There are ${d + 1} lines but only ${d} gaps. Count the gaps.` },
      ], frac(d - k, d)),
    };
  }
  return {
    prompt: "What fraction is the arrow pointing to?",
    input: "fraction",
    answer: frac(k, d),
    picture: { kind: "number-line", from: 0, to: 1, divisions: d, marker: k },
    why: `The line from 0 to 1 is split into ${d} equal steps, and the arrow is ${k} step${k > 1 ? "s" : ""} along: ${f(k, d)}.`,
    hint: "Count the gaps between 0 and 1, not the lines. That's the bottom number.",
    steps: [`Count the equal gaps between 0 and 1: ${d}. So each step is ${f(1, d)}.`, `The arrow is ${k} step${k > 1 ? "s" : ""} from 0.`, `So it points to ${f(k, d)}.`],
    mistakes: tidyFrac([
      { answer: frac(k, d + 1), key: "counted-lines", label: "Counts the lines on a number line instead of the gaps", says: `There are ${d + 1} lines but only ${d} gaps. Count the gaps.` },
      { answer: frac(d - k, d), key: "counted-from-one", label: "Counts back from 1 instead of on from 0", says: "Count the steps from 0, on the left." },
      { answer: frac(k, 10), key: "assumed-tenths", label: "Assumes a number line is in tenths", says: `This line isn't split into tenths. Count the gaps: there are ${d}.` },
    ], frac(k, d)),
  };
}

function equivalentY3({ int, pick }) {
  const b = pick([2, 3, 4, 5, 6]);
  const a = int(1, b - 1);
  const m = pick([2, 3, 4].filter((x) => b * x <= 12));
  const form = pick(["top", "top", "bottom", "down"]);
  if (form === "down") {
    // Going back to the simpler fraction: 6⁄8 = ?⁄4.
    return {
      prompt: `${f(a * m, b * m)} = ${f("?", b)}. What is the missing number?`,
      input: "number",
      answer: a,
      picture: { kind: "bars", rows: [{ parts: b * m, shaded: a * m }, { parts: b, shaded: a }] },
      why: `Every ${m} small parts make 1 big part, so ${f(a * m, b * m)} = ${f(a, b)}.`,
      hint: "Look at the bars. How many of the big parts cover the same as the shaded small parts?",
      steps: [`The bottom number goes from ${b * m} to ${b}: that's ÷ ${m}.`, `Do the same to the top: ${a * m} ÷ ${m} = ${a}.`, `So ${f(a * m, b * m)} = ${f(a, b)}. The bars show the same amount shaded.`],
      mistakes: tidy([
        { answer: a * m - (b * m - b), key: "added-not-multiplied", label: "Adds the same number to top and bottom to make equivalent fractions", says: "Taking the same number off the top and bottom changes the size. Divide them both by the same number instead." },
        { answer: a * m, key: "kept-the-same", label: "Keeps one number the same when making an equivalent fraction", says: "If the bottom number gets smaller, the top number has to as well." },
      ], a),
    };
  }
  const topMissing = form === "top";
  const prompt = topMissing ? `${f(a, b)} = ${f("?", b * m)}. What is the missing number?` : `${f(a, b)} = ${f(a * m, "?")}. What is the missing number?`;
  const answer = topMissing ? a * m : b * m;
  return {
    prompt,
    input: "number",
    answer,
    picture: { kind: "bars", rows: [{ parts: b, shaded: a }, { parts: b * m, shaded: a * m }] },
    why: `Each ${b === 2 ? "half" : `part of ${b}`} splits into ${m}, so ${f(a, b)} = ${f(a * m, b * m)}.`,
    hint: `Look at the bars. How many of the small parts cover the same as ${f(a, b)}?`,
    steps: [
      `${topMissing ? `The bottom number goes from ${b} to ${b * m}: that's × ${m}.` : `The top number goes from ${a} to ${a * m}: that's × ${m}.`}`,
      `Do the same to the ${topMissing ? "top" : "bottom"}: ${topMissing ? a : b} × ${m} = ${answer}.`,
      `So ${f(a, b)} = ${f(a * m, b * m)}. The bars show the same amount shaded.`,
    ],
    mistakes: tidy([
      { answer: topMissing ? a + (b * m - b) : b + (a * m - a), key: "added-not-multiplied", label: "Adds the same number to top and bottom to make equivalent fractions",
        says: `Adding the same number changes the size of the fraction. Multiply the top and bottom by the same number instead.` },
      { answer: topMissing ? a : b, key: "kept-the-same", label: "Keeps one number the same when making an equivalent fraction", says: `If the ${topMissing ? "bottom" : "top"} number gets bigger, the ${topMissing ? "top" : "bottom"} number has to as well.` },
    ], answer),
  };
}

function addSubtractY3({ int, pick }) {
  const d = int(4, 12);
  const add = pick([true, false]);
  let a, b;
  if (add) { a = int(1, d - 2); b = int(1, d - 1 - a); } else { a = int(2, d - 1); b = int(1, a - 1); }
  const n = add ? a + b : a - b;
  return {
    prompt: `What is ${f(a, d)} ${add ? "+" : "−"} ${f(b, d)}?`,
    input: "fraction",
    answer: frac(n, d),
    picture: { kind: "bars", rows: [{ parts: d, shaded: a }] },
    why: `${a} ${add ? "+" : "−"} ${b} = ${n}, and they're all ${parts(d)}, so the answer is ${f(n, d)}.`,
    hint: `The bottom numbers are the same, so the size of the parts stays the same. Just ${add ? "add" : "take away"} the top numbers.`,
    steps: [`Both fractions are in ${parts(d)}, so the parts are the same size.`, `${add ? "Add" : "Take away"} the top numbers: ${a} ${add ? "+" : "−"} ${b} = ${n}.`, `The bottom number stays ${d}: ${f(n, d)}.`],
    mistakes: tidyFrac([
      ...(add ? [{ answer: frac(n, 2 * d), ...ADDED_BOTTOMS, says: `The bottom number stays ${d}. The parts don't change size when you add them.` }]
        : [{ answer: frac(a + b, d), key: "added-instead", label: "Adds instead of taking away", says: "That's adding. This one is a take away." }]),
    ], frac(n, d)),
  };
}

function compareY3({ int, pick, shuffle }) {
  const biggest = pick([true, false]);
  if (pick([true, false])) {
    // Unit fractions: the bigger the bottom number, the smaller the fraction.
    const ds = shuffle([2, 3, 4, 5, 6, 8, 10]).slice(0, int(3, 4));
    const right = biggest ? Math.min(...ds) : Math.max(...ds);
    const label = (d) => f(1, d);
    return {
      prompt: `Which fraction is the ${biggest ? "biggest" : "smallest"}?`,
      input: "choice",
      answer: label(right),
      options: ds.map((d) => ({ value: label(d), label: label(d) })),
      why: `${f(1, right)} means 1 of ${right} equal parts. ${biggest ? "Fewer parts means bigger parts" : "More parts means smaller parts"}.`,
      hint: "Imagine sharing a cake. Is it better to share it between 2 people or 10?",
      steps: ["All these fractions have 1 on top, so each is one part of a whole.", "The more parts the whole is cut into, the smaller each part is.", `So ${f(1, right)} is the ${biggest ? "biggest" : "smallest"}.`],
      mistakes: ds.filter((d) => d !== right).map((d) => ({ answer: label(d),
        key: (biggest ? d === Math.max(...ds) : d === Math.min(...ds)) ? "bigger-denominator-bigger" : "unit-fractions",
        label: (biggest ? d === Math.max(...ds) : d === Math.min(...ds)) ? "Thinks a bigger bottom number means a bigger unit fraction" : "Mixes up the sizes of unit fractions",
        says: `${f(1, d)} is 1 of ${d} parts. ${d > right ? `That's more parts than ${right}, so each part is smaller.` : `That's fewer parts than ${right}, so each part is bigger.`}` })),
    };
  }
  const d = pick([5, 6, 7, 8, 9, 10, 12]);
  const ns = shuffle(Array.from({ length: d - 1 }, (_, i) => i + 1)).slice(0, int(3, 4));
  const right = biggest ? Math.max(...ns) : Math.min(...ns);
  return {
    prompt: `Which fraction is the ${biggest ? "biggest" : "smallest"}?`,
    input: "choice",
    answer: f(right, d),
    options: ns.map((n) => ({ value: f(n, d), label: f(n, d) })),
    why: `They're all ${parts(d)}, so the one with the ${biggest ? "most" : "fewest"} parts is the ${biggest ? "biggest" : "smallest"}: ${f(right, d)}.`,
    hint: "The bottom numbers are the same, so the parts are the same size. Compare the top numbers.",
    steps: [`All the fractions are ${parts(d)}, so the parts are the same size.`, `Compare the top numbers: ${ns.slice().sort((x, y) => x - y).join(", ")}.`, `${f(right, d)} has the ${biggest ? "most" : "fewest"} parts.`],
    mistakes: ns.filter((n) => n !== right).map((n) => ({ answer: f(n, d), key: "same-denominator-compare", label: "Mixes up which fraction is bigger when the bottom numbers are the same",
      says: `${f(n, d)} is ${fracWords(n, d)}, which is ${n < right ? "fewer" : "more"} than ${fracWords(right, d)}.` })),
  };
}

/* Problems mixing the Year 3 ideas. Each has a calculation the tests check separately. */
export const Y3_PROBLEMS = [
  { id: "pizza", text: "{name} eats {a}⁄{d} of a pizza and {name2} eats {b}⁄{d}. What fraction of the pizza do they eat altogether?", kind: "fraction" },
  { id: "chocolate", text: "A bar of chocolate has {d} equal pieces. {name} eats {a} of them. What fraction of the bar is left?", kind: "fraction" },
  { id: "sweets", text: "There are {t} sweets in a bag. {name} eats {a}⁄{d} of them. How many sweets does {name} eat?", kind: "number" },
  { id: "ribbon", text: "A ribbon is {t} cm long. {name} cuts off 1⁄{d} of it. How long is the piece that's left, in cm?", kind: "number" },
];

function problemsY3({ int, pick }) {
  const pr = pick(Y3_PROBLEMS);
  const [name, name2] = twoNames(pick);
  const d = pick([4, 5, 6, 8, 10]);
  const fill = (v) => pr.text.replace(/\{(\w+)\}/g, (_, k) => (k === "name" ? name : k === "name2" ? name2 : fmt(v[k])));
  if (pr.id === "pizza") {
    const a = int(1, d - 2), b = int(1, d - 1 - a);
    return {
      prompt: fill({ a, b, d }), input: "fraction", answer: frac(a + b, d),
      why: `${f(a, d)} + ${f(b, d)} = ${f(a + b, d)}.`,
      hint: "Add the two fractions. The pieces are the same size, so the bottom number stays the same.",
      steps: [`Altogether means add: ${f(a, d)} + ${f(b, d)}.`, `Add the top numbers: ${a} + ${b} = ${a + b}. The bottom stays ${d}.`, `They eat ${f(a + b, d)} of the pizza.`],
      mistakes: tidyFrac([{ answer: frac(a + b, 2 * d), ...ADDED_BOTTOMS, says: `The bottom number stays ${d}: the slices don't change size.` }], frac(a + b, d)),
    };
  }
  if (pr.id === "chocolate") {
    const a = int(1, d - 1);
    return {
      prompt: fill({ a, d }), input: "fraction", answer: frac(d - a, d),
      why: `${name} eats ${f(a, d)}, so ${f(d - a, d)} is left.`,
      hint: `The whole bar is ${f(d, d)}. How many pieces are left?`,
      steps: [`The whole bar is ${d} pieces: ${f(d, d)}.`, `${d} − ${a} = ${d - a} pieces are left.`, `So ${f(d - a, d)} of the bar is left.`],
      mistakes: tidyFrac([{ answer: frac(a, d), key: "gave-the-part-used", label: "Gives the part used instead of the part left", says: `That's how much ${name} eats. The question asks what's left.` }], frac(d - a, d)),
    };
  }
  const each = int(2, 10), t = d * each;
  if (pr.id === "sweets") {
    const a = int(1, d - 1), answer = a * each;
    return {
      prompt: fill({ t, a, d }), input: "number", answer,
      why: `${fmt(t)} ÷ ${d} = ${each}${a > 1 ? `, and ${a} × ${each} = ${answer}` : ""}.`,
      hint: `Find ${f(1, d)} of ${t} first.`,
      steps: [`${f(1, d)} of ${t} is ${t} ÷ ${d} = ${each}.`, ...(a > 1 ? [`${f(a, d)} is ${a} lots of that: ${a} × ${each} = ${answer}.`] : []), `${name} eats ${answer} sweets.`],
      mistakes: tidy([...(a > 1 ? [{ answer: each, key: "unit-only", label: "Finds one part but forgets to multiply by the top number", says: `That's ${f(1, d)} of them. ${name} eats ${f(a, d)}.` }] : []),
        { answer: t - answer, key: "found-the-rest", label: "Works out the part that's left instead of the fraction asked for", says: `That's how many are left. The question asks how many ${name} eats.` }], answer),
    };
  }
  const answer = t - each;
  return {
    prompt: fill({ t, d }), input: "number", answer,
    why: `${f(1, d)} of ${t} cm is ${each} cm, so ${t} − ${each} = ${answer} cm is left.`,
    hint: `Find ${f(1, d)} of ${t} first. Then take it away.`,
    steps: [`${f(1, d)} of ${t} is ${t} ÷ ${d} = ${each} cm.`, `Take that away: ${t} − ${each} = ${answer}.`, `The piece left is ${answer} cm.`],
    mistakes: tidy([{ answer: each, key: "gave-the-part-used", label: "Gives the part used instead of the part left", says: `That's the bit ${name} cuts off. The question asks what's left.` }], answer),
  };
}

/* ---------- Year 4 ---------- */

function equivalentY4({ int, pick, shuffle }) {
  const b = pick([2, 3, 4, 5, 6]);
  let a; do { a = int(1, b - 1); } while (gcd(a, b) !== 1);
  const m = int(2, b <= 3 ? 5 : 4);
  const big = frac(a * m, b * m);
  const kind = pick(["choice", "up", "down"]);
  if (kind === "choice") {
    const right = f(big.n, big.d);
    const added = [frac(a + m, b + m), frac(a + m - 1, b + m - 1)];
    const others = [frac(a * m, b + m), frac(a + m, b * m), frac(big.d - big.n, big.d), frac(big.n + 1, big.d), frac(big.n - 1, big.d), frac(a, b * m)];
    const usable = (list) => list.filter((x) => x.n > 0 && x.n !== x.d && !sameValue(x, frac(a, b)));
    // Always include the "add the same to top and bottom" slip, then fill up with other near misses, none worth the same.
    const pool = [...usable(added).slice(0, 1), ...shuffle(usable(others))]
      .filter((x, i, all) => all.findIndex((y) => sameValue(x, y)) === i);
    const chosen = pool.slice(0, 3).map((x) => f(x.n, x.d));
    return {
      prompt: `Which fraction is equivalent to ${f(a, b)}?`,
      input: "choice",
      answer: right,
      options: shuffle([right, ...chosen]).map((v) => ({ value: v, label: v })),
      picture: { kind: "bars", rows: [{ parts: b, shaded: a }] },
      why: `Multiply the top and bottom of ${f(a, b)} by ${m}: ${f(big.n, big.d)}.`,
      hint: "Equivalent fractions are made by multiplying (or dividing) the top and bottom by the same number.",
      steps: [`To make an equivalent fraction, multiply the top and bottom by the same number.`, `${a} × ${m} = ${big.n} and ${b} × ${m} = ${big.d}.`, `So ${f(a, b)} = ${f(big.n, big.d)}.`],
      mistakes: chosen.map((v) => {
        const [x, y] = v.split("⁄").map(Number);
        const added = x - a === y - b;
        return { answer: v, key: added ? "added-not-multiplied" : "not-equivalent", label: added ? "Adds the same number to top and bottom to make equivalent fractions" : "Changes the top and bottom by different amounts",
          says: added ? `Adding ${x - a} to the top and bottom changes the size of the fraction. Multiply instead.` : `To get ${v}, the top and bottom weren't multiplied by the same number.` };
      }),
    };
  }
  // Up: 3⁄4 = ?⁄12. Down (simplifying): 9⁄12 = ?⁄4.
  const [from, toD] = kind === "up" ? [frac(a, b), big.d] : [big, b];
  const answer = kind === "up" ? big.n : a;
  const factor = kind === "up" ? `× ${m}` : `÷ ${m}`;
  return {
    prompt: `${f(from.n, from.d)} = ${f("?", toD)}. What is the missing number?`,
    input: "number",
    answer,
    why: `The bottom number went ${factor}, so the top does too: ${from.n} ${factor} = ${answer}.`,
    hint: `What did the bottom number get ${kind === "up" ? "multiplied" : "divided"} by? Do the same to the top.`,
    steps: [`The bottom number goes from ${from.d} to ${toD}: that's ${factor}.`, `Do the same to the top: ${from.n} ${factor} = ${answer}.`, `So ${f(from.n, from.d)} = ${f(answer, toD)}.`],
    mistakes: tidy([
      { answer: from.n + (toD - from.d), key: "added-not-multiplied", label: "Adds the same number to top and bottom to make equivalent fractions", says: `The bottom number was ${kind === "up" ? "multiplied" : "divided"}, not ${kind === "up" ? "added to" : "taken from"}. Do the same to the top.` },
      { answer: from.n, key: "kept-the-same", label: "Keeps one number the same when making an equivalent fraction", says: "If the bottom number changes, the top number has to change in the same way." },
    ], answer),
  };
}

function hundredths({ int, pick }) {
  const kind = pick(["square", "count", "count", "tenths-by-ten"]);
  if (kind === "square") {
    const n = int(1, 99);
    return {
      prompt: "The square is split into 100 equal parts. What fraction is shaded?",
      input: "fraction",
      answer: frac(n, 100),
      picture: { kind: "hundred", shaded: n },
      why: `${n} of the 100 parts are shaded: ${f(n, 100)}.`,
      hint: "Each full column is 10 hundredths. Count the full columns, then the extra squares.",
      steps: [`Each small square is ${f(1, 100)}.`, `${Math.floor(n / 10)} full column${Math.floor(n / 10) === 1 ? "" : "s"} of 10 and ${n % 10} more: ${n} squares.`, `So ${f(n, 100)} is shaded.`],
      mistakes: tidyFrac([
        { answer: frac(100 - n, 100), key: "counted-unshaded", label: "Counts the parts that aren't shaded", says: "That's the part that isn't shaded." },
        ...(n < 10 ? [{ answer: frac(n, 10), key: "tenths-for-hundredths", label: "Mixes up tenths and hundredths", says: "Each small square is a hundredth, not a tenth: there are 100 of them." }] : []),
      ], frac(n, 100)),
    };
  }
  if (kind === "tenths-by-ten") {
    const n = int(1, 9);
    return {
      prompt: `What is ${f(n, 10)} ÷ 10?`,
      speak: `What is ${f(n, 10)} divided by 10?`,
      input: "fraction",
      answer: frac(n, 100),
      why: `Each tenth splits into 10 hundredths, so ${f(n, 10)} ÷ 10 = ${f(n, 100)}.`,
      hint: "Dividing a tenth into 10 equal parts makes hundredths.",
      steps: [`1 tenth ÷ 10 = 1 hundredth.`, `So ${n} tenths ÷ 10 = ${n} hundredths.`, `${f(n, 10)} ÷ 10 = ${f(n, 100)}.`],
      mistakes: tidyFrac([
        { answer: frac(n, 10), key: "did-not-divide", label: "Leaves the fraction the same when dividing by 10", says: "Dividing by 10 makes it 10 times smaller." },
        { answer: frac(n * 10, 10), key: "wrong-direction", label: "Multiplies instead of divides", says: "That's 10 times bigger. Dividing makes it smaller." },
      ], frac(n, 100)),
    };
  }
  // Count in hundredths as decimals, often crossing a tenth: 0.07, 0.08, 0.09, 0.1.
  const up = pick([true, false]);
  const cross = pick([true, false]);
  const tenth = int(0, 8);
  const start = up ? (cross ? tenth * 10 + 7 : tenth * 10 + int(1, 5)) : (cross ? tenth * 10 + 12 : tenth * 10 + int(5, 9));
  const seq = [0, 1, 2].map((i) => start + (up ? i : -i));
  const next = start + (up ? 3 : -3);
  const dec = (h) => round(h / 100);
  // Counting on from 0.09 to "0.010" is a classic slip: 0.010 is really 0.01.
  const bad = up && next % 10 === 0 ? round((next - 9) / 100) : null;
  return {
    prompt: `Count ${up ? "up" : "down"} in hundredths. What comes after ${seq.map((h) => fmt(dec(h))).join(", ")}?`,
    input: "number",
    keys: ["."],
    answer: dec(next),
    why: `${fmt(dec(seq[2]))} ${up ? "+" : "−"} 0.01 = ${fmt(dec(next))}.`,
    hint: `Each step is 1 hundredth. When the hundredths ${up ? "pass 9" : "go below 0"}, the tenths change.`,
    steps: [`Each step ${up ? "adds" : "takes away"} 1 hundredth: 0.01.`, `${fmt(dec(seq[2]))} ${up ? "+" : "−"} 0.01 = ${fmt(dec(next))}.`, ...(Math.floor(next / 10) !== Math.floor(seq[2] / 10) ? [`10 hundredths make 1 tenth, so the tenths digit ${up ? "goes up" : "goes down"}.`] : [])],
    mistakes: tidy([
      ...(bad !== null ? [{ answer: bad, key: "hundredths-past-nine", label: "Writes 10 hundredths as 0.010 instead of exchanging for a tenth", says: "10 hundredths make 1 tenth, so the tenths digit goes up." }] : []),
      { answer: dec(seq[2] + (up ? 10 : -10)), key: "counted-tenths", label: "Counts in tenths instead of hundredths", says: "That's a step of a tenth. Each step here is a hundredth: 0.01." },
      { answer: dec(seq[1]), key: "wrong-direction", label: "Counts the wrong way in a sequence", says: `That goes the other way. The numbers are getting ${up ? "bigger" : "smaller"}.` },
    ], dec(next)),
  };
}

function ofAmountY4(t) {
  if (t.pick([true, true, false])) return ofAmount(t, { year: 4 });
  // Fractions to divide quantities, backwards: 3⁄4 of a number is 18. What is the number?
  const { int, pick } = t;
  const d = pick([3, 4, 5, 6, 8, 10]);
  const n = pick([true, false]) ? 1 : int(2, d - 1);
  const each = int(2, 12), part = n * each, whole = d * each;
  return {
    prompt: `${f(n, d)} of a number is ${part}. What is the number?`,
    input: "number",
    answer: whole,
    why: `${n > 1 ? `${part} ÷ ${n} = ${each}, so ${f(1, d)} is ${each}. ` : ""}The whole is ${d} lots of ${each}: ${whole}.`,
    hint: `Find ${f(1, d)} of the number first. Then how many ${parts(d)} make a whole?`,
    steps: [...(n > 1 ? [`${f(n, d)} is ${part}, so ${f(1, d)} is ${part} ÷ ${n} = ${each}.`] : [`${f(1, d)} of the number is ${each}.`]), `The whole is ${f(d, d)}: ${d} × ${each} = ${whole}.`, `So the number is ${whole}.`],
    mistakes: tidy([
      ...(n > 1 ? [{ answer: part * d, key: "skipped-unit", label: "Multiplies by the bottom number without dividing by the top first", says: `${part} is ${n} parts, not 1. Find one part first: ${part} ÷ ${n}.` }] : []),
      { answer: part + d, key: "added", label: "Adds instead of multiplying", says: `The number is made of ${d} equal parts. Multiply, don't add.` },
      ...(part % d === 0 ? [{ answer: part / d, key: "divided", label: "Finds a fraction of the number instead of the whole", says: `${part} is part of the number, so the number is bigger than ${part}.` }] : []),
    ], whole),
  };
}

function addSubtractY4({ int, pick }) {
  const d = int(3, 12);
  const kind = pick(["over-one", "from-one", "from-whole", "three"]);
  let prompt, answer, steps, why, mistakes = [];
  if (kind === "over-one") {
    const a = int(2, d - 1), b = int(d - a + 1, d - 1);
    if (b < 1 || a + b <= d) return addSubtractY4({ int, pick });
    const sum = a + b;
    answer = frac(sum - d, d, 1);
    prompt = `What is ${f(a, d)} + ${f(b, d)}?`;
    why = `${f(a, d)} + ${f(b, d)} = ${f(sum, d)}, which is 1 whole and ${f(sum - d, d)}.`;
    steps = [`Add the top numbers: ${a} + ${b} = ${sum}. The bottom stays ${d}: ${f(sum, d)}.`, `${f(d, d)} is 1 whole, so ${f(sum, d)} = 1 ${f(sum - d, d)}.`, `You can write ${f(sum, d)} or 1 ${f(sum - d, d)}.`];
    mistakes = [{ answer: frac(sum, 2 * d), ...ADDED_BOTTOMS, says: `The bottom number stays ${d}: the parts don't change size.` }];
  } else if (kind === "from-one" || kind === "from-whole") {
    const w = kind === "from-one" ? 1 : int(2, 4);
    const a = int(1, d - 1);
    answer = frac(d - a, d, w - 1);
    prompt = `What is ${w} − ${f(a, d)}?`;
    why = `1 whole is ${f(d, d)}, and ${f(d, d)} − ${f(a, d)} = ${f(d - a, d)}${w > 1 ? `, with ${w - 1} whole${w > 2 ? "s" : ""} left over` : ""}.`;
    steps = [...(w > 1 ? [`Keep ${w - 1} of the wholes. Change 1 whole into ${parts(d)}: ${f(d, d)}.`] : [`Change 1 whole into ${parts(d)}: ${f(d, d)}.`]), `${f(d, d)} − ${f(a, d)} = ${f(d - a, d)}.`, `So ${w} − ${f(a, d)} = ${w > 1 ? `${w - 1} ${f(d - a, d)}` : f(d - a, d)}.`];
    mistakes = [
      { answer: frac(a, d, w > 1 ? w - 1 : 0), key: "gave-the-part-taken", label: "Gives the part taken away instead of what's left", says: `That's the part taken away. What's left is the rest of the whole.` },
      ...(w > 1 ? [{ answer: frac(d - a, d, w), key: "kept-all-wholes", label: "Forgets to break up a whole when taking a fraction from a whole number", says: `One of the ${w} wholes has to be broken into ${parts(d)}, so only ${w - 1} whole${w > 2 ? "s are" : " is"} left.` }] : []),
    ];
  } else {
    const a = int(2, d), b = int(1, d - 1), c = int(1, a + b - 1);
    if (c >= a + b) return addSubtractY4({ int, pick });
    const total = a + b - c;
    answer = total >= d ? frac(total - d * Math.floor(total / d), d, Math.floor(total / d)) : frac(total, d);
    prompt = `What is ${f(a, d)} + ${f(b, d)} − ${f(c, d)}?`;
    why = `${a} + ${b} − ${c} = ${total}, so the answer is ${f(total, d)}.`;
    steps = [`The bottom numbers are all ${d}, so work with the top numbers.`, `${a} + ${b} = ${a + b}, then ${a + b} − ${c} = ${total}.`, `The answer is ${f(total, d)}${answer.w && answer.n ? `, which is ${answer.w} ${f(answer.n, d)}` : answer.w ? `, which is ${answer.w}` : ""}.`];
    mistakes = [{ answer: frac(a + b + c, d), key: "added-instead", label: "Adds instead of taking away", says: `The last step takes away ${f(c, d)}.` }];
  }
  return {
    prompt,
    input: "fraction",
    mixed: true,
    answer,
    why,
    hint: "The bottom numbers are the same, so the parts are the same size. Work with the top numbers. A whole is the bottom number over itself.",
    steps,
    mistakes: tidyFrac(mistakes, answer),
  };
}

function decimalsY4({ int, pick }) {
  const kind = pick(["hundredths", "hundredths", "tenths", "back", "over-one"]);
  if (kind === "back") {
    const hund = pick([true, false]);
    const n = hund ? int(11, 99) : int(1, 9);
    if (hund && n % 10 === 0) return decimalsY4({ int, pick });
    const d = hund ? 100 : 10;
    const v = round(n / d);
    return {
      prompt: `Write ${fmt(v)} as a fraction.`,
      input: "fraction",
      answer: frac(n, d),
      why: `${fmt(v)} is ${n} ${hund ? "hundredths" : "tenths"}: ${f(n, d)}.`,
      hint: `How many decimal places? One place is tenths, two places is hundredths.`,
      steps: [`${fmt(v)} has ${hund ? "two decimal places, so it's hundredths" : "one decimal place, so it's tenths"}.`, `${fmt(v)} = ${n} ${hund ? "hundredths" : "tenths"}.`, `So ${fmt(v)} = ${f(n, d)}.`],
      mistakes: tidyFrac([
        { answer: frac(n, hund ? 10 : 100), key: "tenths-for-hundredths", label: "Mixes up tenths and hundredths", says: hund ? "Two decimal places means hundredths." : "One decimal place means tenths." },
        { answer: frac(1, n), key: "one-over", label: "Writes 1 over the digits", says: `${fmt(v)} is ${n} ${hund ? "hundredths" : "tenths"}, so ${n} goes on top.` },
      ], frac(n, d)),
    };
  }
  let n, d;
  if (kind === "hundredths") { d = 100; n = pick([int(1, 9), int(11, 99)]); if (n % 10 === 0) n += 1; }
  else if (kind === "tenths") { d = 10; n = int(1, 9); }
  else { d = pick([10, 100]); n = d === 10 ? int(11, 39) : int(101, 399); if (n % 10 === 0) n += 1; }
  const answer = round(n / d);
  const places = d === 10 ? 1 : 2;
  return {
    prompt: `Write ${f(n, d)} as a decimal.`,
    input: "number",
    keys: ["."],
    answer,
    why: `${f(n, d)} is ${n} ${d === 10 ? "tenths" : "hundredths"}: ${fmt(answer)}.`,
    hint: d === 10 ? "Tenths go in the first place after the decimal point." : "Hundredths go in the second place after the decimal point.",
    steps: [`${d === 10 ? "Tenths are the first place" : "Hundredths are the second place"} after the decimal point.`, `${n} ${d === 10 ? "tenths" : "hundredths"} ${n >= d ? `is ${Math.floor(n / d)} whole${n >= 2 * d ? "s" : ""} and ${n % d} ${d === 10 ? "tenths" : "hundredths"}` : `fill${places === 2 ? " the first two places" : "s the first place"}`}.`, `So ${f(n, d)} = ${fmt(answer)}.`],
    mistakes: tidy([
      { answer: round(n / (d === 10 ? 100 : 10)), key: "tenths-for-hundredths", label: "Mixes up tenths and hundredths", says: d === 10 ? "Tenths are only one place after the point." : `${n} hundredths: the last digit goes two places after the point.` },
      { answer: n, key: "ignored-denominator", label: "Writes the top number and ignores the bottom", says: `${f(n, d)} is less than ${n}. It's ${n} ${d === 10 ? "tenths" : "hundredths"}.` },
    ], answer),
  };
}

function quartersY4({ int, pick, shuffle }) {
  const facts = [
    { n: 1, d: 4, v: 0.25, slips: [0.14, 0.4], look: ["1⁄25", "2⁄5", "1⁄2", "3⁄4", "25⁄10"] },
    { n: 1, d: 2, v: 0.5, slips: [0.12, 0.2], look: ["1⁄5", "5⁄100", "1⁄4", "3⁄4"] },
    { n: 3, d: 4, v: 0.75, slips: [0.34, 0.3], look: ["7⁄5", "75⁄10", "1⁄4", "1⁄2"] },
  ];
  const fact = pick(facts);
  if (pick([true, false])) {
    return {
      prompt: `Write ${f(fact.n, fact.d)} as a decimal.`,
      input: "number",
      keys: ["."],
      answer: fact.v,
      picture: { kind: "hundred", shaded: fact.v * 100 },
      why: `${f(fact.n, fact.d)} of 100 is ${fact.v * 100}, so ${f(fact.n, fact.d)} = ${f(fact.v * 100, 100)} = ${fmt(fact.v)}.`,
      hint: `How many hundredths is ${f(fact.n, fact.d)}? Use the hundred square.`,
      steps: [`A whole is 100 hundredths.`, `${f(fact.n, fact.d)} of 100 is ${fact.v * 100}, so ${f(fact.n, fact.d)} = ${f(fact.v * 100, 100)}.`, `${f(fact.v * 100, 100)} = ${fmt(fact.v)}.`],
      mistakes: tidy(fact.slips.map((s) => ({ answer: s, key: "digits-as-decimal", label: `Writes the digits of a fraction after the decimal point (1⁄4 as 0.14)`,
        says: `${f(fact.n, fact.d)} isn't made by writing its digits after the point. It's ${fact.v * 100} hundredths.` })), fact.v),
    };
  }
  const right = f(fact.n, fact.d);
  const wrongs = shuffle(fact.look).slice(0, 3);
  return {
    prompt: `Which fraction is the same as ${fmt(fact.v)}?`,
    input: "choice",
    answer: right,
    options: shuffle([right, ...wrongs]).map((v) => ({ value: v, label: v })),
    why: `${fmt(fact.v)} is ${fact.v * 100} hundredths, and ${f(fact.v * 100, 100)} = ${right}.`,
    hint: "Remember: 0.5 is a half, 0.25 is a quarter and 0.75 is three quarters.",
    steps: [`${fmt(fact.v)} = ${f(fact.v * 100, 100)}.`, `${f(fact.v * 100, 100)} = ${right}, because ${right} of 100 is ${fact.v * 100}.`],
    mistakes: wrongs.map((w) => ({ answer: w, key: "decimal-fraction-mixup", label: "Mixes up decimals and fractions like 0.25 and 1⁄4", says: `${w} isn't ${fmt(fact.v)}. ${fmt(fact.v)} is ${fact.v * 100} hundredths.` })),
  };
}

const PLACE_NAME = { 1: "ones", 0.1: "tenths", 0.01: "hundredths", 10: "tens" };

function divideTenHundred({ int, pick, shuffle }) {
  if (pick([true, true, false])) {
    const p = pick([10, 100]);
    const n = p === 10 ? pick([int(1, 9), int(11, 99)]) : pick([int(1, 9), int(11, 99)]);
    const answer = round(n / p);
    return {
      prompt: `What is ${n} ÷ ${p}?`,
      speak: `What is ${n} divided by ${p}?`,
      input: "number",
      keys: ["."],
      answer,
      why: `÷ ${p} moves every digit ${p === 10 ? "1 place" : "2 places"} to the right: ${fmt(answer)}.`,
      hint: `Dividing by ${p} makes the number ${p} times smaller. The digits move ${p === 10 ? "1 place" : "2 places"} to the right.`,
      steps: [`${p} has ${p === 10 ? "1 zero" : "2 zeros"}, so the digits move ${p === 10 ? "1 place" : "2 places"} to the right.`, `${n} ÷ ${p} = ${fmt(answer)}.`, `Check: ${fmt(answer)} × ${p} = ${n}.`],
      mistakes: tidy([
        { answer: round(n / (p === 10 ? 100 : 10)), key: "wrong-places", label: "Moves digits the wrong number of places when multiplying or dividing by 10, 100 or 1,000", says: `Dividing by ${p} moves the digits ${p === 10 ? "1 place" : "2 places"}, one for each zero.` },
        { answer: n * p, key: "wrong-direction", label: "Moves digits the wrong way when multiplying or dividing by 10, 100 or 1,000", says: "Dividing makes the number smaller." },
      ], answer),
    };
  }
  // The value of a digit in the answer.
  const n = int(101, 999);
  if (n % 10 === 0) return divideTenHundred({ int, pick, shuffle });
  const v = round(n / 100);
  const digits = String(n).split("");
  const i = pick([1, 2].filter((x) => digits[x] !== "0" && digits.indexOf(digits[x]) === x));
  if (i === undefined) return divideTenHundred({ int, pick, shuffle });
  const dgt = digits[i];
  const place = [1, 0.1, 0.01][i];
  const label = (pl) => `${dgt} ${PLACE_NAME[pl]}`;
  const options = [1, 0.1, 0.01, 10];
  return {
    prompt: `${n} ÷ 100 = ${fmt(v)}. What is the value of the ${dgt} in ${fmt(v)}?`,
    input: "choice",
    answer: label(place),
    options: shuffle(options).map((pl) => ({ value: label(pl), label: label(pl) })),
    why: `In ${fmt(v)} the ${dgt} is ${i === 1 ? "the first" : "the second"} digit after the decimal point: ${PLACE_NAME[place]}.`,
    hint: "After the decimal point come tenths, then hundredths.",
    steps: [`${fmt(v)} has ${digits[0]} ones, ${digits[1]} tenths and ${digits[2]} hundredths.`, `So the ${dgt} is worth ${label(place)}.`],
    mistakes: options.filter((pl) => pl !== place).map((pl) => ({ answer: label(pl), key: "decimal-place-value", label: "Mixes up tenths and hundredths",
      says: `The places after the point are tenths, then hundredths. The ${dgt} is in the ${PLACE_NAME[place]} place.` })),
  };
}

function roundingY4({ int }) {
  const whole = int(0, 30), t = int(1, 9);
  const x = round(whole + t / 10);
  const answer = t >= 5 ? whole + 1 : whole;
  return {
    prompt: `Round ${fmt(x)} to the nearest whole number.`,
    input: "number",
    answer,
    picture: { kind: "number-line", from: whole, to: whole + 1, divisions: 10, marker: null, point: x },
    why: `${fmt(x)} is ${t === 5 ? "exactly halfway, and halfway rounds up" : `nearer to ${answer}`}, so it rounds to ${answer}.`,
    hint: `${fmt(x)} is between ${whole} and ${whole + 1}. Look at the tenths digit: 5 or more rounds up.`,
    steps: [`${fmt(x)} is between ${whole} and ${whole + 1}.`, `The tenths digit is ${t}. ${t >= 5 ? "5 or more, so round up" : "Less than 5, so round down"}.`, `${fmt(x)} rounds to ${answer}.`],
    mistakes: tidy([
      { answer: t >= 5 ? whole : whole + 1, key: t === 5 ? "halfway-down" : "rounded-wrong-way", label: t === 5 ? "Rounds a halfway number down" : "Rounds the wrong way", says: t === 5 ? "Exactly halfway always rounds up." : `${fmt(x)} is nearer to ${answer}.` },
      { answer: whole * 10 + t, key: "ignored-point", label: "Ignores the decimal point", says: `${fmt(x)} is less than ${whole + 1}, not ${whole * 10 + t}.` },
    ], answer),
  };
}

function compareDecimalsY4({ int, pick, shuffle }) {
  const places = pick([1, 2, 2]);
  const whole = pick([0, 0, int(1, 9)]);
  const scale = places === 1 ? 10 : 100;
  const biggest = pick([true, false]);
  let parts;
  do {
    parts = Array.from({ length: 4 }, () => int(places === 1 ? 1 : 10, scale - 1));
  } while (new Set(parts).size < 4 || (places === 2 && parts.some((p) => p % 10 === 0)));
  // Make the trap likely: one number with a big last digit but a small first digit.
  if (places === 2) parts[3] = int(1, 3) * 10 + int(7, 9);
  if (new Set(parts).size < 4) return compareDecimalsY4({ int, pick, shuffle });
  const values = parts.map((p) => round(whole + p / scale));
  const right = biggest ? Math.max(...values) : Math.min(...values);
  const lastDigit = (v) => Math.round(v * scale) % 10;
  const trap = places === 2 ? values.reduce((a, b) => ((biggest ? lastDigit(b) > lastDigit(a) : lastDigit(b) < lastDigit(a)) ? b : a)) : null;
  return {
    prompt: `Which number is the ${biggest ? "biggest" : "smallest"}?`,
    input: "choice",
    answer: right,
    options: shuffle(values).map((v) => ({ value: v, label: fmt(v) })),
    why: `${places === 2 ? "Compare the tenths first, then the hundredths" : "Compare the tenths"}: ${fmt(right)} is the ${biggest ? "biggest" : "smallest"}.`,
    hint: `The ${whole ? "ones are" : "whole part is"} the same, so compare the tenths digit first.${places === 2 ? " Only look at the hundredths if the tenths are the same." : ""}`,
    steps: [`The whole numbers are all ${whole}, so look at the tenths.`, `Tenths: ${values.map((v) => `${fmt(v)} has ${Math.floor(Math.round(v * scale) / (scale / 10)) % 10}`).join(", ")}.`, `So ${fmt(right)} is the ${biggest ? "biggest" : "smallest"}.`],
    mistakes: values.filter((v) => v !== right).map((v) => ({ answer: v,
      key: v === trap && trap !== right ? "last-digit-first" : "compare-decimals",
      label: v === trap && trap !== right ? "Compares the last digit of decimals instead of the tenths first" : "Mixes up which decimal is bigger",
      says: v === trap && trap !== right ? `${fmt(v)} has a ${biggest ? "big" : "small"} hundredths digit, but the tenths matter more. Compare the tenths first.` : `Look at the tenths: ${fmt(v)} is ${v < right ? "smaller" : "bigger"} than ${fmt(right)}.` })),
  };
}

/* Money and measures with up to 2 decimal places. */
export const MONEY_PROBLEMS = [
  { id: "buy-two", text: "{name} buys a pen for £{a} and a notebook for £{b}. How much does {name} spend altogether?", money: true },
  { id: "change", text: "{name} has £{a} and spends £{b}. How much is left?", money: true },
  { id: "share", text: "{name} shares £{a} equally between {n} friends. How much does each friend get?", money: true },
  { id: "plank", text: "A plank is {a} m long. {name} cuts off {b} m. How long is the rest, in metres?", money: false },
  { id: "jug", text: "A jug holds {a} litres. {name} pours in another {b} litres. How much is in the jug now, in litres?", money: false },
];

function moneyMeasure({ int, pick }) {
  const pr = pick(MONEY_PROBLEMS);
  const name = pick(NAMES);
  const pence = (lo, hi) => int(lo, hi);
  let a, b, n, answer, steps;
  const show = (v) => (pr.money ? fmtMoney(v) : fmt(v));
  if (pr.id === "share") {
    n = pick([2, 4, 5, 10]);
    const each = pence(15, 250);
    a = round((each * n) / 100);
    answer = round(each / 100);
    steps = [`Share means divide: £${show(a)} ÷ ${n}.`, `£${show(a)} is ${Math.round(a * 100)}p, and ${Math.round(a * 100)}p ÷ ${n} = ${each}p.`, `${each}p = £${show(answer)}.`];
  } else if (pr.id === "change" || pr.id === "plank") {
    a = round(pence(300, 999) / 100);
    b = round(pence(105, Math.round(a * 100) - 50) / 100);
    answer = round(a - b);
    steps = [`Take away: ${pr.money ? "£" : ""}${show(a)} − ${pr.money ? "£" : ""}${show(b)}.`, `Line up the decimal points and take away, exchanging when you need to.`, `${pr.money ? "£" : ""}${show(a)} − ${pr.money ? "£" : ""}${show(b)} = ${pr.money ? "£" : ""}${show(answer)}.`];
  } else {
    a = round(pence(105, 499) / 100);
    b = round(pence(105, 499) / 100);
    answer = round(a + b);
    steps = [`Add: ${pr.money ? "£" : ""}${show(a)} + ${pr.money ? "£" : ""}${show(b)}.`, `Line up the decimal points and add, exchanging when you need to.`, `${pr.money ? "£" : ""}${show(a)} + ${pr.money ? "£" : ""}${show(b)} = ${pr.money ? "£" : ""}${show(answer)}.`];
  }
  const text = pr.text.replace(/\{(\w+)\}/g, (_, k) => (k === "name" ? name : k === "n" ? String(n) : show({ a, b }[k])));
  const unit = pr.money ? "£" : "";
  const wholeOnly = pr.id === "share" ? null : pr.id === "change" || pr.id === "plank" ? Math.floor(a) - Math.floor(b) : Math.floor(a) + Math.floor(b);
  return {
    prompt: text,
    input: "number",
    keys: ["."],
    money: pr.money,
    answer,
    why: steps[steps.length - 1],
    hint: pr.id === "share" ? "Change the pounds to pence first, then divide." : "Line up the decimal points, then work column by column.",
    steps,
    mistakes: tidy([
      ...(wholeOnly !== null ? [{ answer: wholeOnly, key: "ignored-decimals", label: "Works with the whole numbers and ignores the decimals", says: `Don't forget the part after the decimal point: ${unit}${show(answer)} isn't a whole number.` }] : []),
      ...(pr.id === "share" ? [{ answer: round(a * n), key: "multiplied", label: "Multiplies instead of dividing when sharing", says: "Sharing means dividing, so each friend gets less than the total." }] : []),
    ], answer),
  };
}

/* ---------- The skills ---------- */

const Y3 = { year: 3, strand: "fractions" };
const Y4 = { year: 4, strand: "fractions" };

export const FRACTIONS = [
  { ...Y3, id: "y3-fr-tenths", title: "Tenths: count them and make them",
    statement: "Count up and down in tenths; recognise that tenths arise from dividing an object into 10 equal parts and in dividing one-digit numbers or quantities by 10.",
    make: tenths },
  { ...Y3, id: "y3-fr-shaded", rtp: "3F–1", title: "What fraction is shaded?",
    statement: "Recognise and use fractions as numbers: unit fractions and non-unit fractions with small denominators.",
    make: shaded },
  { ...Y3, id: "y3-fr-of-amount", rtp: "3F–2", title: "Fractions of a set of objects",
    statement: "Recognise, find and write fractions of a discrete set of objects: unit fractions and non-unit fractions with small denominators.",
    make: (t) => ofAmount(t, { year: 3 }) },
  { ...Y3, id: "y3-fr-number-line", rtp: "3F–3", title: "Fractions on a number line",
    statement: "Recognise and use fractions as numbers: unit fractions and non-unit fractions with small denominators.",
    make: numberLine },
  { ...Y3, id: "y3-fr-equivalent", title: "Equivalent fractions with diagrams",
    statement: "Recognise and show, using diagrams, equivalent fractions with small denominators.",
    make: equivalentY3 },
  { ...Y3, id: "y3-fr-add-subtract", rtp: "3F–4", title: "Add and take away fractions within one whole",
    statement: "Add and subtract fractions with the same denominator within one whole.",
    make: addSubtractY3 },
  { ...Y3, id: "y3-fr-compare", title: "Compare and order fractions",
    statement: "Compare and order unit fractions, and fractions with the same denominators.",
    make: compareY3 },
  { ...Y3, id: "y3-fr-problems", title: "Fraction problems",
    statement: "Solve problems that involve all of the above.",
    make: problemsY3 },

  { ...Y4, id: "y4-fr-equivalent", title: "Families of equivalent fractions",
    statement: "Recognise and show, using diagrams, families of common equivalent fractions.",
    make: equivalentY4 },
  { ...Y4, id: "y4-fr-hundredths", title: "Hundredths: count them and make them",
    statement: "Count up and down in hundredths; recognise that hundredths arise when dividing an object by 100 and dividing tenths by 10.",
    make: hundredths },
  { ...Y4, id: "y4-fr-of-amount", title: "Fractions of amounts, forwards and backwards",
    statement: "Solve problems involving increasingly harder fractions to calculate quantities, and fractions to divide quantities, including non-unit fractions where the answer is a whole number.",
    make: ofAmountY4 },
  { ...Y4, id: "y4-fr-add-subtract", rtp: "4F–3", title: "Add and take away fractions, past one whole",
    statement: "Add and subtract fractions with the same denominator.",
    make: addSubtractY4 },
  { ...Y4, id: "y4-fr-decimals", title: "Tenths and hundredths as decimals",
    statement: "Recognise and write decimal equivalents of any number of tenths or hundredths.",
    make: decimalsY4 },
  { ...Y4, id: "y4-fr-quarters", title: "A half, a quarter and three quarters as decimals",
    statement: "Recognise and write decimal equivalents to ¼, ½, ¾.",
    make: quartersY4 },
  { ...Y4, id: "y4-fr-divide-10-100", title: "Divide by 10 and 100 to make decimals",
    statement: "Find the effect of dividing a one- or two-digit number by 10 and 100, identifying the value of the digits in the answer as ones, tenths and hundredths.",
    make: divideTenHundred },
  { ...Y4, id: "y4-fr-rounding", title: "Round decimals to the nearest whole number",
    statement: "Round decimals with 1 decimal place to the nearest whole number.",
    make: roundingY4 },
  { ...Y4, id: "y4-fr-compare-decimals", title: "Compare decimals",
    statement: "Compare numbers with the same number of decimal places up to 2 decimal places.",
    make: compareDecimalsY4 },
  { ...Y4, id: "y4-fr-money-measure", title: "Money and measure problems with decimals",
    statement: "Solve simple measure and money problems involving fractions and decimals to 2 decimal places.",
    make: moneyMeasure },
];
