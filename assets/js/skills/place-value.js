/* Place value skills. Each one follows a statement from the DfE mathematics programmes of study.
   Wrong answers come from real slips, and each slip has its own explanation. */

import { fmt } from "../engine.js";

const PLACES = { 1: "ones", 10: "tens", 100: "hundreds", 1000: "thousands", 10000: "ten thousands", 100000: "hundred thousands" };
const without = (list, answer) => list.filter((m) => m.answer !== answer && m.answer >= 0)
  .filter((m, i, all) => all.findIndex((x) => x.answer === m.answer) === i);

/** A number line split into 10 equal steps, where each step is worth `step`. Shared by Years 3 and 4. */
function numberLine({ int }, { span, startMax }) {
  const step = span / 10;
  const from = int(0, startMax) * span;
  const to = from + span;
  const k = int(1, 9);
  const answer = from + k * step;
  const counted = Array.from({ length: k }, (_, i) => fmt(from + (i + 1) * step)).join(", ");
  const smaller = step / 10;

  return {
    prompt: "What number is the arrow pointing to?",
    speak: `A number line goes from ${from} to ${to}, in 10 equal steps. What number is the arrow pointing to?`,
    input: "number",
    answer,
    picture: { kind: "number-line", from, to, divisions: 10, marker: k },
    why: `Each step is ${fmt(step)}, so ${k} step${k > 1 ? "s" : ""} after ${fmt(from)} is ${fmt(answer)}.`,
    hint: `How much is each step worth? The jump from ${fmt(from)} to ${fmt(to)} is split into 10 equal steps.`,
    steps: [
      `From ${fmt(from)} to ${fmt(to)} is a jump of ${fmt(span)}.`,
      `It's split into 10 equal steps, so each step is ${fmt(span)} ÷ 10 = ${fmt(step)}.`,
      `Count ${k} step${k > 1 ? "s" : ""} of ${fmt(step)} from ${fmt(from)}: ${counted}.`,
      `The arrow points to ${fmt(answer)}.`,
    ],
    mistakes: without([
      { answer: from + k * smaller, key: "step-too-small", label: `Counts each step as ${fmt(smaller)} when it's worth ${fmt(step)}`,
        says: `You counted each step as ${fmt(smaller)}. On this line, each step is worth more.` },
      { answer: from + k, key: "step-as-one", label: "Counts each step on a scale as 1",
        says: "You counted each step as 1. On this line, each step is worth more than that." },
      { answer: k * step, key: "forgot-start", label: "Forgets the number line doesn't start at 0",
        says: `You counted the steps from 0, but this line starts at ${fmt(from)}.` },
    ], answer),
  };
}

export const Y3_NUMBER_LINE = {
  id: "y3-pv-number-line",
  year: 3,
  strand: "place-value",
  title: "Read a number line in steps of 10",
  statement: "Identify, represent and estimate numbers using different representations.",
  make: (t) => numberLine(t, { span: 100, startMax: 9 }),
};

export const Y4_NUMBER_LINE = {
  id: "y4-pv-number-line",
  year: 4,
  strand: "place-value",
  title: "Read a number line in steps of 100",
  statement: "Identify, represent and estimate numbers using different representations.",
  make: (t) => numberLine(t, { span: 1000, startMax: 9 }),
};

export const Y4_DIGIT_VALUE = {
  id: "y4-pv-digit-value",
  year: 4,
  strand: "place-value",
  title: "The value of each digit in a four-digit number",
  statement: "Recognise the place value of each digit in a four-digit number (thousands, hundreds, tens, and ones).",
  make({ int, pick, shuffle }) {
    // Four different digits, so the digit being asked about appears only once.
    let n;
    do { n = int(1000, 9999); } while (new Set(String(n)).size < 4);
    const number = String(n).split("").map(Number);
    const choices = [0, 1, 2, 3].filter((i) => number[i] !== 0);
    const pos = pick(choices);
    const digit = number[pos];
    const place = 10 ** (3 - pos);
    const answer = digit * place;
    const option = (p) => ({ value: digit * p, label: fmt(digit * p) });

    return {
      prompt: `What is the value of the ${digit} in ${fmt(n)}?`,
      input: "choice",
      answer,
      options: shuffle([1, 10, 100, 1000].map(option)),
      picture: { kind: "place-value", digits: number, highlight: pos },
      why: `The ${digit} is in the ${PLACES[place]} column, so it's worth ${fmt(answer)}.`,
      hint: "Find the column the digit is in. Read the columns from the right: ones, tens, hundreds, thousands.",
      steps: [
        `Write ${fmt(n)} in a place value chart: ${number.map((d, i) => `${d} ${PLACES[10 ** (3 - i)]}`).join(", ")}.`,
        `The ${digit} is in the ${PLACES[place]} column.`,
        `${digit} ${PLACES[place]} is ${digit} × ${fmt(place)} = ${fmt(answer)}.`,
      ],
      mistakes: [1, 10, 100, 1000].filter((p) => p !== place).map((p) => ({
        answer: digit * p,
        key: "wrong-column",
        label: "Mixes up which column a digit is in",
        says: `${fmt(digit * p)} would be right if the ${digit} were in the ${PLACES[p]} column. Count the columns from the right.`,
      })),
    };
  },
};

export const Y5_ROUNDING = {
  id: "y5-pv-rounding",
  year: 5,
  strand: "place-value",
  title: "Round numbers to the nearest 10, 100, 1,000 or 10,000",
  statement: "Round any number up to 1,000,000 to the nearest 10, 100, 1,000, 10,000 and 100,000.",
  make({ int, pick }) {
    const place = pick([10, 100, 1000, 10000]);
    let n;
    do { n = int(place * 2, 999999); } while (n % place === 0 || n < place * 10);
    const below = Math.floor(n / place) * place;
    const above = below + place;
    const decider = Math.floor((n % place) / (place / 10)); // the digit one place to the right
    const answer = decider >= 5 ? above : below;
    const lower = PLACES[place / 10];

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
        `Look at the digit one place to the right of the ${PLACES[place]}: the ${lower} digit is ${decider}.`,
        decider >= 5 ? `${decider} is 5 or more, so round up to ${fmt(above)}.` : `${decider} is less than 5, so round down to ${fmt(below)}.`,
        ...(decider === 5 ? ["When a number is exactly halfway or more, we round up."] : []),
      ],
      mistakes: without([
        { answer: decider >= 5 ? below : above, key: "wrong-direction", label: "Rounds the wrong way (up instead of down, or down instead of up)",
          says: `Nearly. ${fmt(n)} is between ${fmt(below)} and ${fmt(above)}, but it's closer to the other one. Check the ${lower} digit.` },
        { answer: Math.round(n / (place / 10)) * (place / 10), key: "wrong-place", label: "Rounds to the wrong place value",
          says: `That's ${fmt(n)} rounded to the nearest ${fmt(place / 10)}. This question asks for the nearest ${fmt(place)}.` },
        ...(place < 100000 ? [{ answer: Math.round(n / (place * 10)) * (place * 10), key: "wrong-place", label: "Rounds to the wrong place value",
          says: `That's ${fmt(n)} rounded to the nearest ${fmt(place * 10)}. This question asks for the nearest ${fmt(place)}.` }] : []),
      ], answer),
    };
  },
};
