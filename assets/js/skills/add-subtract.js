/* Addition and subtraction, Years 3 to 6, using the methods taught in primary schools in England: column methods
   with exchanging, mental strategies, estimating, the inverse, and word problems in everyday contexts.

   Every skill quotes its statement from the DfE mathematics programmes of study word for word, and carries its
   ready-to-progress code from the DfE's mathematics guidance (2020) where one clearly applies. */

import { fmt } from "../engine.js";

const COLUMN = ["ones", "tens", "hundreds", "thousands", "ten thousands", "hundred thousands", "millions"];
const ONE = { tens: "ten", hundreds: "hundred", thousands: "thousand", "ten thousands": "ten thousand", "hundred thousands": "hundred thousand", millions: "million" };
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const digits = (n, size) => String(n).padStart(size, "0").split("").map(Number).reverse(); // ones first
const fromDigits = (ds) => Number(ds.slice().reverse().join(""));

/** Drop slips that equal the answer or each other, or aren't sensible whole numbers. */
function tidy(mistakes, answer) {
  return mistakes
    .filter((m) => Number.isInteger(m.answer) && m.answer >= 0 && m.answer !== answer)
    .filter((m, i, all) => all.findIndex((x) => x.answer === m.answer) === i);
}

/* ---------- Column methods ---------- */

/** Column addition, worked column by column with exchanges, the way it's written in school. */
export function columnAddition(a, b) {
  const size = Math.max(String(a).length, String(b).length);
  const da = digits(a, size), db = digits(b, size);
  const steps = [];
  let carry = 0, exchanges = 0;
  const noExchange = [], bothDigits = [];
  for (let i = 0; i < size; i++) {
    const total = da[i] + db[i] + carry;
    const name = COLUMN[i];
    const sum = `${da[i]} + ${db[i]}${carry ? " + 1 exchanged" : ""} = ${total}`;
    if (total >= 10 && i < size - 1) {
      steps.push(`${cap(name)}: ${sum}. Write ${total % 10} and exchange 10 ${name} for 1 ${ONE[COLUMN[i + 1]]}.`);
      exchanges++;
    } else steps.push(`${cap(name)}: ${sum}. Write ${total}.`);
    carry = total >= 10 ? 1 : 0;
    noExchange.push((da[i] + db[i]) % 10);
    bothDigits.push(da[i] + db[i]);
  }
  return {
    steps, exchanges,
    noExchange: fromDigits(noExchange),
    bothDigits: Number(bothDigits.slice().reverse().join("")),
  };
}

/** Column subtraction with exchanging, including across a 0 (4,003 − 1,267). */
export function columnSubtraction(a, b) {
  const size = String(a).length;
  const top = digits(a, size), db = digits(b, size);
  const steps = [];
  let exchanges = 0;
  for (let i = 0; i < size; i++) {
    const name = COLUMN[i];
    if (top[i] < db[i]) {
      // Find the nearest column to the left with something to exchange, then pass it down column by column.
      let j = i + 1;
      while (top[j] === 0) j++;
      const chain = [];
      for (let k = j; k > i; k--) {
        top[k] -= 1; top[k - 1] += 10;
        chain.push(`1 ${ONE[COLUMN[k]]} for 10 ${COLUMN[k - 1]}`);
      }
      exchanges++;
      steps.push(`${cap(name)}: ${top[i] - 10} − ${db[i]} can't be done, so exchange ${chain.join(", then ")}. Now ${top[i]} − ${db[i]} = ${top[i] - db[i]}.`);
    } else if (db[i] || i < String(b).length || top[i]) {
      steps.push(`${cap(name)}: ${top[i]} − ${db[i]} = ${top[i] - db[i]}.`);
    }
  }
  // The usual slips: taking the smaller digit from the larger in every column, and exchanging without
  // taking 1 away from the column the exchange came from.
  const ta = digits(a, size);
  const smallerFromLarger = fromDigits(ta.map((d, i) => Math.abs(d - db[i])));
  const forgot = [];
  for (let i = 0; i < size; i++) forgot.push(ta[i] < db[i] ? ta[i] + 10 - db[i] : ta[i] - db[i]);
  return { steps, exchanges, smallerFromLarger, forgotToReduce: fromDigits(forgot) };
}

