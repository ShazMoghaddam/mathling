/* Measurement, Years 5 and 6: converting metric units with decimals, imperial equivalents, perimeter and area of
   composite shapes, irregular areas, volume and capacity, timetables, measure problems with all four operations,
   scaling, miles and kilometres, area of triangles and parallelograms, and volume of cuboids.

   Every skill quotes its statement from the DfE mathematics programmes of study word for word (without the bracketed
   examples). The DfE's ready-to-progress criteria don't cover measurement, so these skills have none.

   Imperial equivalents are approximate, so every question gives the rule to use (1 inch ≈ 2.5 cm), and the answer is
   exact for that rule. */

import { fmt, fmtMoney, time, fmtTime } from "../engine.js";
import { NAMES } from "./add-subtract.js";
import { round, tidy } from "./fractions.js";

const SAME = "They're the same";
const cap = (s) => s[0].toUpperCase() + s.slice(1);

/* ---------- Year 5 ---------- */

const METRIC = [
  { big: "km", small: "m", k: 1000 }, { big: "m", small: "cm", k: 100 }, { big: "cm", small: "mm", k: 10 },
  { big: "kg", small: "g", k: 1000 }, { big: "l", small: "ml", k: 1000 },
];

/** Metric conversions with decimals. Year 6 goes to 3 decimal places. */
function convertMetric({ int, pick }, { year }) {
  const c = pick(METRIC);
  const up = pick([true, false]);
  const places = year === 6 && c.k === 1000 ? pick([1, 2, 3]) : pick([1, 2].filter((p) => 10 ** p <= c.k));
  let n; do { n = round(int(1, 9) + int(1, 10 ** places - 1) / 10 ** places); } while (Math.round(n * 10 ** places) % 10 === 0 && places > 1);
  if (up) {
    const answer = round(n * c.k);
    return {
      prompt: `${fmt(n)} ${c.big} = how many ${c.small}?`,
      input: "number",
      keys: Number.isInteger(answer) ? undefined : ["."],
      unit: c.small,
      answer,
      why: `1 ${c.big} = ${fmt(c.k)} ${c.small}, so ${fmt(n)} × ${fmt(c.k)} = ${fmt(answer)}.`,
      hint: `Bigger unit to smaller unit: multiply by ${fmt(c.k)}. The digits move ${Math.log10(c.k)} place${c.k > 10 ? "s" : ""} to the left.`,
      steps: [`1 ${c.big} = ${fmt(c.k)} ${c.small}.`, `Multiply by ${fmt(c.k)}: the digits move ${Math.log10(c.k)} place${c.k > 10 ? "s" : ""} to the left.`, `${fmt(n)} × ${fmt(c.k)} = ${fmt(answer)}, so ${fmt(n)} ${c.big} = ${fmt(answer)} ${c.small}.`],
      mistakes: tidy([
        { answer: round(n * (c.k === 1000 ? 100 : c.k === 100 ? 1000 : 100)), key: "wrong-conversion", label: "Uses the wrong number to convert between units", says: `1 ${c.big} = ${fmt(c.k)} ${c.small}.` },
        { answer: round(n / c.k), key: "wrong-direction", label: "Divides instead of multiplying when converting to a smaller unit", says: `${c.small} are smaller, so there are more of them: multiply.` },
        { answer: Number(String(n).replace(".", "")), key: "ignored-decimal", label: "Ignores the decimal point when converting", says: `Multiply the whole number, decimal point and all: ${fmt(n)} × ${fmt(c.k)}.` },
      ], answer),
    };
  }
  const value = round(n * c.k);
  return {
    prompt: `${fmt(value)} ${c.small} = how many ${c.big}?`,
    input: "number",
    keys: ["."],
    unit: c.big,
    answer: n,
    why: `${fmt(c.k)} ${c.small} = 1 ${c.big}, so ${fmt(value)} ÷ ${fmt(c.k)} = ${fmt(n)}.`,
    hint: `Smaller unit to bigger unit: divide by ${fmt(c.k)}. The digits move ${Math.log10(c.k)} place${c.k > 10 ? "s" : ""} to the right.`,
    steps: [`1 ${c.big} = ${fmt(c.k)} ${c.small}.`, `Divide by ${fmt(c.k)}: the digits move ${Math.log10(c.k)} place${c.k > 10 ? "s" : ""} to the right.`, `${fmt(value)} ÷ ${fmt(c.k)} = ${fmt(n)}, so ${fmt(value)} ${c.small} = ${fmt(n)} ${c.big}.`],
    mistakes: tidy([
      { answer: round(value / (c.k === 1000 ? 100 : c.k === 100 ? 1000 : 100)), key: "wrong-conversion", label: "Uses the wrong number to convert between units", says: `1 ${c.big} = ${fmt(c.k)} ${c.small}.` },
      { answer: round(value * c.k), key: "wrong-direction", label: "Multiplies instead of dividing when converting to a bigger unit", says: `${c.big} are bigger, so there are fewer of them: divide.` },
    ], n),
  };
}

export const IMPERIAL = [
  { id: "inches", rule: "1 inch ≈ 2.5 cm", big: "inches", small: "cm", k: 2.5, one: "inch" },
  { id: "pounds", rule: "1 kg ≈ 2.2 pounds", big: "kg", small: "pounds", k: 2.2, one: "kg" },
  { id: "pints", rule: "1 pint ≈ 570 ml", big: "pints", small: "ml", k: 570, one: "pint" },
];

function imperial({ int, pick }) {
  const c = pick(IMPERIAL);
  const n = int(2, 12);
  const forward = pick([true, false]);
  const answer = forward ? round(n * c.k) : n;
  const given = round(n * c.k);
  return {
    prompt: forward ? `Use ${c.rule}. About how many ${c.small} is ${n} ${c.big}?` : `Use ${c.rule}. About how many ${c.big} is ${fmt(given)} ${c.small}?`,
    input: "number",
    keys: Number.isInteger(answer) ? undefined : ["."],
    answer,
    why: forward ? `${n} × ${fmt(c.k)} = ${fmt(answer)}, so ${n} ${c.big} is about ${fmt(answer)} ${c.small}.` : `${fmt(given)} ÷ ${fmt(c.k)} = ${n}, so ${fmt(given)} ${c.small} is about ${n} ${c.big}.`,
    hint: forward ? `Each ${c.one} is about ${fmt(c.k)} ${c.small}. How much are ${n} of them?` : `How many lots of ${fmt(c.k)} ${c.small} make ${fmt(given)}?`,
    steps: forward
      ? [`${c.rule}.`, `So ${n} ${c.big} ≈ ${n} × ${fmt(c.k)}.`, `${n} × ${fmt(c.k)} = ${fmt(answer)}, so about ${fmt(answer)} ${c.small}.`]
      : [`${c.rule}.`, `Find how many lots of ${fmt(c.k)} make ${fmt(given)}: ${fmt(given)} ÷ ${fmt(c.k)}.`, `${fmt(given)} ÷ ${fmt(c.k)} = ${n}, so about ${n} ${c.big}.`],
    mistakes: tidy(forward
      ? [{ answer: Number.isInteger(round(n / c.k) * 100) ? round(n / c.k) : -1, key: "wrong-direction", label: "Divides instead of multiplying when converting", says: `Each ${c.one} is ${fmt(c.k)} ${c.small}, so multiply.` },
        { answer: round(n + c.k), key: "added-instead", label: "Adds instead of multiplying", says: `${n} lots of ${fmt(c.k)} means multiply.` }]
      : [{ answer: round(given * c.k), key: "wrong-direction", label: "Multiplies instead of dividing when converting", says: `Find how many lots of ${fmt(c.k)} fit into ${fmt(given)}: divide.` }], answer),
  };
}

