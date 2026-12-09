/* Multiplication and division, Years 5 and 6: factors, multiples and primes, squares and cubes, multiplying and
   dividing by 10, 100 and 1,000, the formal written methods (short and long multiplication, short and long division),
   remainders that make sense in context, order of operations and problems.

   Every skill quotes its statement from the DfE mathematics programmes of study word for word, and carries its
   ready-to-progress code from the DfE's mathematics guidance (2020) where one clearly applies. */

import { fmt } from "../engine.js";
import { strategy, shortMultiplication } from "./multiply-divide.js";
import { NAMES } from "./add-subtract.js";

/** Drop slips that equal the answer or each other. Numbers may be decimals here. */
function tidy(mistakes, answer) {
  const key = (v) => (typeof v === "number" ? round(v) : v);
  return mistakes
    .filter((m) => (typeof m.answer === "number" ? Number.isFinite(m.answer) && m.answer >= 0 : true) && key(m.answer) !== key(answer))
    .filter((m, i, all) => all.findIndex((x) => key(x.answer) === key(m.answer)) === i);
}
/** Tidy away floating-point noise: 3.45 × 100 is 345, not 345.00000000000006. */
export const round = (x) => Math.round(x * 1e9) / 1e9;

export function isPrime(n) {
  if (n < 2) return false;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) return false;
  return true;
}
const factorsOf = (n) => { const f = []; for (let i = 1; i <= n; i++) if (n % i === 0) f.push(i); return f; };
const smallestFactor = (n) => { for (let i = 2; i * i <= n; i++) if (n % i === 0) return i; return n; };
export function primeFactors(n) { const out = []; let m = n; while (m > 1) { const p = smallestFactor(m); out.push(p); m /= p; } return out; }

/* ---------- Factors and multiples ---------- */

function factorsQuestion({ int, pick, shuffle }, { year }) {
  const kind = pick(year === 5 ? ["common-factor", "multiple", "how-many-factors"] : ["common-factor", "common-multiple", "common-multiple"]);
  if (kind === "how-many-factors") {
    const n = pick([12, 16, 18, 20, 24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 60, 64, 72, 80, 90, 100]);
    const fs = factorsOf(n);
    const pairs = fs.filter((f) => f * f <= n).map((f) => `${f} × ${n / f}`);
    return {
      prompt: `How many factors does ${n} have?`,
      input: "number",
      answer: fs.length,
      why: `The factors of ${n} are ${fs.join(", ")}: that's ${fs.length}.`,
      hint: "List the factor pairs, starting with 1 × the number. Stop when the pairs start to repeat.",
      steps: [`Find the factor pairs of ${n}: ${pairs.join(", ")}.`, `So the factors are ${fs.join(", ")}.`, `Count them: ${fs.length} factors.`],
      mistakes: tidy([
        { answer: fs.length - 2, key: "forgot-one-and-itself", label: "Forgets that 1 and the number itself are factors", says: `Don't forget 1 and ${n} itself: 1 × ${n} = ${n}.` },
        { answer: pairs.length, key: "counted-pairs", label: "Counts factor pairs instead of factors", says: `That's how many factor pairs there are. Each pair has two factors (except a square, like ${Math.sqrt(n) % 1 ? "6 × 6" : `${Math.sqrt(n)} × ${Math.sqrt(n)}`}).` },
        { answer: fs.length - 1, key: "missed-a-factor", label: "Misses a factor when listing factors", says: "One factor is missing. Work through the pairs carefully, starting at 1." },
      ], fs.length),
    };
  }
  if (kind === "multiple") {
    const t = int(6, 12);
    const right = t * int(3, 12);
    const near = [right + 1, right - 2, t * int(3, 9) + int(1, t - 1)].filter((x) => x % t !== 0 && x > 0);
    const wrongs = [...new Set(near)].slice(0, 3);
    while (wrongs.length < 3) { const x = int(20, 130); if (x % t && !wrongs.includes(x) && x !== right) wrongs.push(x); }
    return {
      prompt: `Which of these is a multiple of ${t}?`,
      input: "choice",
      answer: right,
      options: shuffle([right, ...wrongs].map((v) => ({ value: v, label: fmt(v) }))),
      why: `${right} = ${right / t} × ${t}, so it's in the ${t} times table.`,
      hint: `A multiple of ${t} is in the ${t} times table: it divides by ${t} with nothing left over.`,
      steps: [`A multiple of ${t} is ${t} × a whole number.`, `${right} ÷ ${t} = ${right / t} exactly.`, `So ${right} is a multiple of ${t}.`],
      mistakes: wrongs.map((w) => ({ answer: w, key: "not-a-multiple", label: "Mixes up multiples", says: `${w} ÷ ${t} leaves ${w % t} over, so ${w} isn't a multiple of ${t}.` })),
    };
  }
  if (kind === "common-factor") {
    let a, b, common;
    do { a = int(12, 72); b = int(12, 72); common = factorsOf(a).filter((f) => b % f === 0 && f > 1); } while (a === b || !common.length);
    const right = pick(common);
    const onlyA = factorsOf(a).filter((f) => b % f !== 0 && f > 1);
    const onlyB = factorsOf(b).filter((f) => a % f !== 0 && f > 1);
    const wrongs = [...new Set([pick(onlyA.length ? onlyA : [a + 1]), pick(onlyB.length ? onlyB : [b + 1]), a * b > 200 ? Math.min(a, b) + 1 : a + b])]
      .filter((w) => !(a % w === 0 && b % w === 0) && w !== right).slice(0, 3);
    while (wrongs.length < 3) { const x = int(2, 30); if (!(a % x === 0 && b % x === 0) && !wrongs.includes(x)) wrongs.push(x); }
    return {
      prompt: `Which of these is a common factor of ${a} and ${b}?`,
      input: "choice",
      answer: right,
      options: shuffle([right, ...wrongs].map((v) => ({ value: v, label: fmt(v) }))),
      why: `${right} goes into both: ${a} ÷ ${right} = ${a / right} and ${b} ÷ ${right} = ${b / right}.`,
      hint: "A common factor divides into both numbers with nothing left over. Test each option on both numbers.",
      steps: [`Factors of ${a}: ${factorsOf(a).join(", ")}.`, `Factors of ${b}: ${factorsOf(b).join(", ")}.`, `The common factors are the ones in both lists: ${factorsOf(a).filter((f) => b % f === 0).join(", ")}.`],
      mistakes: wrongs.map((w) => ({ answer: w, key: "factor-of-one-only", label: "Picks a factor of only one of the numbers as a common factor",
        says: a % w === 0 ? `${w} is a factor of ${a}, but not of ${b}. A common factor goes into both.` : b % w === 0 ? `${w} is a factor of ${b}, but not of ${a}. A common factor goes into both.` : `${w} isn't a factor of either number.` })),
    };
  }
  // A common multiple, with the classic slip of picking a multiple of only one number.
  const pairs = [[4, 6], [6, 8], [6, 9], [4, 10], [8, 12], [6, 10], [9, 12], [10, 15], [12, 16], [5, 6], [3, 8], [4, 7]];
  const [a, b] = pick(pairs);
  const lcm = (a * b) / factorsOf(a).filter((f) => b % f === 0).pop();
  const right = lcm * pick([1, 1, 2]);
  const wrongs = [...new Set([a * pick([2, 3, 5]), b * pick([2, 3]), a + b])].filter((w) => w % a !== 0 || w % b !== 0).filter((w) => w !== right).slice(0, 3);
  while (wrongs.length < 3) { const x = int(10, 90); if ((x % a || x % b) && !wrongs.includes(x)) wrongs.push(x); }
  return {
    prompt: `Which of these is a common multiple of ${a} and ${b}?`,
    input: "choice",
    answer: right,
    options: shuffle([right, ...wrongs].map((v) => ({ value: v, label: fmt(v) }))),
    why: `${right} is in both times tables: ${right} = ${right / a} × ${a} and ${right / b} × ${b}.`,
    hint: `A common multiple is in the ${a} times table and the ${b} times table.`,
    steps: [`Multiples of ${a}: ${Array.from({ length: 8 }, (_, i) => a * (i + 1)).join(", ")}…`, `Multiples of ${b}: ${Array.from({ length: 8 }, (_, i) => b * (i + 1)).join(", ")}…`, `${right} is in both lists, so it's a common multiple.`],
    mistakes: wrongs.map((w) => ({ answer: w, key: "multiple-of-one-only", label: "Picks a multiple of only one of the numbers as a common multiple",
      says: w % a === 0 ? `${w} is a multiple of ${a}, but not of ${b}.` : w % b === 0 ? `${w} is a multiple of ${b}, but not of ${a}.` : `${w} isn't in either times table. A common multiple is in both.` })),
  };
}