function columnQuestion({ int, pick }, { digitsMin, digitsMax, subtract, zeros = false }) {
  const size = int(digitsMin, digitsMax);
  let a, b;
  if (subtract) {
    do {
      a = int(10 ** (size - 1) * 2, 10 ** size - 1);
      // Some questions have a 0 in the top number, so the exchange has to pass across it.
      if (zeros && pick([true, false])) a = Number(String(a).replace(/(?<=.)\d(?=\d)/, "0"));
      b = int(10 ** (size - 2), a - 1);
    } while (columnSubtraction(a, b).exchanges === 0 && pick([true, true, false]));
  } else {
    do { a = int(10 ** (size - 1), 10 ** size - 1); b = int(10 ** (size - 2), 10 ** size - 1); } while (a + b >= 10 ** size);
  }
  const answer = subtract ? a - b : a + b;
  const method = subtract ? columnSubtraction(a, b) : columnAddition(a, b);
  const sign = subtract ? "−" : "+";
  const mistakes = subtract ? [
    { answer: method.smallerFromLarger, key: "smaller-from-larger", label: "Takes the smaller digit from the larger in each column, instead of exchanging",
      says: "In a column where the top digit is smaller, you can't swap them round. Exchange from the next column instead." },
    { answer: method.forgotToReduce, key: "forgot-to-reduce", label: "Exchanges in subtraction but forgets to take 1 from the next column",
      says: "You exchanged, which is right, but the column you exchanged from needs to go down by 1 too." },
    { answer: a + b, key: "added", label: "Adds when the question says take away",
      says: "That's the two numbers added together. This question asks you to take away." },
  ] : [
    { answer: method.noExchange, key: "no-exchange", label: "Forgets to exchange (carry) in column addition",
      says: "Close! When a column adds up to 10 or more, exchange 10 of them for 1 in the next column, then add it on." },
    { answer: method.bothDigits, key: "wrote-both-digits", label: "Writes both digits of a column total instead of exchanging",
      says: "You wrote both digits of a column's total. Only one digit fits in each column: exchange the 10 into the next column." },
    { answer: Math.abs(a - b), key: "subtracted", label: "Takes away when the question says add",
      says: "That's the difference between the numbers. This question asks you to add them." },
  ];
  return {
    prompt: `What is ${fmt(a)} ${sign} ${fmt(b)}?`,
    speak: `What is ${a} ${subtract ? "minus" : "plus"} ${b}?`,
    input: "number",
    answer,
    picture: { kind: "columns", top: a, bottom: b, op: subtract ? "−" : "+" },
    why: method.exchanges
      ? `${fmt(a)} ${sign} ${fmt(b)} = ${fmt(answer)}. You exchanged ${method.exchanges === 1 ? "once" : `${method.exchanges} times`} on the way.`
      : `${fmt(a)} ${sign} ${fmt(b)} = ${fmt(answer)}. No column needed an exchange.`,
    hint: subtract
      ? "Start with the ones. If the top digit is smaller than the one below it, exchange 1 from the next column."
      : "Start with the ones. If a column adds up to 10 or more, exchange 10 for 1 in the next column.",
    steps: [`Line up the digits in columns, ones under ones.`, ...method.steps, `So ${fmt(a)} ${sign} ${fmt(b)} = ${fmt(answer)}.`],
    mistakes: tidy(mistakes, answer),
  };
}

/* ---------- Mental methods ---------- */

/** Add or take away ones, tens or hundreds in your head (Year 3), including across a boundary (395 + 7 = 402). */
function mentalPlace({ int, pick }) {
  const place = pick([1, 10, 100]);
  const add = pick([true, false]);
  const k = int(1, place === 100 ? 8 : 9); // 900 can't be added to or taken from a 3-digit number and stay 3-digit
  const change = k * place;
  let n;
  do { n = int(100, 999); } while (add ? n + change > 999 : n - change < 100);
  const answer = add ? n + change : n - change;
  const name = COLUMN[Math.log10(place)];
  const d = Math.floor(n / place) % 10;
  const crosses = add ? d + k >= 10 : d - k < 0;
  const noExchange = n - d * place + (((d + (add ? k : -k)) % 10 + 10) % 10) * place;
  const sign = add ? "+" : "−";
  return {
    prompt: `What is ${n} ${sign} ${change}?`,
    input: "number",
    answer,
    why: `${n} ${sign} ${change} = ${answer}. Only the ${name} changed${crosses ? `, and it crossed into the next ${ONE[COLUMN[Math.log10(place) + 1]] ?? "column"}` : ""}.`,
    hint: `${change} is ${k} ${name}. Which digit shows the ${name}?`,
    steps: [
      `${change} is ${k} ${k === 1 ? ONE[name] ?? "one" : name}.`,
      `In ${n}, the ${name} digit is ${d}.`,
      crosses
        ? `${d} ${sign} ${k} ${add ? "is 10 or more" : "goes below 0"}, so exchange with the next column: ${n} ${sign} ${change} = ${answer}.`
        : `${d} ${sign} ${k} = ${d + (add ? k : -k)}, so the answer is ${answer}.`,
    ],
    mistakes: tidy([
      ...[1, 10, 100].filter((p) => p !== place).map((p) => ({ answer: add ? n + k * p : n - k * p, key: "wrong-place", label: "Adds or takes away in the wrong column",
        says: `That's ${add ? "adding" : "taking away"} ${k * p}. ${change} is ${k} ${name}, so change the ${name} digit.` })),
      { answer: add ? n - change : n + change, key: "wrong-direction", label: "Adds when the question says take away, or the other way round",
        says: `Check the sign: this one ${add ? "adds" : "takes away"}.` },
      { answer: noExchange, key: "no-exchange", label: "Doesn't exchange when a digit goes past 9 or below 0",
        says: `The ${name} digit ${add ? "went past 9" : "went below 0"}, so exchange with the next column.` },
    ], answer),
  };
}