/** An L shape: W wide, H tall, with a w by (H − h) leg. Some sides are missing and must be worked out. */
function compositePerimeter({ int, pick }) {
  const unit = pick(["cm", "m"]);
  const W = int(6, 20), H = int(5, 16), w = int(2, W - 2), h = int(2, H - 2);
  const sides = [W, h, W - w, H - h, w, H];
  // Hide two sides that can be worked out: one across and one up and down.
  const hideAcross = pick([2, 4]), hideDown = pick([1, 3]);
  const labels = sides.map((v, i) => (i === hideAcross || i === hideDown ? null : v));
  const answer = sides.reduce((a, b) => a + b, 0);
  const across = { 2: `${W} − ${w} = ${W - w}`, 4: `${W} − ${W - w} = ${w}` }[hideAcross];
  const down = { 1: `${H} − ${H - h} = ${h}`, 3: `${H} − ${h} = ${H - h}` }[hideDown];
  return {
    prompt: "What is the perimeter of this shape?",
    input: "number",
    unit,
    answer,
    picture: { kind: "l-shape", W, H, w, h, labels, unit },
    why: `The missing sides are ${across.split(" = ")[1]} and ${down.split(" = ")[1]} ${unit}, so the perimeter is ${sides.join(" + ")} = ${answer} ${unit}.`,
    hint: "Work out the missing sides first. The short sides across add up to the long side across, and the same going down.",
    steps: [`Missing side across: ${across} ${unit}.`, `Missing side down: ${down} ${unit}.`, `Add all 6 sides: ${sides.join(" + ")} = ${answer} ${unit}.`],
    mistakes: tidy([
      { answer: labels.filter((v) => v !== null).reduce((a, b) => a + b, 0), key: "only-labelled-sides", label: "Adds only the labelled sides of a shape", says: "There are 6 sides. Work out the 2 missing ones and add them too." },
      { answer: W * H - (W - w) * (H - h), key: "found-area", label: "Works out the area instead of the perimeter", says: "That's the area, the space inside. Perimeter is the distance round the edge." },
    ], answer),
  };
}

function areaRectangles({ int, pick, shuffle }) {
  const unit = pick(["cm", "m"]);
  if (pick([true, false, false])) {
    // Compare two rectangles.
    let a, b;
    do { a = [int(2, 12), int(2, 12)]; b = [int(2, 12), int(2, 12)]; } while (a[0] * a[1] === b[0] * b[1]);
    const la = `${a[0]} ${unit} by ${a[1]} ${unit}`, lb = `${b[0]} ${unit} by ${b[1]} ${unit}`;
    const right = a[0] * a[1] > b[0] * b[1] ? la : lb;
    const wrongByPerimeter = (a[0] + a[1] > b[0] + b[1]) !== (right === la);
    return {
      prompt: `Which rectangle has the bigger area: ${la} or ${lb}?`,
      input: "choice",
      answer: right,
      options: [...shuffle([la, lb]), SAME].map((v) => ({ value: v, label: v })),
      why: `${la} is ${a[0] * a[1]} ${unit}², and ${lb} is ${b[0] * b[1]} ${unit}².`,
      hint: "Area of a rectangle = length × width. Work out both.",
      steps: [`${a[0]} × ${a[1]} = ${a[0] * a[1]} ${unit}².`, `${b[0]} × ${b[1]} = ${b[0] * b[1]} ${unit}².`, `So ${right} has the bigger area.`],
      mistakes: [{ answer: right === la ? lb : la, key: wrongByPerimeter ? "compared-perimeter" : "compare-areas", label: wrongByPerimeter ? "Compares the perimeters instead of the areas" : "Mixes up which area is bigger",
        says: wrongByPerimeter ? "Adding the sides compares the perimeters. For area, multiply length by width." : `Multiply each: ${a[0] * a[1]} and ${b[0] * b[1]} ${unit}².` },
        { answer: SAME, key: "compare-areas", label: "Mixes up which area is bigger", says: `${a[0] * a[1]} ${unit}² and ${b[0] * b[1]} ${unit}² aren't the same.` }],
    };
  }
  const square = pick([true, false, false, false]);
  const l = int(3, 25), w = square ? l : int(2, l - 1);
  const answer = l * w;
  return {
    prompt: `What is the area of this ${square ? "square" : "rectangle"}?${square ? " All its sides are the same length." : ""}`,
    input: "number",
    unit: `${unit}²`,
    answer,
    picture: { kind: "polygon", sides: square ? [l, null, null, null] : [l, w, null, null], unit },
    why: `Area = length × width = ${l} × ${w} = ${answer} ${unit}².`,
    hint: "Area of a rectangle = length × width. The answer is in square units.",
    steps: [`Area of a rectangle = length × width.`, `${l} × ${w} = ${answer}.`, `The area is ${answer} ${unit}².`],
    mistakes: tidy([
      { answer: 2 * (l + w), key: "found-perimeter", label: "Works out the perimeter instead of the area", says: "That's the perimeter, the distance round the edge. Area is length × width." },
      { answer: l + w, key: "added-sides", label: "Adds the length and width instead of multiplying for area", says: "For area, multiply the length by the width." },
    ], answer),
  };
}

