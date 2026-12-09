/* Measurement, Years 3 and 4: measuring and comparing lengths, masses and capacities, perimeter and area, money,
   telling the time on analogue and digital clocks, units of time, durations and converting units.

   Every skill quotes its statement from the DfE mathematics programmes of study word for word (without the bracketed
   examples). There are no ready-to-progress criteria for measurement in the DfE guidance, so these skills have none.

   Time answers are { h, m } (see time in engine.js) and are typed with a colon key. */

import { fmt, fmtMoney, time, fmtTime } from "../engine.js";
import { NAMES } from "./add-subtract.js";
import { round, tidy, twoNames } from "./fractions.js";
import { pictureOptions } from "./geometry.js";

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const pounds = (pence) => `£${fmtMoney(pence / 100)}`;
/** Money as a child would write it: 85p, or £2.45 from 100p up. */
const money = (pence) => (pence < 100 ? `${pence}p` : pounds(pence));
const plural = (n, word) => `${fmt(n)} ${word}${n === 1 ? "" : "s"}`;
/** "quarter past 3", "20 to 5", "7 o'clock": how a time is said. */
function sayTime({ h, m }) {
  const hour = (x) => (x % 12 === 0 ? 12 : x % 12);
  if (m === 0) return `${hour(h)} o'clock`;
  if (m === 15) return `quarter past ${hour(h)}`;
  if (m === 30) return `half past ${hour(h)}`;
  if (m === 45) return `quarter to ${hour(h + 1)}`;
  return m < 30 ? `${m} minute${m === 1 ? "" : "s"} past ${hour(h)}` : `${60 - m} minute${60 - m === 1 ? "" : "s"} to ${hour(h + 1)}`;
}
/** Drop time slips that land on the same clock time as the answer or as each other. */
function tidyTimes(mistakes, answer, clock) {
  const same = (a, b) => (clock === "24" ? a.h === b.h && a.m === b.m : a.m === b.m && a.h % 12 === b.h % 12);
  return mistakes.filter((x) => x.answer.m >= 0 && x.answer.m < 60 && x.answer.h >= 0 && x.answer.h < 24 && !same(x.answer, answer))
    .filter((x, i, all) => all.findIndex((y) => same(x.answer, y.answer)) === i);
}

/** Comparisons offer "They're the same" too, so there's no 50:50 guess. */
const SAME = "They're the same";
const notSame = (says) => ({ answer: SAME, key: "compare-measures", label: "Thinks two different measures are equal", says });

/* ---------- Year 3 ---------- */

function measureY3({ int, pick }) {
  const kind = pick(["ruler", "ruler", "jug", "scale"]);
  if (kind === "ruler") {
    const mmAnswer = pick([true, false]);
    const length = pick([10, 12, 15]);
    const mm = mmAnswer ? int(11, length * 10 - 1) : int(1, length - 1) * 10;
    if (mmAnswer && mm % 10 === 0) return measureY3({ int, pick });
    const value = mm / 10;
    const answer = mmAnswer ? mm : value;
    return {
      prompt: `How long is the strip${mmAnswer ? ", in millimetres" : ", in centimetres"}?`,
      input: "number",
      unit: mmAnswer ? "mm" : "cm",
      answer,
      picture: { kind: "ruler", length, value },
      why: mmAnswer ? `It reaches ${Math.floor(value)} cm and ${mm % 10} mm more. 1 cm is 10 mm, so that's ${mm} mm.` : `The strip starts at 0 and ends at ${value} on the centimetre scale: ${value} cm.`,
      hint: mmAnswer ? "Count the centimetres first, then the small millimetre marks after. 1 cm = 10 mm." : "The strip starts at 0. Which number does it end at?",
      steps: mmAnswer
        ? [`The strip starts at 0, so read where it ends.`, `It passes ${Math.floor(value)} cm, then ${mm % 10} small marks: ${mm % 10} mm.`, `${Math.floor(value)} cm is ${Math.floor(value) * 10} mm, so the strip is ${Math.floor(value) * 10} + ${mm % 10} = ${mm} mm.`]
        : [`The strip starts at 0, so read where it ends.`, `It ends at ${value}.`, `So it's ${value} cm long.`],
      mistakes: tidy(mmAnswer
        ? [{ answer: Math.floor(value), key: "whole-cm-only", label: "Reads only the whole centimetres on a ruler", says: `That's just the centimetres. Count the ${mm % 10} millimetre marks too, and remember 1 cm = 10 mm.` },
          { answer: Math.floor(value) + (mm % 10), key: "cm-plus-mm", label: "Adds centimetres and millimetres as if they were the same unit", says: `Each centimetre is 10 mm, so ${Math.floor(value)} cm is ${Math.floor(value) * 10} mm.` }]
        : [{ answer: value + 1, key: "started-at-one", label: "Measures from 1 instead of 0 on a ruler", says: "The strip starts at 0, so just read the number at the end." }], answer),
    };
  }
  if (kind === "jug") {
    const [max, step] = pick([[500, 100], [1000, 200], [1000, 100], [500, 50]]);
    const minor = step / 2;
    const value = int(1, max / minor - 1) * minor;
    return {
      prompt: "How much water is in the jug, in millilitres?",
      input: "number",
      unit: "ml",
      answer: value,
      picture: { kind: "jug", max, step, value },
      why: `The numbers go up in ${step}s and each small mark is ${minor} ml. The water is at ${value} ml.`,
      hint: `What does each mark stand for? The numbers go up in ${step}s, and there's a mark halfway between.`,
      steps: [`The numbered marks go up in ${step}s.`, `There's one small mark between each pair, so each small mark is ${minor} ml.`, `The water reaches ${value} ml.`],
      mistakes: tidy([
        ...(value % step !== 0 && minor !== 10 ? [{ answer: Math.floor(value / step) * step + 10, key: "wrong-step", label: "Reads each step on a scale as the wrong amount", says: `Each small mark is ${minor} ml, not 10. It's halfway between the numbers.` }] : []),
        { answer: value + minor, key: "next-mark", label: "Reads the mark above the level", says: "Read the mark the top of the water is level with." },
      ], value),
    };
  }
  // A scale, drawn as a number line in grams.
  const [to, divisions] = pick([[1000, 10], [500, 10], [2000, 10], [1000, 4], [100, 10]]);
  const marker = int(1, divisions - 1);
  const value = (to / divisions) * marker;
  return {
    prompt: "The arrow shows the mass on a scale. What is the mass, in grams?",
    input: "number",
    unit: "g",
    answer: value,
    picture: { kind: "number-line", from: 0, to, divisions, marker },
    why: `Each step is ${fmt(to)} ÷ ${divisions} = ${to / divisions} g, and the arrow is ${marker} steps along: ${fmt(value)} g.`,
    hint: `How many steps from 0 to ${fmt(to)}? Work out what each step is worth.`,
    steps: [`There are ${divisions} steps from 0 to ${fmt(to)} g.`, `Each step is ${fmt(to)} ÷ ${divisions} = ${to / divisions} g.`, `The arrow is ${marker} steps along: ${marker} × ${to / divisions} = ${fmt(value)} g.`],
    mistakes: tidy([
      { answer: marker * 10, key: "wrong-step", label: "Reads each step on a scale as the wrong amount", says: `Each step is ${to / divisions} g, not 10. Work it out from the end number.` },
      { answer: marker, key: "counted-steps", label: "Gives the number of steps instead of the measurement", says: `That's how many steps. Each step is worth ${to / divisions} g.` },
    ], value),
  };
}

export const MEASURE_PROBLEMS = [
  { id: "ribbon", text: "{name} has {a} cm of ribbon and uses {b} cm. How much is left, in cm?", unit: "cm", op: "-" },
  { id: "towers", text: "One tower is {a} cm tall and another is {b} cm tall. How tall are they stacked together, in cm?", unit: "cm", op: "+" },
  { id: "flour", text: "A recipe needs {a} g of flour and {b} g of sugar. What is the total mass, in grams?", unit: "g", op: "+" },
  { id: "bag", text: "A bag of apples weighs {a} g. {name} takes out apples weighing {b} g. How much does the bag weigh now, in grams?", unit: "g", op: "-" },
  { id: "jugs", text: "One jug holds {a} ml and another holds {b} ml. How much do they hold altogether, in ml?", unit: "ml", op: "+" },
  { id: "bottle", text: "A bottle holds {a} ml of juice. {name} pours out {b} ml. How much is left, in ml?", unit: "ml", op: "-" },
];

