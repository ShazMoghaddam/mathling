/* Multiplication and division, Years 3 and 4 (Years 5 and 6 follow in the next update).

   Every skill quotes its statement from the DfE mathematics programmes of study word for word, and carries its
   ready-to-progress code from the DfE's mathematics guidance (2020) where one clearly applies. Times tables facts
   come with the strategies children are taught, like "double, double again" for the 4s. */

import { fmt } from "../engine.js";

/** Drop slips that equal the answer or each other, or aren't sensible whole numbers. */
function tidy(mistakes, answer) {
  return mistakes
    .filter((m) => Number.isInteger(m.answer) && m.answer >= 0 && m.answer !== answer)
    .filter((m, i, all) => all.findIndex((x) => x.answer === m.answer) === i);
}

/* ---------- Times tables facts ---------- */

/** How to work out a × t from facts a child already knows, the way it's taught for each times table. */
export function strategy(a, t) {
  const p = a * t;
  const s = {
    1: [`Any number × 1 stays the same: ${a} × 1 = ${a}.`],
    2: [`× 2 is double: double ${a} is ${p}.`],
    3: [`${a} × 2 = ${a * 2}.`, `Add one more ${a}: ${a * 2} + ${a} = ${p}.`],
    4: [`× 4 is double, then double again.`, `Double ${a} is ${a * 2}, and double ${a * 2} is ${p}.`],
    5: [`${a} × 10 = ${a * 10}.`, `× 5 is half of × 10: half of ${a * 10} is ${p}.`],
    6: [`${a} × 5 = ${a * 5}.`, `Add one more ${a}: ${a * 5} + ${a} = ${p}.`],
    7: [`${a} × 5 = ${a * 5} and ${a} × 2 = ${a * 2}.`, `Add them: ${a * 5} + ${a * 2} = ${p}.`],
    8: [`× 8 is double three times.`, `Double ${a} is ${a * 2}, double again is ${a * 4}, and again is ${p}.`],
    9: [`${a} × 10 = ${a * 10}.`, `Take away one ${a}: ${a * 10} − ${a} = ${p}.`],
    10: [`× 10 moves every digit one place to the left: ${a} × 10 = ${p}.`],
    11: [`${a} × 10 = ${a * 10}.`, `Add one more ${a}: ${a * 10} + ${a} = ${p}.`],
    12: [`${a} × 10 = ${a * 10} and ${a} × 2 = ${a * 2}.`, `Add them: ${a * 10} + ${a * 2} = ${p}.`],
  }[t];
  return s;
}

/**
 * One times tables fact: a × t, t × a, a division fact, or a missing number.
 * Shared by the year-group skills and the Times tables screen.
 */