/* ---------- Primes ---------- */

// Numbers that look prime but aren't: odd, not ending in 5, and not in the times tables children know best.
const LOOK_PRIME = [21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 99];
const PRIMES_TO_100 = Array.from({ length: 100 }, (_, i) => i).filter(isPrime);

function primeTest({ int, pick, shuffle }, { max }) {
  if (pick([true, false, false])) {
    // Recall primes up to 19.
    const right = pick([2, 3, 5, 7, 11, 13, 17, 19]);
    const wrongs = shuffle([1, 9, 15, 21, 4, 6, 8, 10, 12, 14, 16, 18].filter((x) => x !== right)).slice(0, 3);
    return {
      prompt: "Which of these is a prime number?",
      input: "choice",
      answer: right,
      options: shuffle([right, ...wrongs].map((v) => ({ value: v, label: String(v) }))),
      why: `${right} is prime: its only factors are 1 and ${right}.`,
      hint: "A prime number has exactly two factors: 1 and itself.",
      steps: ["A prime number has exactly two factors: 1 and the number itself.", "The primes up to 19 are 2, 3, 5, 7, 11, 13, 17 and 19.", `So ${right} is the prime number here.`],
      mistakes: wrongs.map((w) => ({ answer: w, key: w === 1 ? "one-is-prime" : "not-prime", label: w === 1 ? "Thinks 1 is a prime number" : "Thinks a number with more than two factors is prime",
        says: w === 1 ? "1 isn't prime: it has only one factor, and a prime has exactly two." : `${w} = ${smallestFactor(w)} × ${w / smallestFactor(w)}, so it has more than two factors.` })),
    };
  }
  const right = pick(PRIMES_TO_100.filter((p) => p > 19 && p <= max));
  const wrongs = shuffle(LOOK_PRIME.filter((x) => x <= max)).slice(0, 3);
  return {
    prompt: "Which of these numbers is prime?",
    input: "choice",
    answer: right,
    options: shuffle([right, ...wrongs].map((v) => ({ value: v, label: String(v) }))),
    why: `${right} has no factors other than 1 and ${right}: it doesn't divide by 2, 3, 5 or 7.`,
    hint: "Try dividing each number by 2, 3, 5 and 7. If one of those goes in exactly, the number isn't prime.",
    steps: [
      "For a number up to 100, check whether 2, 3, 5 or 7 divides into it exactly.",
      ...wrongs.map((w) => `${w} = ${smallestFactor(w)} × ${w / smallestFactor(w)}, so it isn't prime.`),
      `Nothing divides into ${right} except 1 and ${right}, so ${right} is prime.`,
    ],
    mistakes: wrongs.map((w) => ({ answer: w, key: "looks-prime", label: "Thinks odd numbers like 51 or 91 are prime",
      says: `${w} looks prime, but ${w} = ${smallestFactor(w)} × ${w / smallestFactor(w)}.` })),
  };
}

function primeFactorsQuestion({ pick, shuffle }) {
  // Numbers up to 100 with at least two different prime factors, so the question is worth asking.
  const n = pick(Array.from({ length: 89 }, (_, i) => i + 12).filter((x) => new Set(primeFactors(x)).size >= 2 && factorsOf(x).length >= 6));
  const pf = primeFactors(n);
  const distinct = [...new Set(pf)];
  const right = distinct.join(", ");
  const allFactors = factorsOf(n).filter((f) => f > 1 && f < n).slice(0, 4).join(", ");
  const withOne = [1, ...distinct].join(", ");
  const composite = factorsOf(n).filter((f) => f > 1 && f < n && !isPrime(f));
  const withComposite = [...distinct.slice(0, -1), composite[0] ?? distinct[distinct.length - 1] * 2].sort((a, b) => a - b).join(", ");
  const wrongs = [...new Set([allFactors, withOne, withComposite])].filter((w) => w !== right);
  return {
    prompt: `What are the prime factors of ${n}?`,
    input: "choice",
    answer: right,
    options: shuffle([right, ...wrongs].map((v) => ({ value: v, label: v }))),
    why: `${n} = ${pf.join(" × ")}, and ${distinct.join(" and ")} ${distinct.length > 1 ? "are" : "is"} prime.`,
    hint: "Prime factors are factors that are also prime numbers. Keep dividing by the smallest prime that goes in.",
    steps: [`Prime factors are the factors of ${n} that are prime.`, `Divide by primes until you reach 1: ${n} = ${pf.join(" × ")}.`, `The prime factors are ${distinct.length > 1 ? `${distinct.slice(0, -1).join(", ")} and ${distinct[distinct.length - 1]}` : right}.`],
    mistakes: wrongs.map((w) => ({ answer: w, key: w === withOne ? "one-is-prime" : "not-prime-factor", label: w === withOne ? "Thinks 1 is a prime number" : "Includes factors that aren't prime when listing prime factors",
      says: w === withOne ? "1 isn't a prime number, so it isn't a prime factor." : "Some of those factors aren't prime. A prime factor is a factor that's also prime." })),
  };
}