function addSubtractY3({ int, pick, shuffle }) {
  if (pick([true, false, false])) {
    // Compare: the units are different, so change one first.
    const pair = pick([["m", "cm", 100], ["kg", "g", 1000], ["l", "ml", 1000], ["cm", "mm", 10]]);
    const [big, small, k] = pair;
    const n = int(1, 5);
    const other = n * k + pick([-1, 1]) * int(1, Math.min(k / 2, 300)) ;
    const a = `${n} ${big}`, b = `${fmt(other)} ${small}`;
    const right = other > n * k ? b : a;
    const word = { m: "longer", cm: "longer", kg: "heavier", l: "more" }[big];
    return {
      prompt: big === "l" ? `Which holds more: ${a} or ${b}?` : `Which is ${word}: ${a} or ${b}?`,
      input: "choice",
      answer: right,
      options: [...shuffle([a, b]), SAME].map((v) => ({ value: v, label: v })),
      why: `${a} is ${fmt(n * k)} ${small}, and ${fmt(n * k)} is ${other > n * k ? "less" : "more"} than ${fmt(other)}.`,
      hint: `Change ${a} into ${small} first. 1 ${big} = ${fmt(k)} ${small}.`,
      steps: [`1 ${big} = ${fmt(k)} ${small}, so ${a} = ${fmt(n * k)} ${small}.`, `Compare ${fmt(n * k)} ${small} with ${fmt(other)} ${small}.`, `So ${right} is ${big === "l" ? "more" : word}.`],
      mistakes: [{ answer: right === a ? b : a, key: "compared-numbers-not-units", label: "Compares the numbers without changing to the same unit",
        says: `${fmt(other)} looks bigger than ${n}, but ${big} are much bigger than ${small}. Change ${a} into ${small} first.` }, notSame(`${a} is ${fmt(n * k)} ${small}, which isn't the same as ${fmt(other)} ${small}.`)],
    };
  }
  const pr = pick(MEASURE_PROBLEMS);
  const name = pick(NAMES);
  const range = { cm: [20, 99], g: [150, 900], ml: [150, 900] }[pr.unit];
  let a = int(...range), b = int(...range);
  if (pr.op === "-" && b >= a) [a, b] = [Math.max(a, b) + 10, Math.min(a, b)];
  const answer = pr.op === "+" ? a + b : a - b;
  return {
    prompt: pr.text.replace("{a}", fmt(a)).replace("{b}", fmt(b)).replaceAll("{name}", name),
    input: "number",
    unit: pr.unit,
    answer,
    why: `${fmt(a)} ${pr.op === "+" ? "+" : "−"} ${fmt(b)} = ${fmt(answer)} ${pr.unit}.`,
    hint: pr.op === "+" ? "Altogether means add." : "How much is left means take away.",
    steps: [`${pr.op === "+" ? "Add" : "Take away"}: ${fmt(a)} ${pr.op === "+" ? "+" : "−"} ${fmt(b)}.`, `${fmt(a)} ${pr.op === "+" ? "+" : "−"} ${fmt(b)} = ${fmt(answer)}.`, `So it's ${fmt(answer)} ${pr.unit}.`],
    mistakes: tidy([{ answer: pr.op === "+" ? Math.abs(a - b) : a + b, key: pr.op === "+" ? "subtracted-instead" : "added-instead", label: pr.op === "+" ? "Takes away instead of adding" : "Adds instead of taking away",
      says: pr.op === "+" ? "Together means add them." : "This one is a take away: how much is left." }], answer),
  };
}

function perimeterY3({ int, pick }) {
  const kind = pick(["triangle", "rectangle", "rectangle", "pentagon", "hexagon", "square"]);
  let sides, shown;
  if (kind === "rectangle") { const w = int(3, 15), h = int(2, w - 1); sides = [w, h, w, h]; shown = [w, h, null, null]; }
  else if (kind === "square") { const w = int(2, 12); sides = [w, w, w, w]; shown = [w, null, null, null]; }
  else sides = Array.from({ length: { triangle: 3, pentagon: 5, hexagon: 6 }[kind] }, () => int(2, 12));
  shown ??= sides;
  const answer = sides.reduce((a, b) => a + b, 0);
  const missing = shown.some((x) => x === null);
  return {
    prompt: `What is the perimeter of this ${kind}?${missing ? ` ${kind === "square" ? "All its sides are the same length." : "Opposite sides are the same length."}` : ""}`,
    input: "number",
    unit: "cm",
    answer,
    picture: { kind: "polygon", sides: shown },
    why: `The perimeter is the distance all the way round: ${sides.join(" + ")} = ${answer} cm.`,
    hint: "The perimeter is the distance all the way round the outside. Add up every side.",
    steps: [`The perimeter is all the sides added together.`, ...(missing ? [`The sides are ${sides.join(", ")} cm.`] : []), `${sides.join(" + ")} = ${answer}.`, `So the perimeter is ${answer} cm.`],
    mistakes: tidy([
      ...(missing ? [{ answer: shown.filter((x) => x !== null).reduce((a, b) => a + b, 0), key: "only-labelled-sides", label: "Adds only the labelled sides of a shape", says: `The shape has ${sides.length} sides, so add all ${sides.length}, not just the labelled ones.` }]
        : [{ answer: answer - sides[sides.length - 1], key: "missed-a-side", label: "Misses a side when working out perimeter", says: `Check you've added all ${sides.length} sides.` }]),
      ...(kind === "rectangle" || kind === "square" ? [{ answer: sides[0] * sides[1], key: "found-area", label: "Works out the area instead of the perimeter", says: "That's the area, the space inside. Perimeter is the distance round the edge." }] : []),
    ], answer),
  };
}

export const SHOP = [["a pencil", 35, 95], ["a comic", 120, 299], ["a sandwich", 180, 350], ["a drink", 55, 120], ["a notebook", 85, 240], ["a toy car", 150, 450], ["an apple", 25, 60], ["a sticker book", 199, 399]];

function moneyY3({ int, pick }) {
  const name = pick(NAMES);
  const kind = pick(["total", "change", "change"]);
  const [item, lo, hi] = pick(SHOP);
  const p1 = int(lo / 5, hi / 5) * 5;
  if (kind === "total") {
    const [item2, lo2, hi2] = pick(SHOP.filter((x) => x[0] !== item));
    const p2 = int(lo2 / 5, hi2 / 5) * 5;
    const total = p1 + p2;
    return {
      prompt: `${name} buys ${item} for ${money(p1)} and ${item2} for ${money(p2)}. How much is that altogether?`,
      input: "number",
      keys: ["."],
      money: true,
      answer: total / 100,
      why: `${money(p1)} + ${money(p2)} = ${pounds(total)}.`,
      hint: "Change everything to pence first, then add. 100p = £1.",
      steps: [`In pence: ${p1}p + ${p2}p = ${total}p.`, `${total}p = ${pounds(total)}, because 100p = £1.`],
      mistakes: tidy([
        { answer: round((Math.floor(p1 / 100) + Math.floor(p2 / 100)) + ((p1 % 100) + (p2 % 100)) / 1000), key: "pence-past-100", label: "Doesn't exchange 100p for £1", says: `${(p1 % 100) + (p2 % 100)}p is more than £1, so exchange 100p for £1.` },
        { answer: total, key: "pence-as-pounds", label: "Writes pence as pounds", says: `That's ${total} pounds! ${total}p is ${pounds(total)}.` },
      ].filter((x) => (p1 % 100) + (p2 % 100) >= 100 || x.key !== "pence-past-100"), total / 100),
    };
  }
  const paid = pick([100, 200, 500, 1000].filter((x) => x > p1));
  const change = paid - p1;
  return {
    prompt: `${name} buys ${item} for ${money(p1)} and pays with a ${pounds(paid).replace(".00", "")} ${paid >= 500 ? "note" : "coin"}. How much change does ${name} get?`,
    input: "number",
    keys: ["."],
    money: true,
    answer: change / 100,
    why: `${pounds(paid)} − ${money(p1)} = ${pounds(change)}.`,
    hint: `Count on from ${money(p1)} to ${pounds(paid)}: first to the next pound, then the rest.`,
    steps: [`Change is what's left: ${pounds(paid)} − ${money(p1)}.`, `Count on from ${money(p1)}: to ${pounds(Math.ceil(p1 / 100) * 100)} is ${money(Math.ceil(p1 / 100) * 100 - p1)}${paid > Math.ceil(p1 / 100) * 100 ? `, then to ${pounds(paid)} is ${pounds(paid - Math.ceil(p1 / 100) * 100)} more` : ""}.`, `So the change is ${pounds(change)}.`],
    mistakes: tidy([
      ...(p1 % 100 && paid >= 200 ? [{ answer: round(change / 100 + 1), key: "forgot-exchanged-pound", label: "Forgets the pound used up when taking away pence", says: `One of the pounds was used to pay the pence, so there's a pound less left. Count on from ${money(p1)} to check.` }] : []),
      { answer: round((paid + p1) / 100), key: "added-instead", label: "Adds instead of taking away", says: "Change is what's left, so take the price away." },
    ], change / 100),
  };
}