/** An irregular shape on squared paper: whole squares and half squares. */
function irregularArea({ int, pick, shuffle }) {
  const cols = int(5, 7), rows = int(4, 5);
  const cells = [];
  for (let c = 1; c < cols - 1; c++) for (let r = 1; r < rows - 1; r++) cells.push([c, r]);
  // Half squares round the edge, on the outside of the block.
  const edges = shuffle([
    ...Array.from({ length: cols - 2 }, (_, i) => [i + 1, 0, pick(["bl", "br"])]),
    ...Array.from({ length: cols - 2 }, (_, i) => [i + 1, rows - 1, pick(["tl", "tr"])]),
    ...Array.from({ length: rows - 2 }, (_, i) => [0, i + 1, pick(["tr", "br"])]),
    ...Array.from({ length: rows - 2 }, (_, i) => [cols - 1, i + 1, pick(["tl", "bl"])]),
  ]);
  const halves = edges.slice(0, int(3, Math.min(8, edges.length)));
  const whole = cells.length, n = halves.length;
  const answer = round(whole + n / 2);
  return {
    prompt: "Estimate the area of the shape. Count whole squares, and count two half squares as one.",
    input: "number",
    keys: Number.isInteger(answer) ? undefined : ["."],
    unit: "cm²",
    answer,
    picture: { kind: "grid-shape", cells, halves, cols, rows },
    why: `${whole} whole squares and ${n} halves: ${whole} + ${n} ÷ 2 = ${fmt(answer)} cm².`,
    hint: "Count the whole squares first. Then count the halves and divide by 2.",
    steps: [`Whole squares: ${whole}.`, `Half squares: ${n}. Two halves make one whole, so that's ${n} ÷ 2 = ${fmt(n / 2)}.`, `${whole} + ${fmt(n / 2)} = ${fmt(answer)}, so the area is about ${fmt(answer)} cm².`],
    mistakes: tidy([
      { answer: whole + n, key: "halves-as-wholes", label: "Counts half squares as whole squares", says: "The cut squares are halves. Two of them make one whole square." },
      { answer: whole, key: "ignored-halves", label: "Leaves out the part squares", says: `Don't forget the ${n} half squares round the edge.` },
    ], answer),
  };
}

function volumeY5({ int, pick, shuffle }) {
  if (pick([true, true, false])) {
    const l = int(2, 5), w = int(1, 3), h = int(1, 4);
    const answer = l * w * h;
    return {
      prompt: "This cuboid is made of 1 cm cubes. What is its volume?",
      input: "number",
      unit: "cm³",
      answer,
      picture: { kind: "cubes", l, w, h },
      why: `Each layer has ${l} × ${w} = ${l * w} cubes, and there ${h === 1 ? "is 1 layer" : `are ${h} layers`}: ${l * w} × ${h} = ${answer} cm³.`,
      hint: "Count the cubes in one layer, then count the layers. Some cubes are hidden at the back.",
      steps: [`One layer is ${l} long and ${w} deep: ${l} × ${w} = ${l * w} cubes.`, `There ${h === 1 ? "is 1 layer" : `are ${h} layers`}.`, `${l * w} × ${h} = ${answer}, so the volume is ${answer} cm³.`],
      mistakes: tidy([
        { answer: l * h, key: "front-only", label: "Counts only the cubes on the front face", says: `There are ${w} cubes going back, hidden behind the front.` },
        { answer: l * w * h - (w > 1 && h > 1 ? (l - 1) * (w - 1) * (h - 1) : 0), key: "visible-only", label: "Counts only the cubes that can be seen", says: "Some cubes are hidden in the middle and at the back. Count layer by layer." },
        { answer: l + w + h, key: "added-dimensions", label: "Adds the length, width and height instead of multiplying", says: "Volume is length × width × height, not added." },
      ], answer),
    };
  }
  const things = [
    ["a teaspoon", "5 ml", ["5 l", "50 ml", "500 ml"]], ["a can of drink", "330 ml", ["33 ml", "3.3 l", "33 l"]],
    ["a bucket", "10 l", ["10 ml", "100 l", "1 l"]], ["a kitchen sink", "20 l", ["20 ml", "200 l", "2 l"]],
    ["a bath", "150 l", ["15 l", "1,500 l", "150 ml"]], ["a mug", "300 ml", ["30 ml", "3 l", "30 l"]],
  ];
  const [what, right, wrongs] = pick(things);
  const base = (t) => { const [n, u] = t.split(" "); return Number(n.replace(/,/g, "")) * (u === "l" ? 1000 : 1); };
  return {
    prompt: `Which is the best estimate for the capacity of ${what}?`,
    input: "choice",
    answer: right,
    options: shuffle([right, ...wrongs]).map((v) => ({ value: v, label: v })),
    why: `${cap(what)} holds about ${right}.`,
    hint: "Think of things you know: a teaspoon is 5 ml, a can is 330 ml, a big bottle of water is 1 or 2 litres.",
    steps: ["Compare with something you know: a teaspoon is 5 ml, a can of drink is 330 ml, a big bottle is about 2 l.", `So ${what} holds about ${right}.`],
    mistakes: wrongs.map((w) => ({ answer: w, key: "estimate-units", label: "Chooses a measurement with the wrong unit when estimating", says: `${w} would be far too ${base(w) < base(right) ? "little" : "much"} for ${what}.` })),
  };
}

export const STOPS = ["Mill Lane", "Park Road", "High Street", "Station"];