/** Number bonds to 100 (ready-to-progress 3AS–1). The classic slip makes each digit up to 10: 37 + 73. */
function complements({ int }) {
  let n;
  do { n = int(11, 89); } while (n % 10 === 0);
  const answer = 100 - n;
  const nextTen = Math.ceil(n / 10) * 10;
  return {
    prompt: `${n} + ? = 100. What is the missing number?`,
    speak: `${n} plus what makes 100?`,
    input: "number",
    answer,
    why: `${n} + ${answer} = 100. The ones make 10, then the tens make 90.`,
    hint: `Count on from ${n} to the next ten, then on to 100.`,
    steps: [
      `From ${n} to ${nextTen} is ${nextTen - n}.`,
      `From ${nextTen} to 100 is ${100 - nextTen}.`,
      `${nextTen - n} + ${100 - nextTen} = ${answer}, so ${n} + ${answer} = 100.`,
    ],
    mistakes: tidy([
      { answer: (10 - Math.floor(n / 10)) * 10 + (10 - (n % 10)), key: "each-digit-to-ten", label: "Makes each digit up to 10 (37 + 73) when finding pairs that make 100",
        says: `That makes ${n} + that = 110. The ones make 10, which is 1 more ten, so the tens only need to make 90.` },
      { answer: 100 - n + 10, key: "each-digit-to-ten", label: "Makes each digit up to 10 (37 + 73) when finding pairs that make 100",
        says: "That's 10 too many. Count on to the next ten first, then on to 100." },
    ], answer),
  };
}

/* ---------- Estimating and checking ---------- */

function estimate({ int, pick }, { digits: size, places }) {
  const place = pick(places);
  const add = pick([true, false]);
  let a, b;
  do { a = int(10 ** (size - 1) * 2, 10 ** size - 1); b = int(10 ** (size - 1), 10 ** size - 1); } while (!add && b >= a || a % place === 0 || b % place === 0);
  const r = (n) => Math.round(n / place) * place;
  const answer = add ? r(a) + r(b) : r(a) - r(b);
  const exact = add ? a + b : a - b;
  const sign = add ? "+" : "−";
  return {
    prompt: `Estimate ${fmt(a)} ${sign} ${fmt(b)} by rounding each number to the nearest ${fmt(place)}.`,
    speak: `Estimate ${a} ${add ? "plus" : "minus"} ${b} by rounding each number to the nearest ${place}.`,
    input: "number",
    answer,
    why: `${fmt(a)} rounds to ${fmt(r(a))} and ${fmt(b)} rounds to ${fmt(r(b))}, so the estimate is ${fmt(answer)}. The exact answer, ${fmt(exact)}, is close to it.`,
    hint: `Round each number to the nearest ${fmt(place)} first, then ${add ? "add" : "take away"}.`,
    steps: [
      `${fmt(a)} to the nearest ${fmt(place)} is ${fmt(r(a))}.`,
      `${fmt(b)} to the nearest ${fmt(place)} is ${fmt(r(b))}.`,
      `${fmt(r(a))} ${sign} ${fmt(r(b))} = ${fmt(answer)}.`,
      `An estimate tells you roughly what the answer should be, so you can spot a mistake.`,
    ],
    mistakes: tidy([
      { answer: exact, key: "exact-not-estimate", label: "Works out the exact answer when asked to estimate",
        says: "That's the exact answer. An estimate uses rounded numbers, so it's quicker to work out." },
      { answer: add ? Math.floor(a / place) * place + Math.floor(b / place) * place : Math.floor(a / place) * place - Math.floor(b / place) * place,
        key: "always-down", label: "Always rounds down when estimating",
        says: "It looks like you rounded down every time. Check which multiple each number is nearest to." },
      { answer: r(exact), key: "rounded-answer", label: "Rounds the exact answer instead of rounding each number first",
        says: "You rounded the answer. To estimate, round each number first, then calculate." },
    ], answer),
  };
}