/** Reading an analogue clock, sometimes with Roman numerals, and 24-hour times. */
function clockY3({ int, pick, shuffle }) {
  if (pick([true, false, false, false])) {
    // Which clock shows quarter past 3? Little clock faces as the options.
    const h = int(1, 12), m = pick([0, 15, 30, 45, int(1, 11) * 5]);
    const t = time(h, m);
    const nextH = (h % 12) + 1;
    const candidates = [
      m && m / 5 !== h ? { t: time((m / 5) % 12 || 12, (h * 5) % 60), key: "swapped-hands", mistake: "Mixes up the hour hand and the minute hand", says: "The short hand shows the hour and the long hand the minutes. They're swapped here." } : null,
      m >= 30 ? { t: time(nextH, m), key: "hour-rounded-up", mistake: "Reads the next hour when the hour hand is close to it", says: `Here the short hand has gone past ${nextH}, so it's after ${nextH} o'clock.` } : { t: time(h, (m + 30) % 60), key: "half-hour", mistake: "Mixes up the minute hand at 6 and at 12", says: "The long hand is in the wrong place for those minutes." },
      { t: time(h, (60 - m) % 60), key: "past-to", mistake: "Mixes up past and to", says: m === 0 || m === 30 ? "The long hand is in the wrong place." : `${m < 30 ? "Past" : "To"} means the long hand is on the ${m < 30 ? "right" : "left"} side of the clock.` },
      { t: time(nextH, m), key: "hour-one-out", mistake: "Reads the hour hand one hour out", says: `The short hand shows ${nextH}, not ${h}.` },
    ].filter((c) => c && !(c.t.h % 12 === t.h % 12 && c.t.m === t.m))
      .filter((c, i, all) => all.findIndex((x) => x.t.h % 12 === c.t.h % 12 && x.t.m === c.t.m) === i).slice(0, 3);
    while (candidates.length < 3) {
      const r = time(int(1, 12), int(0, 11) * 5);
      if (!(r.h % 12 === t.h % 12 && r.m === t.m) && !candidates.some((c) => c.t.h % 12 === r.h % 12 && c.t.m === r.m)) candidates.push({ t: r, key: "clock-reading", mistake: "Reads an analogue clock wrongly", says: "Check the short hand for the hour and the long hand for the minutes." });
    }
    const pic = (x) => ({ kind: "clock", h: x.h, m: x.m });
    const { options, answer, mistakes } = pictureOptions(shuffle, { pic: pic(t) }, candidates.map((c) => ({ ...c, pic: pic(c.t) })));
    return {
      prompt: `Which clock shows ${sayTime(t)}?`,
      input: "choice",
      answer,
      options,
      why: `${cap(sayTime(t))} is ${fmtTime(t)}: the long hand on ${m === 0 ? "12" : m / 5} and the short hand ${m === 0 ? "on" : "just past"} ${m >= 30 && m ? `halfway or more towards ${nextH}` : h}. That's Picture ${answer}.`,
      hint: "The long hand shows the minutes: each number is 5 minutes. The short hand shows the hour, and moves on as the minutes pass.",
      steps: [`${cap(sayTime(t))} is ${fmtTime(t)}.`, `The long hand points to ${m === 0 ? "12" : m / 5}${m ? ` (${m} minutes)` : ""}.`, `The short hand is ${m === 0 ? `on ${h}` : `between ${h} and ${nextH}`}. That's Picture ${answer}.`],
      mistakes,
    };
  }
  if (pick([true, false, false])) {
    // 12-hour to 24-hour: 3 pm is 15:00.
    const h = int(1, 11), m = pick([0, 0, 15, 30, 45, int(1, 11) * 5]);
    const pm = pick([true, false]);
    const answer = time(pm ? h + 12 : h, m);
    return {
      prompt: `What is ${fmtTime(time(h, m))} ${pm ? "pm" : "am"} on a 24-hour clock?`,
      input: "time",
      clock: "24",
      answer,
      why: pm ? `For pm times, add 12 to the hour: ${h} + 12 = ${h + 12}, so ${fmtTime(answer, "24")}.` : `Morning hours stay the same, with a 0 in front: ${fmtTime(answer, "24")}.`,
      hint: pm ? "Afternoon and evening hours carry on past 12: 1 pm is 13, 2 pm is 14..." : "Morning times on a 24-hour clock use two digits for the hour.",
      steps: pm ? [`It's pm, so it's after midday. Add 12 to the hour.`, `${h} + 12 = ${h + 12}.`, `So ${fmtTime(time(h, m))} pm is ${fmtTime(answer, "24")}.`] : [`It's am, so it's in the morning. The hour stays the same.`, `24-hour times use 2 digits for the hour: ${String(h).padStart(2, "0")}.`, `So ${fmtTime(time(h, m))} am is ${fmtTime(answer, "24")}.`],
      mistakes: tidyTimes(pm ? [{ answer: time(h + 10, m), key: "added-ten", label: "Adds 10 instead of 12 for pm on a 24-hour clock", says: "Add 12 for pm times, not 10." }] : [], answer, "24"),
    };
  }
  const roman = pick([true, false, false]);
  const h = int(1, 12), m = int(0, 11) * 5;
  const answer = time(h, m);
  const pastOrTo = m === 0 ? "" : m <= 30 ? `${m} minutes past` : `${60 - m} minutes to`;
  return {
    prompt: `What time does the clock show?${roman ? " It uses Roman numerals." : ""}`,
    input: "time",
    clock: "any",
    answer,
    picture: { kind: "clock", h, m, roman },
    why: `The short hand shows the hour, ${h}, and the long hand shows ${m} minutes: ${fmtTime(answer)}, or ${sayTime(answer)}.`,
    hint: "The short hand shows the hour. The long hand shows the minutes: each number is 5 minutes.",
    steps: [
      `The long hand points to ${m === 0 ? "12" : roman ? ROMAN_FOR[m / 5] : m / 5}. Each number is 5 minutes, so that's ${m} minutes${pastOrTo ? `: ${pastOrTo} the hour` : ""}.`,
      `The short hand has gone past ${h}, so the hour is ${h}.`,
      `The time is ${fmtTime(answer)}, or ${sayTime(answer)}.`,
    ],
    mistakes: tidyTimes([
      ...(m % 60 && m / 5 !== h ? [{ answer: time((m / 5) % 12 || 12, h * 5 % 60), key: "swapped-hands", label: "Mixes up the hour hand and the minute hand", says: "The short hand is the hour and the long hand is the minutes." }] : []),
      ...(m > 30 ? [{ answer: time((h % 12) + 1, m), key: "hour-rounded-up", label: "Reads the next hour when the hour hand is close to it", says: `The short hand hasn't reached ${(h % 12) + 1} yet, so it's still ${h} o'clock and some minutes.` }] : []),
      ...(m ? [{ answer: time(h, m / 5), key: "read-number-as-minutes", label: "Reads the number the minute hand points to as the minutes", says: `The long hand points to ${m / 5}, but each number is 5 minutes: ${m / 5} × 5 = ${m}.` }] : []),
    ], answer, "any"),
  };
}
const ROMAN_FOR = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];