function timeProblemsY5({ int, pick }) {
  if (pick([true, true, false])) {
    // A timetable: 3 buses, 4 stops.
    const gaps = [int(4, 15), int(5, 18), int(6, 20)];
    const first = int(7, 10) * 60 + int(0, 11) * 5;
    const every = pick([20, 25, 30, 35, 40]);
    const times = [0, 1, 2].map((b) => { const t = [first + b * every]; for (const g of gaps) t.push(t[t.length - 1] + g); return t; });
    const name = pick(NAMES);
    const bus = int(0, 2);
    const from = int(0, 2), to = int(from + 1, 3);
    if (pick([true, false])) {
      const answer = times[bus][to] - times[bus][from];
      const t = (m) => fmtTime(time(Math.floor(m / 60), m % 60), "24");
      return {
        prompt: `How many minutes does the ${t(times[bus][0])} bus take to get from ${STOPS[from]} to ${STOPS[to]}?`,
        input: "number",
        unit: "min",
        answer,
        picture: { kind: "timetable", stops: STOPS, times },
        why: `It leaves ${STOPS[from]} at ${t(times[bus][from])} and reaches ${STOPS[to]} at ${t(times[bus][to])}: ${answer} minutes.`,
        hint: `Find the bus's column. Read the times at ${STOPS[from]} and ${STOPS[to]}, then count on.`,
        steps: [`The ${t(times[bus][0])} bus is Bus ${bus + 1}.`, `It's at ${STOPS[from]} at ${t(times[bus][from])} and ${STOPS[to]} at ${t(times[bus][to])}.`, `From ${t(times[bus][from])} to ${t(times[bus][to])} is ${answer} minutes.`],
        mistakes: tidy([
          ...(Math.floor(times[bus][to] / 60) > Math.floor(times[bus][from] / 60) ? [{ answer: (Math.floor(times[bus][to] / 60) * 100 + times[bus][to] % 60) - (Math.floor(times[bus][from] / 60) * 100 + times[bus][from] % 60), key: "time-as-hundreds", label: "Treats time as if there were 100 seconds in a minute or 100 minutes in an hour", says: "An hour is 60 minutes, not 100. Count on to the next o'clock first." }] : []),
          { answer: times[bus][to] - times[bus][0] === answer ? -1 : times[bus][to] - times[bus][0], key: "wrong-start", label: "Reads the wrong stop in a timetable", says: `Start from ${STOPS[from]}, not from the first stop.` },
        ], answer),
      };
    }
    // Latest bus to arrive by a time.
    const target = times[bus][3] + int(1, every - 1);
    const t = (m) => fmtTime(time(Math.floor(m / 60), m % 60), "24");
    const answer = time(Math.floor(times[bus][0] / 60), times[bus][0] % 60);
    return {
      prompt: `${name} needs to be at the Station by ${t(target)}. What is the latest bus ${name} can catch from Mill Lane?`,
      input: "time",
      clock: "24",
      answer,
      picture: { kind: "timetable", stops: STOPS, times },
      why: `Bus ${bus + 1} reaches the Station at ${t(times[bus][3])}, in time. ${bus < 2 ? `Bus ${bus + 2} gets there at ${t(times[bus + 1][3])}, too late.` : "It's the last bus."} So catch the ${t(times[bus][0])}.`,
      hint: "Look along the Station row for the last time before the deadline. Then go up that column to Mill Lane.",
      steps: [`Station arrival times: ${times.map((c) => t(c[3])).join(", ")}.`, `The latest one before ${t(target)} is ${t(times[bus][3])}, Bus ${bus + 1}.`, `Bus ${bus + 1} leaves Mill Lane at ${t(times[bus][0])}.`],
      mistakes: bus < 2 ? [{ answer: time(Math.floor(times[bus + 1][0] / 60), times[bus + 1][0] % 60), key: "too-late", label: "Picks a bus that arrives too late", says: `That bus reaches the Station at ${t(times[bus + 1][3])}, after ${t(target)}.` }]
        : [],
    };
  }
  const kind = pick(["seconds", "minutes"]);
  if (kind === "seconds") {
    const a = int(2, 5), b = int(5, 55), c = int(100, 300);
    const first = a * 60 + b;
    if (first === c) return timeProblemsY5({ int, pick });
    const answer = Math.abs(first - c);
    const name = pick(NAMES);
    return {
      prompt: `${name} runs a race in ${a} minutes ${b} seconds. A friend takes ${c} seconds. How many seconds apart are their times?`,
      input: "number",
      answer,
      why: `${a} minutes ${b} seconds is ${a * 60} + ${b} = ${first} seconds, and the difference from ${c} is ${answer}.`,
      hint: "Change the minutes into seconds first, so both times are in seconds.",
      steps: [`${a} minutes = ${a} × 60 = ${a * 60} seconds, plus ${b}: ${first} seconds.`, `The difference: ${Math.max(first, c)} − ${Math.min(first, c)} = ${answer}.`],
      mistakes: tidy([{ answer: Math.abs(a * 100 + b - c), key: "time-as-hundreds", label: "Treats time as if there were 100 seconds in a minute or 100 minutes in an hour", says: "A minute is 60 seconds, not 100." }], answer),
    };
  }
  const mins = int(70, 230);
  const h = Math.floor(mins / 60), m = mins % 60;
  if (m === 0) return timeProblemsY5({ int, pick });
  return {
    prompt: `A film lasts ${mins} minutes. That's ${h} hour${h > 1 ? "s" : ""} and how many minutes?`,
    input: "number",
    unit: "min",
    answer: m,
    why: `${mins} ÷ 60 = ${h} remainder ${m}: ${h} hour${h > 1 ? "s" : ""} and ${m} minutes.`,
    hint: "How many lots of 60 minutes fit into it? What's left over?",
    steps: [`Each hour is 60 minutes.`, `${h} hour${h > 1 ? "s" : ""} = ${h * 60} minutes, and ${mins} − ${h * 60} = ${m}.`, `So it's ${h} hour${h > 1 ? "s" : ""} and ${m} minutes.`],
    mistakes: tidy([{ answer: mins % 100, key: "time-as-hundreds", label: "Treats time as if there were 100 seconds in a minute or 100 minutes in an hour", says: "An hour is 60 minutes, not 100." }], m),
  };
}

export const MEASURE_PROBLEMS_Y5 = [
  { id: "plank", text: "A plank {a} m long is cut into {n} equal pieces. How long is each piece, in metres?", unit: "m" },
  { id: "bottles", text: "Each bottle holds {a} l of water. How much water is in {n} bottles, in litres?", unit: "l" },
  { id: "parcels", text: "Three parcels weigh {a} kg, {b} kg and {c} kg. What is their total mass, in kg?", unit: "kg" },
  { id: "share", text: "{name} shares £{a} equally between {n} friends. How much does each friend get?", money: true },
  { id: "difference", text: "A shelf is {a} m long and a table is {b} m long. How much longer is the shelf, in metres?", unit: "m" },
];

function measureProblemsY5({ int, pick }) {
  const pr = pick(MEASURE_PROBLEMS_Y5);
  const name = pick(NAMES);
  const n = int(2, 6);
  let v, answer, steps;
  if (pr.id === "plank" || pr.id === "share") {
    const each = pr.id === "share" ? round(int(105, 990) / 100) : round(int(3, 99) / 10);
    v = { a: round(each * n), n };
    answer = each;
    steps = [`Share equally means divide: ${fmt(v.a)} ÷ ${n}.`, `${fmt(v.a)} ÷ ${n} = ${pr.money ? fmtMoney(each) : fmt(each)}.`];
  } else if (pr.id === "bottles") {
    v = { a: round(int(3, 25) / 10), n };
    answer = round(v.a * n);
    steps = [`${n} bottles of ${fmt(v.a)} l: ${fmt(v.a)} × ${n}.`, `${fmt(v.a)} × ${n} = ${fmt(answer)}.`];
  } else if (pr.id === "parcels") {
    v = { a: round(int(105, 499) / 100), b: round(int(5, 95) / 100), c: round(int(11, 39) / 10) };
    answer = round(v.a + v.b + v.c);
    steps = [`Add the three masses: ${fmt(v.a)} + ${fmt(v.b)} + ${fmt(v.c)}.`, `Line up the decimal points: ${v.a.toFixed(2)} + ${v.b.toFixed(2)} + ${v.c.toFixed(2)}.`, `The total is ${fmt(answer)} kg.`];
  } else {
    v = { a: round(int(150, 400) / 100), b: round(int(50, 140) / 100) };
    answer = round(v.a - v.b);
    steps = [`How much longer means take away: ${fmt(v.a)} − ${fmt(v.b)}.`, `Line up the decimal points: ${v.a.toFixed(2)} − ${v.b.toFixed(2)}.`, `${fmt(v.a)} − ${fmt(v.b)} = ${fmt(answer)} m.`];
  }
  const text = pr.text.replace(/\{(\w+)\}/g, (_, k) => (k === "name" ? name : pr.money && k === "a" ? fmtMoney(v[k]) : fmt(v[k])));
  return {
    prompt: text,
    input: "number",
    keys: ["."],
    money: !!pr.money,
    unit: pr.unit,
    answer,
    why: steps[steps.length - 1],
    hint: "Decide which operation you need. Keep the decimal points lined up.",
    steps,
    mistakes: tidy([
      ...(pr.id === "plank" || pr.id === "share" ? [{ answer: round(v.a * n), key: "multiplied", label: "Multiplies instead of dividing when sharing", says: "Sharing means dividing, so each part is smaller." }] : []),
      ...(pr.id === "bottles" ? [{ answer: round(v.a + n), key: "added-instead", label: "Adds instead of multiplying", says: `${n} bottles means ${n} lots of ${fmt(v.a)} l: multiply.` }] : []),
      ...(pr.id === "difference" ? [{ answer: round(v.a + v.b), key: "added-instead", label: "Adds instead of taking away", says: "How much longer means find the difference: take away." }] : []),
    ], answer),
  };
}

