/* Place value, Years 3 to 6.

   Every skill quotes its statement from the DfE mathematics programmes of study word for word, and carries its
   ready-to-progress code from the DfE's mathematics guidance (2020) where one clearly applies. Wrong answers come
   from real slips, and each slip has its own explanation. */

import { fmt } from "../engine.js";

const PLACE_NAMES = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions"];
const placeName = (p) => PLACE_NAMES[Math.round(Math.log10(p))];
const singular = (name) => name.replace(/s$/, "");

/** Drop slips that equal the answer or each other, and (unless allowed) negative ones. */
function tidy(mistakes, answer, { negatives = false } = {}) {
  const key = (v) => JSON.stringify(v);
  return mistakes
    .filter((m) => key(m.answer) !== key(answer) && (negatives || typeof m.answer !== "number" || m.answer >= 0))
    .filter((m, i, all) => all.findIndex((x) => key(x.answer) === key(m.answer)) === i);
}

/* ---------- Number words (British English: "three hundred and six") ---------- */

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve",
  "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty", "sixty", "seventy", "eighty", "ninety"];

export function inWords(n) {
  if (n === 1000) return "one thousand";
  if (n < 20) return ONES[n];
  if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? "-" + ONES[n % 10] : "");
  const rest = n % 100;
  return `${ONES[Math.floor(n / 100)]} hundred${rest ? " and " + inWords(rest) : ""}`;
}

/* ---------- Roman numerals ---------- */

const ROMAN = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"],
  [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]];
const SYMBOL = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };

export function toRoman(n) {
  const parts = [];
  let left = n;
  for (const [v, s] of ROMAN) while (left >= v) { parts.push([v, s]); left -= v; }
  return { text: parts.map((p) => p[1]).join(""), parts };
}

/* ---------- Shared question makers ---------- */

/** A sequence of five numbers with one missing. step can be negative (counting back). */
function sequence({ int }, { step, start, negatives = false }) {
  const items = Array.from({ length: 5 }, (_, i) => start + i * step);
  const gap = int(1, 4);
  const answer = items[gap];
  const before = items[gap - 1];
  const shown = items.map((v, i) => (i === gap ? null : v));
  const size = Math.abs(step);
  const [a, b] = gap === 1 ? [items[2], items[3]] : [items[0], items[1]];
  return {
    prompt: "What number is missing?",
    speak: `What number is missing? ${shown.map((v) => (v === null ? "blank" : v)).join(", ")}.`,
    input: "number",
    keys: negatives ? ["−"] : [],
    answer,
    picture: { kind: "sequence", items: shown },
    why: `The numbers go ${step > 0 ? "up" : "down"} in ${fmt(size)}s, so after ${fmt(before)} comes ${fmt(answer)}.`,
    hint: "Look at two numbers next to each other. How much does it change each time?",
    steps: [
      `${fmt(a)} to ${fmt(b)} is a change of ${fmt(size)}, so the numbers count ${step > 0 ? "on" : "back"} in ${fmt(size)}s.`,
      `${fmt(before)} ${step > 0 ? "+" : "−"} ${fmt(size)} = ${fmt(answer)}.`,
      ...(before >= 0 && answer < 0 ? ["Counting back past 0, the numbers below 0 are negative: −1, −2, −3 and so on."] : []),
      `The missing number is ${fmt(answer)}.`,
    ],
    mistakes: tidy([
      { answer: before + Math.sign(step), key: "counted-ones", label: "Counts on in 1s instead of the sequence's step",
        says: "You counted on by 1. Check how much the numbers change each time." },
      { answer: answer + step, key: "skipped", label: "Skips a step in a sequence",
        says: "That's the number after the missing one. Count from the number just before the gap." },
      { answer: Math.abs(answer), key: "forgot-negative", label: "Forgets the minus sign on negative numbers",
        says: "Nearly. Below zero the numbers are negative, so it needs a minus sign." },
      { answer: before - step, key: "wrong-direction", label: "Counts the wrong way in a sequence",
        says: `The numbers are going ${step > 0 ? "up" : "down"}, so the next one should be ${step > 0 ? "bigger" : "smaller"}.` },
    ], answer, { negatives }),
  };
}