export function fact({ int, pick }, { tables, kinds = ["times", "times", "divide", "missing"], max = 12, arrays = false }) {
  const t = pick(tables);
  const a = int(2, max);
  const p = a * t;
  const kind = pick(kinds);
  const nearby = (k) => [
    { answer: k + 1, key: "one-group-out", label: "Is one lot out when recalling times tables facts", says: `Nearly. That's one too many. Count up in ${t}s and check.` },
    { answer: k - 1, key: "one-group-out", label: "Is one lot out when recalling times tables facts", says: `Nearly. That's one too few. Count up in ${t}s and check.` },
  ];
  if (kind === "divide") {
    return {
      prompt: `What is ${p} ÷ ${t}?`,
      speak: `What is ${p} divided by ${t}?`,
      input: "number",
      answer: a,
      fact: [a, t],
      why: `${a} × ${t} = ${p}, so ${p} ÷ ${t} = ${a}.`,
      hint: `How many ${t}s make ${p}? Think of the ${t} times table.`,
      steps: [`Division is the inverse of multiplication: what times ${t} makes ${p}?`, ...strategy(a, t), `So ${p} ÷ ${t} = ${a}.`],
      mistakes: tidy([
        ...nearby(a).map((m) => ({ ...m, says: m.says.replace("lot", "group") })),
        { answer: p - t, key: "subtracted", label: "Takes away instead of dividing",
          says: `That's ${p} − ${t}. Dividing asks how many ${t}s fit into ${p}.` },
      ], a),
    };
  }
  if (kind === "missing") {
    const left = pick([true, false]);
    const prompt = left ? `? × ${t} = ${p}` : `${t} × ? = ${p}`;
    return {
      prompt: `${prompt}. What is the missing number?`,
      speak: `What times ${t} makes ${p}?`,
      input: "number",
      answer: a,
      fact: [a, t],
      why: `${a} × ${t} = ${p}.`,
      hint: `Count up in ${t}s until you reach ${p}. How many ${t}s did you count?`,
      steps: [`The missing number times ${t} makes ${p}, so work out ${p} ÷ ${t}.`, ...strategy(a, t), `So the missing number is ${a}.`],
      mistakes: tidy([
        ...nearby(a),
        { answer: p - t, key: "subtracted", label: "Takes away instead of using the inverse",
          says: `That's ${p} − ${t}. Think: how many ${t}s make ${p}?` },
        { answer: p * t, key: "multiplied", label: "Multiplies again instead of using the inverse",
          says: `That multiplies again. The inverse of × is ÷: how many ${t}s make ${p}?` },
      ], a),
    };
  }
  const [x, y] = pick([true, false]) ? [a, t] : [t, a];
  return {
    prompt: `What is ${x} × ${y}?`,
    speak: `What is ${x} times ${y}?`,
    input: "number",
    answer: p,
    fact: [a, t],
    picture: arrays && p <= 40 ? { kind: "array", rows: a, cols: t } : undefined,
    why: `${x} × ${y} = ${p}. ${strategy(a, t).length > 1 ? strategy(a, t)[0] : ""}`.trim(),
    hint: `Use a fact you know. For the ${t} times table: ${strategy(a, t)[0]}`,
    steps: [...strategy(a, t), `So ${x} × ${y} = ${p}.`],
    mistakes: tidy([
      { answer: p + t, key: "one-group-out", label: "Is one lot out when recalling times tables facts", says: `Nearly. That's one ${t} too many: ${a + 1} × ${t}.` },
      { answer: p - t, key: "one-group-out", label: "Is one lot out when recalling times tables facts", says: `Nearly. That's one ${t} too few: ${a - 1} × ${t}.` },
      { answer: a + t, key: "added", label: "Adds when the question says multiply", says: `That's ${a} + ${t}. × means "lots of": ${a} lots of ${t}.` },
    ], p),
  };
}

/* ---------- Using facts with tens and hundreds ---------- */

/** 4 × 3 = 12, so 40 × 3 = 120 (ready-to-progress 3NF–3, and 4NF–3 for hundreds). */
function scaled({ int, pick }, { tables, scales }) {
  const t = pick(tables), a = int(2, 12), s = pick(scales);
  const divide = pick([true, false]);
  const known = `${a} × ${t} = ${a * t}`;
  const big = a * s * t;
  if (divide) {
    return {
      prompt: `Use ${known} to work out ${fmt(big)} ÷ ${t}.`,
      speak: `Use ${a} times ${t} equals ${a * t} to work out ${big} divided by ${t}.`,
      input: "number",
      answer: a * s,
      why: `${fmt(big)} is ${fmt(s)} times bigger than ${a * t}, so the answer is ${fmt(s)} times bigger than ${a}: ${fmt(a * s)}.`,
      hint: `${fmt(big)} is ${a * t} × ${fmt(s)}. How does that change the answer?`,
      steps: [`You know ${known}, so ${a * t} ÷ ${t} = ${a}.`, `${fmt(big)} is ${fmt(s)} times bigger than ${a * t}.`, `So the answer is ${fmt(s)} times bigger too: ${a} × ${fmt(s)} = ${fmt(a * s)}.`],
      mistakes: tidy([
        { answer: a, key: "lost-zeros", label: "Forgets to scale up when using a known fact with tens or hundreds", says: `That's ${a * t} ÷ ${t}. This one is ${fmt(s)} times bigger.` },
        { answer: a * s * 10, key: "extra-zero", label: "Adds an extra zero when scaling a known fact", says: "There's a zero too many. Check how many times bigger the number is." },
      ], a * s),
    };
  }
  return {
    prompt: `Use ${known} to work out ${fmt(a * s)} × ${t}.`,
    speak: `Use ${a} times ${t} equals ${a * t} to work out ${a * s} times ${t}.`,
    input: "number",
    answer: big,
    why: `${fmt(a * s)} is ${fmt(s)} times bigger than ${a}, so the answer is ${fmt(s)} times bigger than ${a * t}: ${fmt(big)}.`,
    hint: `${fmt(a * s)} is ${a} × ${fmt(s)}. How does that change the answer?`,
    steps: [`You know ${known}.`, `${fmt(a * s)} is ${fmt(s)} times bigger than ${a}.`, `So the answer is ${fmt(s)} times bigger too: ${a * t} × ${fmt(s)} = ${fmt(big)}.`],
    mistakes: tidy([
      { answer: a * t, key: "lost-zeros", label: "Forgets to scale up when using a known fact with tens or hundreds", says: `That's ${a} × ${t}. This one is ${fmt(s)} times bigger.` },
      { answer: big * 10, key: "extra-zero", label: "Adds an extra zero when scaling a known fact", says: "There's a zero too many. Check how many times bigger the number is." },
      { answer: big / 10, key: "lost-zeros", label: "Forgets to scale up when using a known fact with tens or hundreds", says: "A zero has gone missing. Check how many times bigger the number is." },
    ], big),
  };
}