export const RECIPES = [
  { food: "pancakes", item: "flour", unit: "g", per: [50, 60, 75, 100, 125, 150] },
  { food: "a smoothie", item: "milk", unit: "ml", per: [100, 125, 150, 200, 250] },
  { food: "flapjacks", item: "oats", unit: "g", per: [40, 60, 80, 90, 120] },
];

function scaling({ int, pick }) {
  const r = pick(RECIPES);
  const people = pick([2, 3, 4]);
  const per = pick(r.per);
  let want; do { want = pick([2, 3, 4, 5, 6, 8, 10, 12]); } while (want === people);
  const amount = per * people, answer = per * want;
  return {
    prompt: `A recipe for ${r.food} for ${people} people uses ${fmt(amount)} ${r.unit} of ${r.item}. How much ${r.item} is needed for ${want} people, in ${r.unit === "g" ? "grams" : "millilitres"}?`,
    input: "number",
    unit: r.unit,
    answer,
    why: `For 1 person: ${fmt(amount)} ÷ ${people} = ${per} ${r.unit}. For ${want}: ${per} × ${want} = ${fmt(answer)} ${r.unit}.`,
    hint: "Work out the amount for 1 person first. Then scale up.",
    steps: [`For 1 person: ${fmt(amount)} ÷ ${people} = ${per} ${r.unit}.`, `For ${want} people: ${per} × ${want} = ${fmt(answer)} ${r.unit}.`],
    mistakes: tidy([
      { answer: amount * want, key: "skipped-unit", label: "Multiplies before finding the amount for one in a rate problem", says: `That's enough for ${people * want} people. Find the amount for 1 person first.` },
      { answer: amount + (want - people), key: "added-difference", label: "Adds the difference instead of scaling", says: "Scaling a recipe means multiplying, not adding." },
    ], answer),
  };
}

/* ---------- Year 6 ---------- */

/** Works out a calculation like "2 × (7 + 6)": brackets, then × and ÷, then + and −. No eval, so it's safe anywhere. */
function value(text) {
  const inner = text.replace(/\(([^()]+)\)/g, (_, t) => String(value(t)));
  const tokens = inner.split(" ");
  const terms = [Number(tokens[0])], ops = [];
  for (let i = 1; i < tokens.length; i += 2) {
    const op = tokens[i], n = Number(tokens[i + 1]);
    if (op === "×") terms.push(terms.pop() * n);
    else if (op === "÷") terms.push(terms.pop() / n);
    else { ops.push(op); terms.push(n); }
  }
  return ops.reduce((acc, op, i) => (op === "+" ? acc + terms[i + 1] : acc - terms[i + 1]), terms[0]);
}

const TIME_DECIMALS = [[30, 0.5], [15, 0.25], [45, 0.75], [6, 0.1], [12, 0.2], [18, 0.3], [24, 0.4], [36, 0.6], [42, 0.7], [48, 0.8], [54, 0.9]];

function convertY6(t) {
  if (t.pick([true, true, true, false])) return convertMetric(t, { year: 6 });
  // Time with decimals: 1.25 hours = 75 minutes.
  const { int, pick } = t;
  const [mins, dec] = pick(TIME_DECIMALS);
  const h = int(0, 3);
  const hours = round(h + dec), total = h * 60 + mins;
  const toMinutes = pick([true, false]);
  return {
    prompt: toMinutes ? `${fmt(hours)} hours = how many minutes?` : `${total} minutes = how many hours? Give your answer as a decimal.`,
    input: "number",
    keys: toMinutes ? undefined : ["."],
    answer: toMinutes ? total : hours,
    why: toMinutes ? `${fmt(dec)} of an hour is ${fmt(dec)} × 60 = ${mins} minutes, so ${fmt(hours)} hours = ${total} minutes.` : `${total} ÷ 60 = ${fmt(hours)}.`,
    hint: "An hour is 60 minutes, not 100. So 0.5 hours is 30 minutes.",
    steps: toMinutes
      ? [`${h} hour${h === 1 ? "" : "s"} = ${h * 60} minutes.`, `${fmt(dec)} hours = ${fmt(dec)} × 60 = ${mins} minutes.`, `${h * 60} + ${mins} = ${total} minutes.`]
      : [`Divide by 60 to change minutes into hours.`, `${total} ÷ 60 = ${fmt(hours)}.`, `So ${total} minutes = ${fmt(hours)} hours.`],
    mistakes: tidy(toMinutes
      ? [{ answer: Math.round(hours * 100), key: "time-as-hundreds", label: "Treats time as if there were 100 seconds in a minute or 100 minutes in an hour", says: "An hour is 60 minutes, not 100." },
        { answer: Number(`${h}${String(Math.round(dec * 100)).replace(/0$/, "")}`), key: "decimal-as-minutes", label: "Reads the digits after the point as minutes (1.5 hours as 1 hour 5 minutes)", says: `${fmt(dec)} of an hour isn't ${Math.round(dec * 100)} minutes. Work out ${fmt(dec)} × 60.` }]
      : [{ answer: round(Math.floor(total / 60) + (total % 60) / 100), key: "minutes-as-decimal", label: "Writes the minutes as the digits after the point (90 minutes as 1.30 hours)", says: "The minutes aren't the decimal part. Divide the minutes by 60." },
        { answer: round(total / 100), key: "time-as-hundreds", label: "Treats time as if there were 100 seconds in a minute or 100 minutes in an hour", says: "An hour is 60 minutes, so divide by 60." }], toMinutes ? total : hours),
  };
}

export const MULTI_STEP_Y6 = [
  { id: "jug", text: "A jug holds {a} l of juice. {name} pours {n} glasses of {b} ml. How much juice is left, in ml?" },
  { id: "school", text: "{name} walks {a} km to school and the same back each day. How far is that in {n} days, in km?" },
  { id: "ribbon", text: "A ribbon is {a} m long. {name} cuts off {n} pieces of {b} cm. How much is left, in cm?" },
  { id: "flour", text: "A bag holds {a} kg of flour. Each cake uses {b} g. How many whole cakes can be made?" },
];