/** Which calculation checks an answer? Uses the inverse (ready-to-progress 3AS–3). */
function inverseCheck({ int, pick, shuffle }, { size }) {
  const name = pick(NAMES);
  const subtract = pick([true, false]);
  let a, b;
  do { a = int(10 ** (size - 1), 10 ** size - 1); b = int(10 ** (size - 1), 10 ** size - 1); } while (subtract ? b >= a : a + b >= 10 ** size);
  const c = subtract ? a - b : a + b;
  const sign = subtract ? "−" : "+";
  const right = subtract ? `${fmt(c)} + ${fmt(b)}` : `${fmt(c)} − ${fmt(b)}`;
  const wrongs = subtract
    ? [[`${fmt(a)} + ${fmt(b)}`, "added-both", "That adds the two numbers in the question. To check a take-away, add the answer back on."],
       [`${fmt(c)} − ${fmt(b)}`, "same-operation", "That takes away again. The inverse of taking away is adding."],
       [`${fmt(a)} + ${fmt(c)}`, "wrong-numbers", "Close, but it uses the wrong two numbers. Add the answer to the number that was taken away."]]
    : [[`${fmt(c)} + ${fmt(b)}`, "same-operation", "That adds again. The inverse of adding is taking away."],
       [`${fmt(a)} + ${fmt(b)}`, "repeated", "That's the same calculation again, so it would just repeat any mistake. Use the inverse."],
       [`${fmt(c)} + ${fmt(a)}`, "wrong-numbers", "That adds again. Start from the answer and take away one of the numbers."]];
  const label = "Doesn't yet use the inverse to check an answer";
  return {
    prompt: `${name} worked out ${fmt(a)} ${sign} ${fmt(b)} = ${fmt(c)}. Which calculation checks the answer?`,
    input: "choice",
    answer: right,
    options: shuffle([right, ...wrongs.map((w) => w[0])].map((v) => ({ value: v, label: v }))),
    why: `The inverse of ${subtract ? "taking away is adding" : "adding is taking away"}: ${right} should give ${fmt(a)}.`,
    hint: `Do the opposite calculation, starting from the answer, ${fmt(c)}.`,
    steps: [
      `${subtract ? "Adding" : "Taking away"} is the inverse of ${subtract ? "taking away" : "adding"}: it undoes it.`,
      `Start from the answer, ${fmt(c)}, and ${subtract ? "add back" : "take away"} ${fmt(b)}.`,
      `${right} = ${fmt(a)}, the number we started with, so the answer is right.`,
    ],
    mistakes: wrongs.map(([answer, key, says]) => ({ answer, key, label, says })),
  };
}

/** A missing number: ? + 245 = 612, or 612 − ? = 245. */
function missingNumber({ int, pick }) {
  const kind = pick(["add-first", "add-second", "take-second", "take-first"]);
  let a, b;
  do { a = int(100, 899); b = int(100, 899); } while (a + b > 999);
  const total = a + b;
  const t = {
    "add-first": { prompt: `? + ${b} = ${total}`, answer: a, how: `${total} − ${b} = ${a}`, wrongOp: total + b },
    "add-second": { prompt: `${a} + ? = ${total}`, answer: b, how: `${total} − ${a} = ${b}`, wrongOp: total + a },
    "take-second": { prompt: `${total} − ? = ${a}`, answer: b, how: `${total} − ${a} = ${b}`, wrongOp: total + a },
    "take-first": { prompt: `? − ${a} = ${b}`, answer: total, how: `${b} + ${a} = ${total}`, wrongOp: b > a ? b - a : a - b },
  }[kind];
  return {
    prompt: `${t.prompt}. What is the missing number?`,
    speak: `${t.prompt.replace("?", "blank").replace("−", "minus").replace("+", "plus").replace("=", "equals")}. What is the missing number?`,
    input: "number",
    answer: t.answer,
    why: `${t.how}, so the missing number is ${t.answer}.`,
    hint: "Use the inverse: what calculation undoes this one?",
    steps: [
      kind === "take-first" ? "The missing number is the one we started with, so add the two numbers you know." : "Use the inverse: take the number you know away from the total.",
      `${t.how}.`,
      `Check: ${t.prompt.replace("?", t.answer)}.`,
    ],
    mistakes: tidy([
      { answer: t.wrongOp, key: "wrong-inverse", label: "Uses the wrong operation to find a missing number",
        says: kind === "take-first" ? "The missing number is bigger than both numbers you know, so add them." : "The missing number is part of the total, so it must be smaller. Take away instead." },
    ], t.answer),
  };
}

/* ---------- Word problems ---------- */

// A varied mix of first names. No real brands or places that could date.
export const NAMES = ["Amira", "Ben", "Chloe", "Dev", "Ella", "Femi", "Grace", "Hassan", "Isla", "Jay", "Kai", "Leah",
  "Maya", "Noah", "Olu", "Priya", "Ravi", "Sofia", "Tom", "Yusuf", "Zara", "Leo", "Mei", "Omar"];

/* Each problem is a sentence with numbers a, b, c (and d for three steps), and the calculation that solves it.
   The tests read the numbers back from what's on screen and work out the answer again from `solve`, separately. */
