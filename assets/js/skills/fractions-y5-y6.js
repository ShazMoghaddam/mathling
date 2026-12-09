/* Fractions (including decimals and percentages), Years 5 and 6: equivalent fractions, mixed numbers, adding,
   taking away, multiplying and dividing fractions, thousandths, rounding and ordering decimals, multiplying and
   dividing decimals, fractions as division, and percentages as parts per hundred.

   Every skill quotes its statement from the DfE mathematics programmes of study word for word (without the bracketed
   examples), and carries its ready-to-progress code from the DfE's mathematics guidance (2020) where one clearly
   applies.

   Fraction answers are marked by value. When a question asks for a particular form (simplest, a mixed number or an
   improper fraction), the right amount in another form is "nearly there": see form in engine.js. */

import { fmt, frac, gcd, sameValue, fmtMoney, fracWords } from "../engine.js";
import { NAMES } from "./add-subtract.js";
import { f, round, parts, tidyFrac, tidy } from "./fractions.js";

const lcm = (a, b) => (a * b) / gcd(a, b);
/** The simplest form of n⁄d, as a mixed number when it's more than 1. */
function simplest(n, d) {
  const g = gcd(n, d) || 1;
  const [sn, sd] = [n / g, d / g];
  return frac(sn % sd, sd, Math.floor(sn / sd));
}
/** Text for a fraction that might be more than 1: 7⁄4 is "1 3⁄4". */
const mixedText = ({ w, n, d }) => (w && n ? `${w} ${f(n, d)}` : w ? String(w) : f(n, d));
const improper = ({ w, n, d }) => w * d + n;

/* ---------- Year 5 ---------- */

/** Thirds, sixths and twelfths; quarters and eighths; fifths and tenths: bottom numbers that are multiples of one. */
const FAMILIES = [[2, 4, 8], [3, 6, 12], [2, 6, 12], [4, 12], [5, 10, 20], [3, 9], [2, 10], [2, 4, 12], [5, 10]];

function compareY5({ int, pick, shuffle }) {
  const family = pick(FAMILIES);
  const biggest = pick([true, false]);
  let big, list;
  do {
    list = Array.from({ length: 4 }, () => pick(family)).map((d) => ({ n: int(1, d - 1), d }));
    big = list.reduce((acc, x) => lcm(acc, x.d), 1);
  } while (new Set(list.map((x) => (x.n * big) / x.d)).size < 4 || new Set(list.map((x) => x.d)).size < 2);
  const value = (x) => x.n / x.d;
  const right = list.reduce((a, b) => ((biggest ? value(b) > value(a) : value(b) < value(a)) ? b : a));
  const label = (x) => f(x.n, x.d);
  // The tempting slip: judging by the top number alone.
  const byTop = list.reduce((a, b) => ((biggest ? b.n > a.n : b.n < a.n) ? b : a));
  return {
    prompt: `Which fraction is the ${biggest ? "biggest" : "smallest"}?`,
    input: "choice",
    answer: label(right),
    options: list.map((x) => ({ value: label(x), label: label(x) })),
    why: `Change them all to ${parts(big)}: ${list.map((x) => `${label(x)} = ${f((x.n * big) / x.d, big)}`).join(", ")}.`,
    hint: `${big} is a multiple of every bottom number here. Change them all to ${parts(big)}, then compare the top numbers.`,
    steps: [`Every bottom number goes into ${big}, so change them all to ${parts(big)}.`, list.filter((x) => x.d !== big).map((x) => `${label(x)} = ${f((x.n * big) / x.d, big)}`).join(", ") + ".", `So ${label(right)} is the ${biggest ? "biggest" : "smallest"}.`],
    mistakes: list.filter((x) => x !== right).map((x) => ({ answer: label(x),
      key: x === byTop ? "compared-tops" : "compare-fractions",
      label: x === byTop ? "Compares fractions by their top numbers when the bottom numbers are different" : "Mixes up which fraction is bigger",
      says: x === byTop ? `${label(x)} has a ${biggest ? "big" : "small"} top number, but the parts are a different size. Change them to ${parts(big)} first.`
        : `${label(x)} = ${f((x.n * big) / x.d, big)}, which is ${value(x) < value(right) ? "smaller" : "bigger"} than ${f((right.n * big) / right.d, big)}.` })),
  };
}

function equivalentY5({ int, pick }) {
  const kind = pick(["hundredths", "hundredths", "family"]);
  let a, b, to;
  if (kind === "hundredths") { b = pick([2, 4, 5, 10, 20, 25, 50]); to = 100; }
  else { b = pick([3, 4, 5, 6]); to = b * int(2, 6); }
  do { a = int(1, b - 1); } while (gcd(a, b) !== 1);
  const m = to / b;
  const down = pick([true, false, false]);
  const [from, toD, answer] = down ? [frac(a * m, to), b, a] : [frac(a, b), to, a * m];
  const op = down ? `÷ ${m}` : `× ${m}`;
  return {
    prompt: `${f(from.n, from.d)} = ${f("?", toD)}. What is the missing number?`,
    input: "number",
    answer,
    picture: kind === "hundredths" ? { kind: "hundred", shaded: (a * 100) / b } : { kind: "bars", rows: [{ parts: b, shaded: a }, { parts: to, shaded: a * m }] },
    why: `${from.d} ${op} = ${toD}, so ${from.n} ${op} = ${answer}.`,
    hint: `What has the bottom number been ${down ? "divided" : "multiplied"} by? Do the same to the top.`,
    steps: [`The bottom number goes from ${from.d} to ${toD}: that's ${op}.`, `Do the same to the top: ${from.n} ${op} = ${answer}.`, `So ${f(from.n, from.d)} = ${f(answer, toD)}.`],
    mistakes: tidy([
      { answer: from.n + (toD - from.d), key: "added-not-multiplied", label: "Adds the same number to top and bottom to make equivalent fractions", says: `The bottom number was ${down ? "divided" : "multiplied"}, not ${down ? "taken from" : "added to"}. Do the same to the top.` },
      { answer: from.n, key: "kept-the-same", label: "Keeps one number the same when making an equivalent fraction", says: "If the bottom number changes, the top number has to change in the same way." },
    ], answer),
  };
}

function mixedImproper({ int, pick }) {
  const d = int(2, 12);
  const w = int(1, 5);
  let n; do { n = int(1, d - 1); } while (gcd(n, d) !== 1);
  const total = w * d + n;
  if (pick([true, false])) {
    // Improper to mixed.
    return {
      prompt: `Write ${f(total, d)} as a mixed number.`,
      input: "fraction",
      mixed: true,
      form: "mixed",
      start: frac(total, d),
      answer: frac(n, d, w),
      why: `${total} ÷ ${d} = ${w} remainder ${n}: ${w} wholes and ${f(n, d)} left.`,
      hint: `How many lots of ${d} ${parts(d)} make a whole? How many wholes can you make from ${total}?`,
      steps: [`Each whole is ${f(d, d)}.`, `${total} ÷ ${d} = ${w} remainder ${n}: that's ${w} whole${w > 1 ? "s" : ""} and ${fracWords(n, d)} left.`, `So ${f(total, d)} = ${w} ${f(n, d)}.`],
      mistakes: tidyFrac([
        { answer: frac(d - n, d, w), key: "remainder-flipped", label: "Writes the parts still needed instead of the remainder", says: `After ${w} whole${w > 1 ? "s" : ""}, there ${n === 1 ? "is" : "are"} ${fracWords(n, d)} left, not ${d - n}.` },
        { answer: frac(n, d, w + 1), key: "one-whole-too-many", label: "Makes one whole too many from an improper fraction", says: `${w + 1} wholes would need ${(w + 1) * d} ${parts(d)}, but there are only ${total}.` },
      ], frac(n, d, w)),
    };
  }
  return {
    prompt: `Write ${w} ${f(n, d)} as an improper fraction.`,
    input: "fraction",
    mixed: true,
    form: "improper",
    start: frac(n, d, w),
    answer: frac(total, d),
    why: `${w} whole${w > 1 ? "s" : ""} is ${w * d} ${parts(d)}, and ${w * d} + ${n} = ${total}: ${f(total, d)}.`,
    hint: `How many ${parts(d)} are in 1 whole? And in ${w} wholes?`,
    steps: [`Each whole is ${d} ${parts(d)}, so ${w} whole${w > 1 ? "s" : ""} ${w > 1 ? "are" : "is"} ${w} × ${d} = ${w * d} ${parts(d)}.`, `Add the ${fracWords(n, d)}: ${w * d} + ${n} = ${total}.`, `So ${w} ${f(n, d)} = ${f(total, d)}.`],
    mistakes: tidyFrac([
      { answer: frac(w + n, d), key: "added-whole", label: "Adds the whole number to the top instead of multiplying first", says: `Each whole is ${d} ${parts(d)}, not 1. Multiply ${w} by ${d} first.` },
      { answer: frac(w * d, d), key: "forgot-the-parts", label: "Forgets to add the extra parts when changing to an improper fraction", says: `That's just the wholes. Add the ${fracWords(n, d)} too.` },
    ], frac(total, d)),
  };
}