/** 10, 100, 1,000 and so on more or less than a number, including across a boundary like 395 + 10 = 405. */
function moreLess({ int, pick }, { places, digits }) {
  const place = pick(places);
  const more = pick([true, false]);
  let n;
  do { n = int(10 ** (digits - 1), 10 ** digits - 1); } while (more ? n + place >= 10 ** digits : n - place < 1);
  const answer = more ? n + place : n - place;
  const sign = more ? "+" : "−";
  const name = placeName(place);
  const d = Math.floor(n / place) % 10;
  // The slip: change only the one digit, without exchanging (395 + 10 written as 305).
  const noExchange = n - d * place + (((d + (more ? 1 : -1)) % 10 + 10) % 10) * place;
  const crosses = noExchange !== answer;
  return {
    prompt: `What is ${fmt(place)} ${more ? "more" : "less"} than ${fmt(n)}?`,
    speak: `What is ${place} ${more ? "more" : "less"} than ${n}?`,
    input: "number",
    answer,
    why: `${fmt(n)} ${sign} ${fmt(place)} = ${fmt(answer)}. The ${name} digit ${more ? "goes up" : "goes down"} by 1${crosses ? `, so it exchanges with the ${placeName(place * 10)}` : ""}.`,
    hint: `Which digit shows the ${name}? That's the one that changes.`,
    steps: [
      `${fmt(place)} ${more ? "more" : "less"} means ${more ? "add" : "take away"} 1 ${singular(name)}.`,
      `In ${fmt(n)}, the ${name} digit is ${d}.`,
      crosses
        ? `${d} ${sign} 1 ${more ? "goes past 9" : "goes below 0"}, so exchange with the ${placeName(place * 10)}: ${fmt(n)} ${sign} ${fmt(place)} = ${fmt(answer)}.`
        : `${d} ${sign} 1 = ${d + (more ? 1 : -1)}, so the answer is ${fmt(answer)}.`,
    ],
    mistakes: tidy([
      { answer: more ? n + place / 10 : n - place / 10, key: "wrong-place", label: "Changes the wrong digit when adding or taking away 10, 100 or 1,000",
        says: `That's ${fmt(place / 10)} ${more ? "more" : "less"}. Look for the ${name} digit.` },
      { answer: more ? n + place * 10 : n - place * 10, key: "wrong-place", label: "Changes the wrong digit when adding or taking away 10, 100 or 1,000",
        says: `That's ${fmt(place * 10)} ${more ? "more" : "less"}. Look for the ${name} digit.` },
      { answer: more ? n - place : n + place, key: "wrong-direction", label: "Mixes up more and less",
        says: `That's ${fmt(place)} ${more ? "less" : "more"}. ${more ? "More" : "Less"} means the number gets ${more ? "bigger" : "smaller"}.` },
      { answer: noExchange, key: "no-exchange", label: "Doesn't exchange when a digit goes past 9 or below 0",
        says: `The ${name} digit was ${d}, so ${more ? "adding" : "taking away"} 1 ${more ? "goes past 9" : "goes below 0"}. Exchange with the next column.` },
    ].filter((m) => Number.isInteger(m.answer)), answer),
  };
}

/** The value of one digit in a number. Every digit is different, so the question is never ambiguous. */
function digitValue({ int, pick, shuffle }, { digits }) {
  let n;
  do { n = int(10 ** (digits - 1), 10 ** digits - 1); } while (new Set(String(n)).size < digits);
  const ds = String(n).split("").map(Number);
  const pos = pick(ds.map((_, i) => i).filter((i) => ds[i] !== 0));
  const digit = ds[pos];
  const place = 10 ** (digits - 1 - pos);
  const answer = digit * place;
  // Four options: the right place and its neighbours.
  const all = [1, 10, 100, 1000, 10000, 100000, 1000000].filter((p) => p <= 10 ** digits);
  const at = all.indexOf(place);
  const from = Math.max(0, Math.min(at - int(1, 2), all.length - 4));
  const powers = all.slice(from, from + 4);
  return {
    prompt: `What is the value of the ${digit} in ${fmt(n)}?`,
    speak: `What is the value of the ${digit} in ${n}?`,
    input: "choice",
    answer,
    options: shuffle(powers.map((p) => ({ value: digit * p, label: fmt(digit * p) }))),
    picture: { kind: "place-value", digits: ds, highlight: pos },
    why: `The ${digit} is in the ${placeName(place)} column, so it's worth ${fmt(answer)}.`,
    hint: "Find the column the digit is in. Count the columns from the right: ones, tens, hundreds, thousands and so on.",
    steps: [
      `Put ${fmt(n)} in a place value chart. Reading from the right, the columns are ones, tens, hundreds${digits > 3 ? ", thousands" : ""}${digits > 4 ? " and so on" : ""}.`,
      `The ${digit} is in the ${placeName(place)} column.`,
      `${digit} ${placeName(place)} is ${digit} × ${fmt(place)} = ${fmt(answer)}.`,
    ],
    mistakes: powers.filter((p) => p !== place).map((p) => ({
      answer: digit * p, key: "wrong-column", label: "Mixes up which column a digit is in",
      says: `${fmt(digit * p)} would be right if the ${digit} were in the ${placeName(p)} column. Count the columns from the right.`,
    })),
  };
}