export const PROBLEMS = [
  { id: "library", text: "A school library has {a} books. It buys {b} new books, then lends out {c}. How many books are left in the library?", solve: "a + b - c", unit: "books" },
  { id: "stickers", text: "{name} has {a} stickers. {name2} gives {name} {b} more, then {name} gives {c} to a friend. How many stickers does {name} have now?", solve: "a + b - c", unit: "stickers" },
  { id: "museum", text: "A museum had {a} visitors on Saturday and {b} on Sunday. {c} of them were children. How many adults visited over the weekend?", solve: "a + b - c", unit: "adults" },
  { id: "steps", text: "{name} walked {a} steps in the morning and {b} steps in the afternoon. {name2} walked {c} steps all day. How many more steps did {name} walk?", solve: "a + b - c", unit: "steps" },
  { id: "plane", text: "A plane has {a} passengers. At the first stop, {b} get off and {c} get on. How many passengers are on the plane now?", solve: "a - b + c", unit: "passengers" },
  { id: "savings", text: "{name} has saved £{a}. {name} spends £{b} on a bike and £{c} on a helmet. How much money is left?", solve: "a - b - c", unit: "pounds" },
  { id: "bakery", text: "A bakery makes {a} rolls. It sells {b} in the morning and {c} in the afternoon. How many rolls are left?", solve: "a - b - c", unit: "rolls" },
  { id: "garden", text: "A garden centre has {a} plants. It sells {b}, then a delivery brings {c} more. How many plants does it have now?", solve: "a - b + c", unit: "plants" },
];
export const PROBLEMS_3 = [
  { id: "tickets", text: "A football club sold {a} tickets on Monday and {b} on Tuesday. On Wednesday, {c} tickets were returned and {d} more were sold. How many tickets has the club sold now?", solve: "a + b - c + d", unit: "tickets" },
  { id: "charity", text: "A charity raised £{a} at a fair and £{b} online. It spent £{c} on posters and £{d} on prizes. How much money is left?", solve: "a + b - c - d", unit: "pounds" },
  { id: "train", text: "A train leaves with {a} passengers. At the first station, {b} get off and {c} get on. At the next station, {d} get off. How many passengers are left on the train?", solve: "a - b + c - d", unit: "passengers" },
  { id: "warehouse", text: "A warehouse has {a} boxes. A lorry delivers {b} more. Then {c} boxes are sent to one shop and {d} to another. How many boxes are left?", solve: "a + b - c - d", unit: "boxes" },
  { id: "game", text: "{name} has {a} points in a game. {name} wins {b} points, loses {c}, then wins {d} more. How many points does {name} have now?", solve: "a + b - c + d", unit: "points" },
];
// Problems repeat a child's name rather than guessing "he" or "she", which also reads more clearly.

/** Work out "a + b - c" style calculations from left to right. */
export function solve(expr, v) {
  const t = expr.split(" ");
  let total = v[t[0]];
  for (let i = 1; i < t.length; i += 2) total = t[i] === "+" ? total + v[t[i + 1]] : total - v[t[i + 1]];
  return total;
}

/** A two-step (Year 4) or three-step (Years 5 and 6) word problem. Numbers grow with the year. */
function wordProblem({ int, pick }, { size, steps }) {
  const p = pick(steps === 2 ? PROBLEMS : PROBLEMS_3);
  const name = pick(NAMES);
  const name2 = pick(NAMES.filter((n) => n !== name)); // two different people
  const ops = p.solve.split(" ");
  let v, answer;
  const running = () => { const out = [v.a]; for (let i = 1; i < ops.length; i += 2) out.push(solve(ops.slice(0, i + 2).join(" "), v)); return out; };
  do {
    const part = () => int(10 ** (size - 2), 10 ** (size - 1) * 5);
    v = { a: int(10 ** (size - 1), 10 ** size - 1), b: part(), c: part(), d: part() };
    answer = solve(p.solve, v);
  } while (answer <= 0 || running().some((x) => x <= 0));
  const text = p.text.replaceAll("{a}", fmt(v.a)).replaceAll("{b}", fmt(v.b)).replaceAll("{c}", fmt(v.c)).replaceAll("{d}", fmt(v.d))
    .replaceAll("{name}", name).replaceAll("{name2}", name2);
  const money = p.unit === "pounds";
  const show = (n) => (money ? `£${fmt(n)}` : fmt(n));
  const totals = running();
  const sign = (op) => (op === "+" ? "+" : "−");
  const workings = [];
  for (let i = 1, k = 0; i < ops.length; i += 2, k++) {
    workings.push(`Step ${k + 1}: ${ops[i] === "+" ? "add" : "take away"} ${show(v[ops[i + 1]])}: ${show(totals[k])} ${sign(ops[i])} ${show(v[ops[i + 1]])} = ${show(totals[k + 1])}.`);
  }
  const flipped = p.solve.replace(/[+-](?= [a-d]$)/, (s) => (s === "+" ? "-" : "+"));
  const lastOp = ops[ops.length - 2];
  return {
    prompt: text,
    input: "number",
    answer,
    money,
    why: `${[show(v.a), ...ops.slice(1).map((o, i) => (i % 2 === 0 ? sign(o) : show(v[o])))].join(" ")} = ${show(answer)}.`,
    hint: steps === 2 ? "There are two steps. What happens first, and what happens next?" : "Break it into steps. For each one, decide: add or take away?",
    steps: [...workings, `The answer is ${show(answer)}${money ? "" : ` ${p.unit}`}.`],
    mistakes: tidy([
      { answer: totals[1], key: "one-step-only", label: "Stops after the first step of a word problem",
        says: "That's the answer to the first step. Keep going: there's more to do." },
      { answer: Object.entries(v).filter(([k]) => ops.includes(k)).reduce((sum, [, x]) => sum + x, 0), key: "added-everything", label: "Adds every number in a word problem without deciding the operation",
        says: "You added all the numbers. For each step, decide whether it adds or takes away." },
      { answer: solve(flipped, v), key: "wrong-operation", label: "Picks the wrong operation for a step in a word problem",
        says: `Check the last step: does it ${lastOp === "+" ? "add" : "take away"}? Read that part again.` },
    ], answer),
  };
}