function addSubtractY5({ int, pick }) {
  const family = pick(FAMILIES);
  const big = Math.max(...family);
  const small = pick(family.filter((d) => d !== big));
  const add = pick([true, true, false]);
  const m = big / small;
  let a, b, top;
  if (add) { a = int(1, small - 1); b = int(1, big - 1); top = a * m + b; if (gcd(b, big) !== 1) return addSubtractY5({ int, pick }); }
  else {
    // Keep it positive: a⁄small − b⁄big, or the other way round.
    a = int(1, small - 1); b = int(1, a * m - 1); top = a * m - b;
    if (top <= 0 || gcd(b, big) !== 1) return addSubtractY5({ int, pick });
  }
  const answer = simplest(top, big);
  const flip = pick([true, false]);
  const first = flip && add ? f(b, big) : f(a, small);
  const second = flip && add ? f(a, small) : f(b, big);
  const words = { a: f(a, small), b: f(b, big), converted: f(a * m, big) };
  return {
    prompt: `What is ${first} ${add ? "+" : "−"} ${second}?`,
    input: "fraction",
    mixed: true,
    answer,
    picture: { kind: "bars", rows: [{ parts: small, shaded: a }, { parts: big, shaded: a * m }] },
    why: `${words.a} = ${words.converted}, and ${add ? `${words.converted} + ${words.b}` : `${words.converted} − ${words.b}`} = ${f(top, big)}${answer.w || gcd(top, big) > 1 ? `, which is ${mixedText(answer)}` : ""}.`,
    hint: `Make the bottom numbers the same first. ${small} goes into ${big}, so change the ${parts(small)} into ${parts(big)}.`,
    steps: [
      `${small} × ${m} = ${big}, so change ${words.a} into ${parts(big)}: ${words.a} = ${words.converted}.`,
      `${add ? "Add" : "Take away"} the top numbers: ${add ? `${a * m} + ${b}` : `${a * m} − ${b}`} = ${top}, so the answer is ${f(top, big)}.`,
      ...(answer.w || gcd(top, big) > 1 ? [`${f(top, big)} = ${mixedText(answer)}. Either way is right.`] : []),
    ],
    mistakes: tidyFrac([
      { answer: add ? frac(a + b, small + big) : frac(Math.abs(a - b), Math.abs(big - small) || 1), key: "added-denominators", label: "Adds (or takes away) the bottom numbers when adding fractions",
        says: "Don't add or take away the bottom numbers. Make them the same first, then work with the tops." },
      { answer: add ? frac(a + b, big) : frac(Math.abs(a - b), big), key: "no-conversion", label: "Changes the bottom number but not the top when making fractions the same",
        says: `When ${words.a} becomes ${parts(big)}, the top number changes too: ${words.a} = ${words.converted}.` },
    ].filter((x) => x.answer.n > 0), answer),
  };
}

function multiplyWhole({ int, pick }) {
  const d = int(3, 10);
  let n; do { n = int(1, d - 1); } while (gcd(n, d) !== 1);
  const k = int(2, 6);
  const mixedStart = pick([true, false, false]);
  const w = mixedStart ? int(1, 3) : 0;
  const startTop = w * d + n;
  const top = startTop * k;
  const answer = simplest(top, d);
  const start = mixedStart ? `${w} ${f(n, d)}` : f(n, d);
  return {
    prompt: `What is ${start} × ${k}?`,
    input: "fraction",
    mixed: true,
    answer,
    picture: mixedStart ? undefined : { kind: "bars", rows: [{ parts: d, shaded: n }] },
    why: `${k} lots of ${mixedStart ? f(startTop, d) : f(n, d)} is ${f(top, d)}${answer.w ? `, which is ${mixedText(answer)}` : ""}.`,
    hint: `Multiply the top number by ${k}. The size of the parts, the bottom number, stays the same.`,
    steps: [
      ...(mixedStart ? [`Change ${start} to an improper fraction: ${w} × ${d} + ${n} = ${startTop}, so it's ${f(startTop, d)}.`] : []),
      `${k} lots of ${f(startTop, d)}: ${startTop} × ${k} = ${top} ${parts(d)}, so ${f(top, d)}.`,
      answer.w || gcd(top, d) > 1 ? `${f(top, d)} = ${mixedText(answer)}. Either way is right.` : `So ${start} × ${k} = ${f(top, d)}.`,
    ],
    mistakes: tidyFrac([
      { answer: frac(startTop * k, d * k), key: "multiplied-both", label: "Multiplies the top and the bottom by the whole number", says: `Multiplying the bottom by ${k} too gives an equivalent fraction, the same size. ${k} lots should be bigger.` },
      ...(mixedStart ? [{ answer: frac(n * k, d, w), key: "only-the-fraction", label: "Multiplies only the fraction part of a mixed number", says: `The ${w} whole${w > 1 ? "s" : ""} need multiplying by ${k} too.` }] : []),
    ], answer),
  };
}

function decimalsToFractions({ int, pick }) {
  const d = pick([10, 100, 100, 1000]);
  let n; do { n = int(1, d - 1); } while (n % 10 === 0);
  const v = round(n / d);
  const name = parts(d);
  return {
    prompt: `Write ${fmt(v)} as a fraction.`,
    input: "fraction",
    answer: frac(n, d),
    why: `${fmt(v)} is ${fracWords(n, d)}: ${f(n, d)}.`,
    hint: "Count the decimal places: one place is tenths, two is hundredths, three is thousandths.",
    steps: [`${fmt(v)} has ${Math.log10(d)} decimal place${d > 10 ? "s" : ""}, so it's ${name}.`, `${fmt(v)} = ${fracWords(n, d)}.`, `So ${fmt(v)} = ${f(n, d)}.`],
    mistakes: tidyFrac([
      { answer: frac(n, d === 10 ? 100 : d / 10), key: "wrong-place", label: "Mixes up tenths, hundredths and thousandths", says: `${fmt(v)} has ${Math.log10(d)} decimal place${d > 10 ? "s" : ""}, so it's ${name}.` },
      { answer: frac(1, n), key: "one-over", label: "Writes 1 over the digits", says: `${fmt(v)} is ${fracWords(n, d)}, so ${n} goes on top.` },
    ], frac(n, d)),
  };
}

function thousandths({ int, pick, shuffle }) {
  const kind = pick(["write", "count", "digit"]);
  if (kind === "write") {
    let n; do { n = int(1, 999); } while (n % 10 === 0);
    const answer = round(n / 1000);
    return {
      prompt: `Write ${f(n, 1000)} as a decimal.`,
      input: "number",
      keys: ["."],
      answer,
      why: `${n} thousandths is ${fmt(answer)}: thousandths are the third place after the point.`,
      hint: "Thousandths are the third place after the decimal point. Fill any empty places with 0.",
      steps: ["Thousandths are the third place after the decimal point.", `${n} thousandths: ${n < 10 ? "use 0 to hold the tenths and hundredths places" : n < 100 ? "use 0 to hold the tenths place" : "it fills all three places"}.`, `So ${f(n, 1000)} = ${fmt(answer)}.`],
      mistakes: tidy([
        { answer: round(n / 100), key: "wrong-place", label: "Mixes up tenths, hundredths and thousandths", says: "That's hundredths. Thousandths need three places after the point." },
        { answer: round(n / 10), key: "wrong-place-2", label: "Writes the digits straight after the point without placeholders", says: "Thousandths need three places after the point. Put 0s in the empty places." },
      ], answer),
    };
  }
  if (kind === "count") {
    const up = pick([true, false]);
    const start = up ? int(0, 8) * 10 + 7 : int(1, 9) * 10 + 2;
    const seq = [0, 1, 2].map((i) => start + (up ? i : -i));
    const next = start + (up ? 3 : -3);
    const v = (t) => round(1 + t / 1000);
    return {
      prompt: `Count ${up ? "up" : "down"} in thousandths. What comes after ${seq.map((t) => fmt(v(t))).join(", ")}?`,
      input: "number",
      keys: ["."],
      answer: v(next),
      why: `${fmt(v(seq[2]))} ${up ? "+" : "−"} 0.001 = ${fmt(v(next))}.`,
      hint: "Each step is 1 thousandth: the third place after the point changes by 1.",
      steps: [`Each step ${up ? "adds" : "takes away"} 1 thousandth: 0.001.`, `${fmt(v(seq[2]))} ${up ? "+" : "−"} 0.001 = ${fmt(v(next))}.`, `10 thousandths make 1 hundredth, so the hundredths digit ${up ? "goes up" : "goes down"}.`],
      mistakes: tidy([
        { answer: v(seq[2] + (up ? 10 : -10)), key: "counted-hundredths", label: "Counts in hundredths instead of thousandths", says: "That's a step of a hundredth. Each step here is a thousandth: 0.001." },
        { answer: v(seq[1]), key: "wrong-direction", label: "Counts the wrong way in a sequence", says: `That goes the other way. The numbers are getting ${up ? "bigger" : "smaller"}.` },
      ], v(next)),
    };
  }
  let n; do { n = int(1001, 9999); } while (new Set(String(n).slice(1)).size < 3 || String(n).slice(1).includes("0"));
  const v = round(n / 1000);
  const digits = String(n).split("");
  const i = int(1, 3);
  const names = ["ones", "tenths", "hundredths", "thousandths"];
  const label = (k) => `${digits[i]} ${names[k]}`;
  return {
    prompt: `What is the value of the ${digits[i]} in ${fmt(v)}?`,
    input: "choice",
    answer: label(i),
    options: shuffle([0, 1, 2, 3]).map((k) => ({ value: label(k), label: label(k) })),
    why: `After the point come tenths, hundredths, then thousandths. The ${digits[i]} is in the ${names[i]} place.`,
    hint: "After the decimal point: tenths, hundredths, thousandths.",
    steps: [`${fmt(v)} has ${digits[0]} ones, ${digits[1]} tenths, ${digits[2]} hundredths and ${digits[3]} thousandths.`, `So the ${digits[i]} is worth ${label(i)}.`],
    mistakes: [0, 1, 2, 3].filter((k) => k !== i).map((k) => ({ answer: label(k), key: "decimal-place-value", label: "Mixes up tenths, hundredths and thousandths",
      says: `Count the places after the point: tenths, hundredths, thousandths. The ${digits[i]} is ${i === 1 ? "first" : i === 2 ? "second" : "third"}.` })),
  };
}