/** To the nearest minute, and the words for times of day. */
function nearestMinute({ int, pick, shuffle }) {
  if (pick([true, false, false])) {
    const events = [["eats breakfast", "am", 7, 8], ["goes to bed", "pm", 7, 9], ["has lunch at school", "pm", 12, 12], ["walks to school", "am", 8, 8],
      ["eats dinner", "pm", 5, 7], ["wakes up", "am", 6, 7], ["has a bath before bed", "pm", 6, 8], ["watches the sunrise", "am", 5, 7]];
    const [what, right, lo, hi] = pick(events);
    const h = int(lo, hi);
    const m = int(0, 11) * 5;
    const name = pick(NAMES);
    return {
      prompt: `${name} ${what} at ${fmtTime(time(h, m))}. Is that am or pm?`,
      input: "choice",
      answer: right,
      options: ["am", "pm"].map((v) => ({ value: v, label: v })),
      why: right === "am" ? "am means the morning: from midnight to midday (noon)." : "pm means after midday: the afternoon and evening, until midnight.",
      hint: "am is from midnight to noon. pm is from noon to midnight.",
      steps: ["am is before noon (midday), from midnight.", "pm is after noon, until midnight.", `${name} ${what} in the ${right === "am" ? "morning" : h === 12 ? "afternoon, just after noon" : "afternoon or evening"}, so it's ${right}.`],
      mistakes: [{ answer: right === "am" ? "pm" : "am", key: "am-pm", label: "Mixes up am and pm", says: right === "am" ? "pm is after noon. This happens in the morning." : "am is the morning, before noon. This happens later in the day." }],
    };
  }
  const h = int(1, 12);
  let m; do { m = int(1, 59); } while (m % 5 === 0);
  const answer = time(h, m);
  const before = Math.floor(m / 5) * 5;
  return {
    prompt: "What time does the clock show, to the nearest minute?",
    input: "time",
    clock: "any",
    answer,
    picture: { kind: "clock", h, m },
    why: `The long hand is ${m - before} small mark${m - before === 1 ? "" : "s"} past ${before === 0 ? "the 12" : `the ${before / 5}`}: ${before} + ${m - before} = ${m} minutes. It's ${fmtTime(answer)}.`,
    hint: "Count in 5s to the last number the long hand passed, then count on the small marks one minute at a time.",
    steps: [`The short hand has passed ${h}, so the hour is ${h}.`, `The long hand has passed ${before === 0 ? "the 12" : `the ${before / 5}, which is ${before} minutes`}.`, `Then ${m - before} more small mark${m - before === 1 ? "" : "s"}: ${before} + ${m - before} = ${m} minutes.`, `The time is ${fmtTime(answer)}, or ${sayTime(answer)}.`],
    mistakes: tidyTimes([
      { answer: time(h, before), key: "nearest-five", label: "Reads the time to the nearest 5 minutes instead of the minute", says: `Count the small marks too: ${m - before} more after ${before}.` },
      ...(m > 30 ? [{ answer: time((h % 12) + 1, m), key: "hour-rounded-up", label: "Reads the next hour when the hour hand is close to it", says: `The short hand hasn't reached ${(h % 12) + 1} yet.` }] : []),
      ...(m > 30 ? [{ answer: time(h, 60 - m), key: "to-as-past", label: "Reads minutes to the hour as minutes past", says: `It's ${60 - m} minutes to ${(h % 12) + 1}, which is ${m} minutes past ${h}.` }] : []),
    ], answer, "any"),
  };
}

const MONTH_DAYS = [["January", 31], ["February", 28], ["March", 31], ["April", 30], ["May", 31], ["June", 30], ["July", 31], ["August", 31], ["September", 30], ["October", 31], ["November", 30], ["December", 31]];

function unitsOfTime({ int, pick }) {
  const kind = pick(["month", "month", "two-months", "minutes-seconds", "minutes-seconds", "year", "leap", "weeks"]);
  if (kind === "two-months") {
    const i = int(0, 10);
    const [[m1, d1], [m2, d2]] = [MONTH_DAYS[i], MONTH_DAYS[i + 1]];
    const leap = (m1 === "February" || m2 === "February") && pick([true, false]);
    const days = (m, d) => (m === "February" && leap ? 29 : d);
    const answer = days(m1, d1) + days(m2, d2);
    return {
      prompt: `How many days are there in ${m1} and ${m2} together${leap ? " in a leap year" : (m1 === "February" || m2 === "February") ? " (not in a leap year)" : ""}?`,
      input: "number",
      answer,
      why: `${m1} has ${days(m1, d1)} days and ${m2} has ${days(m2, d2)}: ${days(m1, d1)} + ${days(m2, d2)} = ${answer}.`,
      hint: "30 days has September, April, June and November. All the rest have 31, except February.",
      steps: ["30 days has September, April, June and November. February has 28, or 29 in a leap year. All the rest have 31.", `${m1}: ${days(m1, d1)} days. ${m2}: ${days(m2, d2)} days.`, `${days(m1, d1)} + ${days(m2, d2)} = ${answer} days.`],
      mistakes: tidy([{ answer: 60, key: "month-days", label: "Mixes up the number of days in a month", says: "Not every month has 30 days. Use the rhyme to check each one." }, { answer: 62, key: "month-days", label: "Mixes up the number of days in a month", says: "Not every month has 31 days. Use the rhyme to check each one." }], answer),
    };
  }
  if (kind === "month") {
    const [month, days] = pick(MONTH_DAYS);
    const leap = month === "February" && pick([true, false]);
    const answer = leap ? 29 : days;
    return {
      prompt: `How many days are there in ${month}${leap ? " in a leap year" : month === "February" ? " (not in a leap year)" : ""}?`,
      input: "number",
      answer,
      why: month === "February" ? `February has 28 days, or 29 in a leap year.` : `${month} has ${days} days.`,
      hint: "30 days has September, April, June and November. All the rest have 31, except February.",
      steps: ["30 days has September, April, June and November.", "February has 28, or 29 in a leap year. All the rest have 31.", `So ${month} has ${answer} days.`],
      mistakes: tidy([{ answer: days === 31 ? 30 : days === 30 ? 31 : leap ? 28 : 29, key: "month-days", label: "Mixes up the number of days in a month", says: "Use the rhyme: 30 days has September, April, June and November." }], answer),
    };
  }
  if (kind === "minutes-seconds") {
    const n = int(2, 15);
    const toSeconds = pick([true, false]);
    return toSeconds ? {
      prompt: `How many seconds are there in ${n} minutes?`,
      input: "number",
      answer: n * 60,
      why: `There are 60 seconds in a minute, so ${n} × 60 = ${n * 60}.`,
      hint: "How many seconds are in 1 minute?",
      steps: ["There are 60 seconds in 1 minute.", `${n} minutes: ${n} × 60 = ${n * 60} seconds.`],
      mistakes: tidy([{ answer: n * 100, key: "time-as-hundreds", label: "Treats time as if there were 100 seconds in a minute or 100 minutes in an hour", says: "There are 60 seconds in a minute, not 100." }], n * 60),
    } : {
      prompt: `How many minutes are there in ${n} hours?`,
      input: "number",
      answer: n * 60,
      why: `There are 60 minutes in an hour, so ${n} × 60 = ${n * 60}.`,
      hint: "How many minutes are in 1 hour?",
      steps: ["There are 60 minutes in 1 hour.", `${n} hours: ${n} × 60 = ${n * 60} minutes.`],
      mistakes: tidy([{ answer: n * 100, key: "time-as-hundreds", label: "Treats time as if there were 100 seconds in a minute or 100 minutes in an hour", says: "There are 60 minutes in an hour, not 100." }], n * 60),
    };
  }
  if (kind === "weeks") {
    const n = int(2, 10);
    return {
      prompt: `How many days are there in ${n} weeks?`,
      input: "number",
      answer: n * 7,
      why: `A week is 7 days, so ${n} × 7 = ${n * 7}.`,
      hint: "How many days are in 1 week?",
      steps: ["There are 7 days in a week.", `${n} × 7 = ${n * 7} days.`],
      mistakes: tidy([{ answer: n * 5, key: "school-week", label: "Uses 5 days for a week", says: "A school week is 5 days, but a whole week is 7." }], n * 7),
    };
  }
  const leap = kind === "leap";
  return {
    prompt: leap ? "How many days are there in a leap year?" : "How many days are there in a year that isn't a leap year?",
    input: "number",
    answer: leap ? 366 : 365,
    why: leap ? "A leap year has one extra day, 29 February: 366 days." : "A normal year has 365 days.",
    hint: "A normal year has 365 days. A leap year adds one day to February.",
    steps: ["A normal year has 365 days.", "A leap year has an extra day, 29 February, so it has 366.", `So the answer is ${leap ? 366 : 365}.`],
    mistakes: tidy([{ answer: leap ? 365 : 366, key: "leap-year", label: "Mixes up the days in a leap year and a normal year", says: leap ? "A leap year has one extra day." : "That's a leap year. A normal year has one day fewer." }, { answer: 360, key: "year-days", label: "Mixes up the number of days in a year", says: "A year has 365 days (366 in a leap year)." }], leap ? 366 : 365),
  };
}