/* ---------- Large numbers in your head (Years 5 and 6) ---------- */

/** Mental calculation with large, friendly numbers, including adding 1,999 as "add 2,000, take away 1". */
function mentalLarge({ int, pick }, { scale }) {
  const kind = pick(["round", "near", "round"]);
  if (kind === "near") {
    const add = pick([true, false]);
    const big = int(2, 9) * scale;
    const near = big - pick([1, 10, 100].filter((x) => x < scale / 10));
    const n = int(Math.ceil(scale / 10), scale * 20) + (add ? 0 : big);
    const answer = add ? n + near : n - near;
    const off = big - near;
    return {
      prompt: `Work it out in your head: ${fmt(n)} ${add ? "+" : "−"} ${fmt(near)}.`,
      speak: `Work it out in your head: ${n} ${add ? "plus" : "minus"} ${near}.`,
      input: "number",
      answer,
      why: `${fmt(near)} is ${fmt(off)} less than ${fmt(big)}, so ${add ? "add" : "take away"} ${fmt(big)} and then ${add ? "take away" : "add"} ${fmt(off)}.`,
      hint: `${fmt(near)} is very close to ${fmt(big)}. Use that, then adjust.`,
      steps: [
        `${fmt(near)} = ${fmt(big)} − ${fmt(off)}.`,
        `${fmt(n)} ${add ? "+" : "−"} ${fmt(big)} = ${fmt(add ? n + big : n - big)}.`,
        `Then ${add ? "take away" : "add"} ${fmt(off)}: ${fmt(answer)}.`,
      ],
      mistakes: tidy([
        { answer: add ? n + big : n - big, key: "forgot-adjust", label: "Rounds a number to make mental maths easier, but forgets to adjust after",
          says: `You used ${fmt(big)}, which is a great start. Now adjust by ${fmt(off)}.` },
        { answer: add ? n + big + off : n - big - off, key: "adjusted-wrong-way", label: "Adjusts the wrong way after rounding in mental maths",
          says: `Nearly. ${fmt(big)} is ${add ? "too much" : "too much to take away"}, so adjust the other way.` },
      ], answer),
    };
  }
  const add = pick([true, false]);
  const a = int(11, 99) * scale / 10, b = int(1, 9) * scale / 10 * pick([1, 10]);
  const [x, y] = add ? [a, b] : [Math.max(a, b) + b, b];
  const answer = add ? x + y : x - y;
  return {
    prompt: `Work it out in your head: ${fmt(x)} ${add ? "+" : "−"} ${fmt(y)}.`,
    speak: `Work it out in your head: ${x} ${add ? "plus" : "minus"} ${y}.`,
    input: "number",
    answer,
    why: `Think of them as ${fmt(x / (scale / 10))} and ${fmt(y / (scale / 10))} lots of ${fmt(scale / 10)}: ${fmt(answer)}.`,
    hint: `Both numbers are multiples of ${fmt(scale / 10)}. Work with those, then put the zeros back.`,
    steps: [
      `${fmt(x)} is ${fmt(x / (scale / 10))} lots of ${fmt(scale / 10)}, and ${fmt(y)} is ${fmt(y / (scale / 10))} lots.`,
      `${fmt(x / (scale / 10))} ${add ? "+" : "−"} ${fmt(y / (scale / 10))} = ${fmt(answer / (scale / 10))}.`,
      `So ${fmt(x)} ${add ? "+" : "−"} ${fmt(y)} = ${fmt(answer)}.`,
    ],
    mistakes: tidy([
      { answer: add ? x + y / 10 : x - y / 10, key: "lost-a-zero", label: "Loses track of zeros when calculating with large numbers",
        says: "A zero has gone missing. Check how many lots of each you're adding or taking away." },
      { answer: add ? x + y * 10 : x - y * 10, key: "lost-a-zero", label: "Loses track of zeros when calculating with large numbers",
        says: "There's a zero too many. Check how many lots of each you're adding or taking away." },
      { answer: add ? x - y : x + y, key: "wrong-direction", label: "Adds when the question says take away, or the other way round",
        says: `Check the sign: this one ${add ? "adds" : "takes away"}.` },
    ].filter((m) => Number.isInteger(m.answer)), answer),
  };
}