function roundingY5({ int, pick }) {
  const whole = int(0, 40);
  let h; do { h = int(1, 99); } while (h % 10 === 0);
  const x = round(whole + h / 100);
  const toWhole = pick([true, false]);
  const tenths = Math.floor(h / 10), hundredths = h % 10;
  const answer = toWhole ? (tenths >= 5 ? whole + 1 : whole) : round(whole + (tenths + (hundredths >= 5 ? 1 : 0)) / 10);
  const other = toWhole ? (tenths >= 5 ? whole : whole + 1) : round(whole + (tenths + (hundredths >= 5 ? 0 : 1)) / 10);
  const show = (v) => (toWhole ? fmt(v) : fmt(v).includes(".") ? fmt(v) : `${fmt(v)}.0`);
  return {
    prompt: `Round ${fmt(x)} to ${toWhole ? "the nearest whole number" : "1 decimal place"}.`,
    input: "number",
    keys: toWhole ? undefined : ["."],
    answer,
    why: toWhole ? `The tenths digit is ${tenths}, so ${fmt(x)} rounds ${tenths >= 5 ? "up" : "down"} to ${answer}.` : `The hundredths digit is ${hundredths}, so ${fmt(x)} rounds ${hundredths >= 5 ? "up" : "down"} to ${show(answer)}.`,
    hint: toWhole ? "Look at the tenths digit, the first after the point. 5 or more rounds up." : "Look at the hundredths digit, the second after the point. 5 or more rounds up.",
    steps: toWhole
      ? [`${fmt(x)} is between ${whole} and ${whole + 1}.`, `The tenths digit is ${tenths}: ${tenths >= 5 ? "5 or more, so round up" : "less than 5, so round down"}.`, `${fmt(x)} rounds to ${answer}.`]
      : [`${fmt(x)} is between ${show(round(whole + tenths / 10))} and ${show(round(whole + (tenths + 1) / 10))}.`, `The hundredths digit is ${hundredths}: ${hundredths >= 5 ? "5 or more, so round up" : "less than 5, so round down"}.`, `${fmt(x)} rounds to ${show(answer)}.`],
    mistakes: tidy([
      { answer: other, key: "rounded-wrong-way", label: "Rounds the wrong way", says: `Look at the ${toWhole ? "tenths" : "hundredths"} digit to decide: ${toWhole ? tenths : hundredths} means round ${(toWhole ? tenths : hundredths) >= 5 ? "up" : "down"}.` },
      ...(toWhole ? [{ answer: round(whole + Math.round(h / 10) / 10), key: "wrong-accuracy", label: "Rounds to the wrong place", says: "That's rounded to 1 decimal place. The question asks for a whole number." }]
        : [{ answer: tenths >= 5 ? whole + 1 : whole, key: "wrong-accuracy", label: "Rounds to the wrong place", says: "That's rounded to a whole number. Keep 1 digit after the point." }]),
    ], answer),
  };
}

function orderDecimals({ int, pick, shuffle }) {
  const whole = pick([0, 0, int(1, 9)]);
  // Mix 1, 2 and 3 decimal places, so the longest number isn't always the biggest.
  let values;
  do {
    values = [round(whole + int(1, 9) / 10), round(whole + int(11, 99) / 100), round(whole + int(101, 999) / 1000), round(whole + int(1, 9) / 100)];
  } while (new Set(values).size < 4 || new Set(values.map((v) => String(v).length)).size < 3);
  const smallestFirst = pick([true, false]);
  const sorted = values.slice().sort((a, b) => (smallestFirst ? a - b : b - a));
  // The classic slip: treating the digits after the point as a whole number, so 0.405 looks bigger than 0.5.
  const afterPoint = (v) => Number(String(v).split(".")[1]);
  const bylength = values.slice().sort((a, b) => (smallestFirst ? afterPoint(a) - afterPoint(b) : afterPoint(b) - afterPoint(a)));
  const same = bylength.every((v, i) => v === sorted[i]);
  return {
    prompt: `Put these in order, ${smallestFirst ? "smallest" : "biggest"} first.`,
    input: "order",
    ends: smallestFirst ? ["Smallest", "Biggest"] : ["Biggest", "Smallest"],
    answer: sorted,
    options: shuffle(values).map((v) => ({ value: v, label: fmt(v) })),
    why: `Compare the tenths first, then hundredths, then thousandths: ${sorted.map(fmt).join(", ")}.`,
    hint: "Line up the decimal points. Compare the tenths first. You can add 0s on the end so they all have 3 places.",
    steps: [`Give them all 3 decimal places: ${values.map((v) => v.toFixed(3)).join(", ")}.`, `Now compare digit by digit, from the left.`, `${smallestFirst ? "Smallest" : "Biggest"} first: ${sorted.map(fmt).join(", ")}.`],
    mistakes: same ? [] : [{ answer: bylength, key: "longer-is-bigger", label: "Thinks a decimal with more digits is bigger (0.405 bigger than 0.5)",
      says: "More digits doesn't mean bigger. Compare the tenths first: give them all 3 places with 0s." }],
  };
}

export const Y5_DECIMAL_PROBLEMS = [
  { id: "flour", text: "A bag holds {a} kg of flour. {name} uses {b} kg. How much flour is left, in kg?", op: "-" },
  { id: "parcels", text: "One parcel weighs {a} kg and another weighs {b} kg. What do they weigh altogether, in kg?", op: "+" },
  { id: "race", text: "{name} ran 100 m in {a} seconds. A friend took {b} seconds longer. How long did the friend take, in seconds?", op: "+" },
  { id: "bottle", text: "A bottle holds {a} litres of water. {name} drinks {b} litres. How much is left, in litres?", op: "-" },
];

function decimalProblemsY5({ int, pick }) {
  const pr = pick(Y5_DECIMAL_PROBLEMS);
  const name = pick(NAMES);
  let a, b;
  if (pr.id === "race") { a = round(int(1200, 1999) / 100); b = round(int(5, 250) / 100); }
  else { a = round(int(1100, 4999) / 1000); b = round(int(105, 999) / 1000); }
  const answer = round(pr.op === "+" ? a + b : a - b);
  const text = pr.text.replace("{a}", fmt(a)).replace("{b}", fmt(b)).replaceAll("{name}", name);
  const places = Math.max(...[a, b].map((v) => (String(v).split(".")[1] ?? "").length));
  return {
    prompt: text,
    input: "number",
    keys: ["."],
    answer,
    why: `${fmt(a)} ${pr.op === "+" ? "+" : "−"} ${fmt(b)} = ${fmt(answer)}.`,
    hint: "Line up the decimal points. Fill empty places with 0s, then work column by column.",
    steps: [`${pr.op === "+" ? "Add" : "Take away"}: ${fmt(a)} ${pr.op === "+" ? "+" : "−"} ${fmt(b)}.`, `Line up the points and fill gaps with 0s: ${a.toFixed(places)} ${pr.op === "+" ? "+" : "−"} ${b.toFixed(places)}.`, `${fmt(a)} ${pr.op === "+" ? "+" : "−"} ${fmt(b)} = ${fmt(answer)}.`],
    mistakes: tidy([
      { answer: round(pr.op === "+" ? a - b : a + b), key: pr.op === "+" ? "subtracted-instead" : "added-instead", label: pr.op === "+" ? "Takes away instead of adding" : "Adds instead of taking away",
        says: pr.op === "+" ? "This one is an adding problem: altogether, or longer." : "This one is a take away: how much is left." },
    ], answer),
  };
}