function multiStepY6({ int, pick }) {
  const pr = pick(MULTI_STEP_Y6);
  const name = pick(NAMES);
  let v, answer, steps, unit, mistakes = [];
  if (pr.id === "jug") {
    v = { a: pick([1.5, 2, 2.5, 3]), n: int(2, 5), b: pick([150, 175, 200, 225, 250, 275]) };
    if (v.n * v.b >= v.a * 1000) v.n = 2;
    answer = v.a * 1000 - v.n * v.b; unit = "ml";
    steps = [`${fmt(v.a)} l = ${fmt(v.a * 1000)} ml.`, `${v.n} glasses: ${v.n} × ${v.b} = ${fmt(v.n * v.b)} ml.`, `${fmt(v.a * 1000)} − ${fmt(v.n * v.b)} = ${fmt(answer)} ml left.`];
    mistakes = [{ answer: v.a * 1000 - v.b, key: "one-step-only", label: "Stops after the first step of a word problem", says: `There are ${v.n} glasses, not 1.` }];
  } else if (pr.id === "school") {
    v = { a: round(int(5, 35) / 10), n: int(2, 5) };
    answer = round(v.a * 2 * v.n); unit = "km";
    steps = [`There and back each day: ${fmt(v.a)} × 2 = ${fmt(round(v.a * 2))} km.`, `For ${v.n} days: ${fmt(round(v.a * 2))} × ${v.n} = ${fmt(answer)} km.`];
    mistakes = [{ answer: round(v.a * v.n), key: "forgot-return", label: "Forgets the journey back", says: "The same back each day means twice the distance." }];
  } else if (pr.id === "ribbon") {
    do { v = { a: int(2, 5), n: int(2, 4), b: pick([25, 30, 35, 40, 45, 55, 60]) }; } while (v.n * v.b >= v.a * 100 - 20);
    answer = v.a * 100 - v.n * v.b; unit = "cm";
    steps = [`${v.a} m = ${v.a * 100} cm.`, `${v.n} pieces of ${v.b} cm: ${v.n} × ${v.b} = ${v.n * v.b} cm.`, `${v.a * 100} − ${v.n * v.b} = ${answer} cm left.`];
    mistakes = [{ answer: v.a - v.n * v.b < 0 ? -1 : v.a - v.n * v.b, key: "mixed-units", label: "Adds or takes away amounts in different units without converting", says: "Change metres into centimetres first." }, { answer: v.a * 100 - v.b, key: "one-step-only", label: "Stops after the first step of a word problem", says: `${name} cuts ${v.n} pieces, not 1.` }];
  } else {
    v = { a: pick([1, 1.5, 2, 2.5]), b: pick([150, 175, 200, 225, 300, 350, 400]) };
    const grams = v.a * 1000;
    answer = Math.floor(grams / v.b); unit = undefined;
    steps = [`${fmt(v.a)} kg = ${fmt(grams)} g.`, `${fmt(grams)} ÷ ${v.b} = ${answer} remainder ${grams % v.b}.`, `Only whole cakes count, so ${answer} cakes.`];
    mistakes = grams % v.b ? [{ answer: answer + 1, key: "remainder-wrong-way", label: "Rounds a division the wrong way for the context", says: `There isn't enough flour left for another cake: only ${grams % v.b} g.` }] : [];
  }
  const text = pr.text.replace(/\{(\w+)\}/g, (_, k) => (k === "name" ? name : fmt(v[k])));
  return {
    prompt: text,
    input: "number",
    keys: Number.isInteger(answer) ? undefined : ["."],
    unit,
    answer,
    why: steps.slice(-1)[0],
    hint: "Get everything into the same unit first. Then work step by step.",
    steps,
    mistakes: tidy(mistakes, answer),
  };
}

function milesKm({ int, pick }) {
  const n = int(2, 30);
  const toKm = pick([true, false]);
  const miles = n * 5, km = n * 8;
  return {
    prompt: toKm ? `Use 5 miles ≈ 8 km. About how many kilometres is ${miles} miles?` : `Use 5 miles ≈ 8 km. About how many miles is ${km} km?`,
    input: "number",
    unit: toKm ? "km" : "miles",
    answer: toKm ? km : miles,
    why: toKm ? `${miles} miles is ${n} lots of 5 miles, so ${n} × 8 = ${km} km.` : `${km} km is ${n} lots of 8 km, so ${n} × 5 = ${miles} miles.`,
    hint: toKm ? "How many lots of 5 miles are there? Each one is about 8 km." : "How many lots of 8 km are there? Each one is about 5 miles.",
    steps: toKm ? [`${miles} ÷ 5 = ${n}, so that's ${n} lots of 5 miles.`, `Each 5 miles is about 8 km: ${n} × 8 = ${km}.`, `So ${miles} miles is about ${km} km.`] : [`${km} ÷ 8 = ${n}, so that's ${n} lots of 8 km.`, `Each 8 km is about 5 miles: ${n} × 5 = ${miles}.`, `So ${km} km is about ${miles} miles.`],
    mistakes: tidy([
      // Using the rule the wrong way round: 40 miles × 5 ÷ 8. Only offered when it comes out whole.
      ...(Number.isInteger(toKm ? (miles * 5) / 8 : (km * 8) / 5) ? [{ answer: toKm ? (miles * 5) / 8 : (km * 8) / 5, key: "wrong-direction", label: "Converts the wrong way between miles and kilometres",
        says: toKm ? "A kilometre is shorter than a mile, so there are more kilometres than miles." : "A mile is longer than a kilometre, so there are fewer miles than kilometres." }] : []),
      { answer: toKm ? miles + 3 : km - 3, key: "added-difference", label: "Adds the difference instead of scaling", says: toKm ? "Scale by multiplying: each 5 miles is about 8 km." : "Scale by multiplying: each 8 km is about 5 miles." },
    ], toKm ? km : miles),
  };
}