function durations({ int, pick, shuffle }) {
  if (pick([true, false, false])) {
    // Compare durations in different units.
    const a = int(61, 150), mins = int(1, 2), secs = int(0, 59);
    const b = mins * 60 + secs;
    if (a === b) return durations({ int, pick, shuffle });
    const la = `${a} seconds`, lb = `${mins} minute${mins > 1 ? "s" : ""} ${secs} seconds`;
    const right = a > b ? la : lb;
    return {
      prompt: `Which takes longer: ${la} or ${lb}?`,
      input: "choice",
      answer: right,
      options: [...shuffle([la, lb]), SAME].map((v) => ({ value: v, label: v })),
      why: `${lb} is ${mins * 60} + ${secs} = ${b} seconds, so ${right} is longer.`,
      hint: "Change the minutes into seconds first. 1 minute = 60 seconds.",
      steps: [`1 minute = 60 seconds, so ${lb} = ${mins * 60} + ${secs} = ${b} seconds.`, `Compare ${a} seconds with ${b} seconds.`, `${right} is longer.`],
      mistakes: [{ answer: right === la ? lb : la, key: "compared-numbers-not-units", label: "Compares the numbers without changing to the same unit", says: `Change ${lb} into seconds first: it's ${b} seconds.` }, notSame(`${lb} is ${b} seconds, which isn't the same as ${a} seconds.`)],
    };
  }
  const things = ["a film", "a swimming lesson", "a football match", "a car journey", "a cake in the oven", "a school trip"];
  const what = pick(things);
  const h = int(1, 10), m = int(0, 11) * 5;
  const length = int(3, 22) * 5;
  const endMin = h * 60 + m + length;
  const end = time(Math.floor(endMin / 60), endMin % 60);
  const start = time(h, m);
  return {
    prompt: `${what[0].toUpperCase() + what.slice(1)} starts at ${fmtTime(start)} and finishes at ${fmtTime(end)}. How long does it last, in minutes?`,
    input: "number",
    unit: "min",
    answer: length,
    why: `From ${fmtTime(start)} to ${fmtTime(end)} is ${length} minutes.`,
    hint: "Count on from the start: to the next o'clock first, then on to the finish.",
    steps: m === 0 || endMin % 60 === 0 || Math.floor(endMin / 60) === h
      ? [`Count on from ${fmtTime(start)} to ${fmtTime(end)}.`, `That's ${length} minutes.`]
      : [`From ${fmtTime(start)} to ${fmtTime(time(h + 1, 0))} is ${60 - m} minutes.`, `From ${fmtTime(time(h + 1, 0))} to ${fmtTime(end)} is ${endMin - (h + 1) * 60} minutes.`, `${60 - m} + ${endMin - (h + 1) * 60} = ${length} minutes.`],
    mistakes: tidy([
      ...(Math.floor(endMin / 60) > h ? [{ answer: (Math.floor(endMin / 60) * 100 + (endMin % 60)) - (h * 100 + m), key: "time-as-hundreds", label: "Treats time as if there were 100 seconds in a minute or 100 minutes in an hour", says: "Times don't work like normal numbers: an hour is 60 minutes, not 100. Count on to the next o'clock." }] : []),
    ], length),
  };
}

/* ---------- Year 4 ---------- */

const BASE = { mm: 0.001, cm: 0.01, m: 1, km: 1000, g: 1, kg: 1000, ml: 1, l: 1000 };
/** "150 cm" in metres, "1.5 kg" in grams: for comparing estimates. */
const toBase = (label) => { const [n, u] = label.split(" "); return Number(n.replace(/,/g, "")) * BASE[u]; };

const CONVERSIONS = [
  { big: "km", small: "m", k: 1000 }, { big: "m", small: "cm", k: 100 }, { big: "cm", small: "mm", k: 10 },
  { big: "kg", small: "g", k: 1000 }, { big: "l", small: "ml", k: 1000 }, { big: "hours", small: "minutes", k: 60 },
];

function convertY4({ int, pick }) {
  const c = pick(CONVERSIONS);
  const up = pick([true, false]);
  const isTime = c.big === "hours";
  const n = isTime ? int(2, 9) : pick([int(2, 9), round(int(11, 99) / 10)]);
  if (up) {
    const answer = round(n * c.k);
    return {
      prompt: `${fmt(n)} ${c.big} = ? ${c.small}`.replace(/\? (\w+)$/, (_, u) => `how many ${u}`) + "?",
      input: "number",
      unit: isTime ? undefined : c.small,
      answer,
      why: `1 ${c.big.replace(/s$/, "")} = ${fmt(c.k)} ${c.small}, so ${fmt(n)} × ${fmt(c.k)} = ${fmt(answer)}.`,
      hint: `How many ${c.small} are in 1 ${c.big.replace(/s$/, "")}? Big units to small units: multiply.`,
      steps: [`1 ${c.big.replace(/s$/, "")} = ${fmt(c.k)} ${c.small}.`, `Going from a bigger unit to a smaller one, multiply: ${fmt(n)} × ${fmt(c.k)} = ${fmt(answer)}.`, `So ${fmt(n)} ${c.big} = ${fmt(answer)} ${c.small}.`],
      mistakes: tidy([
        { answer: round(n * (c.k === 1000 ? 100 : c.k === 100 ? 1000 : c.k === 60 ? 100 : 100)), key: "wrong-conversion", label: "Uses the wrong number to convert between units", says: `1 ${c.big.replace(/s$/, "")} = ${fmt(c.k)} ${c.small}.` },
        { answer: round(n / c.k), key: "wrong-direction", label: "Divides instead of multiplying when converting to a smaller unit", says: `There are more ${c.small} than ${c.big}, so the number gets bigger.` },
      ], answer),
    };
  }
  const value = isTime ? int(2, 9) * 60 : round(n * c.k);
  const answer = round(value / c.k);
  return {
    prompt: `${fmt(value)} ${c.small} = how many ${c.big}?`,
    input: "number",
    keys: Number.isInteger(answer) ? undefined : ["."],
    unit: isTime ? undefined : c.big,
    answer,
    why: `${fmt(c.k)} ${c.small} = 1 ${c.big.replace(/s$/, "")}, so ${fmt(value)} ÷ ${fmt(c.k)} = ${fmt(answer)}.`,
    hint: `How many ${c.small} make 1 ${c.big.replace(/s$/, "")}? Small units to big units: divide.`,
    steps: [`1 ${c.big.replace(/s$/, "")} = ${fmt(c.k)} ${c.small}.`, `Going from a smaller unit to a bigger one, divide: ${fmt(value)} ÷ ${fmt(c.k)} = ${fmt(answer)}.`, `So ${fmt(value)} ${c.small} = ${fmt(answer)} ${c.big}.`],
    mistakes: tidy([
      { answer: round(value / (c.k === 1000 ? 100 : c.k === 100 ? 1000 : 100)), key: "wrong-conversion", label: "Uses the wrong number to convert between units", says: `1 ${c.big.replace(/s$/, "")} = ${fmt(c.k)} ${c.small}.` },
      { answer: round(value * c.k), key: "wrong-direction", label: "Multiplies instead of dividing when converting to a bigger unit", says: `There are fewer ${c.big} than ${c.small}, so the number gets smaller.` },
    ], answer),
  };
}

export const CONVERT_PROBLEMS = [
  { id: "rope", text: "A rope is {a} m long. {name} cuts off {b} cm. How much rope is left, in cm?", big: "m", small: "cm", k: 100 },
  { id: "walk", text: "{name} walks {a} km and then another {b} m. How far is that altogether, in metres?", big: "km", small: "m", k: 1000 },
  { id: "potatoes", text: "A bag holds {a} kg of potatoes. {name} uses {b} g. How much is left, in grams?", big: "kg", small: "g", k: 1000 },
  { id: "juice", text: "A carton holds {a} l of juice. {name} pours out {b} ml. How much is left, in ml?", big: "l", small: "ml", k: 1000 },
];

function convertProblems({ int, pick }) {
  const pr = pick(CONVERT_PROBLEMS);
  const name = pick(NAMES);
  const a = int(2, 5);
  const b = pr.k === 100 ? int(15, 95) : int(105, 950);
  const add = pr.id === "walk";
  const answer = add ? a * pr.k + b : a * pr.k - b;
  return {
    prompt: pr.text.replace("{a}", a).replace("{b}", fmt(b)).replaceAll("{name}", name),
    input: "number",
    unit: pr.small,
    answer,
    why: `${a} ${pr.big} = ${fmt(a * pr.k)} ${pr.small}, and ${fmt(a * pr.k)} ${add ? "+" : "−"} ${fmt(b)} = ${fmt(answer)}.`,
    hint: `Change ${a} ${pr.big} into ${pr.small} first, so both amounts are in the same unit.`,
    steps: [`1 ${pr.big} = ${fmt(pr.k)} ${pr.small}, so ${a} ${pr.big} = ${fmt(a * pr.k)} ${pr.small}.`, `${fmt(a * pr.k)} ${add ? "+" : "−"} ${fmt(b)} = ${fmt(answer)}.`, `So the answer is ${fmt(answer)} ${pr.small}.`],
    mistakes: tidy([
      { answer: add ? a + b : Math.abs(a - b), key: "mixed-units", label: "Adds or takes away amounts in different units without converting", says: `${a} and ${fmt(b)} are in different units. Change ${a} ${pr.big} into ${pr.small} first.` },
    ], answer),
  };
}