/** Percentages as parts per hundred, and as fractions and decimals. */
function percentY5({ int, pick }) {
  const kind = pick(["square", "to-fraction", "to-decimal", "from-decimal"]);
  let p; do { p = int(1, 99); } while (kind === "from-decimal" && p % 10 === 0 && pick([true, false]));
  if (kind === "square") {
    return {
      prompt: "What percentage of the hundred square is shaded?",
      input: "number",
      percent: true,
      answer: p,
      picture: { kind: "hundred", shaded: p },
      why: `${p} of the 100 squares are shaded, and per cent means "out of 100": ${p}%.`,
      hint: "Per cent means out of 100. How many of the 100 squares are shaded?",
      steps: ["Per cent means \"parts per hundred\".", `${p} of the 100 squares are shaded: ${f(p, 100)}.`, `${f(p, 100)} = ${p}%.`],
      mistakes: tidy([{ answer: 100 - p, key: "counted-unshaded", label: "Counts the parts that aren't shaded", says: "That's the part that isn't shaded." }], p),
    };
  }
  if (kind === "to-fraction") {
    return {
      prompt: `Write ${p}% as a fraction.`,
      input: "fraction",
      answer: frac(p, 100),
      why: `Per cent means out of 100, so ${p}% = ${f(p, 100)}.`,
      hint: "Per cent means out of 100. What goes on the bottom?",
      steps: ["Per cent means \"parts per hundred\".", `So ${p}% is ${p} out of 100: ${f(p, 100)}.`],
      mistakes: tidyFrac([{ answer: frac(p, 10), key: "out-of-ten", label: "Writes a percentage out of 10 instead of 100", says: "Per cent means out of 100, not 10." },
        { answer: frac(1, p), key: "one-over", label: "Writes 1 over the number", says: `${p}% is ${p} out of 100, so ${p} goes on top.` }], frac(p, 100)),
    };
  }
  const v = round(p / 100);
  if (kind === "to-decimal") {
    return {
      prompt: `Write ${p}% as a decimal.`,
      input: "number",
      keys: ["."],
      answer: v,
      why: `${p}% = ${f(p, 100)} = ${fmt(v)}.`,
      hint: "Per cent means out of 100. Divide by 100.",
      steps: [`${p}% = ${f(p, 100)}.`, `${p} ÷ 100 = ${fmt(v)}.`],
      mistakes: tidy([{ answer: round(p / 10), key: "wrong-places", label: "Moves digits the wrong number of places when multiplying or dividing by 10, 100 or 1,000", says: "Divide by 100: the digits move 2 places." },
        { answer: p, key: "same-number", label: "Writes a percentage as the same number", says: `${p}% is less than 1 whole: it's ${p} hundredths.` }], v),
    };
  }
  return {
    prompt: `Write ${fmt(v)} as a percentage.`,
    input: "number",
    percent: true,
    answer: p,
    why: `${fmt(v)} = ${f(p, 100)} = ${p}%.`,
    hint: "How many hundredths is it? That's the percentage.",
    steps: [`${fmt(v)} = ${f(p, 100)}.`, `${p} hundredths = ${p}%.`],
    mistakes: tidy([{ answer: p % 10 === 0 ? p / 10 : round(p / 10), key: "tenths-as-percent", label: "Reads tenths as the percentage (0.6 as 6%)", says: `${fmt(v)} is ${p} hundredths, so it's ${p}%.` },
      { answer: v, key: "no-change", label: "Writes the decimal as the percentage", says: "Multiply by 100 to make a percentage." }].filter((m) => m.answer !== p), p),
  };
}

/* Fractions with denominators 2, 4, 5, 10, 20, 25 and 50 make whole-number percentages. */
const PERCENT_FRACTIONS = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10],
  [1, 20], [3, 20], [7, 20], [11, 20], [1, 25], [3, 25], [6, 25], [12, 25], [1, 50], [7, 50], [21, 50]];

function percentEquivalents({ int, pick, shuffle }) {
  const [n, d] = pick(PERCENT_FRACTIONS);
  const p = (n * 100) / d;
  const kind = pick(["to-percent", "to-percent", "compare", "left"]);
  if (kind === "to-percent") {
    return {
      prompt: `Write ${f(n, d)} as a percentage.`,
      input: "number",
      percent: true,
      answer: p,
      why: `${f(n, d)} = ${f(p, 100)} = ${p}%.`,
      hint: `Make it out of 100. What do you multiply ${d} by to get 100?`,
      steps: [`100 ÷ ${d} = ${100 / d}, so multiply the top and bottom by ${100 / d}.`, `${f(n, d)} = ${f(p, 100)}.`, `${f(p, 100)} = ${p}%.`],
      mistakes: tidy([
        { answer: n * 10 + (d > 9 ? 0 : d), key: "digits-as-percent", label: "Writes the digits of a fraction as the percentage (1⁄4 as 14%)", says: `${f(n, d)} isn't made from its digits. Make it out of 100 first.` },
        { answer: n, key: "top-as-percent", label: "Uses the top number as the percentage", says: "The top number is only a percentage when the bottom is 100." },
      ], p),
    };
  }
  if (kind === "left") {
    const name = pick(NAMES);
    let q; do { q = int(5, 95); } while (q % 5 !== 0 && pick([true, false]));
    return {
      prompt: `${name} has read ${q}% of a book. What percentage is left to read?`,
      input: "number",
      percent: true,
      answer: 100 - q,
      why: `The whole book is 100%, and 100 − ${q} = ${100 - q}.`,
      hint: "The whole book is 100%.",
      steps: ["The whole book is 100%.", `100% − ${q}% = ${100 - q}%.`],
      mistakes: tidy([{ answer: q, key: "gave-the-part-used", label: "Gives the part used instead of the part left", says: `That's how much ${name} has read. The question asks what's left.` }], 100 - q),
    };
  }
  // Compare a fraction with a percentage.
  let other; do { other = int(1, 19) * 5; } while (other === p);
  const fracLabel = f(n, d), pctLabel = `${other}%`;
  const bigger = p > other ? fracLabel : pctLabel;
  return {
    prompt: `Which is bigger: ${fracLabel} or ${pctLabel}?`,
    input: "choice",
    answer: bigger,
    options: shuffle([fracLabel, pctLabel]).concat(["They're the same"]).map((v) => ({ value: v, label: v })),
    why: `${fracLabel} = ${p}%, and ${p}% is ${p > other ? "more" : "less"} than ${other}%.`,
    hint: `Change ${fracLabel} into a percentage first.`,
    steps: [`Change ${fracLabel} to hundredths: ${f(p, 100)} = ${p}%.`, `Compare ${p}% with ${other}%.`, `So ${bigger} is bigger.`],
    mistakes: [fracLabel, pctLabel, "They're the same"].filter((v) => v !== bigger).map((v) => ({ answer: v, key: "fraction-percent-compare", label: "Compares fractions and percentages without changing them to the same kind",
      says: `${fracLabel} is ${p}%. Compare ${p}% with ${other}%.` })),
  };
}

/* ---------- Year 6 ---------- */