/* ---------- Two-digit by one-digit, by partitioning (Year 3) ---------- */

function partitioned({ int, pick }) {
  const t = pick([2, 3, 4, 5, 8]);
  if (pick([true, false])) {
    let n;
    do { n = int(12, 49); } while (n % 10 === 0 || n * t > 400);
    const tens = Math.floor(n / 10) * 10, ones = n % 10;
    const answer = n * t;
    return {
      prompt: `What is ${n} × ${t}?`,
      speak: `What is ${n} times ${t}?`,
      input: "number",
      answer,
      why: `${tens} × ${t} = ${tens * t} and ${ones} × ${t} = ${ones * t}, so ${n} × ${t} = ${answer}.`,
      hint: `Split ${n} into ${tens} and ${ones}. Multiply each part by ${t}, then add.`,
      steps: [`Split ${n} into ${tens} + ${ones}.`, `${tens} × ${t} = ${tens * t}.`, `${ones} × ${t} = ${ones * t}.`, `${tens * t} + ${ones * t} = ${answer}.`],
      mistakes: tidy([
        { answer: tens * t + ones, key: "forgot-a-part", label: "Multiplies only the tens when multiplying a 2-digit number",
          says: `You multiplied the ${tens}, but the ${ones} needs multiplying by ${t} too.` },
        { answer: Number(`${(tens / 10) * t}${ones * t}`), key: "wrote-both", label: "Writes the two parts side by side instead of adding them",
          says: `You wrote the two parts next to each other. Add them: ${tens * t} + ${ones * t}.` },
        { answer: n + t, key: "added", label: "Adds when the question says multiply", says: `That's ${n} + ${t}. × means "lots of".` },
      ], answer),
    };
  }
  // Division that splits neatly into tens and ones, like 84 ÷ 4 = 20 + 1.
  let q;
  do { q = int(11, 39); } while (q % 10 === 0 || (Math.floor(q / 10) * 10 * t) % 10 !== 0 || q * t > 99);
  const n = q * t;
  const tens = Math.floor(q / 10) * 10 * t, rest = n - tens;
  return {
    prompt: `What is ${n} ÷ ${t}?`,
    speak: `What is ${n} divided by ${t}?`,
    input: "number",
    answer: q,
    why: `${tens} ÷ ${t} = ${tens / t} and ${rest} ÷ ${t} = ${rest / t}, so ${n} ÷ ${t} = ${q}.`,
    hint: `Split ${n} into ${tens} and ${rest}, two numbers that divide by ${t} easily.`,
    steps: [`Split ${n} into ${tens} + ${rest}.`, `${tens} ÷ ${t} = ${tens / t}.`, `${rest} ÷ ${t} = ${rest / t}.`, `${tens / t} + ${rest / t} = ${q}.`],
    mistakes: tidy([
      { answer: tens / t, key: "forgot-a-part", label: "Divides only part of a number", says: `You divided the ${tens}, but the ${rest} needs dividing by ${t} too.` },
      { answer: n - t, key: "subtracted", label: "Takes away instead of dividing", says: `That's ${n} − ${t}. Dividing asks how many ${t}s fit into ${n}.` },
      { answer: q + 1, key: "one-group-out", label: "Is one lot out when recalling times tables facts", says: `Nearly. Check: ${q + 1} × ${t} = ${(q + 1) * t}, not ${n}.` },
    ], q),
  };
}