/** Use a calculation you know to find a related one (ready-to-progress 6AS/MD–2). */
function related({ int, pick }) {
  const a = int(1000, 8999), b = int(1000, 8999);
  const c = a + b;
  const kind = pick(["inverse", "plus-ten", "minus-hundred"]);
  const t = {
    inverse: { q: `${fmt(c)} − ${fmt(b)}`, answer: a, how: `Taking away undoes adding: ${fmt(c)} − ${fmt(b)} gets back to ${fmt(a)}.` },
    "plus-ten": { q: `${fmt(a)} + ${fmt(b + 10)}`, answer: c + 10, how: `${fmt(b + 10)} is 10 more than ${fmt(b)}, so the total is 10 more: ${fmt(c + 10)}.` },
    "minus-hundred": { q: `${fmt(a - 100)} + ${fmt(b)}`, answer: c - 100, how: `${fmt(a - 100)} is 100 less than ${fmt(a)}, so the total is 100 less: ${fmt(c - 100)}.` },
  }[kind];
  return {
    prompt: `${fmt(a)} + ${fmt(b)} = ${fmt(c)}. Use this to find ${t.q}.`,
    speak: `${a} plus ${b} equals ${c}. Use this to find ${t.q.replace("−", "minus").replace("+", "plus")}.`,
    input: "number",
    answer: t.answer,
    why: t.how,
    hint: "Compare the new calculation with the one you know. What's changed, and by how much?",
    steps: [`You know ${fmt(a)} + ${fmt(b)} = ${fmt(c)}.`, t.how, `So ${t.q} = ${fmt(t.answer)}.`],
    mistakes: tidy([
      { answer: c, key: "copied-known", label: "Copies the known answer instead of adjusting it",
        says: "That's the answer to the calculation you were given. The new one is different: adjust it." },
      { answer: kind === "plus-ten" ? c - 10 : kind === "minus-hundred" ? c + 100 : b, key: "adjusted-wrong-way", label: "Adjusts the wrong way when using a related calculation",
        says: "Nearly. You adjusted by the right amount, but the wrong way. Is the new answer bigger or smaller?" },
    ], t.answer),
  };
}

/* ---------- Year 3 ---------- */

const Y3 = { year: 3, strand: "add-subtract" };

export const Y3_MENTAL = { ...Y3, id: "y3-as-mental",
  title: "Add and take away ones, tens and hundreds in your head",
  statement: "Add and subtract numbers mentally, including: a three-digit number and 1s; a three-digit number and 10s; a three-digit number and 100s.",
  make: mentalPlace };

export const Y3_COMPLEMENTS = { ...Y3, id: "y3-as-complements", rtp: "3AS–1",
  title: "Pairs of numbers that make 100",
  statement: "Add and subtract numbers mentally, including: a three-digit number and 1s; a three-digit number and 10s; a three-digit number and 100s.",
  make: complements };

export const Y3_ADD_COLUMNS = { ...Y3, id: "y3-as-column-add", rtp: "3AS–2",
  title: "Add numbers with up to 3 digits in columns",
  statement: "Add and subtract numbers with up to 3 digits, using formal written methods of columnar addition and subtraction.",
  make: (t) => columnQuestion(t, { digitsMin: 3, digitsMax: 3, subtract: false }) };

export const Y3_SUBTRACT_COLUMNS = { ...Y3, id: "y3-as-column-subtract", rtp: "3AS–2",
  title: "Subtract numbers with up to 3 digits in columns",
  statement: "Add and subtract numbers with up to 3 digits, using formal written methods of columnar addition and subtraction.",
  make: (t) => columnQuestion(t, { digitsMin: 3, digitsMax: 3, subtract: true }) };

export const Y3_ESTIMATE_CHECK = { ...Y3, id: "y3-as-estimate-check", rtp: "3AS–3",
  title: "Estimate answers and check them with the inverse",
  statement: "Estimate the answer to a calculation and use inverse operations to check answers.",
  make: (t) => (t.pick([true, false]) ? estimate(t, { digits: 3, places: [10, 100] }) : inverseCheck(t, { size: 3 })) };

export const Y3_MISSING = { ...Y3, id: "y3-as-missing", rtp: "3AS–3",
  title: "Missing number problems",
  statement: "Solve problems, including missing number problems, using number facts, place value, and more complex addition and subtraction.",
  make: missingNumber };

/* ---------- Year 4 ---------- */

const Y4 = { year: 4, strand: "add-subtract" };