/* ---------- Squares and cubes ---------- */

function squaresCubes({ int, pick, shuffle }) {
  const kind = pick(["square", "square", "cube", "which-square"]);
  if (kind === "which-square") {
    const right = int(4, 12) ** 2;
    const wrongs = shuffle([18, 20, 24, 27, 30, 32, 40, 45, 50, 60, 70, 75, 90, 120].filter((x) => x !== right)).slice(0, 3);
    return {
      prompt: "Which of these is a square number?",
      input: "choice",
      answer: right,
      options: shuffle([right, ...wrongs].map((v) => ({ value: v, label: String(v) }))),
      why: `${right} = ${Math.sqrt(right)} × ${Math.sqrt(right)} = ${Math.sqrt(right)}².`,
      hint: "A square number is a number times itself, like 3 × 3 = 9.",
      steps: ["A square number is a whole number multiplied by itself.", `${Math.sqrt(right)} × ${Math.sqrt(right)} = ${right}, so ${right} is square.`],
      mistakes: wrongs.map((w) => ({ answer: w, key: "not-square", label: "Mixes up square numbers", says: `${w} isn't a whole number times itself.` })),
    };
  }
  const n = kind === "cube" ? int(2, 5) : int(3, 12);
  const power = kind === "cube" ? 3 : 2;
  const answer = n ** power;
  return {
    prompt: `What is ${n}${power === 2 ? "²" : "³"}?`,
    speak: `What is ${n} ${power === 2 ? "squared" : "cubed"}?`,
    input: "number",
    answer,
    why: `${n}${power === 2 ? "²" : "³"} means ${Array(power).fill(n).join(" × ")} = ${answer}.`,
    hint: `The small ${power} means multiply ${n} by itself, using ${power} ${n}s.`,
    steps: [`${n}${power === 2 ? "²" : "³"} means ${Array(power).fill(n).join(" × ")}.`, ...(power === 3 ? [`${n} × ${n} = ${n * n}.`, `${n * n} × ${n} = ${answer}.`] : [`${n} × ${n} = ${answer}.`])],
    mistakes: tidy([
      { answer: n * power, key: "times-the-power", label: "Multiplies by the power instead of by the number itself (5² as 10)",
        says: `That's ${n} × ${power}. The small ${power} means ${Array(power).fill(n).join(" × ")}.` },
      ...(power === 3 ? [{ answer: n * n, key: "squared-not-cubed", label: "Squares a number when it should be cubed", says: `That's ${n}². Cubed means one more × ${n}.` }] : []),
    ], answer),
  };
}

/* ---------- × and ÷ by 10, 100 and 1,000 ---------- */

function powersOfTen({ int, pick }) {
  const p = pick([10, 100, 1000]);
  const places = Math.log10(p);
  const times = pick([true, false]);
  // Whole numbers and decimals with up to 2 decimal places, kept small enough to read easily.
  const base = pick([int(2, 99), int(101, 999) / 10, int(101, 999) / 100, int(11, 99) / 10]);
  const n = times ? round(base) : round(base * pick([10, 100]));
  const answer = round(times ? n * p : n / p);
  const name = { 10: "ten", 100: "hundred", 1000: "thousand" }[p];
  return {
    prompt: `What is ${fmt(n)} ${times ? "×" : "÷"} ${fmt(p)}?`,
    speak: `What is ${n} ${times ? "times" : "divided by"} ${p}?`,
    input: "number",
    keys: ["."],
    answer,
    why: `${times ? "×" : "÷"} ${fmt(p)} moves every digit ${places} place${places > 1 ? "s" : ""} to the ${times ? "left" : "right"}: ${fmt(answer)}.`,
    hint: `${times ? "Multiplying" : "Dividing"} by ${fmt(p)} makes the number ${fmt(p)} times ${times ? "bigger" : "smaller"}. How many places do the digits move?`,
    steps: [
      `${fmt(p)} has ${places} zero${places > 1 ? "s" : ""}, so the digits move ${places} place${places > 1 ? "s" : ""}.`,
      `${times ? "×" : "÷"} makes the number ${times ? "bigger" : "smaller"}, so they move to the ${times ? "left" : "right"}.`,
      `${fmt(n)} ${times ? "×" : "÷"} ${fmt(p)} = ${fmt(answer)}.`,
    ],
    mistakes: tidy([
      { answer: round(times ? n * p / 10 : n / p * 10), key: "wrong-places", label: "Moves digits the wrong number of places when multiplying or dividing by 10, 100 or 1,000", says: `The digits need to move ${places} place${places > 1 ? "s" : ""}, one for each zero in ${fmt(p)}.` },
      { answer: round(times ? n * p * 10 : n / p / 10), key: "wrong-places", label: "Moves digits the wrong number of places when multiplying or dividing by 10, 100 or 1,000", says: `That's moved one place too many. ${fmt(p)} has ${places} zero${places > 1 ? "s" : ""}.` },
      { answer: round(times ? n / p : n * p), key: "wrong-direction", label: "Moves digits the wrong way when multiplying or dividing by 10, 100 or 1,000", says: `${times ? "Multiplying" : "Dividing"} should make the number ${times ? "bigger" : "smaller"}.` },
      ...(n % 1 && times ? [{ answer: n, key: "added-zero", label: `Adds zeros to the end of a decimal to multiply it`, says: `Writing zeros on the end of ${fmt(n)} doesn't change its value. Move the digits instead.` }] : []),
    ], answer),
  };
}