/* ---------- Year 4 mental methods ---------- */

function mentalY4({ int, pick }) {
  const kind = pick(["zero", "one", "divide-one", "three", "three"]);
  if (kind === "three") {
    // Spot a pair that makes 10 or 20, the way it's taught: 2 × 7 × 5 = 7 × 10.
    const [p, q] = pick([[2, 5], [5, 2], [4, 5], [5, 4], [2, 10]]);
    const r = int(3, 12);
    const order = pick([[p, r, q], [r, p, q], [p, q, r]]);
    const answer = p * q * r;
    return {
      prompt: `What is ${order.join(" × ")}?`,
      speak: `What is ${order.join(" times ")}?`,
      input: "number",
      answer,
      why: `${p} × ${q} = ${p * q}, then × ${r} makes ${answer}. You can multiply in any order.`,
      hint: `You can multiply in any order. Which two numbers make 10 or 20 together?`,
      steps: [`Multiply in the easiest order: ${p} × ${q} first.`, `${p} × ${q} = ${p * q}.`, `${p * q} × ${r} = ${answer}.`],
      mistakes: tidy([
        { answer: p + q + r, key: "added", label: "Adds when the question says multiply", says: "You added the numbers. × means multiply each time." },
        { answer: order[0] * order[1] + order[2], key: "added-last", label: "Multiplies the first two numbers, then adds the third",
          says: `Nearly. Every sign is ×, so multiply the last number too.` },
      ], answer),
    };
  }
  const n = int(2, 99);
  const t = {
    zero: { prompt: pick([`${n} × 0`, `0 × ${n}`]), answer: 0, why: `Any number × 0 is 0: ${n} lots of nothing is nothing.`,
      slip: { answer: n, key: "times-zero-same", label: "Thinks a number × 0 stays the same", says: "That's what × 1 does. × 0 means zero lots, so the answer is 0." } },
    one: { prompt: pick([`${n} × 1`, `1 × ${n}`]), answer: n, why: `Any number × 1 stays the same: one lot of ${n} is ${n}.`,
      slip: { answer: n + 1, key: "times-one-adds", label: "Thinks × 1 adds one", says: "× 1 means one lot of the number, so it stays the same." } },
    "divide-one": { prompt: `${n} ÷ 1`, answer: n, why: `Any number ÷ 1 stays the same: ${n} split into 1 group is still ${n}.`,
      slip: { answer: 1, key: "divide-one-is-one", label: "Thinks dividing by 1 gives 1", says: `Splitting ${n} into 1 group leaves all ${n} in that group.` } },
  }[kind];
  return {
    prompt: `What is ${t.prompt}?`,
    input: "number",
    answer: t.answer,
    why: t.why,
    hint: kind === "zero" ? "Think: how much is zero lots of something?" : kind === "one" ? "Think: what is one lot of the number?" : "Think: if you put everything into 1 group, how many are in it?",
    steps: [t.why, `So ${t.prompt} = ${t.answer}.`],
    mistakes: tidy([t.slip, ...(kind === "zero" ? [{ answer: 1, key: "times-zero-one", label: "Thinks a number × 0 is 1", says: "× 0 means zero lots of the number, so there's nothing at all: 0." }] : [])], t.answer),
  };
}