export const Y4_ADD_COLUMNS = { ...Y4, id: "y4-as-column-add",
  title: "Add numbers with up to 4 digits in columns",
  statement: "Add and subtract numbers with up to 4 digits using the formal written methods of columnar addition and subtraction where appropriate.",
  make: (t) => columnQuestion(t, { digitsMin: 4, digitsMax: 4, subtract: false }) };

export const Y4_SUBTRACT_COLUMNS = { ...Y4, id: "y4-as-column-subtract",
  title: "Subtract numbers with up to 4 digits in columns, including across a 0",
  statement: "Add and subtract numbers with up to 4 digits using the formal written methods of columnar addition and subtraction where appropriate.",
  make: (t) => columnQuestion(t, { digitsMin: 4, digitsMax: 4, subtract: true, zeros: true }) };

export const Y4_ESTIMATE_CHECK = { ...Y4, id: "y4-as-estimate-check",
  title: "Estimate and use the inverse to check",
  statement: "Estimate and use inverse operations to check answers to a calculation.",
  make: (t) => (t.pick([true, false]) ? estimate(t, { digits: 4, places: [100, 1000] }) : inverseCheck(t, { size: 4 })) };

export const Y4_TWO_STEP = { ...Y4, id: "y4-as-two-step",
  title: "Two-step word problems",
  statement: "Solve addition and subtraction two-step problems in contexts, deciding which operations and methods to use and why.",
  make: (t) => wordProblem(t, { size: 3, steps: 2 }) };

/* ---------- Year 5 ---------- */

const Y5 = { year: 5, strand: "add-subtract" };

export const Y5_COLUMNS = { ...Y5, id: "y5-as-columns",
  title: "Add and subtract numbers with more than 4 digits in columns",
  statement: "Add and subtract whole numbers with more than 4 digits, including using formal written methods (columnar addition and subtraction).",
  make: (t) => columnQuestion(t, { digitsMin: 5, digitsMax: 6, subtract: t.pick([true, false]), zeros: true }) };

export const Y5_MENTAL = { ...Y5, id: "y5-as-mental",
  title: "Add and subtract larger numbers in your head",
  statement: "Add and subtract numbers mentally with increasingly large numbers.",
  make: (t) => mentalLarge(t, { scale: 1000 }) };

export const Y5_ROUNDING_CHECK = { ...Y5, id: "y5-as-rounding-check",
  title: "Use rounding to check answers",
  statement: "Use rounding to check answers to calculations and determine, in the context of a problem, levels of accuracy.",
  make: (t) => estimate(t, { digits: 5, places: [1000, 10000] }) };

export const Y5_MULTI_STEP = { ...Y5, id: "y5-as-multi-step",
  title: "Multi-step word problems",
  statement: "Solve addition and subtraction multi-step problems in contexts, deciding which operations and methods to use and why.",
  make: (t) => wordProblem(t, { size: 4, steps: 3 }) };

/* ---------- Year 6 ---------- */

const Y6 = { year: 6, strand: "add-subtract" };

export const Y6_MENTAL = { ...Y6, id: "y6-as-mental",
  title: "Mental calculations with large numbers",
  statement: "Perform mental calculations, including with mixed operations and large numbers.",
  make: (t) => mentalLarge(t, { scale: 100000 }) };

export const Y6_RELATED = { ...Y6, id: "y6-as-related", rtp: "6AS/MD–2",
  title: "Use a calculation you know to find a related one",
  statement: "Perform mental calculations, including with mixed operations and large numbers.",
  make: related };

export const Y6_MULTI_STEP = { ...Y6, id: "y6-as-multi-step",
  title: "Multi-step word problems with large numbers",
  statement: "Solve addition and subtraction multi-step problems in contexts, deciding which operations and methods to use and why.",
  make: (t) => wordProblem(t, { size: 5, steps: 3 }) };

export const Y6_ESTIMATE = { ...Y6, id: "y6-as-estimate",
  title: "Estimate to check, to a sensible degree of accuracy",
  statement: "Use estimation to check answers to calculations and determine, in the context of a problem, an appropriate degree of accuracy.",
  make: (t) => estimate(t, { digits: 6, places: [10000, 100000] }) };

export const ADD_SUBTRACT = [
  Y3_MENTAL, Y3_COMPLEMENTS, Y3_ADD_COLUMNS, Y3_SUBTRACT_COLUMNS, Y3_ESTIMATE_CHECK, Y3_MISSING,
  Y4_ADD_COLUMNS, Y4_SUBTRACT_COLUMNS, Y4_ESTIMATE_CHECK, Y4_TWO_STEP,
  Y5_COLUMNS, Y5_MENTAL, Y5_ROUNDING_CHECK, Y5_MULTI_STEP,
  Y6_MENTAL, Y6_RELATED, Y6_MULTI_STEP, Y6_ESTIMATE,
];