/* ---------- Mental methods from known facts (Year 5) ---------- */

function mentalY5({ int, pick }) {
  const kind = pick(["tenth", "tenth", "times-25", "divide-big"]);
  if (kind === "times-25") {
    const n = pick([4, 8, 12, 16, 24, 28, 32, 36, 44]);
    const answer = n * 25;
    return {
      prompt: `What is ${n} × 25?`,
      input: "number",
      answer,
      why: `25 is a quarter of 100, so ${n} × 25 = ${n} ÷ 4 × 100 = ${fmt(answer)}.`,
      hint: "Four 25s make 100. How many lots of four are in this number?",
      steps: [`4 × 25 = 100.`, `${n} is ${n / 4} lots of 4.`, `So ${n} × 25 = ${n / 4} × 100 = ${fmt(answer)}.`],
      mistakes: tidy([{ answer: n * 20 + 5, key: "partial", label: "Multiplies only part of a number in mental methods", says: `The 5 in 25 needs multiplying by ${n} too: ${n} × 20 + ${n} × 5.` },
        { answer: n * 100, key: "times-100", label: "Multiplies by 100 instead of 25", says: `That's ${n} × 100. 25 is a quarter of 100.` }], answer),
    };
  }
  const t = pick([3, 4, 6, 7, 8, 9]), a = int(2, 12);
  if (kind === "divide-big") {
    const big = a * t * 100;
    return {
      prompt: `What is ${fmt(big)} ÷ ${t}?`,
      input: "number",
      answer: a * 100,
      why: `${a * t} ÷ ${t} = ${a}, so ${fmt(big)} ÷ ${t} = ${a * 100}.`,
      hint: `${fmt(big)} is ${a * t} hundreds. What is ${a * t} ÷ ${t}?`,
      steps: [`${fmt(big)} is ${a * t} hundreds.`, `${a * t} ÷ ${t} = ${a}.`, `So ${fmt(big)} ÷ ${t} = ${a} hundreds = ${fmt(a * 100)}.`],
      mistakes: tidy([{ answer: a, key: "lost-zeros", label: "Forgets to scale up when using a known fact with tens or hundreds", says: "That's the answer for hundreds of ones. Put the hundreds back." },
        { answer: a * 10, key: "lost-zeros", label: "Forgets to scale up when using a known fact with tens or hundreds", says: "A zero has gone missing. How many hundreds are there?" }], a * 100),
    };
  }
  // 0.7 × 8 from 7 × 8 (ready-to-progress 5NF–2).
  const answer = round((a * t) / 10);
  return {
    prompt: `Use ${a} × ${t} = ${a * t} to work out ${fmt(a / 10)} × ${t}.`,
    speak: `Use ${a} times ${t} equals ${a * t} to work out ${a / 10} times ${t}.`,
    input: "number",
    keys: ["."],
    answer,
    why: `${fmt(a / 10)} is a tenth of ${a}, so the answer is a tenth of ${a * t}: ${fmt(answer)}.`,
    hint: `${fmt(a / 10)} is ${a} tenths. ${a} tenths × ${t} is how many tenths?`,
    steps: [`${fmt(a / 10)} is ${a} tenths.`, `${a} × ${t} = ${a * t}, so ${a} tenths × ${t} = ${a * t} tenths.`, `${a * t} tenths = ${fmt(answer)}.`],
    mistakes: tidy([{ answer: a * t, key: "ignored-decimal", label: "Ignores the decimal point when using a known fact", says: `That's ${a} × ${t}. ${fmt(a / 10)} is ten times smaller, so the answer is too.` },
      { answer: round((a * t) / 100), key: "wrong-places", label: "Moves digits the wrong number of places when multiplying or dividing by 10, 100 or 1,000", says: `${fmt(a / 10)} is only a tenth of ${a}, so the answer is a tenth of ${a * t}.` }], answer),
  };
}

/* ---------- Formal written methods ---------- */

function shortMult4({ int }) {
  const n = int(1012, 9999), m = int(3, 9);
  const answer = n * m;
  const { steps, noCarry, both } = shortMultiplication(n, m);
  return {
    prompt: `What is ${fmt(n)} × ${m}?`,
    speak: `What is ${n} times ${m}?`,
    input: "number",
    answer,
    picture: { kind: "columns", top: n, bottom: m, op: "×" },
    why: `${fmt(n)} × ${m} = ${fmt(answer)}, multiplying each digit by ${m} from the ones and exchanging as you go.`,
    hint: `Start with the ones: multiply each digit by ${m}. Exchange into the next column when you get 10 or more.`,
    steps: [`Write ${m} under the ones digit.`, ...steps, `So ${fmt(n)} × ${m} = ${fmt(answer)}.`],
    mistakes: tidy([
      { answer: noCarry, key: "no-exchange", label: "Forgets to exchange (carry) in short multiplication", says: "Close! When a column makes 10 or more, exchange the tens into the next column and add them on." },
      { answer: both, key: "wrote-both-digits", label: "Writes each column's whole product instead of exchanging", says: "You wrote each column's whole answer. Only one digit fits in a column: exchange the rest." },
    ], answer),
  };
}

/** Long multiplication: multiply by the ones, then by the tens (with a 0 placeholder), then add. */
function longMult({ int }, { digits }) {
  const n = int(10 ** (digits - 1) + 1, 10 ** digits - 1), m = int(12, 89);
  const tens = Math.floor(m / 10), ones = m % 10;
  if (ones === 0) return longMult({ int }, { digits });
  const a = n * ones, b = n * tens * 10;
  const answer = n * m;
  return {
    prompt: `What is ${fmt(n)} × ${m}?`,
    speak: `What is ${n} times ${m}?`,
    input: "number",
    answer,
    picture: { kind: "columns", top: n, bottom: m, op: "×" },
    why: `${fmt(n)} × ${ones} = ${fmt(a)} and ${fmt(n)} × ${tens * 10} = ${fmt(b)}. Together: ${fmt(answer)}.`,
    hint: `Multiply by the ${ones} ones first, then by the ${tens} tens (write a 0 first, because they're tens). Then add the two rows.`,
    steps: [
      `Row 1: ${fmt(n)} × ${ones} = ${fmt(a)}.`,
      `Row 2: ${fmt(n)} × ${tens} tens. Write a 0 in the ones column first as a placeholder, then ${fmt(n)} × ${tens}: ${fmt(b)}.`,
      `Add the rows: ${fmt(a)} + ${fmt(b)} = ${fmt(answer)}.`,
    ],
    mistakes: tidy([
      { answer: a + n * tens, key: "no-placeholder", label: "Forgets the placeholder 0 in long multiplication", says: `The second row is ${fmt(n)} × ${tens * 10}, not × ${tens}. Write a 0 in the ones column first.` },
      { answer: a, key: "one-row-only", label: "Multiplies by only one digit in long multiplication", says: `That's only ${fmt(n)} × ${ones}. You need the ${tens * 10} too.` },
      { answer: n * (tens + ones), key: "added-digits", label: "Adds the digits of a 2-digit number before multiplying", says: `${m} is ${tens * 10} + ${ones}, not ${tens} + ${ones}.` },
    ], answer),
  };
}