function sameArea({ int, pick, shuffle }) {
  const unit = "cm";
  if (pick([true, false])) {
    // Same area, which has the bigger (or smaller) perimeter?
    const area = pick([12, 16, 18, 24, 36]);
    const pairs = [];
    for (let a = 1; a * a <= area; a++) if (area % a === 0) pairs.push([a, area / a]);
    const [p, q] = shuffle(pairs).slice(0, 2);
    if (!q || p[0] + p[1] === q[0] + q[1]) return sameArea({ int, pick, shuffle });
    const bigger = pick([true, false]);
    const per = (x) => 2 * (x[0] + x[1]);
    const lab = (x) => `${x[0]} ${unit} by ${x[1]} ${unit}`;
    const right = (per(p) > per(q)) === bigger ? lab(p) : lab(q);
    return {
      prompt: `Two rectangles both have an area of ${area} cm². Which has the ${bigger ? "bigger" : "smaller"} perimeter: ${lab(p)} or ${lab(q)}?`,
      input: "choice",
      answer: right,
      options: [...shuffle([lab(p), lab(q)]), SAME].map((v) => ({ value: v, label: v })),
      why: `${lab(p)} has a perimeter of ${per(p)} cm and ${lab(q)} has ${per(q)} cm. Same area, different perimeters.`,
      hint: "Work out each perimeter: 2 × (length + width).",
      steps: [`${lab(p)}: 2 × (${p[0]} + ${p[1]}) = ${per(p)} cm.`, `${lab(q)}: 2 × (${q[0]} + ${q[1]}) = ${per(q)} cm.`, `So ${right} has the ${bigger ? "bigger" : "smaller"} perimeter. Long, thin shapes have bigger perimeters.`],
      mistakes: [{ answer: right === lab(p) ? lab(q) : lab(p), key: "compare-perimeters", label: "Mixes up which perimeter is bigger", says: `Work out both: ${per(p)} cm and ${per(q)} cm.` },
        { answer: SAME, key: "same-area-same-perimeter", label: "Thinks shapes with the same area must have the same perimeter", says: "The areas are the same, but the perimeters aren't. Work them out." }],
    };
  }
  // Same perimeter, which has the bigger area?
  const half = pick([8, 10, 12, 14]);
  let a, b; do { a = int(1, half - 1); b = int(1, half - 1); } while (a === b || a === half - b || a > half / 2 || b > half / 2);
  const p = [a, half - a], q = [b, half - b];
  const lab = (x) => `${x[0]} ${unit} by ${x[1]} ${unit}`;
  const right = p[0] * p[1] > q[0] * q[1] ? lab(p) : lab(q);
  return {
    prompt: `Two rectangles both have a perimeter of ${half * 2} cm. Which has the bigger area: ${lab(p)} or ${lab(q)}?`,
    input: "choice",
    answer: right,
    options: [...shuffle([lab(p), lab(q)]), SAME].map((v) => ({ value: v, label: v })),
    why: `${lab(p)} has an area of ${p[0] * p[1]} cm² and ${lab(q)} has ${q[0] * q[1]} cm². Same perimeter, different areas.`,
    hint: "Work out each area: length × width.",
    steps: [`${lab(p)}: ${p[0]} × ${p[1]} = ${p[0] * p[1]} cm².`, `${lab(q)}: ${q[0]} × ${q[1]} = ${q[0] * q[1]} cm².`, `So ${right} has the bigger area. The closer a rectangle is to a square, the bigger its area.`],
    mistakes: [{ answer: right === lab(p) ? lab(q) : lab(p), key: "compare-areas", label: "Mixes up which area is bigger", says: `Work out both: ${p[0] * p[1]} cm² and ${q[0] * q[1]} cm².` },
      { answer: SAME, key: "same-perimeter-same-area", label: "Thinks shapes with the same perimeter must have the same area", says: "The perimeters are the same, but the areas aren't. Work them out." }],
  };
}

function areaTriPara({ int, pick }) {
  const kind = pick(["triangle", "parallelogram"]);
  const base = int(3, 16), height = int(2, 12);
  let slant; do { slant = height + int(1, 4); } while (slant === base);
  const answer = kind === "triangle" ? round((base * height) / 2) : base * height;
  return {
    prompt: `What is the area of this ${kind}?`,
    input: "number",
    keys: Number.isInteger(answer) ? undefined : ["."],
    unit: "cm²",
    answer,
    picture: { kind, base, height, slant },
    why: kind === "triangle" ? `Area of a triangle = base × height ÷ 2 = ${base} × ${height} ÷ 2 = ${fmt(answer)} cm².` : `Area of a parallelogram = base × height = ${base} × ${height} = ${answer} cm².`,
    hint: kind === "triangle" ? "A triangle is half of a rectangle. Use the height that's at right angles to the base, not the slanted side." : "A parallelogram can be rearranged into a rectangle. Use the height at right angles to the base, not the slanted side.",
    steps: kind === "triangle"
      ? [`A triangle is half a rectangle with the same base and height.`, `Base × height: ${base} × ${height} = ${base * height}.`, `Half of that: ${base * height} ÷ 2 = ${fmt(answer)}. The area is ${fmt(answer)} cm².`]
      : [`Cut the triangle off one end and move it to the other: it makes a rectangle.`, `So area = base × perpendicular height: ${base} × ${height} = ${answer}.`, `The area is ${answer} cm².`],
    mistakes: tidy([
      ...(kind === "triangle" ? [{ answer: base * height, key: "forgot-half", label: "Forgets to halve when finding the area of a triangle", says: "That's the whole rectangle. A triangle is half of it." }] : []),
      { answer: kind === "triangle" ? round((base * slant) / 2) : base * slant, key: "used-slant", label: "Uses the slanted side instead of the perpendicular height", says: `Use the dashed height, ${height} cm, which is at right angles to the base, not the slanted side.` },
    ], answer),
  };
}

function formulae({ int, pick, shuffle }) {
  const kind = pick(["rectangle", "triangle", "parallelogram", "cuboid"]);
  const a = int(3, 12), b = int(2, 9), c = int(2, 8);
  let right, wrongs, picture, prompt, why;
  if (kind === "cuboid") {
    right = `${a} × ${b} × ${c}`;
    wrongs = [[`${a} + ${b} + ${c}`, "added-dimensions", "Adds the length, width and height instead of multiplying", "Volume multiplies all three edges."], [`${a} × ${b}`, "one-face-only", "Finds the area of one face instead of the volume", "That's the area of one face. Multiply by the third edge too."], [`(${a} + ${b} + ${c}) × 4`, "edges", "Adds all the edges instead of finding the volume", "That's the total length of the edges."]];
    picture = { kind: "cuboid", l: a, w: c, h: b };
    prompt = "Which calculation finds the volume of this cuboid?";
    why = "Volume of a cuboid = length × width × height.";
  } else if (kind === "rectangle") {
    right = `${a} × ${b}`;
    wrongs = [[`${a} + ${b}`, "added-sides", "Adds the length and width instead of multiplying for area", "Area multiplies length by width."], [`2 × (${a} + ${b})`, "found-perimeter", "Works out the perimeter instead of the area", "That's the perimeter."], [`${a} × ${b} ÷ 2`, "halved-rectangle", "Halves the area of a rectangle", "Only triangles need halving."]];
    picture = { kind: "polygon", sides: [a, b, null, null] };
    prompt = "Which calculation finds the area of this rectangle?";
    why = "Area of a rectangle = length × width.";
  } else {
    const slant = b + int(1, 3);
    const tri = kind === "triangle";
    right = tri ? `${a} × ${b} ÷ 2` : `${a} × ${b}`;
    wrongs = tri
      ? [[`${a} × ${b}`, "forgot-half", "Forgets to halve when finding the area of a triangle", "A triangle is half a rectangle: divide by 2."], [`${a} × ${slant} ÷ 2`, "used-slant", "Uses the slanted side instead of the perpendicular height", "Use the height at right angles to the base."], [`${a} + ${b} + ${slant}`, "found-perimeter", "Works out the perimeter instead of the area", "Adding the sides gives the perimeter."]]
      : [[`${a} × ${slant}`, "used-slant", "Uses the slanted side instead of the perpendicular height", "Use the height at right angles to the base."], [`${a} × ${b} ÷ 2`, "halved-parallelogram", "Halves the area of a parallelogram", "Only triangles are halved. A parallelogram rearranges into a rectangle."], [`2 × (${a} + ${slant})`, "found-perimeter", "Works out the perimeter instead of the area", "That's the perimeter."]];
    picture = { kind, base: a, height: b, slant };
    prompt = `Which calculation finds the area of this ${kind}?`;
    why = tri ? "Area of a triangle = base × perpendicular height ÷ 2." : "Area of a parallelogram = base × perpendicular height.";
  }
  // Every wrong calculation must give a different number from the right one, or it isn't really wrong.
  if (wrongs.some((w) => value(w[0]) === value(right))) return formulae({ int, pick, shuffle });
  return {
    prompt,
    input: "choice",
    answer: right,
    options: shuffle([right, ...wrongs.map((w) => w[0])]).map((v) => ({ value: v, label: v })),
    picture,
    why,
    hint: kind === "cuboid" ? "Volume is how much space is inside: length × width × height." : "Area is the space inside, measured in squares. For slanted shapes, use the height at right angles to the base.",
    steps: [why, `So the calculation is ${right}.`],
    mistakes: wrongs.map(([answer, key, label, says]) => ({ answer, key, label, says })),
  };
}