function simplify({ int, pick }) {
  const d = pick([4, 5, 6, 7, 8, 9, 10, 12]);
  let n; do { n = int(1, d - 1); } while (gcd(n, d) !== 1);
  const k = int(2, 9);
  const start = frac(n * k, d * k);
  // A slip: dividing by a common factor that isn't the biggest one leaves it part done.
  const common = Array.from({ length: k }, (_, i) => i + 1).filter((x) => x > 1 && k % x === 0 && x < k);
  return {
    prompt: `Simplify ${f(start.n, start.d)}. Give the simplest form.`,
    input: "fraction",
    form: "simplest",
    start,
    answer: frac(n, d),
    picture: { kind: "bars", rows: [{ parts: start.d, shaded: start.n }] },
    why: `${k} is the biggest number that divides into ${start.n} and ${start.d}: ${f(start.n, start.d)} = ${f(n, d)}.`,
    hint: `Find a number that divides into both ${start.n} and ${start.d}. The biggest one does it in one go.`,
    steps: [`Common factors of ${start.n} and ${start.d} include ${[...common, k].join(", ")}. The biggest is ${k}.`, `${start.n} ÷ ${k} = ${n} and ${start.d} ÷ ${k} = ${d}.`, `So ${f(start.n, start.d)} = ${f(n, d)}, and that can't be simplified any more.`],
    mistakes: tidyFrac([
      { answer: frac(start.n - (start.d - d), d), key: "subtracted", label: "Takes away from top and bottom instead of dividing to simplify", says: "Taking the same away from top and bottom changes the size. Divide both by the same number." },
      { answer: frac(n, start.d), key: "divided-top-only", label: "Divides only the top number when simplifying", says: `Divide the bottom number by ${k} too.` },
      { answer: frac(start.n, d), key: "divided-bottom-only", label: "Divides only the bottom number when simplifying", says: `Divide the top number by ${k} too.` },
    ].filter((m) => m.answer.n > 0), frac(n, d)),
  };
}

function commonDenominator({ int, pick }) {
  let a, b;
  do { a = pick([2, 3, 4, 5, 6, 8, 9, 10]); b = pick([3, 4, 5, 6, 8, 10, 12]); } while (a === b || lcm(a, b) > 40);
  let x, y;
  do { x = int(1, a - 1); } while (gcd(x, a) !== 1);
  do { y = int(1, b - 1); } while (gcd(y, b) !== 1);
  const L = lcm(a, b);
  if (pick([true, false])) {
    return {
      prompt: `What is the smallest common denominator for ${f(x, a)} and ${f(y, b)}?`,
      input: "number",
      answer: L,
      picture: { kind: "bars", rows: [{ parts: a, shaded: x }, { parts: b, shaded: y }] },
      why: `${L} is the smallest number in both the ${a} and ${b} times tables.`,
      hint: `List multiples of ${Math.max(a, b)} and stop at the first one that ${Math.min(a, b)} also goes into.`,
      steps: [`Multiples of ${a}: ${Array.from({ length: L / a + 1 }, (_, i) => a * (i + 1)).join(", ")}.`, `Multiples of ${b}: ${Array.from({ length: L / b + 1 }, (_, i) => b * (i + 1)).join(", ")}.`, `The first one in both lists is ${L}.`],
      mistakes: tidy([
        ...(L !== a * b ? [{ answer: a * b, key: "multiplied-denominators", label: "Multiplies the bottom numbers instead of finding the smallest common multiple", says: `${a * b} works, but there's a smaller one. Look for the first number both go into.` }] : []),
        { answer: a + b, key: "added-denominators", label: "Adds (or takes away) the bottom numbers when adding fractions", says: `${a + b} isn't in the ${a} times table${(a + b) % b ? ` or the ${b} times table` : ""}. Find a multiple of both.` },
      ], L),
    };
  }
  return {
    prompt: `Write ${f(x, a)} and ${f(y, b)} with ${L} as the denominator. What is ${f(x, a)} in ${parts(L)}?`,
    input: "number",
    answer: (x * L) / a,
    why: `${a} × ${L / a} = ${L}, so ${x} × ${L / a} = ${(x * L) / a}: ${f(x, a)} = ${f((x * L) / a, L)}.`,
    hint: `What do you multiply ${a} by to make ${L}? Do the same to the top.`,
    steps: [`${a} × ${L / a} = ${L}.`, `Do the same to the top: ${x} × ${L / a} = ${(x * L) / a}.`, `So ${f(x, a)} = ${f((x * L) / a, L)}, and ${f(y, b)} = ${f((y * L) / b, L)}.`],
    mistakes: tidy([
      { answer: x + (L - a), key: "added-not-multiplied", label: "Adds the same number to top and bottom to make equivalent fractions", says: `The bottom was multiplied by ${L / a}, so multiply the top by ${L / a} too.` },
      { answer: x, key: "kept-the-same", label: "Keeps one number the same when making an equivalent fraction", says: "If the bottom number changes, the top number has to change in the same way." },
    ], (x * L) / a),
  };
}

function compareY6({ int, pick, shuffle }) {
  const biggest = pick([true, false]);
  const make = () => {
    const d = pick([2, 3, 4, 5, 6, 8, 10, 12]);
    const top = int(1, d * 3 - 1);
    return top % d === 0 ? null : { top, d };
  };
  let list;
  do {
    list = Array.from({ length: 4 }, make);
  } while (list.some((x) => !x) || new Set(list.map((x) => x.top / x.d)).size < 4 || new Set(list.map((x) => x.d)).size < 2 || !list.some((x) => x.top > x.d));
  const label = (x) => mixedText(simplest(x.top, x.d)).includes(" ") && pick([true, false]) ? mixedText(simplest(x.top, x.d)) : f(x.top, x.d);
  const labelled = list.map((x) => ({ ...x, label: label(x) }));
  if (new Set(labelled.map((x) => x.label)).size < 4) return compareY6({ int, pick, shuffle });
  const value = (x) => x.top / x.d;
  const right = labelled.reduce((a, b) => ((biggest ? value(b) > value(a) : value(b) < value(a)) ? b : a));
  const L = labelled.reduce((acc, x) => lcm(acc, x.d), 1);
  return {
    prompt: `Which is the ${biggest ? "biggest" : "smallest"}?`,
    input: "choice",
    answer: right.label,
    options: shuffle(labelled).map((x) => ({ value: x.label, label: x.label })),
    why: `${right.label} is ${fmt(round(value(right)))} as a decimal, the ${biggest ? "biggest" : "smallest"} here.`,
    hint: "First look at the whole numbers: anything more than 1 beats anything less than 1. Then make the bottom numbers the same.",
    steps: [`Compare the wholes first: ${labelled.map((x) => `${x.label} is ${x.top > x.d ? "more" : "less"} than 1`).join(", ")}.`,
      L <= 60 ? `Then change them to ${parts(L)}: ${labelled.map((x) => `${x.label} = ${f((x.top * L) / x.d, L)}`).join(", ")}.` : `Then compare them as decimals: ${labelled.map((x) => `${x.label} ≈ ${fmt(round(Math.round(value(x) * 100) / 100))}`).join(", ")}.`,
      `So ${right.label} is the ${biggest ? "biggest" : "smallest"}.`],
    mistakes: labelled.filter((x) => x !== right).map((x) => ({ answer: x.label, key: "compare-fractions", label: "Mixes up which fraction is bigger",
      says: `${x.label} is ${value(x) < value(right) ? "smaller" : "bigger"} than ${right.label}. Make the bottom numbers the same to check.` })),
  };
}

function addSubtractY6({ int, pick }) {
  let a, b;
  do { a = pick([2, 3, 4, 5, 6, 8]); b = pick([3, 4, 5, 6, 8, 10]); } while (a === b || lcm(a, b) > 24 || a % b === 0 || b % a === 0);
  let x, y;
  do { x = int(1, a - 1); } while (gcd(x, a) !== 1);
  do { y = int(1, b - 1); } while (gcd(y, b) !== 1);
  const L = lcm(a, b);
  const add = pick([true, false]);
  const wholes = pick([0, 0, 1, 2]);
  const w2 = add ? pick([0, 1]) : 0;
  // first = wholes + x/a, second = w2 + y/b
  const t1 = (wholes * a + x) * (L / a), t2 = (w2 * b + y) * (L / b);
  if (!add && t1 <= t2) return addSubtractY6({ int, pick });
  const top = add ? t1 + t2 : t1 - t2;
  const answer = simplest(top, L);
  const first = wholes ? `${wholes} ${f(x, a)}` : f(x, a);
  const second = w2 ? `${w2} ${f(y, b)}` : f(y, b);
  return {
    prompt: `What is ${first} ${add ? "+" : "−"} ${second}?`,
    input: "fraction",
    mixed: true,
    answer,
    picture: { kind: "bars", rows: [{ parts: a, shaded: x }, { parts: b, shaded: y }] },
    why: `With ${L} as the denominator: ${f(t1, L)} ${add ? "+" : "−"} ${f(t2, L)} = ${f(top, L)}${answer.w || gcd(top, L) > 1 ? ` = ${mixedText(answer)}` : ""}.`,
    hint: `Find a common denominator: ${L} is in the ${a} and ${b} times tables.${wholes || w2 ? " Change mixed numbers to improper fractions first, or deal with the wholes separately." : ""}`,
    steps: [
      `${L} is the smallest number both ${a} and ${b} go into.`,
      `${first} = ${f(t1, L)} and ${second} = ${f(t2, L)}.`,
      `${f(t1, L)} ${add ? "+" : "−"} ${f(t2, L)} = ${f(top, L)}${answer.w || gcd(top, L) > 1 ? `, which is ${mixedText(answer)}` : ""}.`,
    ],
    mistakes: tidyFrac([
      { answer: add ? frac(x + y, a + b, wholes + w2) : frac(Math.max(x - y, 0), Math.abs(a - b), Math.max(wholes - w2, 0)), key: "added-denominators", label: "Adds (or takes away) the bottom numbers when adding fractions",
        says: "Don't add or take away the bottom numbers. Find a common denominator first." },
    ].filter((m) => m.answer.d > 0 && (m.answer.n > 0 || m.answer.w > 0)), answer),
  };
}