/** Short division ("bus stop"): each digit in turn, carrying the remainder into the next digit. */
export function shortDivision(n, d) {
  const ds = String(n).split("").map(Number);
  const steps = [];
  let carry = 0, started = false;
  ds.forEach((digit, i) => {
    const part = carry * 10 + digit;
    const q = Math.floor(part / d), r = part % d;
    if (!started && q === 0 && i < ds.length - 1) { steps.push(`${digit} ÷ ${d} doesn't go, so carry the ${digit} into the next digit.`); }
    else { started = true; steps.push(`${part} ÷ ${d} = ${q}${r ? ` remainder ${r}: write ${q} and carry the ${r} into the next digit` : `: write ${q}`}.`); }
    carry = part % d;
  });
  return { steps, quotient: Math.floor(n / d), remainder: n % d };
}

/* Division where the remainder matters, and what to do with it depends on the question. */
export const DIVISION_CONTEXTS = [
  { id: "minibus", text: "{n} children are going on a trip. Each minibus holds {d} children. How many minibuses are needed?", use: "up",
    why: "Every child needs a seat, so the children left over need one more minibus." },
  { id: "boxes-needed", text: "A baker makes {n} cupcakes. A box holds {d} cupcakes. How many boxes are needed to pack them all?", use: "up",
    why: "The cupcakes left over still need a box, so round up." },
  { id: "full-packs", text: "A school has {n} pencils. They are put into packs of {d}. How many full packs can be made?", use: "down",
    why: "The pencils left over can't make a full pack, so round down." },
  { id: "tickets", text: "{name} has £{n} to spend on tickets. Each ticket costs £{d}. How many tickets can {name} buy?", use: "down",
    why: "There isn't enough money left for another ticket, so round down." },
  { id: "left-over", text: "{n} stickers are shared equally between {d} children. How many stickers are left over?", use: "remainder",
    why: "The question asks what's left, so the answer is the remainder." },
];

function divisionQuestion({ int, pick }, { digits, divisors, contexts = true, long = false }) {
  const d = pick(divisors);
  const ctx = contexts && pick([true, true, false]) ? pick(DIVISION_CONTEXTS) : null;
  let n;
  do { n = int(10 ** (digits - 1), 10 ** digits - 1); } while (ctx ? n % d === 0 : n % d !== 0);
  const { steps, quotient: q, remainder: r } = shortDivision(n, d);
  const name = pick(NAMES);
  const method = long ? `Use long division: ${fmt(n)} ÷ ${d}.` : `Use short division: ${fmt(n)} ÷ ${d}.`;
  const working = long ? longDivisionSteps(n, d) : steps;
  if (!ctx) {
    return {
      prompt: `What is ${fmt(n)} ÷ ${d}?`,
      speak: `What is ${n} divided by ${d}?`,
      input: "number",
      answer: q,
      picture: { kind: "division", dividend: n, divisor: d },
      why: `${fmt(n)} ÷ ${d} = ${fmt(q)}. Check: ${fmt(q)} × ${d} = ${fmt(n)}.`,
      hint: `Work from the left: how many ${d}s go into each digit? Carry any remainder into the next digit.`,
      steps: [method, ...working, `So ${fmt(n)} ÷ ${d} = ${fmt(q)}.`],
      mistakes: tidy([
        { answer: Number(String(n).split("").map((x) => Math.floor(Number(x) / d)).join("")) || -1, key: "no-carry", label: "Forgets to carry remainders in short division",
          says: "When a digit doesn't divide exactly, carry the remainder into the next digit." },
        { answer: q + 1, key: "one-out", label: "Is one out in a division", says: `Check: ${fmt(q + 1)} × ${d} = ${fmt((q + 1) * d)}, which is more than ${fmt(n)}.` },
      ], q),
    };
  }
  const answer = ctx.use === "up" ? q + 1 : ctx.use === "down" ? q : r;
  const text = ctx.text.replaceAll("{n}", fmt(n)).replaceAll("{d}", fmt(d)).replaceAll("{name}", name);
  return {
    prompt: text,
    input: "number",
    answer,
    picture: { kind: "division", dividend: n, divisor: d },
    why: `${fmt(n)} ÷ ${d} = ${fmt(q)} remainder ${r}. ${ctx.why}`,
    hint: `Work out ${fmt(n)} ÷ ${d} first. Then think: what does the remainder mean here?`,
    steps: [method, ...working, `${fmt(n)} ÷ ${d} = ${fmt(q)} remainder ${r}.`, ctx.why, `The answer is ${fmt(answer)}.`],
    mistakes: tidy([
      { answer: ctx.use === "up" ? q : q + 1, key: "remainder-wrong-way", label: "Rounds a division the wrong way for the context",
        says: ctx.use === "up" ? `With ${fmt(q)}, ${r} would be left without one. ${ctx.why}` : `There aren't enough for another one: only ${r} are left. ${ctx.why}` },
      { answer: ctx.use === "remainder" ? q : r, key: ctx.use === "remainder" ? "gave-quotient" : "gave-remainder", label: ctx.use === "remainder" ? "Gives the quotient when the question asks for the remainder" : "Gives the remainder when the question asks how many",
        says: ctx.use === "remainder" ? `That's how many each child gets. The question asks how many are left over.` : `That's the remainder. The question asks how many ${ctx.use === "up" ? "are needed" : "there can be"}.` },
    ], answer),
  };
}