/** A rectilinear shape on a grid: a rectangle with a corner or two cut out. */
function rectilinear({ int, pick }) {
  const w = int(3, 7), h = int(2, 5);
  const cells = [];
  for (let c = 0; c < w; c++) for (let r = 0; r < h; r++) cells.push([c, r]);
  // Cut a block from one or two corners for an L shape.
  const cut = pick([0, 1, 1, 2]);
  const remove = new Set();
  if (cut && w > 2 && h > 1) {
    const cw = int(1, w - 2), ch = int(1, h - 1);
    for (let c = w - cw; c < w; c++) for (let r = 0; r < ch; r++) remove.add(`${c},${r}`);
    if (cut === 2) { const cw2 = int(1, Math.max(1, w - cw - 1)), ch2 = int(1, h - 1); for (let c = 0; c < cw2; c++) for (let r = h - ch2; r < h; r++) remove.add(`${c},${r}`); }
  }
  const kept = cells.filter(([c, r]) => !remove.has(`${c},${r}`));
  const has = new Set(kept.map(([c, r]) => `${c},${r}`));
  let perimeter = 0;
  for (const [c, r] of kept) for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!has.has(`${c + dc},${r + dr}`)) perimeter++;
  return { cells: kept, cols: w, rows: h, area: kept.length, perimeter };
}
function connected(shape) {
  const has = new Set(shape.cells.map(([c, r]) => `${c},${r}`));
  const seen = new Set([`${shape.cells[0][0]},${shape.cells[0][1]}`]);
  const todo = [shape.cells[0]];
  while (todo.length) { const [c, r] = todo.pop(); for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${c + dc},${r + dr}`; if (has.has(k) && !seen.has(k)) { seen.add(k); todo.push([c + dc, r + dr]); } } }
  return seen.size === has.size;
}

function perimeterY4(t) {
  const { int, pick } = t;
  if (pick([true, false])) {
    // A rectangle with two sides labelled, in cm or m.
    const unit = pick(["cm", "m"]);
    const w = int(4, 25), h = int(2, w - 1);
    const square = pick([true, false, false, false]);
    const [a, b] = square ? [w, w] : [w, h];
    const answer = 2 * (a + b);
    return {
      prompt: `What is the perimeter of this ${square ? "square" : "rectangle"}?${square ? " All its sides are the same length." : ""}`,
      input: "number",
      unit,
      answer,
      picture: { kind: "polygon", sides: square ? [a, null, null, null] : [a, b, null, null], unit },
      why: square ? `4 sides of ${a} ${unit}: 4 × ${a} = ${answer} ${unit}.` : `2 lots of ${a} and 2 lots of ${b}: 2 × (${a} + ${b}) = ${answer} ${unit}.`,
      hint: square ? "A square has 4 equal sides." : "A rectangle has 2 long sides and 2 short sides. Opposite sides are equal.",
      steps: square ? [`All 4 sides are ${a} ${unit}.`, `4 × ${a} = ${answer}.`, `The perimeter is ${answer} ${unit}.`] : [`Opposite sides are equal, so the sides are ${a}, ${b}, ${a} and ${b}.`, `${a} + ${b} = ${a + b}, and 2 × ${a + b} = ${answer}.`, `The perimeter is ${answer} ${unit}.`],
      mistakes: tidy([
        { answer: square ? a : a + b, key: "only-labelled-sides", label: "Adds only the labelled sides of a shape", says: `There are 4 sides, not just the labelled ${square ? "one" : "two"}.` },
        { answer: a * b, key: "found-area", label: "Works out the area instead of the perimeter", says: "That's the area, the space inside. Perimeter is the distance round the edge." },
      ], answer),
    };
  }
  let shape; do { shape = rectilinear(t); } while (!connected(shape) || shape.cells.length < 4);
  return {
    prompt: "What is the perimeter of the shape?",
    input: "number",
    unit: "cm",
    answer: shape.perimeter,
    picture: { kind: "grid-shape", cells: shape.cells, cols: shape.cols, rows: shape.rows },
    why: `Counting every square edge round the outside gives ${shape.perimeter} cm.`,
    hint: "Count each 1 cm edge round the outside. Put a finger on a corner and go all the way round.",
    steps: ["Each square side is 1 cm.", "Start at a corner and count every edge on the outside, all the way round.", `There are ${shape.perimeter} edges, so the perimeter is ${shape.perimeter} cm.`],
    mistakes: tidy([
      { answer: shape.area, key: "found-area", label: "Works out the area instead of the perimeter", says: "That's the number of squares inside: the area. Perimeter is the edges round the outside." },
      { answer: 2 * (shape.cols + shape.rows) === shape.perimeter ? -1 : 2 * (shape.cols + shape.rows), key: "whole-rectangle", label: "Works out the perimeter of the whole rectangle, ignoring the cut-out", says: "That's the perimeter of a full rectangle. Follow the edge in and out of the corners." },
    ], shape.perimeter),
  };
}

function areaY4(t) {
  let shape; do { shape = rectilinear(t); } while (!connected(shape) || shape.cells.length < 4 || shape.perimeter === shape.cells.length);
  return {
    prompt: "What is the area of the shape?",
    input: "number",
    unit: "cm²",
    answer: shape.area,
    picture: { kind: "grid-shape", cells: shape.cells, cols: shape.cols, rows: shape.rows },
    why: `The shape covers ${shape.area} squares, and each square is 1 cm²: ${shape.area} cm².`,
    hint: "Area is the space inside. Count the squares. Each one is 1 square centimetre.",
    steps: ["Area is how much space the shape covers.", "Each square is 1 cm by 1 cm: 1 square centimetre, written 1 cm².", `Count the squares: ${shape.area}. So the area is ${shape.area} cm².`],
    mistakes: tidy([
      { answer: shape.perimeter, key: "found-perimeter", label: "Works out the perimeter instead of the area", says: "That's the distance round the edge: the perimeter. Area is the squares inside." },
      { answer: shape.cols * shape.rows, key: "whole-rectangle", label: "Counts the whole rectangle, including the cut-out", says: "Only count the shaded squares." },
    ], shape.area),
  };
}

export const SHOPPING = [["pens", 45, 120], ["cakes", 85, 175], ["bus tickets", 120, 250], ["stickers", 15, 60], ["books", 299, 650], ["bananas", 20, 45]];

function moneyY4({ int, pick }) {
  const name = pick(NAMES);
  const kind = pick(["multiple", "estimate", "change"]);
  const [item, lo, hi] = pick(SHOPPING);
  const price = int(lo, hi);
  if (kind === "multiple") {
    const n = int(2, 6);
    const total = price * n;
    return {
      prompt: `${item[0].toUpperCase() + item.slice(1)} cost ${money(price)} each. How much do ${n} ${item} cost?`,
      input: "number",
      keys: ["."],
      money: true,
      answer: total / 100,
      why: `${n} × ${price}p = ${total}p = ${pounds(total)}.`,
      hint: "Work in pence: multiply, then change to pounds at the end. 100p = £1.",
      steps: [`${money(price)} = ${price}p.`, `${n} × ${price} = ${total}, so ${total}p.`, `${total}p = ${pounds(total)}.`],
      mistakes: tidy([
        { answer: total, key: "pence-as-pounds", label: "Writes pence as pounds", says: `That's ${fmt(total)} pounds! ${total}p is ${pounds(total)}.` },
        { answer: round((price + n) / 100), key: "added-instead", label: "Adds instead of multiplying", says: `${n} of them means ${n} lots of ${money(price)}: multiply.` },
      ], total / 100),
    };
  }
  if (kind === "estimate") {
    const prices = [int(105, 995), int(105, 995)];
    const rounded = prices.map((p) => Math.round(p / 100));
    const answer = rounded[0] + rounded[1];
    if (prices.some((p) => p % 100 === 50)) return moneyY4({ int, pick });
    return {
      prompt: `${name} buys two things costing ${pounds(prices[0])} and ${pounds(prices[1])}. Estimate the total by rounding each price to the nearest pound. How many pounds is that?`,
      input: "number",
      money: true,
      answer,
      why: `${pounds(prices[0])} rounds to £${rounded[0]} and ${pounds(prices[1])} rounds to £${rounded[1]}: £${answer}.`,
      hint: "Round each price to the nearest pound: look at the pence. 50p or more rounds up.",
      steps: [`${pounds(prices[0])} rounds to £${rounded[0]}.`, `${pounds(prices[1])} rounds to £${rounded[1]}.`, `£${rounded[0]} + £${rounded[1]} = £${answer}.`],
      mistakes: tidy([
        { answer: Math.floor(prices[0] / 100) + Math.floor(prices[1] / 100), key: "rounded-down", label: "Always rounds down", says: "Look at the pence: 50p or more rounds up to the next pound." },
      ], answer),
    };
  }
  const n = 2, total = price * n;
  const paid = [200, 500, 1000, 2000].find((x) => x > total);
  const change = paid - total;
  return {
    prompt: `${name} buys ${n} ${item} at ${money(price)} each and pays with a ${pounds(paid).replace(".00", "")} ${paid >= 500 ? "note" : "coin"}. How much change does ${name} get?`,
    input: "number",
    keys: ["."],
    money: true,
    answer: change / 100,
    why: `${n} × ${money(price)} = ${pounds(total)}, and ${pounds(paid)} − ${pounds(total)} = ${pounds(change)}.`,
    hint: "Find the total cost first. Then take it away from what was paid.",
    steps: [`Total cost: ${n} × ${price}p = ${total}p = ${pounds(total)}.`, `Change: ${pounds(paid)} − ${pounds(total)} = ${pounds(change)}.`],
    mistakes: tidy([
      { answer: (paid - price) / 100, key: "one-step-only", label: "Stops after the first step of a word problem", says: `${name} buys ${n}, so find the cost of ${n} first.` },
    ], change / 100),
  };
}