/** Put four numbers in order. Some have fewer digits, so ordering by the first digit alone doesn't work. */
function ordering({ int, pick, shuffle }, { maxDigits }) {
  const values = new Set();
  while (values.size < 4) {
    const len = values.size === 0 ? maxDigits - 1 : pick([maxDigits, maxDigits, maxDigits - 1]);
    values.add(int(10 ** (len - 1), 10 ** len - 1));
  }
  const smallestFirst = pick([true, false]);
  const sorted = [...values].sort((a, b) => a - b);
  const answer = smallestFirst ? sorted : sorted.slice().reverse();
  const byFirstDigit = [...values].sort((a, b) => String(a).localeCompare(String(b)));
  return {
    prompt: `Put these numbers in order, ${smallestFirst ? "smallest" : "largest"} first.`,
    input: "order",
    answer,
    options: shuffle([...values].map((v) => ({ value: v, label: fmt(v) }))),
    ends: smallestFirst ? ["Smallest", "Largest"] : ["Largest", "Smallest"],
    why: `${answer.map(fmt).join(", ")}. More digits means a bigger number, then compare digits from the left.`,
    hint: "First count the digits: more digits means a bigger number. Then compare digits from the left.",
    steps: [
      `Count the digits: ${sorted.map((v) => `${fmt(v)} has ${String(v).length}`).join(", ")}.`,
      "Numbers with more digits are bigger. For numbers with the same number of digits, compare from the left, one column at a time.",
      `${smallestFirst ? "Smallest" : "Largest"} first: ${answer.map(fmt).join(", ")}.`,
    ],
    mistakes: tidy([
      { answer: smallestFirst ? byFirstDigit : byFirstDigit.slice().reverse(), key: "first-digit-only", label: "Orders numbers by their first digit, ignoring how many digits they have",
        says: "You ordered them by their first digit. A number with more digits is bigger, even if it starts with a smaller digit." },
      { answer: smallestFirst ? sorted.slice().reverse() : sorted, key: "wrong-way", label: "Orders numbers the wrong way round",
        says: `Right numbers, wrong way round. This one asks for the ${smallestFirst ? "smallest" : "largest"} first.` },
    ], answer),
  };
}

/** Round to the nearest power of 10. A number exactly halfway rounds up, as taught in school. */
function rounding({ int, pick }, { places, max }) {
  const place = pick(places);
  let n;
  do { n = int(place + 1, max); } while (n % place === 0);
  const below = Math.floor(n / place) * place;
  const above = below + place;
  const decider = Math.floor((n % place) / (place / 10));
  const answer = decider >= 5 ? above : below;
  const lower = placeName(place / 10);
  const near = (p) => Math.round(n / p) * p;
  return {
    prompt: `Round ${fmt(n)} to the nearest ${fmt(place)}.`,
    speak: `Round ${n} to the nearest ${place}.`,
    input: "number",
    answer,
    picture: { kind: "number-line", from: below, to: above, divisions: 10, marker: null, point: n },
    why: `${fmt(n)} is between ${fmt(below)} and ${fmt(above)}. The ${lower} digit is ${decider}, so it rounds ${decider >= 5 ? "up" : "down"} to ${fmt(answer)}.`,
    hint: `Which two multiples of ${fmt(place)} is ${fmt(n)} between? Then look at the ${lower} digit.`,
    steps: [
      `${fmt(n)} is between ${fmt(below)} and ${fmt(above)}.`,
      `Look at the digit one place to the right of the ${placeName(place)}: the ${lower} digit is ${decider}.`,
      decider >= 5 ? `${decider} is 5 or more, so round up to ${fmt(above)}.` : `${decider} is less than 5, so round down to ${fmt(below)}.`,
      ...(decider === 5 ? ["When a number is exactly halfway or more, we round up."] : []),
    ],
    mistakes: tidy([
      { answer: decider >= 5 ? below : above, key: "wrong-direction", label: "Rounds the wrong way (up instead of down, or down instead of up)",
        says: `Nearly. ${fmt(n)} is between ${fmt(below)} and ${fmt(above)}, but it's closer to the other one. Check the ${lower} digit.` },
      { answer: near(place / 10), key: "wrong-place", label: "Rounds to the wrong place value",
        says: `That's ${fmt(n)} rounded to the nearest ${fmt(place / 10)}. This question asks for the nearest ${fmt(place)}.` },
      { answer: near(place * 10), key: "wrong-place", label: "Rounds to the wrong place value",
        says: `That's ${fmt(n)} rounded to the nearest ${fmt(place * 10)}. This question asks for the nearest ${fmt(place)}.` },
    ].filter((m) => m.answer !== 0), answer),
  };
}