function longDivisionSteps(n, d) {
  const ds = String(n).split("").map(Number);
  const steps = [];
  let current = 0, started = false;
  for (const digit of ds) {
    current = current * 10 + digit;
    if (!started && current < d) continue;
    started = true;
    const q = Math.floor(current / d);
    steps.push(`${current} ÷ ${d} = ${q}. ${q} × ${d} = ${q * d}, and ${current} − ${q * d} = ${current - q * d}.${digit !== ds[ds.length - 1] || current !== n ? " Bring down the next digit." : ""}`);
    current -= q * d;
  }
  if (steps.length) steps[steps.length - 1] = steps[steps.length - 1].replace(" Bring down the next digit.", "");
  return steps;
}

/** A remainder as a fraction (Year 6), for example 287 ÷ 12 = 23 11⁄12. */
function remainderAsFraction({ int, pick, shuffle }) {
  const d = pick([4, 5, 6, 8, 10, 12, 15, 20, 25]);
  let n;
  do { n = int(50, 999); } while (n % d === 0);
  const q = Math.floor(n / d), r = n % d;
  const label = (whole, num, den) => `${whole} ${num}⁄${den}`;
  const right = label(q, r, d);
  const wrongs = [`${q}.${r}`, label(q, d, r), label(q + 1, r, d)].filter((w) => w !== right);
  return {
    prompt: `What is ${n} ÷ ${d}, with the remainder written as a fraction?`,
    speak: `What is ${n} divided by ${d}, with the remainder written as a fraction?`,
    input: "choice",
    answer: right,
    options: shuffle([right, ...wrongs].map((v) => ({ value: v, label: v }))),
    picture: { kind: "division", dividend: n, divisor: d },
    why: `${n} ÷ ${d} = ${q} remainder ${r}, and the remainder ${r} out of ${d} is ${r}⁄${d}.`,
    hint: `Divide first. The remainder becomes the top of the fraction, and ${d} the bottom.`,
    steps: [`${n} ÷ ${d} = ${q} remainder ${r}.`, `The remainder is ${r} out of a group of ${d}: ${r}⁄${d}.`, `So ${n} ÷ ${d} = ${right}.`],
    mistakes: wrongs.map((w) => ({ answer: w, key: w.includes(".") ? "remainder-as-decimal" : w === label(q, d, r) ? "fraction-upside-down" : "one-out",
      label: w.includes(".") ? "Writes a remainder as the digits after a decimal point" : w === label(q, d, r) ? "Writes a remainder fraction upside down" : "Is one out in a division",
      says: w.includes(".") ? `${q}.${r} isn't the same as ${r}⁄${d}. The remainder is ${r} out of ${d}.` : w === label(q, d, r) ? `The fraction is the wrong way up: it's ${r} out of ${d}, so ${r} goes on top.` : `Check: ${q + 1} × ${d} = ${(q + 1) * d}, which is more than ${n}.` })),
  };
}

/* ---------- Order of operations (Year 6) and the equals sign (Year 5) ---------- */

function orderOfOperations({ int, pick }) {
  const a = int(2, 12), b = int(2, 9), c = int(2, 9), e = int(2, 6);
  const forms = [
    { text: `${a} + ${b} × ${c}`, answer: a + b * c, ltr: (a + b) * c, steps: [`Multiply first: ${b} × ${c} = ${b * c}.`, `Then add: ${a} + ${b * c} = ${a + b * c}.`] },
    { text: `${b * c + a} − ${b} × ${c}`, answer: a, ltr: (b * c + a - b) * c, steps: [`Multiply first: ${b} × ${c} = ${b * c}.`, `Then take away: ${b * c + a} − ${b * c} = ${a}.`] },
    { text: `(${a} + ${b}) × ${c}`, answer: (a + b) * c, ltr: a + b * c, bracketSlip: true, steps: [`Brackets first: ${a} + ${b} = ${a + b}.`, `Then multiply: ${a + b} × ${c} = ${(a + b) * c}.`] },
    { text: `${a} × ${b} + ${c} × ${e}`, answer: a * b + c * e, ltr: (a * b + c) * e,
      steps: [`Multiply first: ${a} × ${b} = ${a * b} and ${c} × ${e} = ${c * e}.`, `Then add: ${a * b} + ${c * e} = ${a * b + c * e}.`] },
    { text: `${b} × (${a} − ${c}) + ${e}`, answer: b * (a - c) + e, ltr: b * a - c + e, valid: a > c, bracketSlip: true,
      steps: [`Brackets first: ${a} − ${c} = ${a - c}.`, `Then multiply: ${b} × ${a - c} = ${b * (a - c)}.`, `Then add: ${b * (a - c)} + ${e} = ${b * (a - c) + e}.`] },
    { text: `${c} + ${a * e} ÷ ${e}`, answer: c + a, ltr: (c + a * e) / e, steps: [`Divide first: ${a * e} ÷ ${e} = ${a}.`, `Then add: ${c} + ${a} = ${c + a}.`] },
  ].filter((f) => f.valid !== false);
  const f = pick(forms);
  return {
    prompt: `What is ${f.text}?`,
    speak: `What is ${f.text.replace(/×/g, "times").replace(/÷/g, "divided by").replace(/−/g, "minus").replace(/\+/g, "plus").replace(/[()]/g, " bracket ")}?`,
    input: "number",
    answer: f.answer,
    why: `${f.steps.join(" ")} Brackets first, then × and ÷, then + and −.`,
    hint: "Brackets come first, then × and ÷, then + and −. You don't always work from left to right.",
    steps: ["Brackets first, then × and ÷, then + and −.", ...f.steps, `So ${f.text} = ${f.answer}.`],
    mistakes: tidy([
      { answer: f.ltr, key: f.bracketSlip ? "ignored-brackets" : "left-to-right", label: f.bracketSlip ? "Ignores brackets in a calculation" : "Works left to right instead of doing × and ÷ before + and −",
        says: f.bracketSlip ? "The brackets need doing first." : "It looks like you worked from left to right. × and ÷ come before + and −." },
    ].filter((m) => Number.isInteger(m.answer)), f.answer),
  };
}