function volumeY6({ int, pick }) {
  const unit = pick(["cm", "cm", "m"]);
  const l = int(2, 12), w = int(2, 8), h = int(2, 10);
  const v = l * w * h;
  if (pick([true, true, false])) {
    return {
      prompt: `What is the volume of this cuboid?`,
      input: "number",
      unit: `${unit}³`,
      answer: v,
      picture: { kind: "cuboid", l, w, h, unit },
      why: `Volume = length × width × height = ${l} × ${w} × ${h} = ${v} ${unit}³.`,
      hint: "Volume of a cuboid = length × width × height.",
      steps: [`Volume = length × width × height.`, `${l} × ${w} = ${l * w}, then ${l * w} × ${h} = ${v}.`, `The volume is ${v} ${unit}³.`],
      mistakes: tidy([
        { answer: l + w + h, key: "added-dimensions", label: "Adds the length, width and height instead of multiplying", says: "Volume multiplies all three edges." },
        { answer: l * w, key: "one-face-only", label: "Finds the area of one face instead of the volume", says: "That's the area of the base. Multiply by the height too." },
        { answer: 2 * (l * w + l * h + w * h), key: "surface-area", label: "Works out the surface area instead of the volume", says: "That's the area of all the faces. Volume is the space inside." },
      ], v),
    };
  }
  return {
    prompt: `A cuboid has a volume of ${v} ${unit}³. Its length is ${l} ${unit} and its width is ${w} ${unit}. What is its height?`,
    input: "number",
    unit,
    answer: h,
    why: `${l} × ${w} = ${l * w}, and ${v} ÷ ${l * w} = ${h} ${unit}.`,
    hint: "Volume = length × width × height. Work out length × width, then divide the volume by it.",
    steps: [`Length × width = ${l} × ${w} = ${l * w} ${unit}².`, `Height = volume ÷ (length × width) = ${v} ÷ ${l * w}.`, `${v} ÷ ${l * w} = ${h}, so the height is ${h} ${unit}.`],
    mistakes: tidy([
      { answer: v - l - w, key: "subtracted", label: "Takes away instead of using the inverse", says: "Volume multiplies the edges, so divide to find the missing one." },
      ...(v % l === 0 ? [{ answer: v / l, key: "divided-once", label: "Divides by only one of the known edges", says: `Divide by both: the length and the width.` }] : []),
    ], h),
  };
}

/* ---------- The skills ---------- */

const Y5 = { year: 5, strand: "measurement" };
const Y6 = { year: 6, strand: "measurement" };

export const MEASUREMENT_Y5_Y6 = [
  { ...Y5, id: "y5-me-convert", title: "Convert metric units, with decimals",
    statement: "Convert between different units of metric measure.",
    make: (t) => convertMetric(t, { year: 5 }) },
  { ...Y5, id: "y5-me-imperial", title: "Inches, pounds and pints",
    statement: "Understand and use approximate equivalences between metric units and common imperial units such as inches, pounds and pints.",
    make: imperial },
  { ...Y5, id: "y5-me-perimeter", title: "Perimeter of composite shapes",
    statement: "Measure and calculate the perimeter of composite rectilinear shapes in centimetres and metres.",
    make: compositePerimeter },
  { ...Y5, id: "y5-me-area", title: "Area of rectangles in cm² and m²",
    statement: "Calculate and compare the area of rectangles (including squares), and including using standard units, square centimetres (cm²) and square metres (m²) and estimate the area of irregular shapes.",
    make: areaRectangles },
  { ...Y5, id: "y5-me-irregular-area", title: "Estimate the area of irregular shapes",
    statement: "Calculate and compare the area of rectangles (including squares), and including using standard units, square centimetres (cm²) and square metres (m²) and estimate the area of irregular shapes.",
    make: irregularArea },
  { ...Y5, id: "y5-me-volume", title: "Estimate volume and capacity",
    statement: "Estimate volume and capacity.",
    make: volumeY5 },
  { ...Y5, id: "y5-me-time-problems", title: "Timetables and time problems",
    statement: "Solve problems involving converting between units of time.",
    make: timeProblemsY5 },
  { ...Y5, id: "y5-me-problems", title: "Measure problems with decimals",
    statement: "Use all four operations to solve problems involving measure using decimal notation, including scaling.",
    make: measureProblemsY5 },
  { ...Y5, id: "y5-me-scaling", title: "Scale a recipe",
    statement: "Use all four operations to solve problems involving measure using decimal notation, including scaling.",
    make: scaling },

  { ...Y6, id: "y6-me-convert", title: "Convert units to 3 decimal places",
    statement: "Use, read, write and convert between standard units, converting measurements of length, mass, volume and time from a smaller unit of measure to a larger unit, and vice versa, using decimal notation to up to 3 decimal places.",
    make: convertY6 },
  { ...Y6, id: "y6-me-problems", title: "Measure problems with several steps",
    statement: "Solve problems involving the calculation and conversion of units of measure, using decimal notation up to 3 decimal places where appropriate.",
    make: multiStepY6 },
  { ...Y6, id: "y6-me-miles-km", title: "Miles and kilometres",
    statement: "Convert between miles and kilometres.",
    make: milesKm },
  { ...Y6, id: "y6-me-same-area", title: "Same area, different perimeter",
    statement: "Recognise that shapes with the same areas can have different perimeters and vice versa.",
    make: sameArea },
  { ...Y6, id: "y6-me-formulae", title: "When to use a formula",
    statement: "Recognise when it is possible to use formulae for area and volume of shapes.",
    make: formulae },
  { ...Y6, id: "y6-me-area", title: "Area of triangles and parallelograms",
    statement: "Calculate the area of parallelograms and triangles.",
    make: areaTriPara },
  { ...Y6, id: "y6-me-volume", title: "Volume of cuboids in cm³ and m³",
    statement: "Calculate, estimate and compare volume of cubes and cuboids using standard units, including cubic centimetres (cm³) and cubic metres (m³), and extending to other units.",
    make: volumeY6 },
];