/** Read a Roman numeral. The classic slip is adding every symbol, so IV becomes 6. */
function roman({ int, pick }, { max, years = false }) {
  const n = years && pick([true, false]) ? int(1000, 2030) : int(4, max);
  const { text, parts } = toRoman(n);
  const added = text.split("").reduce((sum, c) => sum + SYMBOL[c], 0);
  const groups = [];
  for (const [v, s] of parts) {
    const last = groups[groups.length - 1];
    if (last && last.s === s && s.length === 1) { last.count++; last.v += v; } else groups.push({ s, v, count: 1 });
  }
  const explain = groups.map((g) => (g.s.length === 2
    ? `${g.s} = ${fmt(g.v)}, because a smaller numeral before a bigger one means take it away: ${fmt(SYMBOL[g.s[1]])} − ${fmt(SYMBOL[g.s[0]])}.`
    : `${g.s.repeat(g.count)} = ${fmt(g.v)}.`));
  return {
    prompt: `What number is ${text}?`,
    speak: `What number is the Roman numeral ${text.split("").join(" ")}?`,
    input: "number",
    answer: n,
    why: `${text} = ${groups.map((g) => fmt(g.v)).join(" + ")} = ${fmt(n)}.`,
    hint: "I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1,000. A smaller numeral before a bigger one means take it away.",
    steps: [
      `Split ${text} into parts, from the left.`,
      ...explain,
      `Add the parts: ${groups.map((g) => fmt(g.v)).join(" + ")} = ${fmt(n)}.`,
    ],
    mistakes: tidy([
      { answer: added, key: "added-all", label: "Adds every Roman numeral, even one placed before a bigger numeral",
        says: "You added every numeral. When a smaller numeral comes before a bigger one, take it away instead." },
    ], n),
  };
}

/** A scale split into 2, 4, 5 or 10 equal parts, as in the ready-to-progress criteria 3NPV–4 and 4NPV–4. */
function numberLine({ int, pick }, { span, starts }) {
  const divisions = pick([10, 10, 5, 4, 2]);
  const step = span / divisions;
  const from = int(0, starts) * span;
  const to = from + span;
  const k = int(1, divisions - 1);
  const answer = from + k * step;
  const counted = Array.from({ length: k }, (_, i) => fmt(from + (i + 1) * step)).join(", ");
  const wrongSteps = [1, 10, span / 10].filter((s) => s !== step);
  return {
    prompt: "What number is the arrow pointing to?",
    speak: `A number line goes from ${from} to ${to}, split into ${divisions} equal parts. What number is the arrow pointing to?`,
    input: "number",
    answer,
    picture: { kind: "number-line", from, to, divisions, marker: k },
    why: `Each step is ${fmt(step)}, so ${k} step${k > 1 ? "s" : ""} after ${fmt(from)} is ${fmt(answer)}.`,
    hint: `How much is each step worth? The jump from ${fmt(from)} to ${fmt(to)} is split into ${divisions} equal parts.`,
    steps: [
      `From ${fmt(from)} to ${fmt(to)} is a jump of ${fmt(span)}.`,
      `It's split into ${divisions} equal parts, so each step is ${fmt(span)} ÷ ${divisions} = ${fmt(step)}.`,
      `Count ${k} step${k > 1 ? "s" : ""} of ${fmt(step)} from ${fmt(from)}: ${counted}.`,
      `The arrow points to ${fmt(answer)}.`,
    ],
    mistakes: tidy([
      ...wrongSteps.map((s) => ({ answer: from + k * s, key: "wrong-step", label: "Reads each step on a scale as the wrong amount",
        says: `You counted each step as ${fmt(s)}. On this line, each step is ${s < step ? "worth more" : "worth less"}.` })),
      { answer: k * step, key: "forgot-start", label: "Forgets a number line doesn't always start at 0",
        says: `You counted the steps from 0, but this line starts at ${fmt(from)}.` },
    ], answer),
  };
}

/* ---------- Year 3 ---------- */

const Y3 = { year: 3, strand: "place-value" };

export const Y3_COUNTING = { ...Y3, id: "y3-pv-counting",
  title: "Count in 4s, 8s, 50s and 100s",
  statement: "Count from 0 in multiples of 4, 8, 50 and 100; find 10 or 100 more or less than a given number.",
  make: (t) => { const step = t.pick([4, 8, 50, 100]); return sequence(t, { step, start: t.int(0, step === 4 ? 15 : step === 8 ? 10 : 5) * step }); } };