function multiplyFractions({ int, pick }) {
  const a = int(2, 8), b = int(2, 8);
  const x = int(1, a - 1), y = int(1, b - 1);
  const n = x * y, d = a * b;
  const answer = simplest(n, d);
  const unsimplified = gcd(n, d) > 1;
  return {
    prompt: `What is ${f(x, a)} × ${f(y, b)}? Give the simplest form.`,
    input: "fraction",
    form: "simplest",
    start: unsimplified ? frac(n, d) : undefined,
    answer,
    why: `Multiply the tops and the bottoms: ${f(n, d)}${unsimplified ? `, which simplifies to ${f(answer.n, answer.d)}` : ""}.`,
    hint: "Multiply the top numbers together and the bottom numbers together. Then check if it simplifies.",
    steps: [`Tops: ${x} × ${y} = ${n}. Bottoms: ${a} × ${b} = ${d}.`, `So ${f(x, a)} × ${f(y, b)} = ${f(n, d)}.`, unsimplified ? `${n} and ${d} can both be divided by ${gcd(n, d)}: ${f(n, d)} = ${f(answer.n, answer.d)}.` : `${f(n, d)} can't be simplified, so that's the answer.`],
    mistakes: tidyFrac([
      { answer: frac(n, a + b), key: "added-bottoms", label: "Adds the bottom numbers when multiplying fractions", says: "Multiply the bottom numbers too, not add them." },
      { answer: frac(x * b + y * a, d), key: "cross-added", label: "Uses the method for adding when multiplying fractions", says: "That's how you'd add them. To multiply, just multiply the tops and the bottoms." },
    ], answer),
  };
}

function divideFraction({ int, pick }) {
  const d = int(2, 9);
  let n; do { n = int(1, d - 1); } while (gcd(n, d) !== 1);
  const k = int(2, 5);
  const answer = frac(n, d * k);
  const shortcut = n % k === 0;
  return {
    prompt: `What is ${f(n, d)} ÷ ${k}?`,
    speak: `What is ${f(n, d)} divided by ${k}?`,
    input: "fraction",
    answer,
    picture: { kind: "bars", rows: [{ parts: d, shaded: n }] },
    why: `Splitting each ${parts(d).replace(/s$/, "")} into ${k} makes ${parts(d * k)}, so ${f(n, d)} ÷ ${k} = ${f(n, d * k)}${shortcut ? ` = ${f(n / k, d)}` : ""}.`,
    hint: `Dividing by ${k} makes each part ${k} times smaller. What happens to the bottom number?`,
    steps: [`Dividing by ${k} splits each part into ${k} smaller parts: ${parts(d)} become ${parts(d * k)}.`, `So ${f(n, d)} ÷ ${k} = ${f(n, d * k)}.`, ...(shortcut ? [`Or divide the top: ${n} ÷ ${k} = ${n / k}, so ${f(n / k, d)}. It's the same amount.`] : [])],
    mistakes: tidyFrac([
      { answer: frac(n * k, d), key: "multiplied-instead", label: "Multiplies instead of dividing", says: "Dividing should make it smaller. That's multiplied." },
      { answer: frac(n, d + k), key: "added-to-bottom", label: "Adds the whole number to the bottom when dividing a fraction", says: `Multiply the bottom by ${k}, don't add ${k}.` },
    ], answer),
  };
}

function fractionAsDivision({ int, pick }) {
  const facts = [[1, 8], [3, 8], [5, 8], [7, 8], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 2], [1, 20], [3, 20], [7, 20], [9, 25], [3, 40], [1, 40]];
  if (pick([true, false, false])) {
    const a = int(1, 11), b = int(2, 12);
    if (a === b) return fractionAsDivision({ int, pick });
    return {
      prompt: `${a} pizzas are shared equally between ${b} people. How much pizza does each person get? Write it as a fraction.`,
      input: "fraction",
      mixed: true,
      answer: frac(a, b),
      why: `${a} ÷ ${b} = ${f(a, b)}: a fraction is a division.`,
      hint: "Sharing means dividing, and a fraction is a division: the top divided by the bottom.",
      steps: [`Share ${a} between ${b}: that's ${a} ÷ ${b}.`, `${a} ÷ ${b} = ${f(a, b)}${a > b ? ` = ${mixedText(simplest(a, b))}` : ""}.`, `Each person gets ${f(a, b)} of a pizza.`],
      mistakes: tidyFrac([{ answer: frac(b, a), ...{ key: "upside-down", label: "Writes a fraction upside down" }, says: `Upside down! It's ${a} pizzas divided by ${b} people: ${a} on top.` }], frac(a, b)),
    };
  }
  const [n, d] = pick(facts);
  const answer = round(n / d);
  return {
    prompt: `Write ${f(n, d)} as a decimal.`,
    input: "number",
    keys: ["."],
    answer,
    picture: { kind: "division", dividend: n, divisor: d },
    why: `${f(n, d)} means ${n} ÷ ${d}, and ${n} ÷ ${d} = ${fmt(answer)}.`,
    hint: `A fraction is a division: ${n} ÷ ${d}. Write ${n} as ${n}.000 and use short division.`,
    steps: [`${f(n, d)} means ${n} ÷ ${d}.`, `Write ${n} as ${n}.000 so there's room to keep dividing.`, `${n} ÷ ${d} = ${fmt(answer)}.`],
    mistakes: tidy([
      { answer: Number(`${n}.${d}`), key: "digits-as-decimal", label: `Writes the digits of a fraction after the decimal point (1⁄4 as 0.14)`, says: `${f(n, d)} isn't ${n}.${d}. Work out ${n} ÷ ${d}.` },
      ...(Number.isInteger((d * 100) / n) ? [{ answer: round(d / n), key: "upside-down", label: "Divides the bottom by the top", says: `It's ${n} ÷ ${d}, top divided by bottom.` }] : []),
    ], answer),
  };
}

function placeValueY6({ int, pick, shuffle }) {
  if (pick([true, false])) {
    const p = pick([10, 100, 1000]);
    const times = pick([true, false]);
    const n = times ? round(int(1001, 9999) / 1000) : pick([int(1, 99), round(int(11, 999) / 10)]);
    const answer = round(times ? n * p : n / p);
    const places = Math.log10(p);
    return {
      prompt: `What is ${fmt(n)} ${times ? "×" : "÷"} ${fmt(p)}?`,
      speak: `What is ${n} ${times ? "times" : "divided by"} ${p}?`,
      input: "number",
      keys: ["."],
      answer,
      why: `${times ? "×" : "÷"} ${fmt(p)} moves every digit ${places} place${places > 1 ? "s" : ""} to the ${times ? "left" : "right"}: ${fmt(answer)}.`,
      hint: `${fmt(p)} has ${places} zero${places > 1 ? "s" : ""}. Which way do the digits move?`,
      steps: [`${fmt(p)} has ${places} zero${places > 1 ? "s" : ""}, so the digits move ${places} place${places > 1 ? "s" : ""}.`, `${times ? "Multiplying makes it bigger: left" : "Dividing makes it smaller: right"}.`, `${fmt(n)} ${times ? "×" : "÷"} ${fmt(p)} = ${fmt(answer)}.`],
      mistakes: tidy([
        { answer: round(times ? n * p / 10 : n / p * 10), key: "wrong-places", label: "Moves digits the wrong number of places when multiplying or dividing by 10, 100 or 1,000", says: `Move the digits ${places} place${places > 1 ? "s" : ""}, one for each zero.` },
        { answer: round(times ? n / p : n * p), key: "wrong-direction", label: "Moves digits the wrong way when multiplying or dividing by 10, 100 or 1,000", says: `${times ? "Multiplying" : "Dividing"} should make it ${times ? "bigger" : "smaller"}.` },
      ], answer),
    };
  }
  let n; do { n = int(10001, 99999); } while (new Set(String(n)).size < 5 || String(n).includes("0"));
  const v = round(n / 1000);
  const digits = String(n).split("");
  const i = int(1, 4);
  const names = ["tens", "ones", "tenths", "hundredths", "thousandths"];
  const values = [10, 1, 0.1, 0.01, 0.001];
  const label = (k) => fmt(round(Number(digits[i]) * values[k]));
  const choices = shuffle([0, 1, 2, 3, 4].filter((k) => k !== i)).slice(0, 3).concat(i);
  return {
    prompt: `What is the ${digits[i]} in ${fmt(v)} worth?`,
    input: "choice",
    answer: label(i),
    options: shuffle(choices).map((k) => ({ value: label(k), label: label(k) })),
    why: `The ${digits[i]} is in the ${names[i]} place, so it's worth ${label(i)}.`,
    hint: "Tens, ones, then after the point: tenths, hundredths, thousandths.",
    steps: [`${fmt(v)}: ${digits.map((dg, k) => `${dg} ${names[k]}`).join(", ")}.`, `The ${digits[i]} is in the ${names[i]} place: ${digits[i]} × ${fmt(values[i])} = ${label(i)}.`],
    mistakes: choices.filter((k) => k !== i).map((k) => ({ answer: label(k), key: "decimal-place-value", label: "Mixes up tenths, hundredths and thousandths",
      says: `That would be the ${digits[i]} in the ${names[k]} place. Count the places carefully.` })),
  };
}