function estimateCompare({ int, pick, shuffle }) {
  if (pick([true, false])) {
    const things = [
      ["the length of a pencil", "15 cm", ["15 mm", "15 m", "150 cm"]], ["the height of a door", "2 m", ["2 cm", "20 m", "2 km"]],
      ["the mass of an apple", "150 g", ["150 kg", "15 g", "1.5 kg"]], ["the mass of a bag of sugar", "1 kg", ["1 g", "10 kg", "100 g"]],
      ["the capacity of a mug", "300 ml", ["300 l", "3 ml", "30 l"]], ["the capacity of a bath", "150 l", ["150 ml", "15 ml", "1.5 l"]],
      ["the distance from London to Brighton", "75 km", ["75 m", "750 km", "75 cm"]], ["the width of a fingernail", "1 cm", ["1 m", "10 cm", "1 km"]],
      ["the length of a football pitch", "100 m", ["100 cm", "100 km", "10 m"]], ["the mass of a car", "1,200 kg", ["1,200 g", "12 kg", "120 g"]],
    ];
    const [what, right, wrongs] = pick(things);
    return {
      prompt: `Which is the best estimate for ${what}?`,
      input: "choice",
      answer: right,
      options: shuffle([right, ...wrongs]).map((v) => ({ value: v, label: v })),
      why: `${right} is about right for ${what}.`,
      hint: "Think of things you know: a ruler is 30 cm, a big step is about 1 m, a bag of sugar is 1 kg, a big bottle of water is about 1 litre.",
      steps: ["Picture it and compare with something you know.", "A ruler is 30 cm. A door is about 2 m tall. A bag of sugar is 1 kg. A big bottle of water is about 1 litre.", `So the best estimate is ${right}.`],
      mistakes: wrongs.map((w) => ({ answer: w, key: "estimate-units", label: "Chooses a measurement with the wrong unit when estimating", says: `${w} would be far too ${toBase(w) < toBase(right) ? "small" : "big"} for ${what}. Check the number and the unit.` })),
    };
  }
  // Compare measures with a decimal: 1.2 km or 1,150 m?
  const pair = pick([["km", "m", 1000], ["m", "cm", 100], ["kg", "g", 1000], ["l", "ml", 1000]]);
  const [big, small, k] = pair;
  const a = round(int(11, 49) / 10);
  let b; do { b = a * k + pick([-1, 1]) * int(1, 9) * (k / 10) + pick([0, 5 * (k / 100)]); } while (b <= 0 || Math.abs(b - a * k) < 1e-9);
  b = round(b);
  const la = `${fmt(a)} ${big}`, lb = `${fmt(b)} ${small}`;
  const right = a * k > b ? la : lb;
  const word = { km: "further", m: "longer", kg: "heavier", l: "more" }[big];
  return {
    prompt: big === "l" ? `Which holds more: ${la} or ${lb}?` : `Which is ${word}: ${la} or ${lb}?`,
    input: "choice",
    answer: right,
    options: [...shuffle([la, lb]), SAME].map((v) => ({ value: v, label: v })),
    why: `${la} = ${fmt(round(a * k))} ${small}, which is ${a * k > b ? "more" : "less"} than ${lb}.`,
    hint: `Change ${la} into ${small}: 1 ${big} = ${fmt(k)} ${small}.`,
    steps: [`1 ${big} = ${fmt(k)} ${small}, so ${la} = ${fmt(a)} × ${fmt(k)} = ${fmt(round(a * k))} ${small}.`, `Compare ${fmt(round(a * k))} ${small} with ${lb}.`, `${right} is ${big === "l" ? "more" : word}.`],
    mistakes: [{ answer: right === la ? lb : la, key: "compared-numbers-not-units", label: "Compares the numbers without changing to the same unit", says: `Change ${la} into ${small} first: it's ${fmt(round(a * k))} ${small}.` }, notSame(`${la} is ${fmt(round(a * k))} ${small}, which isn't the same as ${lb}.`)],
  };
}

function analogueDigital({ int, pick }) {
  const kind = pick(["clock-24", "24-to-12", "12-to-24"]);
  const h = int(1, 11), m = int(0, 59);
  if (kind === "clock-24") {
    const pm = pick([true, false]);
    const when = pm ? pick(["in the afternoon", "in the evening"]) : "in the morning";
    const answer = time(pm ? h + 12 : h, m);
    return {
      prompt: `This clock shows a time ${when}. Write it as a 24-hour time.`,
      input: "time",
      clock: "24",
      answer,
      picture: { kind: "clock", h, m },
      why: `The clock shows ${fmtTime(time(h, m))} ${pm ? "pm" : "am"}, which is ${fmtTime(answer, "24")} on a 24-hour clock.`,
      hint: pm ? "Read the clock first. It's after midday, so add 12 to the hour." : "Read the clock first. Morning hours stay the same, with 2 digits.",
      steps: [`The clock shows ${fmtTime(time(h, m))}: ${sayTime(time(h, m))}.`, pm ? `It's ${when}, so add 12 to the hour: ${h} + 12 = ${h + 12}.` : `It's ${when}, so the hour stays ${h}: ${String(h).padStart(2, "0")}.`, `So it's ${fmtTime(answer, "24")}.`],
      mistakes: tidyTimes([
        ...(pm ? [{ answer: time(h + 10, m), key: "added-ten", label: "Adds 10 instead of 12 for pm on a 24-hour clock", says: "Add 12 for afternoon and evening times, not 10." }] : []),
        ...(m > 30 ? [{ answer: time((pm ? h + 12 : h) + 1, m), key: "hour-rounded-up", label: "Reads the next hour when the hour hand is close to it", says: `The short hand hasn't reached ${h + 1} yet.` }] : []),
      ], answer, "24"),
    };
  }
  if (kind === "24-to-12") {
    const h24 = h + 12;
    return {
      prompt: `Write ${fmtTime(time(h24, m), "24")} as a 12-hour time.`,
      input: "time",
      clock: "12",
      answer: time(h, m),
      why: `${h24} − 12 = ${h}, so ${fmtTime(time(h24, m), "24")} is ${fmtTime(time(h, m))} pm.`,
      hint: "For hours after 12, take away 12.",
      steps: [`The hour is ${h24}, which is after midday.`, `${h24} − 12 = ${h}.`, `So ${fmtTime(time(h24, m), "24")} is ${fmtTime(time(h, m))} pm.`],
      mistakes: tidyTimes([{ answer: time(h24 - 10, m), key: "took-ten", label: "Takes away 10 instead of 12 to make a 12-hour time", says: "Take away 12, not 10." }], time(h, m), "12"),
    };
  }
  const pm = pick([true, false]);
  const answer = time(pm ? h + 12 : h, m);
  return {
    prompt: `Write ${fmtTime(time(h, m))} ${pm ? "pm" : "am"} as a 24-hour time.`,
    input: "time",
    clock: "24",
    answer,
    why: pm ? `pm, so add 12: ${h} + 12 = ${h + 12}. It's ${fmtTime(answer, "24")}.` : `am, so the hour stays the same: ${fmtTime(answer, "24")}.`,
    hint: pm ? "pm means after midday: add 12 to the hour." : "am means the morning: the hour stays the same.",
    steps: [pm ? `It's pm, so add 12 to the hour: ${h} + 12 = ${h + 12}.` : `It's am, so the hour stays ${h}.`, `24-hour times use 2 digits for the hour.`, `So it's ${fmtTime(answer, "24")}.`],
    mistakes: tidyTimes(pm ? [{ answer: time(h + 10, m), key: "added-ten", label: "Adds 10 instead of 12 for pm on a 24-hour clock", says: "Add 12 for pm times, not 10." }] : [], answer, "24"),
  };
}