function equalsSign({ int, pick }) {
  const a = pick([3, 4, 5, 6, 8]), k = int(3, 12), target = a * k;
  const kind = pick(["minus", "plus", "times"]);
  let right;
  if (kind === "minus") { const extra = int(2, 20); right = { text: `${target + extra} − ${extra}`, value: target }; }
  else if (kind === "plus") { const x = int(2, target - 2); right = { text: `${x} + ${target - x}`, value: target }; }
  else { const pairs = []; for (let i = 2; i < target; i++) if (target % i === 0 && i !== a && i !== k) pairs.push(i); if (!pairs.length) return equalsSign({ int, pick }); const i = pick(pairs); right = { text: `${i} × ${target / i}`, value: target }; }
  return {
    prompt: `${a} × ? = ${right.text}. What is the missing number?`,
    speak: `${a} times what equals ${right.text.replace("−", "minus").replace("+", "plus").replace("×", "times")}?`,
    input: "number",
    answer: k,
    why: `${right.text} = ${target}, and ${a} × ${k} = ${target}, so both sides are equal.`,
    hint: "The = sign means both sides have the same value. Work out the right-hand side first.",
    steps: [`The = sign means both sides are worth the same.`, `${right.text} = ${target}.`, `${a} × ? = ${target}, so ? = ${target} ÷ ${a} = ${k}.`],
    mistakes: tidy([
      { answer: target, key: "equals-means-answer", label: `Reads = as "the answer is" rather than "is the same as"`,
        says: `${target} is the value of the right-hand side. The missing number makes the left-hand side equal to it: ${a} × ? = ${target}.` },
      { answer: target - a, key: "subtracted", label: "Takes away instead of using the inverse", says: `Think: ${a} times what makes ${target}?` },
    ], k),
  };
}

/* ---------- Rates and scaling (Year 5) ---------- */

export const RATE_PROBLEMS = [
  { id: "pencils", text: "{a} pencils cost {p}p. How much do {b} pencils cost, in pence?" },
  { id: "recipe", text: "A recipe for {a} people uses {p} g of flour. How much flour is needed for {b} people, in grams?" },
  { id: "walk", text: "{name} walks {p} metres in {a} minutes. At the same speed, how far does {name} walk in {b} minutes, in metres?" },
];

function rates({ int, pick }) {
  const pr = pick(RATE_PROBLEMS);
  const a = pick([2, 3, 4, 5]), unit = pick([15, 20, 25, 30, 35, 40, 45, 60, 75]);
  let b; do { b = int(2, 10); } while (b === a);
  const p = unit * a, answer = unit * b;
  const text = pr.text.replaceAll("{a}", a).replaceAll("{b}", b).replaceAll("{p}", fmt(p)).replaceAll("{name}", pick(NAMES));
  return {
    prompt: text,
    input: "number",
    answer,
    why: `For 1: ${fmt(p)} ÷ ${a} = ${unit}. For ${b}: ${unit} × ${b} = ${fmt(answer)}.`,
    hint: `Find the amount for 1 first, then multiply.`,
    steps: [`Find the amount for 1: ${fmt(p)} ÷ ${a} = ${unit}.`, `Multiply by ${b}: ${unit} × ${b} = ${fmt(answer)}.`],
    mistakes: tidy([
      { answer: p * b, key: "skipped-unit", label: "Multiplies before finding the amount for one in a rate problem", says: `That's ${b} lots of the amount for ${a}. Find the amount for 1 first.` },
      { answer: p + (b - a) , key: "added-difference", label: "Adds the difference instead of scaling", says: `This needs multiplying, not adding: find the amount for 1, then times by ${b}.` },
    ], answer),
  };
}

/* ---------- Problems with all four operations (Year 6) ---------- */

export const FOUR_OP_PROBLEMS = [
  { id: "cinema", text: "Adult tickets cost £{a} and child tickets cost £{b}. How much do {c} adult and {d} child tickets cost altogether?", solve: (v) => v.a * v.c + v.b * v.d,
    steps: (v) => [`Adults: ${v.c} × £${v.a} = £${v.a * v.c}.`, `Children: ${v.d} × £${v.b} = £${v.b * v.d}.`, `Together: £${v.a * v.c} + £${v.b * v.d} = £${v.a * v.c + v.b * v.d}.`] },
  { id: "change", text: "{name} buys {c} books at £{a} each and pays with £{e}. How much change does {name} get?", solve: (v) => v.e - v.a * v.c,
    steps: (v) => [`The books cost ${v.c} × £${v.a} = £${v.a * v.c}.`, `Change: £${v.e} − £${v.a * v.c} = £${v.e - v.a * v.c}.`] },
  { id: "seats", text: "A theatre has {c} rows of {a} seats. {d} seats are taken. How many seats are empty?", solve: (v) => v.a * v.c - v.d,
    steps: (v) => [`Seats altogether: ${v.c} × ${v.a} = ${v.a * v.c}.`, `Empty seats: ${v.a * v.c} − ${v.d} = ${v.a * v.c - v.d}.`] },
  { id: "share", text: "{c} friends share a £{e} prize equally, then each spends £{b}. How much does each friend have left?", solve: (v) => v.e / v.c - v.b,
    steps: (v) => [`Each friend gets £${v.e} ÷ ${v.c} = £${v.e / v.c}.`, `Then £${v.e / v.c} − £${v.b} = £${v.e / v.c - v.b}.`] },
];

function fourOps({ int, pick }) {
  const pr = pick(FOUR_OP_PROBLEMS);
  let v, answer;
  do {
    v = { a: int(6, 24), b: int(2, 9), c: int(3, 12), d: int(2, 30) };
    v.e = pr.id === "share" ? v.c * int(v.b + 2, 60) : pick([50, 100, 200, 500]);
    answer = pr.solve(v);
  } while (!Number.isInteger(answer) || answer <= 0);
  const name = pick(NAMES);
  const text = pr.text.replace(/\{(\w+)\}/g, (_, k) => (k === "name" ? name : fmt(v[k])));
  const money = text.includes("£");
  return {
    prompt: text,
    input: "number",
    answer,
    money,
    why: pr.steps(v).join(" "),
    hint: "Break it into steps. For each one, decide which operation you need.",
    steps: [...pr.steps(v), `The answer is ${money ? "£" : ""}${fmt(answer)}.`],
    mistakes: tidy([
      { answer: pr.steps(v).length > 1 ? Number(pr.steps(v)[0].match(/= £?([\d,]+)\./)?.[1]?.replace(/,/g, "")) : -1, key: "one-step-only", label: "Stops after the first step of a word problem",
        says: "That's the answer to the first step. Keep going: there's more to do." },
    ], answer),
  };
}

/* ---------- Year 5 ---------- */

const Y5 = { year: 5, strand: "multiply-divide" };