/** Factor pairs, and turning a multiplication round (ready-to-progress 4MD–2). */
function factorPairs({ int, pick, shuffle }) {
  if (pick([true, false])) {
    const a = int(3, 12), b = int(3, 12);
    return {
      prompt: `${a} × ${b} = ${a * b}. What is ${b} × ${a}?`,
      speak: `${a} times ${b} equals ${a * b}. What is ${b} times ${a}?`,
      input: "number",
      answer: a * b,
      why: `Multiplying works in any order, so ${b} × ${a} is also ${a * b}.`,
      hint: "Does the order matter when you multiply?",
      steps: [`${a} rows of ${b} and ${b} rows of ${a} are the same array turned round.`, `So ${b} × ${a} = ${a} × ${b} = ${a * b}.`],
      mistakes: tidy([
        { answer: b * b, key: "recalculated-wrong", label: "Works a multiplication out again instead of using the order rule",
          says: `You don't need to work it out again. The order doesn't change the answer.` },
        { answer: a * b + a, key: "recalculated-wrong", label: "Works a multiplication out again instead of using the order rule",
          says: `You don't need to work it out again. The order doesn't change the answer.` },
      ], a * b),
    };
  }
  const n = pick([12, 18, 20, 24, 30, 32, 36, 40, 42, 48, 54, 56, 60, 63, 64, 72]);
  const pairs = [];
  for (let i = 2; i * i <= n; i++) if (n % i === 0) pairs.push([i, n / i]);
  const right = pick(pairs);
  const label = (p) => `${p[0]} × ${p[1]}`;
  const near = [right[0], right[1] + 1];
  const addPair = [Math.max(2, n - right[1]), right[1]];
  const other = [right[0] + 1, right[1] - 1];
  const wrongs = [
    { pair: addPair, key: "added-pair", says: `${label(addPair)} is ${addPair[0] * addPair[1]}. A factor pair multiplies to ${n}, it doesn't add to ${n}.` },
    { pair: near, key: "nearly-pair", says: `${label(near)} is ${near[0] * near[1]}, not ${n}.` },
    { pair: other, key: "nearly-pair", says: `${label(other)} is ${other[0] * other[1]}, not ${n}.` },
  ].filter((w) => w.pair[0] * w.pair[1] !== n && w.pair[0] > 0 && w.pair[1] > 0)
    .filter((w, i, all) => all.findIndex((x) => label(x.pair) === label(w.pair)) === i);
  while (wrongs.length < 3) {
    const p = [int(2, 9), int(2, 12)];
    if (p[0] * p[1] !== n && !wrongs.some((w) => label(w.pair) === label(p)) && label(p) !== label(right)) wrongs.push({ pair: p, key: "nearly-pair", says: `${label(p)} is ${p[0] * p[1]}, not ${n}.` });
  }
  return {
    prompt: `Which of these is a factor pair of ${n}?`,
    input: "choice",
    answer: label(right),
    options: shuffle([right, ...wrongs.map((w) => w.pair)].map((p) => ({ value: label(p), label: label(p) }))),
    why: `${label(right)} = ${n}, so ${right[0]} and ${right[1]} are a factor pair of ${n}.`,
    hint: `A factor pair is two numbers that multiply to make ${n}. Check each one.`,
    steps: [`A factor pair of ${n} is two whole numbers that multiply to make ${n}.`, `${label(right)} = ${n}.`, `All the factor pairs of ${n}: ${[[1, n], ...pairs].map(label).join(", ")}.`],
    mistakes: wrongs.slice(0, 3).map((w) => ({ answer: label(w.pair), key: w.key, label: "Mixes up factor pairs", says: w.says })),
  };
}

/* ---------- Short multiplication (Year 4) ---------- */

const COLUMN = ["ones", "tens", "hundreds", "thousands"];
const ONE = { tens: "ten", hundreds: "hundred", thousands: "thousand" };
const cap = (s) => s[0].toUpperCase() + s.slice(1);

export function shortMultiplication(n, m) {
  const ds = String(n).split("").map(Number).reverse();
  const steps = [];
  let carry = 0;
  const noCarry = [], both = [];
  ds.forEach((d, i) => {
    const product = d * m + carry;
    const name = COLUMN[i];
    const part = `${d} × ${m}${carry ? ` + ${carry} exchanged` : ""} = ${product}`;
    if (product >= 10 && i < ds.length - 1) steps.push(`${cap(name)}: ${part}. Write ${product % 10} and exchange ${Math.floor(product / 10)} ${Math.floor(product / 10) === 1 ? ONE[COLUMN[i + 1]] : COLUMN[i + 1]} into the next column.`);
    else steps.push(`${cap(name)}: ${part}. Write ${product}.`);
    carry = Math.floor(product / 10);
    noCarry.push((d * m) % 10);
    both.push(d * m);
  });
  return { steps, noCarry: Number(noCarry.reverse().join("")), both: Number(both.reverse().join("")) };
}