function timeConversions({ int, pick }) {
  const kind = pick(["hm", "ms", "years", "weeks", "mixed-hm", "mixed-ms"]);
  const n = int(2, 12);
  const table = {
    hm: ["hours", "minutes", 60], ms: ["minutes", "seconds", 60], years: ["years", "months", 12], weeks: ["weeks", "days", 7],
  };
  if (kind === "mixed-hm" || kind === "mixed-ms") {
    const [big, small] = kind === "mixed-hm" ? ["hours", "minutes"] : ["minutes", "seconds"];
    const a = int(1, 4), b = int(1, 11) * 5;
    const answer = a * 60 + b;
    return {
      prompt: `How many ${small} are there in ${plural(a, big.replace(/s$/, ""))} and ${b} ${small}?`,
      input: "number",
      answer,
      why: `${plural(a, big.replace(/s$/, ""))} is ${a * 60} ${small}, plus ${b}: ${answer}.`,
      hint: `Change the ${big} into ${small} first. 1 ${big.replace(/s$/, "")} = 60 ${small}.`,
      steps: [`1 ${big.replace(/s$/, "")} = 60 ${small}, so ${plural(a, big.replace(/s$/, ""))} = ${a} × 60 = ${a * 60} ${small}.`, `Add the ${b} ${small}: ${a * 60} + ${b} = ${answer}.`],
      mistakes: tidy([
        { answer: a * 100 + b, key: "time-as-hundreds", label: "Treats time as if there were 100 seconds in a minute or 100 minutes in an hour", says: `There are 60 ${small} in a${big === "hours" ? "n" : ""} ${big.replace(/s$/, "")}, not 100.` },
        { answer: a + b, key: "mixed-units", label: "Adds or takes away amounts in different units without converting", says: `Change the ${big} into ${small} before adding.` },
      ], answer),
    };
  }
  const [big, small, k] = table[kind];
  const down = pick([true, false]);
  if (down) {
    return {
      prompt: `How many ${small} are there in ${n} ${big}?`,
      input: "number",
      answer: n * k,
      why: `There are ${k} ${small} in 1 ${big.replace(/s$/, "")}, so ${n} × ${k} = ${n * k}.`,
      hint: `How many ${small} are in 1 ${big.replace(/s$/, "")}?`,
      steps: [`1 ${big.replace(/s$/, "")} = ${k} ${small}.`, `${n} × ${k} = ${n * k} ${small}.`],
      mistakes: tidy([
        { answer: n * (k === 60 ? 100 : k === 12 ? 10 : 5), key: k === 60 ? "time-as-hundreds" : "wrong-conversion", label: k === 60 ? "Treats time as if there were 100 seconds in a minute or 100 minutes in an hour" : "Uses the wrong number to convert between units",
          says: `There are ${k} ${small} in a${big === "hours" ? "n" : ""} ${big.replace(/s$/, "")}.` },
      ], n * k),
    };
  }
  const total = n * k;
  return {
    prompt: `How many ${big} are there in ${fmt(total)} ${small}?`,
    input: "number",
    answer: n,
    why: `${k} ${small} make 1 ${big.replace(/s$/, "")}, so ${fmt(total)} ÷ ${k} = ${n}.`,
    hint: `How many ${small} make 1 ${big.replace(/s$/, "")}? Divide by that.`,
    steps: [`1 ${big.replace(/s$/, "")} = ${k} ${small}.`, `${fmt(total)} ÷ ${k} = ${n}, so it's ${n} ${big}.`],
    mistakes: tidy([
      { answer: k === 60 ? total / 100 : -1, key: "time-as-hundreds", label: "Treats time as if there were 100 seconds in a minute or 100 minutes in an hour", says: `There are ${k} ${small} in a${big === "hours" ? "n" : ""} ${big.replace(/s$/, "")}, not 100.` },
      { answer: total * k, key: "wrong-direction", label: "Multiplies instead of dividing when converting to a bigger unit", says: `${big[0].toUpperCase() + big.slice(1)} are bigger than ${small}, so the number gets smaller: divide.` },
    ].filter((m) => Number.isInteger(m.answer)), n),
  };
}

/* ---------- The skills ---------- */

const Y3 = { year: 3, strand: "measurement" };
const Y4 = { year: 4, strand: "measurement" };

export const MEASUREMENT = [
  { ...Y3, id: "y3-me-measure", title: "Measure with rulers, jugs and scales",
    statement: "Measure, compare, add and subtract: lengths (m/cm/mm); mass (kg/g); volume/capacity (l/ml).",
    make: measureY3 },
  { ...Y3, id: "y3-me-add-subtract", title: "Compare, add and take away measures",
    statement: "Measure, compare, add and subtract: lengths (m/cm/mm); mass (kg/g); volume/capacity (l/ml).",
    make: addSubtractY3 },
  { ...Y3, id: "y3-me-perimeter", title: "Perimeter of simple shapes",
    statement: "Measure the perimeter of simple 2-D shapes.",
    make: perimeterY3 },
  { ...Y3, id: "y3-me-money", title: "Add money and give change",
    statement: "Add and subtract amounts of money to give change, using both £ and p in practical contexts.",
    make: moneyY3 },
  { ...Y3, id: "y3-me-clock", title: "Tell the time, including Roman numerals and 24-hour clocks",
    statement: "Tell and write the time from an analogue clock, including using Roman numerals from I to XII, and 12-hour and 24-hour clocks.",
    make: clockY3 },
  { ...Y3, id: "y3-me-nearest-minute", title: "Time to the nearest minute, am and pm",
    statement: "Estimate and read time with increasing accuracy to the nearest minute; record and compare time in terms of seconds, minutes and hours; use vocabulary such as o'clock, a.m./p.m., morning, afternoon, noon and midnight.",
    make: nearestMinute },
  { ...Y3, id: "y3-me-units-of-time", title: "Seconds, minutes, days in a month and a year",
    statement: "Know the number of seconds in a minute and the number of days in each month, year and leap year.",
    make: unitsOfTime },
  { ...Y3, id: "y3-me-durations", title: "How long does it take?",
    statement: "Compare durations of events.",
    make: durations },

  { ...Y4, id: "y4-me-convert", title: "Convert between units",
    statement: "Convert between different units of measure.",
    make: convertY4 },
  { ...Y4, id: "y4-me-convert-problems", title: "Problems with mixed units",
    statement: "Convert between different units of measure.",
    make: convertProblems },
  { ...Y4, id: "y4-me-perimeter", title: "Perimeter of rectangles and rectilinear shapes",
    statement: "Measure and calculate the perimeter of a rectilinear figure (including squares) in centimetres and metres.",
    make: perimeterY4 },
  { ...Y4, id: "y4-me-area", title: "Area by counting squares",
    statement: "Find the area of rectilinear shapes by counting squares.",
    make: areaY4 },
  { ...Y4, id: "y4-me-money", title: "Money in pounds and pence",
    statement: "Estimate, compare and calculate different measures, including money in pounds and pence.",
    make: moneyY4 },
  { ...Y4, id: "y4-me-estimate-compare", title: "Estimate and compare measures",
    statement: "Estimate, compare and calculate different measures, including money in pounds and pence.",
    make: estimateCompare },
  { ...Y4, id: "y4-me-analogue-digital", title: "Analogue, digital, 12-hour and 24-hour times",
    statement: "Read, write and convert time between analogue and digital 12- and 24-hour clocks.",
    make: analogueDigital },
  { ...Y4, id: "y4-me-time-conversions", title: "Hours, minutes, seconds, weeks and years",
    statement: "Solve problems involving converting from hours to minutes; minutes to seconds; years to months; weeks to days.",
    make: timeConversions },
];