export const Y5_FACTORS = { ...Y5, id: "y5-md-factors", rtp: "5MD–2",
  title: "Multiples, factors and common factors",
  statement: "Identify multiples and factors, including finding all factor pairs of a number, and common factors of 2 numbers.",
  make: (t) => factorsQuestion(t, { year: 5 }) };

export const Y5_PRIMES = { ...Y5, id: "y5-md-primes",
  title: "Is it prime? Primes up to 100",
  statement: "Establish whether a number up to 100 is prime and recall prime numbers up to 19.",
  make: (t) => primeTest(t, { max: 100 }) };

export const Y5_PRIME_FACTORS = { ...Y5, id: "y5-md-prime-factors",
  title: "Prime factors and composite numbers",
  statement: "Know and use the vocabulary of prime numbers, prime factors and composite (non-prime) numbers.",
  make: primeFactorsQuestion };

export const Y5_SQUARES_CUBES = { ...Y5, id: "y5-md-squares-cubes",
  title: "Square and cube numbers, ² and ³",
  statement: "Recognise and use square numbers and cube numbers, and the notation for squared (²) and cubed (³).",
  make: squaresCubes };

export const Y5_POWERS_OF_TEN = { ...Y5, id: "y5-md-powers-of-ten", rtp: "5MD–1",
  title: "Multiply and divide by 10, 100 and 1,000, including decimals",
  statement: "Multiply and divide whole numbers and those involving decimals by 10, 100 and 1,000.",
  make: powersOfTen };

export const Y5_MENTAL = { ...Y5, id: "y5-md-mental", rtp: "5NF–2",
  title: "Multiply and divide in your head using facts you know",
  statement: "Multiply and divide numbers mentally, drawing upon known facts.",
  make: mentalY5 };

export const Y5_SHORT_MULT = { ...Y5, id: "y5-md-short-mult", rtp: "5MD–3",
  title: "Short multiplication: up to 4 digits by 1 digit",
  statement: "Multiply numbers up to 4 digits by a one- or two-digit number using a formal written method, including long multiplication for two-digit numbers.",
  make: shortMult4 };

export const Y5_LONG_MULT = { ...Y5, id: "y5-md-long-mult",
  title: "Long multiplication: up to 3 digits by 2 digits",
  statement: "Multiply numbers up to 4 digits by a one- or two-digit number using a formal written method, including long multiplication for two-digit numbers.",
  make: (t) => longMult(t, { digits: 3 }) };

export const Y5_SHORT_DIV = { ...Y5, id: "y5-md-short-div", rtp: "5MD–4",
  title: "Short division, and what to do with the remainder",
  statement: "Divide numbers up to 4 digits by a one-digit number using the formal written method of short division and interpret remainders appropriately for the context.",
  make: (t) => divisionQuestion(t, { digits: t.pick([3, 4]), divisors: [3, 4, 6, 7, 8, 9] }) };

export const Y5_EQUALS = { ...Y5, id: "y5-md-equals",
  title: "What the = sign means",
  statement: "Solve problems involving addition, subtraction, multiplication and division and a combination of these, including understanding the meaning of the equals sign.",
  make: equalsSign };

export const Y5_RATES = { ...Y5, id: "y5-md-rates",
  title: "Rates and scaling: find one, then multiply",
  statement: "Solve problems involving multiplication and division, including scaling by simple fractions and problems involving simple rates.",
  make: rates };

/* ---------- Year 6 ---------- */

const Y6 = { year: 6, strand: "multiply-divide" };

export const Y6_LONG_MULT = { ...Y6, id: "y6-md-long-mult",
  title: "Long multiplication: up to 4 digits by 2 digits",
  statement: "Multiply multi-digit numbers up to 4 digits by a two-digit whole number using the formal written method of long multiplication.",
  make: (t) => longMult(t, { digits: 4 }) };

export const Y6_LONG_DIV = { ...Y6, id: "y6-md-long-div",
  title: "Long division by a 2-digit number",
  statement: "Divide numbers up to 4 digits by a two-digit whole number using the formal written method of long division, and interpret remainders as whole number remainders, fractions, or by rounding, as appropriate for the context.",
  make: (t) => divisionQuestion(t, { digits: 4, divisors: [12, 13, 14, 15, 16, 21, 24, 25, 32], long: true }) };

export const Y6_REMAINDER_FRACTIONS = { ...Y6, id: "y6-md-remainder-fractions",
  title: "Remainders as fractions",
  statement: "Divide numbers up to 4 digits by a two-digit whole number using the formal written method of long division, and interpret remainders as whole number remainders, fractions, or by rounding, as appropriate for the context.",
  make: remainderAsFraction };

export const Y6_SHORT_DIV = { ...Y6, id: "y6-md-short-div",
  title: "Short division by a 2-digit number",
  statement: "Divide numbers up to 4 digits by a two-digit number using the formal written method of short division where appropriate, interpreting remainders according to the context.",
  make: (t) => divisionQuestion(t, { digits: 4, divisors: [11, 12, 15, 20, 25] }) };

export const Y6_COMMON = { ...Y6, id: "y6-md-common",
  title: "Common factors, common multiples and primes",
  statement: "Identify common factors, common multiples and prime numbers.",
  make: (t) => (t.pick([true, true, false]) ? factorsQuestion(t, { year: 6 }) : primeTest(t, { max: 100 })) };

export const Y6_ORDER_OPS = { ...Y6, id: "y6-md-order-ops",
  title: "Order of operations: brackets, then × and ÷, then + and −",
  statement: "Use their knowledge of the order of operations to carry out calculations involving the four operations.",
  make: orderOfOperations };

export const Y6_PROBLEMS = { ...Y6, id: "y6-md-problems",
  title: "Problems using all four operations",
  statement: "Solve problems involving addition, subtraction, multiplication and division.",
  make: fourOps };

export const MULTIPLY_DIVIDE_Y5_Y6 = [
  Y5_FACTORS, Y5_PRIMES, Y5_PRIME_FACTORS, Y5_SQUARES_CUBES, Y5_POWERS_OF_TEN, Y5_MENTAL, Y5_SHORT_MULT, Y5_LONG_MULT,
  Y5_SHORT_DIV, Y5_EQUALS, Y5_RATES,
  Y6_LONG_MULT, Y6_LONG_DIV, Y6_REMAINDER_FRACTIONS, Y6_SHORT_DIV, Y6_COMMON, Y6_ORDER_OPS, Y6_PROBLEMS,
];