function shortMult({ int, pick }) {
  const n = pick([int(12, 99), int(102, 999), int(102, 999)]);
  const m = int(3, 9);
  const answer = n * m;
  const { steps, noCarry, both } = shortMultiplication(n, m);
  return {
    prompt: `What is ${n} × ${m}?`,
    speak: `What is ${n} times ${m}?`,
    input: "number",
    answer,
    picture: { kind: "columns", top: n, bottom: m, op: "×" },
    why: `${n} × ${m} = ${fmt(answer)}, multiplying each digit by ${m} from the ones, and exchanging as you go.`,
    hint: `Start with the ones: multiply each digit by ${m}. Exchange into the next column when you get 10 or more.`,
    steps: [`Write ${m} under the ones digit of ${n}.`, ...steps, `So ${n} × ${m} = ${fmt(answer)}.`],
    mistakes: tidy([
      { answer: noCarry, key: "no-exchange", label: "Forgets to exchange (carry) in short multiplication",
        says: "Close! When a column makes 10 or more, exchange the tens into the next column and add them on." },
      { answer: both, key: "wrote-both-digits", label: "Writes each column's whole product instead of exchanging",
        says: "You wrote each column's whole answer. Only one digit fits in a column: exchange the rest into the next one." },
      { answer: n + m, key: "added", label: "Adds when the question says multiply", says: `That's ${n} + ${m}. This one multiplies.` },
    ], answer),
  };
}

/* ---------- Word problems ---------- */

// The same varied mix of first names as the addition word problems.
const NAMES = ["Amira", "Ben", "Chloe", "Dev", "Ella", "Femi", "Grace", "Hassan", "Isla", "Jay", "Kai", "Leah",
  "Maya", "Noah", "Olu", "Priya", "Ravi", "Sofia", "Tom", "Yusuf", "Zara", "Leo", "Mei", "Omar"];

/* Each problem is a sentence with numbers a and b (and c), and the calculation that solves it. The tests read the
   numbers back from the screen and work the answer out again separately. `kind` says which structure it is. */
export const MD_PROBLEMS_Y3 = [
  { id: "share", kind: "sharing", text: "{name} shares {p} sweets equally between {b} friends. How many sweets does each friend get?", solve: "p / b" },
  { id: "boxes", kind: "grouping", text: "There are {p} eggs. They go into boxes of {b}. How many boxes are needed?", solve: "p / b" },
  { id: "teams", kind: "grouping", text: "{p} children get into teams of {b}. How many teams are there?", solve: "p / b" },
  { id: "times-as-many", kind: "scaling", text: "{name} has {a} marbles. {name2} has {b} times as many. How many marbles does {name2} have?", solve: "a * b" },
  { id: "tall", kind: "scaling", text: "A sunflower is {a} cm tall. A tree is {b} times as tall. How tall is the tree in centimetres?", solve: "a * b" },
  { id: "outfits", kind: "correspondence", text: "{name} has {a} T-shirts and {b} pairs of shorts. How many different outfits of one T-shirt and one pair of shorts can {name} make?", solve: "a * b" },
];
export const MD_PROBLEMS_Y4 = [
  { id: "pencils", kind: "distributive", text: "Pencils cost {a}p each. How much do {b} pencils cost, in pence?", solve: "a * b" },
  { id: "crayons", kind: "distributive", text: "A box holds {a} crayons. How many crayons are there in {b} boxes?", solve: "a * b" },
  { id: "seats", kind: "distributive", text: "A bus has {a} seats. How many seats are there on {b} buses?", solve: "a * b" },
  { id: "meal", kind: "correspondence", text: "A café sells {a} kinds of sandwich, {b} kinds of drink and {c} kinds of fruit. How many different meals of one of each can you choose?", solve: "a * b * c" },
  { id: "plants", kind: "scaling", text: "A plant was {a} cm tall. Now it is {b} times as tall. How tall is it now, in centimetres?", solve: "a * b" },
];