export const Y3_MORE_LESS = { ...Y3, id: "y3-pv-more-less",
  title: "Find 10 or 100 more or less",
  statement: "Count from 0 in multiples of 4, 8, 50 and 100; find 10 or 100 more or less than a given number.",
  make: (t) => moreLess(t, { places: [10, 100], digits: 3 }) };

export const Y3_DIGIT_VALUE = { ...Y3, id: "y3-pv-digit-value", rtp: "3NPV–2",
  title: "The value of each digit in a 3-digit number",
  statement: "Recognise the place value of each digit in a 3-digit number (100s, 10s, 1s).",
  make: (t) => digitValue(t, { digits: 3 }) };

export const Y3_PARTITION = { ...Y3, id: "y3-pv-partition", rtp: "3NPV–2",
  title: "Split 3-digit numbers into hundreds, tens and ones, in more than one way",
  statement: "Recognise the place value of each digit in a 3-digit number (100s, 10s, 1s).",
  make({ int, pick }) {
    let n;
    do { n = int(211, 999); } while (n % 10 === 0 || Math.floor(n / 10) % 10 === 0);
    const h = Math.floor(n / 100) * 100, t = (Math.floor(n / 10) % 10) * 10, o = n % 10;
    const kind = pick(["standard", "missing", "non-standard"]);
    if (kind === "standard") {
      return {
        prompt: `What is ${h} + ${t} + ${o}?`, input: "number", answer: n,
        why: `${h / 100} hundreds, ${t / 10} tens and ${o} ones make ${n}.`,
        hint: "Put each part in its own column: hundreds, tens, ones.",
        steps: [`${h} is ${h / 100} hundreds, ${t} is ${t / 10} tens and ${o} is ${o} ones.`, `In the columns: ${h / 100} hundreds, ${t / 10} tens, ${o} ones.`, `So the number is ${n}.`],
        mistakes: tidy([
          { answer: h / 100 + t / 10 + o, key: "digits-not-values", label: "Adds the digits instead of their values",
            says: "You added the digits. Each part is worth hundreds, tens or ones: put them in their columns." },
        ], n),
      };
    }
    // "missing" is the standard split (457 = 400 + ? + 7); "non-standard" moves a hundred (457 = 300 + ? + 7).
    const hh = kind === "missing" ? h : h - 100;
    const answer = n - hh - o;
    return {
      prompt: `${n} = ${hh} + ? + ${o}. What is the missing number?`,
      speak: `What is the missing number? ${n} equals ${hh} plus blank plus ${o}.`,
      input: "number",
      answer,
      why: `${hh} + ${answer} + ${o} = ${n}.${kind === "non-standard" ? " One of the hundreds has moved into the middle part." : ""}`,
      hint: `What's left of ${n} once you take away ${hh} and ${o}?`,
      steps: [
        `${n} − ${hh} = ${n - hh}.`,
        `${n - hh} − ${o} = ${answer}.`,
        ...(kind === "non-standard" ? [`It's ${answer}, not ${t}, because only ${hh} of the ${h} is at the front. The other 100 joins the tens.`] : []),
        `So ${n} = ${hh} + ${answer} + ${o}.`,
      ],
      mistakes: tidy([
        { answer: t, key: "standard-only", label: "Only splits numbers the standard way (hundreds, tens, ones)",
          says: `${hh} + ${t} + ${o} makes ${hh + t + o}, not ${n}. There's only ${hh} at the front, so the middle part needs to be bigger.` },
        { answer: t / 10, key: "digits-not-values", label: "Writes a digit instead of its value",
          says: "That's the tens digit. The missing part is worth tens, so write its value." },
      ], answer),
    };
  } };

export const Y3_ORDER = { ...Y3, id: "y3-pv-order",
  title: "Compare and order numbers up to 1,000",
  statement: "Compare and order numbers up to 1,000.",
  make: (t) => ordering(t, { maxDigits: 3 }) };

export const Y3_NUMBER_LINE = { ...Y3, id: "y3-pv-number-line", rtp: "3NPV–4",
  title: "Read number lines and scales up to 1,000",
  statement: "Identify, represent and estimate numbers using different representations.",
  make: (t) => numberLine(t, { span: 100, starts: 9 }) };