function multiplyDecimals({ int, pick }) {
  const places = pick([1, 2, 2]);
  let x; do { x = round(int(1, 9) + int(1, places === 1 ? 9 : 99) / (places === 1 ? 10 : 100)); } while (places === 2 && Math.round(x * 100) % 10 === 0);
  if (pick([true, false, false])) x = round(int(1, 9) / 10);
  const k = int(2, 9);
  const answer = round(x * k);
  const scale = 10 ** ((String(x).split(".")[1] ?? "").length);
  const whole = Math.round(x * scale);
  return {
    prompt: `What is ${fmt(x)} × ${k}?`,
    speak: `What is ${x} times ${k}?`,
    input: "number",
    keys: ["."],
    answer,
    why: `${whole} × ${k} = ${fmt(whole * k)}, and ${fmt(x)} is ${whole} ${scale === 10 ? "tenths" : "hundredths"}, so the answer is ${fmt(answer)}.`,
    hint: `Work out ${whole} × ${k} first. Then put the point back: the answer has the same number of decimal places as ${fmt(x)}.`,
    steps: [`${fmt(x)} is ${whole} ${scale === 10 ? "tenths" : "hundredths"}.`, `${whole} × ${k} = ${fmt(whole * k)}, so the answer is ${fmt(whole * k)} ${scale === 10 ? "tenths" : "hundredths"}.`, `${fmt(whole * k)} ${scale === 10 ? "tenths" : "hundredths"} = ${fmt(answer)}.`],
    mistakes: tidy([
      { answer: whole * k, key: "ignored-decimal", label: "Ignores the decimal point when using a known fact", says: `That's ${whole} × ${k}. ${fmt(x)} is smaller than ${whole}, so the answer is too.` },
      { answer: round((whole * k) / (scale * 10)), key: "point-in-wrong-place", label: "Puts the decimal point in the wrong place", says: `Check with an estimate: ${fmt(x)} × ${k} is about ${Math.round(x) * k}.` },
      ...(x >= 1 ? [{ answer: round(Math.floor(x) * k + (x - Math.floor(x))), key: "whole-part-only", label: "Multiplies only the whole number part of a decimal", says: `The decimal part needs multiplying by ${k} too.` }] : []),
    ], answer),
  };
}

export const Y6_DIVISION_PROBLEMS = [
  { id: "share-money", text: "{name} shares £{n} equally between {d} friends. How much does each friend get?", money: true },
  { id: "ribbon", text: "A ribbon {n} m long is cut into {d} equal pieces. How long is each piece, in metres?", money: false },
];

function divisionDecimals({ int, pick }) {
  const d = pick([2, 4, 5, 8]);
  let n; do { n = int(11, 99); } while (n % d === 0);
  const answer = round(n / d);
  if (String(answer).split(".")[1].length > 2) return divisionDecimals({ int, pick });
  const usePr = pick([true, false]);
  const pr = pick(Y6_DIVISION_PROBLEMS);
  const name = pick(NAMES);
  const money = usePr && pr.money;
  const shown = money ? `£${fmtMoney(answer)}` : fmt(answer);
  const q = Math.floor(n / d), r = n % d;
  return {
    prompt: usePr ? pr.text.replace("{name}", name).replace("{n}", n).replace("{d}", d) : `What is ${n} ÷ ${d}? Give the answer as a decimal.`,
    speak: usePr ? undefined : `What is ${n} divided by ${d}? Give the answer as a decimal.`,
    input: "number",
    keys: ["."],
    money,
    answer,
    picture: { kind: "division", dividend: n, divisor: d },
    why: `${n} ÷ ${d} = ${q} remainder ${r}, and carrying on past the point gives ${shown}.`,
    hint: `Use short division. When you reach the end, write ${n}.00 and keep dividing into the tenths and hundredths.`,
    steps: [`${n} ÷ ${d} = ${q} remainder ${r}.`, `Write ${n} as ${n}.00 and carry the ${r} into the tenths: keep dividing.`, `${n} ÷ ${d} = ${fmt(answer)}${money ? `, so each friend gets ${shown}` : ""}.`],
    mistakes: tidy([
      { answer: Number(`${q}.${r}`), key: "remainder-as-decimal", label: "Writes a remainder as the digits after a decimal point", says: `${q} remainder ${r} isn't ${q}.${r}. Keep dividing into the tenths.` },
      { answer: q, key: "dropped-remainder", label: "Leaves out the remainder", says: `There's ${r} left over. Keep dividing past the decimal point.` },
    ], answer),
  };
}

function roundingY6({ int, pick }) {
  const x = round(int(1000, 99999) / 1000);
  const to = pick(["whole", "1dp", "2dp", "context"]);
  const places = { whole: 0, "1dp": 1, "2dp": 2, context: 1 }[to];
  const p = 10 ** places;
  const answer = round(Math.round(x * p + 1e-9) / p);
  const down = round(Math.floor(x * p + 1e-9) / p), up = round(down + 1 / p);
  const name = pick(NAMES);
  const digit = Math.floor(Math.round(x * 1000) / 10 ** (2 - places)) % 10;
  const show = (v) => (places ? v.toFixed(places) : fmt(v));
  const what = { whole: "the nearest whole number", "1dp": "1 decimal place", "2dp": "2 decimal places" }[to];
  return {
    prompt: to === "context" ? `${name}'s jump was ${fmt(x)} m. What is that to the nearest tenth of a metre?` : `Round ${fmt(x)} to ${what}.`,
    input: "number",
    keys: places ? ["."] : undefined,
    answer,
    why: `The next digit is ${digit}, so round ${digit >= 5 ? "up" : "down"}: ${show(answer)}.`,
    hint: `Find the last digit you're keeping, then look at the digit after it: 5 or more rounds up.`,
    steps: [`${fmt(x)} is between ${show(down)} and ${show(up)}.`, `The digit after the last one you keep is ${digit}: ${digit >= 5 ? "5 or more, so round up" : "less than 5, so round down"}.`, `${fmt(x)} rounds to ${show(answer)}.`],
    mistakes: tidy([
      { answer: answer === up ? down : up, key: "rounded-wrong-way", label: "Rounds the wrong way", says: `The deciding digit is ${digit}, so round ${digit >= 5 ? "up" : "down"}.` },
      { answer: round(Math.round(x * (places === 2 ? 10 : 100) + 1e-9) / (places === 2 ? 10 : 100)), key: "wrong-accuracy", label: "Rounds to the wrong place", says: `Check how many decimal places the question asks for: ${places === 0 ? "none" : places}.` },
    ], answer),
  };
}