function mdProblem({ int, pick }, { problems, year }) {
  const pr = pick(problems);
  const name = pick(NAMES), name2 = pick(NAMES.filter((n) => n !== name));
  const tables = year === 3 ? [2, 3, 4, 5, 8, 10] : [3, 4, 6, 7, 8, 9];
  const b = pick(tables);
  const a = pr.kind === "distributive" ? int(13, 49) : pr.kind === "correspondence" ? int(2, 6) : int(2, 12);
  const c = int(2, 4);
  const p = a * b;
  const v = { a, b, c, p };
  const text = pr.text.replaceAll("{a}", fmt(a)).replaceAll("{b}", fmt(b)).replaceAll("{c}", fmt(c)).replaceAll("{p}", fmt(p))
    .replaceAll("{name}", name).replaceAll("{name2}", name2);
  const answer = pr.solve === "p / b" ? a : pr.solve === "a * b * c" ? a * b * c : p;
  const steps = {
    sharing: [`Sharing equally means dividing: ${p} ÷ ${b}.`, ...strategy(a, b), `${p} ÷ ${b} = ${a}, so each friend gets ${a}.`],
    grouping: [`How many groups of ${b} fit into ${p}? That's ${p} ÷ ${b}.`, ...strategy(a, b), `${p} ÷ ${b} = ${a}.`],
    scaling: [`"${b} times as" means multiply by ${b}.`, `${a} × ${b} = ${p}.`],
    correspondence: pr.solve === "a * b * c"
      ? [`Each sandwich goes with each drink: ${a} × ${b} = ${a * b} pairs.`, `Each pair goes with each fruit: ${a * b} × ${c} = ${a * b * c}.`]
      : [`Each T-shirt can go with each pair of shorts.`, `That's ${a} lots of ${b}: ${a} × ${b} = ${p}.`],
    distributive: [`Work out ${a} × ${b} by splitting ${a} into ${Math.floor(a / 10) * 10} and ${a % 10}.`,
      `${Math.floor(a / 10) * 10} × ${b} = ${Math.floor(a / 10) * 10 * b} and ${a % 10} × ${b} = ${(a % 10) * b}.`,
      `${Math.floor(a / 10) * 10 * b} + ${(a % 10) * b} = ${p}.`],
  }[pr.kind];
  return {
    prompt: text,
    input: "number",
    answer,
    why: pr.solve === "p / b" ? `${p} ÷ ${b} = ${a}.` : pr.solve === "a * b * c" ? `${a} × ${b} × ${c} = ${a * b * c}.` : `${a} × ${b} = ${p}.`,
    hint: { sharing: "Sharing equally is dividing.", grouping: `How many groups of ${b} make ${p}?`, scaling: `"Times as many" means multiply.`,
      correspondence: "Each choice can go with every other choice, so multiply.", distributive: `Split the ${a} into tens and ones, multiply each part, then add.` }[pr.kind],
    steps: [...steps, `The answer is ${fmt(answer)}.`],
    mistakes: tidy(pr.solve === "p / b" ? [
      { answer: p * b, key: "multiplied", label: "Multiplies when a problem needs dividing", says: "That multiplies. Sharing or grouping means dividing." },
      { answer: p - b, key: "subtracted", label: "Takes away once instead of dividing", says: `That takes ${b} away once. Work out how many ${b}s fit into ${p}.` },
    ] : [
      { answer: pr.solve === "a * b * c" ? a + b + c : a + b, key: "added", label: "Adds when a problem needs multiplying", says: pr.kind === "correspondence" ? "Every choice goes with every other choice, so multiply instead of adding." : `"Times as" means multiply, not add.` },
      ...(pr.solve === "a * b * c" ? [{ answer: a * b, key: "missed-one", label: "Leaves out one of the choices in a counting problem", says: `Don't forget the ${c} kinds of fruit.` }] : []),
      ...(pr.kind === "distributive" ? [{ answer: Math.floor(a / 10) * 10 * b + (a % 10), key: "forgot-a-part", label: "Multiplies only the tens when multiplying a 2-digit number", says: `The ${a % 10} needs multiplying by ${b} too.` }] : []),
    ], answer),
  };
}

/* ---------- Year 3 ---------- */

const Y3 = { year: 3, strand: "multiply-divide" };

export const Y3_TABLES = { ...Y3, id: "y3-md-tables", rtp: "3NF–2",
  title: "The 3, 4 and 8 times tables (and the 2s, 5s and 10s)",
  statement: "Recall and use multiplication and division facts for the 3, 4 and 8 multiplication tables.",
  make: (t) => fact(t, { tables: [3, 4, 8, 3, 4, 8, 2, 5, 10], arrays: true }) };