export const Y3_WORDS = { ...Y3, id: "y3-pv-words",
  title: "Numbers to 1,000 in numerals and in words",
  statement: "Read and write numbers up to 1,000 in numerals and in words.",
  make({ int, pick, shuffle }) {
    // Numbers with a 0 inside are where most slips happen, so they come up often.
    const n = pick([int(1, 9) * 100 + int(1, 9), int(1, 9) * 100 + int(1, 9) * 10, int(101, 999), int(101, 999)]);
    const toWords = pick([true, false]);
    const h = Math.floor(n / 100), t = Math.floor(n / 10) % 10, o = n % 10, rest = n % 100;
    const candidates = [
      { answer: Number(`${h}00${rest}`), key: "wrote-each-part", label: "Writes each part of a number separately (300 then 6 as 3006)",
        says: `That writes ${h * 100} and then ${rest} after it. Each digit goes in one column: hundreds, tens, ones.` },
      { answer: h * 100 + o * 10 + t, key: "zero-place", label: "Puts digits in the wrong columns",
        says: "The tens and ones digits have swapped places. Check which column each one goes in." },
      { answer: Number(String(n).replace("0", "")) || h * 10 + o, key: "dropped-part", label: "Leaves out a 0 that holds a place",
        says: "A digit is missing. When there are no tens or no ones, a 0 holds the place." },
      { answer: n + 10, key: "misread", label: "Misreads numbers written in words", says: `Read it again, one part at a time: ${inWords(n)}.` },
      { answer: n - 10, key: "misread", label: "Misreads numbers written in words", says: `Read it again, one part at a time: ${inWords(n)}.` },
      ...[100, -100, 1, -1].map((d) => ({ answer: n + d, key: "misread", label: "Misreads numbers written in words",
        says: `Read it again, one part at a time: ${inWords(n)}.` })),
    ];
    const slips = tidy(candidates.filter((m) => m.answer >= 1 && (!toWords || m.answer <= 1000)), n).slice(0, 3);
    const option = (v) => ({ value: v, label: toWords ? inWords(v) : fmt(v) });
    return {
      prompt: toWords ? `How do you write ${fmt(n)} in words?` : `Which number is ${inWords(n)}?`,
      input: "choice",
      answer: n,
      options: shuffle([n, ...slips.map((s) => s.answer)].map(option)),
      why: `${inWords(n)} is ${h} hundred${h > 1 ? "s" : ""}, ${t} ten${t === 1 ? "" : "s"} and ${o} one${o === 1 ? "" : "s"}: ${fmt(n)}.`,
      hint: "Split it into hundreds, tens and ones. A 0 holds the place when there are no tens or no ones.",
      steps: [
        `${inWords(n)} has ${h} hundred${h > 1 ? "s" : ""}, ${t} ten${t === 1 ? "" : "s"} and ${o} one${o === 1 ? "" : "s"}.`,
        `In the columns: hundreds ${h}, tens ${t}, ones ${o}.`,
        `So ${inWords(n)} is written ${fmt(n)}.`,
      ],
      mistakes: slips,
    };
  } };

/* ---------- Year 4 ---------- */

const Y4 = { year: 4, strand: "place-value" };

export const Y4_COUNTING = { ...Y4, id: "y4-pv-counting",
  title: "Count in 6s, 7s, 9s, 25s and 1,000s",
  statement: "Count in multiples of 6, 7, 9, 25 and 1,000.",
  make: (t) => { const step = t.pick([6, 7, 9, 25, 1000]); return sequence(t, { step, start: t.int(1, 9) * step }); } };

export const Y4_MORE_LESS = { ...Y4, id: "y4-pv-more-less",
  title: "Find 1,000 more or less",
  statement: "Find 1,000 more or less than a given number.",
  make: (t) => moreLess(t, { places: [1000], digits: 4 }) };

export const Y4_NEGATIVE = { ...Y4, id: "y4-pv-negative",
  title: "Count back through 0 into negative numbers",
  statement: "Count backwards through 0 to include negative numbers.",
  make: (t) => { const step = t.pick([1, 2, 3, 5]); return sequence(t, { step: -step, start: t.int(1, 3) * step + t.int(0, step - 1), negatives: true }); } };

export const Y4_DIGIT_VALUE = { ...Y4, id: "y4-pv-digit-value", rtp: "4NPV–2",
  title: "The value of each digit in a 4-digit number",
  statement: "Recognise the place value of each digit in a four-digit number (1,000s, 100s, 10s, and 1s).",
  make: (t) => digitValue(t, { digits: 4 }) };

export const Y4_ORDER = { ...Y4, id: "y4-pv-order",
  title: "Order and compare numbers beyond 1,000",
  statement: "Order and compare numbers beyond 1,000.",
  make: (t) => ordering(t, { maxDigits: 4 }) };

export const Y4_NUMBER_LINE = { ...Y4, id: "y4-pv-number-line", rtp: "4NPV–4",
  title: "Read number lines and scales up to 10,000",
  statement: "Identify, represent and estimate numbers using different representations.",
  make: (t) => numberLine(t, { span: 1000, starts: 9 }) };