function fdp({ int, pick, shuffle }) {
  const kind = pick(["order", "to-percent", "which"]);
  if (kind === "order") {
    const pool = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 8], [3, 8], [7, 10], [3, 10], [1, 10], [9, 20], [7, 20]];
    let items;
    do {
      const picks = shuffle(pool).slice(0, 4);
      const forms = shuffle(["fraction", "decimal", "percent", pick(["fraction", "decimal", "percent"])]);
      items = picks.map(([n, d], i) => {
        const v = round(n / d);
        const label = forms[i] === "fraction" ? f(n, d) : forms[i] === "decimal" ? fmt(v) : `${fmt(round(v * 100))}%`;
        return { value: v, label };
      });
    } while (new Set(items.map((x) => x.value)).size < 4);
    const sorted = items.map((x) => x.value).sort((a, b) => a - b);
    return {
      prompt: "Put these in order, smallest first.",
      input: "order",
      ends: ["Smallest", "Biggest"],
      answer: sorted,
      options: items,
      why: `As decimals: ${sorted.map(fmt).join(", ")}.`,
      hint: "Change them all into the same kind first. Percentages are often easiest.",
      steps: [`Change them all to decimals: ${items.map((x) => `${x.label} = ${fmt(x.value)}`).join(", ")}.`, `Smallest first: ${sorted.map(fmt).join(", ")}.`],
      mistakes: [],
    };
  }
  const [n, d] = pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [1, 8], [3, 8], [1, 20], [9, 20], [3, 25]]);
  const v = round(n / d);
  if (kind === "to-percent") {
    const answer = round(v * 100);
    return {
      prompt: `Write ${f(n, d)} as a percentage.`,
      input: "number",
      keys: ["."],
      percent: true,
      answer,
      why: `${f(n, d)} = ${fmt(v)} = ${fmt(answer)}%.`,
      hint: `Change it to a decimal first (${n} ÷ ${d}), then multiply by 100.`,
      steps: [`${f(n, d)} = ${n} ÷ ${d} = ${fmt(v)}.`, `${fmt(v)} × 100 = ${fmt(answer)}, so it's ${fmt(answer)}%.`],
      mistakes: tidy([{ answer: n * 10 + (d < 10 ? d : 0), key: "digits-as-percent", label: "Writes the digits of a fraction as the percentage (1⁄4 as 14%)", says: `${f(n, d)} isn't made from its digits. Work out ${n} ÷ ${d} first.` },
        { answer: v, key: "no-change", label: "Writes the decimal as the percentage", says: "Multiply the decimal by 100 to make a percentage." }], answer),
    };
  }
  const right = `${fmt(round(v * 100))}%`;
  const wrongs = shuffle([`${n}${d}%`, `${fmt(round(v * 10))}%`, `${fmt(round(v * 1000))}%`, `${fmt(round(v * 100) + 5)}%`]
    .filter((w, i, all) => w !== right && all.indexOf(w) === i)).slice(0, 3);
  return {
    prompt: `Which percentage is the same as ${f(n, d)}?`,
    input: "choice",
    answer: right,
    options: shuffle([right, ...wrongs]).map((w) => ({ value: w, label: w })),
    why: `${f(n, d)} = ${n} ÷ ${d} = ${fmt(v)}, which is ${right}.`,
    hint: "Change the fraction to a decimal, then multiply by 100.",
    steps: [`${f(n, d)} = ${n} ÷ ${d} = ${fmt(v)}.`, `${fmt(v)} × 100 = ${fmt(round(v * 100))}, so it's ${right}.`],
    mistakes: wrongs.map((w) => ({ answer: w, key: w === `${n}${d}%` ? "digits-as-percent" : "fraction-percent-mixup",
      label: w === `${n}${d}%` ? "Writes the digits of a fraction as the percentage (1⁄4 as 14%)" : "Mixes up fractions and percentages",
      says: `${f(n, d)} is ${right}, not ${w}. Change it to a decimal first, then × 100.` })),
  };
}

/* ---------- The skills ---------- */

const Y5 = { year: 5, strand: "fractions" };
const Y6 = { year: 6, strand: "fractions" };

export const FRACTIONS_Y5_Y6 = [
  { ...Y5, id: "y5-fr-compare", title: "Compare fractions with related bottom numbers",
    statement: "Compare and order fractions whose denominators are all multiples of the same number.",
    make: compareY5 },
  { ...Y5, id: "y5-fr-equivalent", rtp: "5F–2", title: "Equivalent fractions, including tenths and hundredths",
    statement: "Identify, name and write equivalent fractions of a given fraction, represented visually, including tenths and hundredths.",
    make: equivalentY5 },
  { ...Y5, id: "y5-fr-mixed-improper", title: "Mixed numbers and improper fractions",
    statement: "Recognise mixed numbers and improper fractions and convert from one form to the other and write mathematical statements > 1 as a mixed number.",
    make: mixedImproper },
  { ...Y5, id: "y5-fr-add-subtract", title: "Add and take away fractions with related bottom numbers",
    statement: "Add and subtract fractions with the same denominator, and denominators that are multiples of the same number.",
    make: addSubtractY5 },
  { ...Y5, id: "y5-fr-multiply-whole", title: "Multiply fractions and mixed numbers by whole numbers",
    statement: "Multiply proper fractions and mixed numbers by whole numbers, supported by materials and diagrams.",
    make: multiplyWhole },
  { ...Y5, id: "y5-fr-decimals-as-fractions", title: "Decimals as fractions",
    statement: "Read and write decimal numbers as fractions.",
    make: decimalsToFractions },
  { ...Y5, id: "y5-fr-thousandths", title: "Thousandths",
    statement: "Recognise and use thousandths and relate them to tenths, hundredths and decimal equivalents.",
    make: thousandths },
  { ...Y5, id: "y5-fr-rounding", title: "Round decimals to a whole number or 1 decimal place",
    statement: "Round decimals with 2 decimal places to the nearest whole number and to 1 decimal place.",
    make: roundingY5 },
  { ...Y5, id: "y5-fr-order-decimals", title: "Order decimals with up to 3 decimal places",
    statement: "Read, write, order and compare numbers with up to 3 decimal places.",
    make: orderDecimals },
  { ...Y5, id: "y5-fr-decimal-problems", title: "Problems with up to 3 decimal places",
    statement: "Solve problems involving number up to 3 decimal places.",
    make: decimalProblemsY5 },
  { ...Y5, id: "y5-fr-percent", title: "Per cent: parts per hundred",
    statement: "Recognise the per cent symbol (%) and understand that per cent relates to 'number of parts per hundred', and write percentages as a fraction with denominator 100, and as a decimal.",
    make: percentY5 },
  { ...Y5, id: "y5-fr-percent-equivalents", rtp: "5F–3", title: "Percentages of halves, quarters, fifths and more",
    statement: "Solve problems which require knowing percentage and decimal equivalents of ½, ¼, ⅕, ⅖, ⅘ and those fractions with a denominator of a multiple of 10 or 25.",
    make: percentEquivalents },

  { ...Y6, id: "y6-fr-simplify", rtp: "6F–1", title: "Simplify fractions",
    statement: "Use common factors to simplify fractions; use common multiples to express fractions in the same denomination.",
    make: simplify },
  { ...Y6, id: "y6-fr-common-denominator", rtp: "6F–2", title: "Find a common denominator",
    statement: "Use common factors to simplify fractions; use common multiples to express fractions in the same denomination.",
    make: commonDenominator },
  { ...Y6, id: "y6-fr-compare", rtp: "6F–3", title: "Compare and order fractions, including ones bigger than 1",
    statement: "Compare and order fractions, including fractions > 1.",
    make: compareY6 },
  { ...Y6, id: "y6-fr-add-subtract", title: "Add and take away any fractions and mixed numbers",
    statement: "Add and subtract fractions with different denominators and mixed numbers, using the concept of equivalent fractions.",
    make: addSubtractY6 },
  { ...Y6, id: "y6-fr-multiply", title: "Multiply two fractions",
    statement: "Multiply simple pairs of proper fractions, writing the answer in its simplest form.",
    make: multiplyFractions },
  { ...Y6, id: "y6-fr-divide", title: "Divide a fraction by a whole number",
    statement: "Divide proper fractions by whole numbers.",
    make: divideFraction },
  { ...Y6, id: "y6-fr-as-division", title: "Fractions as division, and as decimals",
    statement: "Associate a fraction with division and calculate decimal fraction equivalents for a simple fraction.",
    make: fractionAsDivision },
  { ...Y6, id: "y6-fr-place-value", title: "Decimals to 3 places, × and ÷ by 10, 100 and 1,000",
    statement: "Identify the value of each digit in numbers given to 3 decimal places and multiply and divide numbers by 10, 100 and 1,000 giving answers up to 3 decimal places.",
    make: placeValueY6 },
  { ...Y6, id: "y6-fr-multiply-decimals", title: "Multiply decimals by whole numbers",
    statement: "Multiply one-digit numbers with up to 2 decimal places by whole numbers.",
    make: multiplyDecimals },
  { ...Y6, id: "y6-fr-division-decimals", title: "Division with decimal answers",
    statement: "Use written division methods in cases where the answer has up to 2 decimal places.",
    make: divisionDecimals },
  { ...Y6, id: "y6-fr-rounding", title: "Round to the accuracy asked for",
    statement: "Solve problems which require answers to be rounded to specified degrees of accuracy.",
    make: roundingY6 },
  { ...Y6, id: "y6-fr-fdp", title: "Fractions, decimals and percentages",
    statement: "Recall and use equivalences between simple fractions, decimals and percentages, including in different contexts.",
    make: fdp },
];