export const Y3_TENS = { ...Y3, id: "y3-md-tens", rtp: "3NF–3",
  title: "Use times tables facts with tens: 4 × 3 = 12, so 40 × 3 = 120",
  statement: "Write and calculate mathematical statements for multiplication and division using the multiplication tables that they know, including for two-digit numbers times one-digit numbers, using mental and progressing to formal written methods.",
  make: (t) => scaled(t, { tables: [2, 3, 4, 5, 8], scales: [10] }) };

export const Y3_TWO_DIGIT = { ...Y3, id: "y3-md-two-digit",
  title: "Multiply and divide 2-digit numbers by 1-digit numbers",
  statement: "Write and calculate mathematical statements for multiplication and division using the multiplication tables that they know, including for two-digit numbers times one-digit numbers, using mental and progressing to formal written methods.",
  make: partitioned };

export const Y3_MISSING = { ...Y3, id: "y3-md-missing",
  title: "Missing numbers in multiplication and division",
  statement: "Solve problems, including missing number problems, involving multiplication and division, including positive integer scaling problems and correspondence problems in which n objects are connected to m objects.",
  make: (t) => fact(t, { tables: [2, 3, 4, 5, 8, 10], kinds: ["missing", "divide"] }) };

export const Y3_PROBLEMS = { ...Y3, id: "y3-md-problems", rtp: "3MD–1",
  title: "Sharing, grouping, scaling and outfit problems",
  statement: "Solve problems, including missing number problems, involving multiplication and division, including positive integer scaling problems and correspondence problems in which n objects are connected to m objects.",
  make: (t) => mdProblem(t, { problems: MD_PROBLEMS_Y3, year: 3 }) };

/* ---------- Year 4 ---------- */

const Y4 = { year: 4, strand: "multiply-divide" };

export const Y4_TABLES = { ...Y4, id: "y4-md-tables", rtp: "4NF–1",
  title: "All the times tables up to 12 × 12",
  statement: "Recall multiplication and division facts for multiplication tables up to 12 × 12.",
  // The 6, 7, 8, 9 and 12 times tables come up most, as they do in the Year 4 multiplication tables check.
  make: (t) => fact(t, { tables: [6, 7, 8, 9, 12, 6, 7, 8, 9, 12, 2, 3, 4, 5, 10, 11] }) };

export const Y4_MENTAL = { ...Y4, id: "y4-md-mental",
  title: "× 0, × 1, ÷ 1, and multiplying three numbers",
  statement: "Use place value, known and derived facts to multiply and divide mentally, including: multiplying by 0 and 1; dividing by 1; multiplying together three numbers.",
  make: mentalY4 };

export const Y4_SCALED = { ...Y4, id: "y4-md-scaled", rtp: "4NF–3",
  title: "Use times tables facts with tens and hundreds: 6 × 7 = 42, so 600 × 7 = 4,200",
  statement: "Use place value, known and derived facts to multiply and divide mentally, including: multiplying by 0 and 1; dividing by 1; multiplying together three numbers.",
  make: (t) => scaled(t, { tables: [3, 4, 6, 7, 8, 9], scales: [10, 100] }) };

export const Y4_FACTOR_PAIRS = { ...Y4, id: "y4-md-factor-pairs", rtp: "4MD–2",
  title: "Factor pairs, and multiplying in any order",
  statement: "Recognise and use factor pairs and commutativity in mental calculations.",
  make: factorPairs };

export const Y4_SHORT_MULT = { ...Y4, id: "y4-md-short-mult",
  title: "Short multiplication: 2- and 3-digit numbers by 1 digit",
  statement: "Multiply two-digit and three-digit numbers by a one-digit number using formal written layout.",
  make: shortMult };

export const Y4_PROBLEMS = { ...Y4, id: "y4-md-problems", rtp: "4MD–3",
  title: "Multiplying problems, using the distributive law",
  statement: "Solve problems involving multiplying and adding, including using the distributive law to multiply two digit numbers by one digit, integer scaling problems and harder correspondence problems such as n objects are connected to m objects.",
  make: (t) => mdProblem(t, { problems: MD_PROBLEMS_Y4, year: 4 }) };

export const MULTIPLY_DIVIDE = [
  Y3_TABLES, Y3_TENS, Y3_TWO_DIGIT, Y3_MISSING, Y3_PROBLEMS,
  Y4_TABLES, Y4_MENTAL, Y4_SCALED, Y4_FACTOR_PAIRS, Y4_SHORT_MULT, Y4_PROBLEMS,
];