export const Y4_ROUNDING = { ...Y4, id: "y4-pv-rounding", rtp: "4NPV–3",
  title: "Round to the nearest 10, 100 or 1,000",
  statement: "Round any number to the nearest 10, 100 or 1,000.",
  make: (t) => rounding(t, { places: [10, 100, 1000], max: 9999 }) };

export const Y4_ROMAN = { ...Y4, id: "y4-pv-roman",
  title: "Read Roman numerals to 100",
  statement: "Read Roman numerals to 100 (I to C) and know that over time, the numeral system changed to include the concept of 0 and place value.",
  make: (t) => roman(t, { max: 100 }) };

/* ---------- Year 5 ---------- */

const Y5 = { year: 5, strand: "place-value" };

export const Y5_DIGIT_VALUE = { ...Y5, id: "y5-pv-digit-value",
  title: "The value of each digit in numbers to 1,000,000",
  statement: "Read, write, order and compare numbers to at least 1,000,000 and determine the value of each digit.",
  make: (t) => digitValue(t, { digits: 6 }) };

export const Y5_ORDER = { ...Y5, id: "y5-pv-order",
  title: "Order and compare numbers to 1,000,000",
  statement: "Read, write, order and compare numbers to at least 1,000,000 and determine the value of each digit.",
  make: (t) => ordering(t, { maxDigits: 6 }) };

export const Y5_POWERS_OF_TEN = { ...Y5, id: "y5-pv-powers-of-ten",
  title: "Count on and back in 10s, 100s, 1,000s, 10,000s and 100,000s",
  statement: "Count forwards or backwards in steps of powers of 10 for any given number up to 1,000,000.",
  make: (t) => moreLess(t, { places: [10, 100, 1000, 10000, 100000], digits: 6 }) };

export const Y5_NEGATIVE = { ...Y5, id: "y5-pv-negative",
  title: "Negative numbers in context",
  statement: "Interpret negative numbers in context, count forwards and backwards with positive and negative whole numbers, including through zero.",
  make({ int, pick }) {
    const warmer = pick([true, false]);
    let start, change, answer;
    do {
      start = int(-9, 9); change = int(2, 12);
      answer = warmer ? start + change : start - change;
    } while (answer < -10 || answer > 10 || (start > 0 && answer >= 0) || start === 0 || answer === 0);
    const crosses = (start < 0) !== (answer < 0);
    return {
      prompt: `The temperature is ${fmt(start)} °C. It gets ${change} degrees ${warmer ? "warmer" : "colder"}. What is the temperature now?`,
      speak: `The temperature is ${start < 0 ? "minus " + -start : start} degrees. It gets ${change} degrees ${warmer ? "warmer" : "colder"}. What is the temperature now?`,
      input: "number",
      keys: ["−"],
      answer,
      picture: { kind: "number-line", from: -10, to: 10, divisions: 20, marker: null, zero: true },
      why: `${warmer ? "Warmer" : "Colder"} means count ${warmer ? "up" : "down"}: ${fmt(start)} ${warmer ? "+" : "−"} ${change} = ${fmt(answer)}.`,
      hint: `Find ${fmt(start)} on the number line, then count ${change} steps ${warmer ? "to the right, because warmer is up" : "to the left, because colder is down"}.`,
      steps: [
        `Start at ${fmt(start)} on the number line.`,
        `${warmer ? "Warmer" : "Colder"} means move ${warmer ? "right, up the scale" : "left, down the scale"}.`,
        crosses
          ? `Count ${Math.abs(start)} to get to 0, then ${change - Math.abs(start)} more to get to ${fmt(answer)}.`
          : `Count ${change} steps and you land on ${fmt(answer)}.`,
        `The temperature is now ${fmt(answer)} °C.`,
      ],
      mistakes: tidy([
        { answer: Math.abs(answer), key: "forgot-negative", label: "Forgets the minus sign on negative numbers",
          says: "Nearly. That's below zero, so it needs a minus sign." },
        { answer: warmer ? start - change : start + change, key: "wrong-direction", label: "Moves the wrong way on a number line with negative numbers",
          says: `${warmer ? "Warmer" : "Colder"} means the temperature goes ${warmer ? "up" : "down"}. Count the other way.` },
        { answer: Math.abs(start) + (warmer ? change : -change), key: "ignored-sign", label: "Ignores the minus sign on a starting number",
          says: `The temperature started at ${fmt(start)}, below zero. Start there on the number line.` },
      ], answer, { negatives: true }),
    };
  } };

export const Y5_ROUNDING = { ...Y5, id: "y5-pv-rounding",
  title: "Round to the nearest 10, 100, 1,000, 10,000 and 100,000",
  statement: "Round any number up to 1,000,000 to the nearest 10, 100, 1,000, 10,000 and 100,000.",
  make: (t) => rounding(t, { places: [10, 100, 1000, 10000, 100000], max: 999999 }) };

export const Y5_ROMAN = { ...Y5, id: "y5-pv-roman",
  title: "Read Roman numerals to 1,000, including years",
  statement: "Read Roman numerals to 1,000 (M) and recognise years written in Roman numerals.",
  make: (t) => roman(t, { max: 1000, years: true }) };

/* ---------- Year 6 ---------- */

const Y6 = { year: 6, strand: "place-value" };

export const Y6_DIGIT_VALUE = { ...Y6, id: "y6-pv-digit-value", rtp: "6NPV–2",
  title: "The value of each digit in numbers to 10,000,000",
  statement: "Read, write, order and compare numbers up to 10,000,000 and determine the value of each digit.",
  make: (t) => digitValue(t, { digits: 7 }) };

export const Y6_ORDER = { ...Y6, id: "y6-pv-order",
  title: "Order and compare numbers to 10,000,000",
  statement: "Read, write, order and compare numbers up to 10,000,000 and determine the value of each digit.",
  make: (t) => ordering(t, { maxDigits: 7 }) };

export const Y6_ROUNDING = { ...Y6, id: "y6-pv-rounding", rtp: "6NPV–3",
  title: "Round any whole number to a required degree of accuracy",
  statement: "Round any whole number to a required degree of accuracy.",
  make: (t) => rounding(t, { places: [100, 1000, 10000, 100000, 1000000], max: 9999999 }) };

export const Y6_INTERVALS = { ...Y6, id: "y6-pv-intervals",
  title: "Find the difference across 0",
  statement: "Use negative numbers in context, and calculate intervals across 0.",
  make({ int }) {
    let night, day;
    do { night = int(-15, -1); day = int(-12, 18); } while (day <= night || day === 0);
    const answer = day - night;
    const across = day > 0;
    return {
      prompt: `At night it was ${fmt(night)} °C. In the afternoon it was ${fmt(day)} °C. How many degrees warmer was the afternoon?`,
      speak: `At night it was minus ${-night} degrees. In the afternoon it was ${day < 0 ? "minus " + -day : day} degrees. How many degrees warmer was the afternoon?`,
      input: "number",
      answer,
      picture: { kind: "number-line", from: -20, to: 20, divisions: 20, marker: null, zero: true },
      why: across
        ? `From ${fmt(night)} up to 0 is ${-night}, and from 0 up to ${day} is ${day}: ${-night} + ${day} = ${answer}.`
        : `From ${fmt(night)} up to ${fmt(day)} is ${answer} degrees.`,
      hint: across ? "Find the jump from the lower temperature up to 0, then from 0 up to the higher one." : "Both are below zero. Count up from the colder one to the warmer one.",
      steps: across
        ? [`From ${fmt(night)} up to 0 is ${-night} degrees.`, `From 0 up to ${day} is ${day} degrees.`, `Add the jumps: ${-night} + ${day} = ${answer}.`, `The afternoon was ${answer} degrees warmer.`]
        : [`Both temperatures are below zero, and ${fmt(night)} is the colder one.`, `Count up from ${fmt(night)} to ${fmt(day)}: that's ${answer} steps.`, `The afternoon was ${answer} degrees warmer.`],
      mistakes: tidy([
        { answer: Math.abs(Math.abs(day) - Math.abs(night)), key: "ignored-sign", label: "Ignores the minus sign when finding a difference across 0",
          says: across ? "You took one number from the other, but they're on opposite sides of 0. Count up to 0 first, then on from 0." : "Count up from the colder one to the warmer one, one degree at a time." },
        { answer: Math.abs(day) + Math.abs(night), key: "added-both", label: "Adds the sizes of two negative numbers instead of finding the gap",
          says: "Both temperatures are below zero, so the gap is smaller than that. Count up from the colder one." },
      ], answer),
    };
  } };

export const PLACE_VALUE = [
  Y3_COUNTING, Y3_MORE_LESS, Y3_DIGIT_VALUE, Y3_PARTITION, Y3_ORDER, Y3_NUMBER_LINE, Y3_WORDS,
  Y4_COUNTING, Y4_MORE_LESS, Y4_NEGATIVE, Y4_DIGIT_VALUE, Y4_ORDER, Y4_NUMBER_LINE, Y4_ROUNDING, Y4_ROMAN,
  Y5_DIGIT_VALUE, Y5_ORDER, Y5_POWERS_OF_TEN, Y5_NEGATIVE, Y5_ROUNDING, Y5_ROMAN,
  Y6_DIGIT_VALUE, Y6_ORDER, Y6_ROUNDING, Y6_INTERVALS,
];
