/* Statistics, Years 3 to 6: pictograms, bar charts, tables, time graphs, line graphs, pie charts and the mean.

   Every skill quotes its statement from the DfE mathematics programmes of study word for word (without the bracketed
   examples). The DfE's ready-to-progress criteria don't cover statistics, so these skills have none.

   Charts are drawn by Bezel Charts (assets/js/vendor) with hide-values on, so only the scale shows. "Present data"
   statements are practised by spotting the bar or point that doesn't match the table, since the app can't check a
   drawing. */

import { fmt, frac } from "../engine.js";
import { NAMES } from "./add-subtract.js";
import { tidy, tidyFrac } from "./fractions.js";

const cap = (s) => s[0].toUpperCase() + s.slice(1);

/* Survey topics: what was asked, and the answers. */
export const SURVEYS = [
  { topic: "Favourite fruit", who: "children", items: ["Apples", "Bananas", "Grapes", "Pears", "Kiwis"] },
  { topic: "Favourite pets", who: "children", items: ["Cats", "Dogs", "Fish", "Rabbits", "Birds"] },
  { topic: "How children get to school", who: "children", items: ["Walk", "Car", "Bus", "Bike", "Scooter"] },
  { topic: "Favourite sports", who: "children", items: ["Football", "Netball", "Swimming", "Tennis", "Cricket"] },
  { topic: "Books read this term", who: "books", items: ["Class 3A", "Class 3B", "Class 4A", "Class 4B", "Class 5A"] },
  { topic: "Birds seen in the garden", who: "birds", items: ["Robins", "Sparrows", "Blue tits", "Magpies", "Pigeons"] },
];

function survey(pick, shuffle, int, n) {
  const s = pick(SURVEYS);
  return { ...s, items: shuffle(s.items).slice(0, n ?? int(4, 5)) };
}
/** Values that sit on a gridline or exactly halfway between two, so every bar can be read exactly. */
const onScale = (int, step, top, halves = true) => (halves && step % 2 === 0 ? int(1, (top * 2) / step) * (step / 2) : int(1, top / step) * step);
const distinct = (vals) => new Set(vals).size === vals.length;
/** "how many children chose Cats?", "how many books did Class 3A read?", "how many Robins were seen?" */
const countQuestion = (s, item) => (s.who === "books" ? `how many books did ${item} read?` : s.who === "birds" ? `how many ${item.toLowerCase()} were seen?` : `how many ${s.who} chose ${item}?`);

/* ---------- Year 3 ---------- */

function pictogram({ int, pick, shuffle }) {
  const per = pick([2, 2, 4, 5, 10]);
  const s = survey(pick, shuffle, int);
  // Only whole and half icons: values are multiples of half an icon (or of a whole one when per is odd).
  const unit = per % 2 === 0 ? per / 2 : per;
  let values;
  do { values = s.items.map(() => int(1, (per * 7) / unit) * unit); } while (!distinct(values));
  const i = int(0, values.length - 1);
  const v = values[i], icons = v / per;
  const whole = Math.floor(icons), half = icons % 1 !== 0;
  return {
    prompt: `${s.topic}: ${countQuestion(s, s.items[i])}`,
    input: "number",
    answer: v,
    picture: { kind: "chart", type: "pictogram", values, labels: s.items, per, keyLabel: s.who, heading: s.topic },
    why: `Each whole icon is ${per}. ${s.items[i]} has ${whole} whole icon${whole === 1 ? "" : "s"}${half ? " and a half" : ""}: ${whole} × ${per}${half ? ` + ${per / 2}` : ""} = ${v}.`,
    hint: `Look at the key: one icon stands for ${per}. A half icon is half of ${per}.`,
    steps: [`The key says each icon is ${per}.`, `${s.items[i]} has ${whole} whole icon${whole === 1 ? "" : "s"}: ${whole} × ${per} = ${whole * per}.`, ...(half ? [`Plus half an icon: half of ${per} is ${per / 2}. ${whole * per} + ${per / 2} = ${v}.`] : [`So the answer is ${v}.`])],
    mistakes: tidy([
      { answer: Math.ceil(icons) === icons ? icons : Math.ceil(icons), key: "counted-icons", label: "Counts the icons instead of using the key", says: `Each icon stands for ${per}, not 1. Use the key.` },
      ...(half ? [{ answer: whole * per, key: "ignored-part-icon", label: "Leaves out a part icon", says: `Don't forget the half icon: it's worth ${per / 2}.` },
        { answer: Math.ceil(icons) * per, key: "part-as-whole", label: "Counts a part icon as a whole one", says: `The last icon is only half, so it's worth ${per / 2}, not ${per}.` }] : []),
    ], v),
  };
}

function barChart({ int, pick, shuffle }) {
  const step = pick([2, 5, 10]);
  const top = step === 2 ? 20 : step === 5 ? 40 : 80;
  const s = survey(pick, shuffle, int);
  let values;
  do { values = s.items.map(() => onScale(int, step, top, step !== 5)); } while (!distinct(values));
  const i = int(0, values.length - 1);
  const v = values[i];
  const below = Math.floor(v / step) * step;
  return {
    prompt: `${s.topic}: what does the bar for ${s.items[i]} show?`,
    input: "number",
    answer: v,
    picture: { kind: "chart", type: "bars", values, labels: s.items, step, heading: s.topic },
    why: `The scale goes up in ${step}s. The top of the ${s.items[i]} bar is ${v === below ? `on the ${v} line` : `halfway between ${below} and ${below + step}`}: ${v}.`,
    hint: `Work out what each gridline is worth first. The scale goes up in ${step}s.`,
    steps: [`The numbers up the side go up in ${step}s.`, `Follow the top of the ${s.items[i]} bar across to the scale.`, v === below ? `It's on the ${v} line, so it shows ${v}.` : `It's halfway between ${below} and ${below + step}, so it shows ${v}.`],
    mistakes: tidy([
      { answer: v / step, key: "counted-gridlines", label: "Counts gridlines instead of reading the scale", says: `Each gridline is worth ${step}, not 1. Read the number on the scale.` },
      ...(v !== below ? [{ answer: below, key: "read-line-below", label: "Reads the gridline below when a bar is between two lines", says: `The bar goes past ${below}: it's halfway to ${below + step}.` }] : []),
    ], v),
  };
}

/** Compare, total or difference questions from a bar chart, pictogram or table. */
function questions({ int, pick, shuffle }, { year }) {
  const s = survey(pick, shuffle, int, 4);
  const show = pick(year === 3 ? ["bars", "pictogram", "table"] : ["bars", "pictogram", "table", "bars"]);
  const step = show === "pictogram" ? pick(year === 3 ? [2, 5] : [5, 10]) : pick(year === 3 ? [2, 5] : [5, 10, 20]);
  const top = step * (year === 3 ? 8 : 10);
  let values;
  do { values = s.items.map(() => (show === "table" ? int(3, top) : onScale(int, step, top, show !== "pictogram" || step % 2 === 0))); } while (!distinct(values));
  if (show === "pictogram") values = values.map((v) => (step % 2 ? Math.round(v / step) * step : v)).map((v) => Math.max(step, v));
  if (!distinct(values)) return questions({ int, pick, shuffle }, { year });
  const [a, b] = shuffle([0, 1, 2, 3]).slice(0, 2);
  const kind = pick(year === 3 ? ["more", "fewer", "total", "all"] : ["more", "total", "all", "two-step"]);
  const big = values[a] >= values[b] ? a : b, small = big === a ? b : a;
  // Books and birds surveys count different things; keep the wording natural for them.
  if (s.who !== "children") return questions({ int, pick, shuffle }, { year });
  let prompt, answer, steps, mistakes;
  const read = `${s.items[a]} is ${values[a]} and ${s.items[b]} is ${values[b]}.`;
  if (kind === "more" || kind === "fewer") {
    answer = values[big] - values[small];
    prompt = kind === "more" ? `How many more ${s.who} chose ${s.items[big]} than ${s.items[small]}?` : `How many fewer ${s.who} chose ${s.items[small]} than ${s.items[big]}?`;
    steps = [`Read both: ${s.items[big]} is ${values[big]} and ${s.items[small]} is ${values[small]}.`, `${kind === "more" ? "How many more" : "How many fewer"} means find the difference: ${values[big]} − ${values[small]} = ${answer}.`];
    mistakes = [{ answer: values[big] + values[small], key: "added-instead", label: "Adds instead of taking away", says: `"How many ${kind}" means the difference: take away.` }, { answer: values[big], key: "one-step-only", label: "Stops after the first step of a word problem", says: "That's just one of the numbers. Find the difference between them." }];
  } else if (kind === "total") {
    answer = values[a] + values[b];
    prompt = `How many ${s.who} chose ${s.items[a]} or ${s.items[b]} altogether?`;
    steps = [`Read both: ${read}`, `Altogether means add: ${values[a]} + ${values[b]} = ${answer}.`];
    mistakes = [{ answer: Math.abs(values[a] - values[b]), key: "subtracted-instead", label: "Takes away instead of adding", says: "Altogether means add them." }];
  } else if (kind === "all") {
    answer = values.reduce((x, y) => x + y, 0);
    prompt = `How many ${s.who} are shown altogether?`;
    steps = [`Read every one: ${values.join(", ")}.`, `Add them all: ${values.join(" + ")} = ${answer}.`];
    mistakes = [{ answer: answer - values[3], key: "missed-one", label: "Leaves one out when adding several numbers", says: `Check you've added all ${values.length}.` }];
  } else {
    // Two steps: how many more chose the biggest than the two smallest together?
    const order = values.map((v, i) => i).sort((x, y) => values[y] - values[x]);
    const [m, , p, q] = order;
    if (values[m] <= values[p] + values[q]) return questions({ int, pick, shuffle }, { year });
    answer = values[m] - values[p] - values[q];
    prompt = `How many more ${s.who} chose ${s.items[m]} than ${s.items[p]} and ${s.items[q]} put together?`;
    steps = [`${s.items[p]} and ${s.items[q]} together: ${values[p]} + ${values[q]} = ${values[p] + values[q]}.`, `${s.items[m]} is ${values[m]}: ${values[m]} − ${values[p] + values[q]} = ${answer}.`];
    mistakes = [{ answer: values[m] - values[p], key: "one-step-only", label: "Stops after the first step of a word problem", says: `Both ${s.items[p]} and ${s.items[q]} need adding together first.` }];
  }
  const picture = show === "table" ? { kind: "table", head: [s.topic, "Number"], rows: s.items.map((it, i) => [it, values[i]]) }
    : { kind: "chart", type: show, values, labels: s.items, heading: s.topic, ...(show === "pictogram" ? { per: step, keyLabel: s.who } : { step }) };
  return {
    prompt: `${s.topic}. ${prompt}`,
    input: "number",
    answer,
    picture,
    why: steps.join(" "),
    hint: show === "table" ? "Find the numbers in the table first, then decide: add or take away?" : `Read the numbers off the ${show === "pictogram" ? "pictogram using the key" : "chart using the scale"} first. Then decide: add or take away?`,
    steps: [...steps, `The answer is ${answer}.`],
    mistakes: tidy(mistakes, answer),
  };
}

/** "Present" data: a table and a chart drawn from it, with one bar wrong. Which one? */
function presentBars({ int, pick, shuffle }) {
  const s = survey(pick, shuffle, int, 4);
  const step = pick([2, 5, 10]);
  const top = step * 8;
  let values;
  do { values = s.items.map(() => int(1, 8) * step); } while (!distinct(values));
  const wrong = int(0, 3);
  const drawn = values.slice();
  drawn[wrong] = values[wrong] + (values[wrong] + step <= top && pick([true, false]) ? step : -step || step);
  if (drawn[wrong] <= 0) drawn[wrong] = values[wrong] + step;
  return {
    prompt: `${pick(NAMES)} drew a bar chart from this table. One bar is wrong. Which one?`,
    input: "choice",
    answer: s.items[wrong],
    options: s.items.map((v) => ({ value: v, label: v })),
    picture: { kind: "chart", type: "bars", values: drawn, labels: s.items, step, table: { head: [s.topic, "Number"], rows: s.items.map((it, i) => [it, values[i]]) }, srTable: false },
    why: `The table says ${s.items[wrong]} is ${values[wrong]}, but the bar shows ${drawn[wrong]}.`,
    hint: "Check each bar against its number in the table, one at a time.",
    steps: ["Read each bar using the scale, and compare it with the table.", `${s.items[wrong]}: the table says ${values[wrong]}, but the bar reaches ${drawn[wrong]}.`, `So the ${s.items[wrong]} bar is wrong.`],
    mistakes: s.items.filter((_, i) => i !== wrong).map((it) => ({ answer: it, key: "misread-bar", label: "Misreads a bar against the scale", says: `The ${it} bar matches the table: ${values[s.items.indexOf(it)]}.` })),
  };
}

/* ---------- Year 4 ---------- */

export const TIME_GRAPHS = [
  { topic: "Temperature in the playground (°C)", labels: ["8am", "9am", "10am", "11am", "12pm", "1pm", "2pm", "3pm"], unit: "°C", what: "temperature", rise: true, step: 2, top: 24 },
  { topic: "Height of a sunflower (cm)", labels: ["Week 1", "Week 2", "Week 3", "Week 4", "Week 5", "Week 6"], unit: "cm", what: "height", grow: true, step: 10, top: 120 },
  { topic: "Water in a bath (litres)", labels: ["0 min", "2 min", "4 min", "6 min", "8 min", "10 min"], unit: "litres", what: "amount of water", grow: true, step: 20, top: 160 },
  { topic: "Children in the library", labels: ["9am", "10am", "11am", "12pm", "1pm", "2pm", "3pm"], unit: "children", what: "number of children", step: 5, top: 40 },
];

function lineValues(int, g) {
  const n = g.labels.length;
  // Points sit on a gridline, or halfway between two when that's still a whole number.
  const unit = g.step % 2 === 0 ? g.step / 2 : g.step;
  let v, out;
  do {
    out = [];
    v = int(1, g.top / unit / 3) * unit;
    for (let i = 0; i < n; i++) {
      out.push(v);
      const change = g.grow ? int(0, 3) * unit : int(-2, 3) * unit;
      v = Math.max(unit, Math.min(g.top, v + change));
    }
  } while (new Set(out).size < Math.min(n, 4));
  return out;
}

function timeGraph({ int, pick }, { year }) {
  const g = pick(TIME_GRAPHS);
  const values = lineValues(int, g);
  const kind = pick(year === 4 ? ["read", "read", "highest", "change"] : ["change", "change", "two"]);
  const i = int(0, values.length - 1);
  const picture = { kind: "chart", type: "line", values, labels: g.labels, step: g.step, heading: g.topic };
  if (kind === "read") {
    return {
      prompt: `What was the ${g.what} at ${g.labels[i]}?`,
      input: "number",
      answer: values[i],
      picture,
      why: `Go up from ${g.labels[i]} to the line, then across to the scale: ${values[i]} ${g.unit}.`,
      hint: `Find ${g.labels[i]} along the bottom. Go up to the line, then across to the scale. The scale goes up in ${g.step}s.`,
      steps: [`Find ${g.labels[i]} along the bottom and go straight up to the point on the line.`, `Go across to the scale. It goes up in ${g.step}s.`, `It reads ${values[i]} ${g.unit}.`],
      mistakes: tidy([{ answer: values[i] / g.step, key: "counted-gridlines", label: "Counts gridlines instead of reading the scale", says: `Each gridline is worth ${g.step}, not 1.` },
        ...(i > 0 ? [{ answer: values[i - 1], key: "wrong-point", label: "Reads the point next to the one asked for", says: `That's the value at ${g.labels[i - 1]}. Find ${g.labels[i]}.` }] : [])], values[i]),
    };
  }
  if (kind === "highest") {
    const max = Math.max(...values);
    if (values.filter((v) => v === max).length > 1) return timeGraph({ int, pick }, { year });
    const at = values.indexOf(max);
    const choices = [...new Set([at, values.length - 1, 0, Math.floor(values.length / 2)])].slice(0, 4);
    while (choices.length < 4) { const k = int(0, values.length - 1); if (!choices.includes(k)) choices.push(k); }
    return {
      prompt: `When was the ${g.what} highest?`,
      input: "choice",
      answer: g.labels[at],
      options: choices.sort((x, y) => x - y).map((k) => ({ value: g.labels[k], label: g.labels[k] })),
      picture,
      why: `The highest point on the line is at ${g.labels[at]}: ${max} ${g.unit}.`,
      hint: "Look for the highest point on the line.",
      steps: ["The highest point on the line is the biggest value.", `It's at ${g.labels[at]}.`],
      mistakes: choices.filter((k) => k !== at).map((k) => ({ answer: g.labels[k], key: k === values.length - 1 ? "last-is-biggest" : "line-reading", label: k === values.length - 1 ? "Assumes the last value on a graph is the biggest" : "Misreads a line graph", says: `At ${g.labels[k]} it was ${values[k]} ${g.unit}, lower than ${max}.` })),
    };
  }
  if (kind === "two") {
    // Two lines: how much more was one than the other at a time?
    const other = lineValues(int, g);
    const names = pick([["Garden A", "Garden B"], ["Monday", "Tuesday"], ["This year", "Last year"]]);
    if (other[i] === values[i]) return timeGraph({ int, pick }, { year });
    const [hi, lo] = values[i] > other[i] ? [0, 1] : [1, 0];
    const both = [values, other];
    const answer = Math.abs(values[i] - other[i]);
    return {
      prompt: `At ${g.labels[i]}, how much more was the ${g.what} for ${names[hi]} than for ${names[lo]}?`,
      input: "number",
      answer,
      picture: { kind: "chart", type: "line", values: both, series: names, labels: g.labels, step: g.step, heading: g.topic },
      why: `${names[hi]} was ${both[hi][i]} and ${names[lo]} was ${both[lo][i]}: ${both[hi][i]} − ${both[lo][i]} = ${answer}.`,
      hint: "Read both lines at that time, using the key to tell them apart. Then find the difference.",
      steps: [`At ${g.labels[i]}: ${names[0]} ${values[i]}, ${names[1]} ${other[i]}.`, `The difference: ${both[hi][i]} − ${both[lo][i]} = ${answer} ${g.unit}.`],
      mistakes: tidy([{ answer: values[i] + other[i], key: "added-instead", label: "Adds instead of taking away", says: "How much more means the difference: take away." }], answer),
    };
  }
  // Change between two times.
  let j; do { j = int(0, values.length - 1); } while (j === i || values[j] === values[i]);
  const [x, y] = i < j ? [i, j] : [j, i];
  const up = values[y] > values[x];
  const answer = Math.abs(values[y] - values[x]);
  return {
    prompt: `How much did the ${g.what} ${up ? "go up" : "go down"} between ${g.labels[x]} and ${g.labels[y]}?`,
    input: "number",
    answer,
    picture,
    why: `At ${g.labels[x]} it was ${values[x]} and at ${g.labels[y]} it was ${values[y]}: a change of ${answer} ${g.unit}.`,
    hint: "Read the value at both times. Then find the difference.",
    steps: [`At ${g.labels[x]}: ${values[x]}. At ${g.labels[y]}: ${values[y]}.`, `The difference: ${Math.max(values[x], values[y])} − ${Math.min(values[x], values[y])} = ${answer} ${g.unit}.`],
    mistakes: tidy([{ answer: values[y], key: "one-step-only", label: "Stops after the first step of a word problem", says: `That's the value at ${g.labels[y]}. Take away the value at ${g.labels[x]}.` },
      { answer: values[x] + values[y], key: "added-instead", label: "Adds instead of taking away", says: "A change is a difference: take away." }], answer),
  };
}

const CONTINUOUS = ["the temperature outside", "the height of a growing plant", "how long it takes to run 100 m", "the mass of a puppy as it grows", "the amount of water in a pond"];
const DISCRETE = ["the number of goals in each match", "the number of pets each child has", "the number of children in each class", "how many cars pass each hour", "the number of books on each shelf"];

function graphChoice({ pick, shuffle }) {
  if (pick([true, false])) {
    const right = pick(CONTINUOUS);
    const wrongs = shuffle(DISCRETE).slice(0, 3);
    return {
      prompt: "Continuous data can take any value, not just whole numbers. Which of these is continuous data?",
      input: "choice",
      answer: right,
      options: shuffle([right, ...wrongs]).map((v) => ({ value: v, label: cap(v) })),
      why: `${cap(right)} can be any value in between, like 12.3 or 12.35. The others are things you count, in whole numbers.`,
      hint: "Can it be measured to any amount, like 1.5 or 1.55? Or is it counted, in whole numbers?",
      steps: ["Discrete data is counted: 0, 1, 2, 3... with nothing in between.", "Continuous data is measured, and can be any value in between.", `${cap(right)} is measured, so it's continuous.`],
      mistakes: wrongs.map((w) => ({ answer: w, key: "discrete-continuous", label: "Mixes up discrete and continuous data", says: `${cap(w)} is counted in whole numbers, so it's discrete.` })),
    };
  }
  const what = pick(CONTINUOUS.filter((c) => !c.includes("100 m")));
  const opts = ["A time graph (line graph)", "A pictogram", "A table of names"];
  return {
    prompt: `Which is the best way to show how ${what.replace(/^the /, "")} changes over a day or a few weeks?`,
    input: "choice",
    answer: opts[0],
    options: opts.map((v) => ({ value: v, label: v })),
    why: "It's measured, and it changes over time, so a time graph shows it best: you can read values between the points too.",
    hint: "The data is measured and changes over time. Which graph has time along the bottom and joins the points with a line?",
    steps: ["Continuous data that changes over time suits a time graph.", "The line shows the change, and you can read values in between."],
    mistakes: opts.slice(1).map((o) => ({ answer: o, key: "graph-choice", label: "Picks a graph that doesn't suit the data", says: `${o} suits things you count, not something measured that changes over time.` })),
  };
}

/* ---------- Year 5 ---------- */

function tables({ int, pick, shuffle }) {
  if (pick([true, false])) {
    // A two-way table with a missing cell, worked out from the totals.
    const rowsN = ["Boys", "Girls"], cols = shuffle(["Walk", "Car", "Bus", "Bike"]).slice(0, 3);
    const grid = rowsN.map(() => cols.map(() => int(2, 15)));
    const totals = grid.map((r) => r.reduce((a, b) => a + b, 0));
    const r = int(0, 1), c = int(0, 2);
    const answer = grid[r][c];
    const rows = rowsN.map((name, i) => [name, ...grid[i].map((v, j) => (i === r && j === c ? "?" : v)), totals[i]]);
    const others = grid[r].filter((_, j) => j !== c);
    return {
      prompt: `How children in a class get to school. What number is missing from the table?`,
      input: "number",
      answer,
      picture: { kind: "table", head: ["", ...cols, "Total"], rows },
      why: `The ${rowsN[r]} row adds up to ${totals[r]}: ${totals[r]} − ${others.join(" − ")} = ${answer}.`,
      hint: "Each row adds up to its total. Take away the numbers you know from the total.",
      steps: [`The ${rowsN[r]} row adds up to ${totals[r]}.`, `The numbers you know: ${others.join(" + ")} = ${others[0] + others[1]}.`, `${totals[r]} − ${others[0] + others[1]} = ${answer}.`],
      mistakes: tidy([{ answer: totals[r] - others[0], key: "one-step-only", label: "Stops after the first step of a word problem", says: "Take away both of the other numbers in the row." },
        { answer: totals[r] + others[0] + others[1], key: "added-instead", label: "Adds instead of taking away", says: "The total is the biggest number. Take the others away from it." }], answer),
    };
  }
  // Read a frequency table and compare.
  const s = survey(pick, shuffle, int, 4);
  let values; do { values = s.items.map(() => int(5, 60)); } while (!distinct(values));
  const order = values.map((v, i) => i).sort((x, y) => values[y] - values[x]);
  const [first, second] = order;
  const answer = values[first] - values[second];
  return {
    prompt: `${s.topic}. How many more chose the most popular than the second most popular?`,
    input: "number",
    answer,
    picture: { kind: "table", head: [s.topic, "Number"], rows: s.items.map((it, i) => [it, values[i]]) },
    why: `The most popular is ${s.items[first]} (${values[first]}) and the next is ${s.items[second]} (${values[second]}): ${values[first]} − ${values[second]} = ${answer}.`,
    hint: "Find the biggest number, then the next biggest. Then find the difference.",
    steps: [`Most popular: ${s.items[first]}, ${values[first]}. Second: ${s.items[second]}, ${values[second]}.`, `${values[first]} − ${values[second]} = ${answer}.`],
    mistakes: tidy([{ answer: values[first] - Math.min(...values), key: "wrong-item", label: "Uses the wrong row of a table", says: "That's the difference from the least popular. Use the second most popular." }], answer),
  };
}

/* ---------- Year 6 ---------- */

const PIE_SPLITS = [[1, 2, 1, 4, 1, 4], [1, 2, 1, 2], [3, 4, 1, 8, 1, 8], [1, 4, 1, 4, 1, 4, 1, 4], [1, 3, 1, 3, 1, 6, 1, 6], [1, 2, 1, 3, 1, 6], [3, 8, 3, 8, 1, 4], [5, 8, 1, 4, 1, 8]];

function pieChart({ int, pick, shuffle }) {
  const split = pick(PIE_SPLITS.filter((p) => p.length >= 6));
  const parts = [];
  for (let k = 0; k < split.length; k += 2) parts.push(frac(split[k], split[k + 1]));
  const s = survey(pick, shuffle, int, parts.length);
  const lcd = parts.reduce((m, p) => (m % p.d ? m * p.d / gcdN(m, p.d) : m), 1);
  const total = lcd * int(2, 12);
  const counts = parts.map((p) => (total * p.n) / p.d);
  const i = int(0, parts.length - 1);
  const p = parts[i];
  const kind = pick(["how-many", "how-many", "fraction", "percent"]);
  const picture = { kind: "chart", type: "pie", values: counts, labels: s.items, heading: s.topic };
  const name = { 2: "half", 3: "third", 4: "quarter", 6: "sixth", 8: "eighth" }[p.d];
  if (kind === "fraction") {
    return {
      prompt: `What fraction of the ${s.who} chose ${s.items[i]}?`,
      input: "fraction",
      answer: p,
      picture,
      why: `The ${s.items[i]} slice is ${p.n === 1 ? `a ${name}` : `${p.n} ${name}s`} of the circle: ${p.n}⁄${p.d}.`,
      hint: "Compare the slice with the whole circle. Is it a half, a quarter, an eighth? Look at the angle at the centre.",
      steps: ["The whole circle is all the answers.", `The ${s.items[i]} slice is ${p.n === 1 ? `a ${name}` : `${p.n} ${name}s`} of the circle.`, `So ${p.n}⁄${p.d} of the ${s.who} chose ${s.items[i]}.`],
      mistakes: tidyFrac([{ answer: frac(1, parts.length), key: "equal-slices", label: "Assumes every slice of a pie chart is the same size", says: "The slices aren't equal. Look at how much of the circle this one takes." }], p),
    };
  }
  if (kind === "percent") {
    const pct = (100 * p.n) / p.d;
    if (!Number.isInteger(pct)) return pieChart({ int, pick, shuffle });
    return {
      prompt: `What percentage of the ${s.who} chose ${s.items[i]}?`,
      input: "number",
      percent: true,
      answer: pct,
      picture,
      why: `The slice is ${p.n}⁄${p.d} of the circle, and ${p.n}⁄${p.d} = ${pct}%.`,
      hint: "Work out what fraction of the circle the slice is, then change it to a percentage.",
      steps: [`The ${s.items[i]} slice is ${p.n}⁄${p.d} of the circle.`, `${p.n}⁄${p.d} = ${pct}%.`],
      mistakes: tidy([{ answer: Number.isInteger(100 / parts.length) ? 100 / parts.length : -1, key: "equal-slices", label: "Assumes every slice of a pie chart is the same size", says: "The slices aren't equal. Look at how much of the circle this one takes." }], pct),
    };
  }
  return {
    prompt: `${total} ${s.who} were asked. How many chose ${s.items[i]}?`,
    input: "number",
    answer: counts[i],
    picture,
    why: `The ${s.items[i]} slice is ${p.n}⁄${p.d} of the circle, and ${p.n}⁄${p.d} of ${total} is ${counts[i]}.`,
    hint: "What fraction of the circle is the slice? Then find that fraction of the total.",
    steps: [`The ${s.items[i]} slice is ${p.n}⁄${p.d} of the circle.`, `${p.n}⁄${p.d} of ${total}: ${total} ÷ ${p.d} = ${total / p.d}${p.n > 1 ? `, × ${p.n} = ${counts[i]}` : ""}.`, `So ${counts[i]} chose ${s.items[i]}.`],
    mistakes: tidy([{ answer: Number.isInteger(total / parts.length) ? total / parts.length : -1, key: "equal-slices", label: "Assumes every slice of a pie chart is the same size", says: "The slices aren't equal. Look at how much of the circle this one takes." },
      ...(p.n > 1 ? [{ answer: total / p.d, key: "unit-only", label: "Finds one part but forgets to multiply by the top number", says: `That's 1⁄${p.d}. This slice is ${p.n}⁄${p.d}.` }] : [])], counts[i]),
  };
}
const gcdN = (a, b) => (b ? gcdN(b, a % b) : a);

export const CONVERSIONS = [
  { topic: "Converting kilometres to miles", x: "km", y: "miles", rate: 5 / 8, xs: [0, 8, 16, 24, 32, 40, 48], step: 5 },
  { topic: "Converting pounds to euros", x: "£", y: "€", rate: 6 / 5, xs: [0, 5, 10, 15, 20, 25, 30], step: 6 },
  { topic: "Converting litres to pints", x: "litres", y: "pints", rate: 7 / 4, xs: [0, 4, 8, 12, 16, 20], step: 7 },
  { topic: "Converting kilograms to pounds", x: "kg", y: "pounds", rate: 11 / 5, xs: [0, 5, 10, 15, 20, 25, 30], step: 11 },
  { topic: "Converting centimetres to inches", x: "cm", y: "inches", rate: 2 / 5, xs: [0, 5, 10, 15, 20, 25, 30], step: 2 },
];

function lineGraphY6({ int, pick }) {
  const c = pick(CONVERSIONS);
  const ys = c.xs.map((x) => Math.round(x * c.rate * 1e6) / 1e6);
  const k = int(1, c.xs.length - 1);
  const forward = pick([true, false]);
  const picture = { kind: "chart", type: "line", values: ys, labels: c.xs.map((x) => (c.x === "£" ? `£${x}` : String(x))), step: c.step, heading: c.topic };
  const xs = (v) => (c.x === "£" ? `£${v}` : `${v} ${c.x}`), yv = (v) => (c.y === "€" ? `€${fmt(v)}` : `${fmt(v)} ${c.y}`);
  return {
    prompt: forward ? `Use the graph. How much is ${xs(c.xs[k])} in ${c.y === "€" ? "euros" : c.y}?` : `Use the graph. How much is ${yv(ys[k])} in ${c.x === "£" ? "pounds" : c.x}?`,
    input: "number",
    answer: forward ? ys[k] : c.xs[k],
    picture,
    why: forward ? `Go up from ${xs(c.xs[k])} to the line, then across: ${yv(ys[k])}.` : `Go across from ${yv(ys[k])} to the line, then down: ${xs(c.xs[k])}.`,
    hint: forward ? "Find the amount along the bottom, go up to the line, then across to the scale." : "Find the amount on the scale up the side, go across to the line, then down.",
    steps: forward ? [`Find ${xs(c.xs[k])} along the bottom.`, "Go straight up to the line, then across to the scale.", `It reads ${fmt(ys[k])}: ${yv(ys[k])}.`] : [`Find ${yv(ys[k])} on the scale up the side.`, "Go across to the line, then straight down.", `It reads ${c.xs[k]}: ${xs(c.xs[k])}.`],
    mistakes: tidy([{ answer: forward ? c.xs[k] : ys[k], key: "wrong-axis", label: "Reads the wrong axis on a graph", says: forward ? "That's the number you started with. Read the scale up the side." : "That's the number you started with. Read the numbers along the bottom." }], forward ? ys[k] : c.xs[k]),
  };
}

function mean({ int, pick }) {
  const n = int(3, 6);
  const avg = int(3, 30);
  let vals;
  do {
    vals = Array.from({ length: n - 1 }, () => avg + int(-avg + 1, 12));
    vals.push(avg * n - vals.reduce((a, b) => a + b, 0));
  } while (vals[n - 1] <= 0 || new Set(vals).size < 2);
  const name = pick(NAMES);
  if (pick([true, true, false])) {
    const sum = vals.reduce((a, b) => a + b, 0);
    const sorted = vals.slice().sort((a, b) => a - b);
    return {
      prompt: `${name} scored ${vals.join(", ")} in ${n} games. What was the mean score?`,
      input: "number",
      answer: avg,
      why: `Add the scores, ${sum}, and share them equally between ${n} games: ${sum} ÷ ${n} = ${avg}.`,
      hint: "The mean shares the total out equally. Add them all up, then divide by how many there are.",
      steps: [`Add them up: ${vals.join(" + ")} = ${sum}.`, `There are ${n} scores, so divide by ${n}: ${sum} ÷ ${n} = ${avg}.`, `The mean score is ${avg}.`],
      mistakes: tidy([
        { answer: sum, key: "forgot-divide", label: "Adds the numbers but forgets to divide when finding the mean", says: `That's the total. Share it between the ${n} games: divide by ${n}.` },
        ...(n % 2 ? [{ answer: sorted[(n - 1) / 2], key: "median-not-mean", label: "Gives the middle number instead of the mean", says: "That's the middle score. The mean shares the total equally." }] : []),
        ...(sum % (n - 1) === 0 ? [{ answer: sum / (n - 1), key: "wrong-count", label: "Divides by the wrong number when finding the mean", says: `There are ${n} scores, so divide by ${n}.` }] : []),
      ], avg),
    };
  }
  const known = vals.slice(0, n - 1), missing = vals[n - 1];
  const total = avg * n;
  return {
    prompt: `The mean of ${n} numbers is ${avg}. ${n - 1} of the numbers are ${known.join(", ")}. What is the missing number?`,
    input: "number",
    answer: missing,
    why: `A mean of ${avg} over ${n} numbers means a total of ${avg} × ${n} = ${total}. ${total} − ${known.reduce((a, b) => a + b, 0)} = ${missing}.`,
    hint: "Work out the total first: mean × how many numbers.",
    steps: [`The total is the mean × how many: ${avg} × ${n} = ${total}.`, `The known numbers add up to ${known.reduce((a, b) => a + b, 0)}.`, `${total} − ${known.reduce((a, b) => a + b, 0)} = ${missing}.`],
    mistakes: tidy([{ answer: avg, key: "mean-as-missing", label: "Gives the mean as the missing number", says: "The missing number isn't always the mean. Work out the total first." },
      { answer: avg * (n - 1) - known.reduce((a, b) => a + b, 0), key: "wrong-count", label: "Divides by the wrong number when finding the mean", says: `There are ${n} numbers altogether, so the total is ${avg} × ${n}.` }], missing),
  };
}

/* ---------- The skills ---------- */

const st = (year) => ({ year, strand: "statistics" });
const Y3_PRESENT = "Interpret and present data using bar charts, pictograms and tables.";
const Y4_PRESENT = "Interpret and present discrete and continuous data using appropriate graphical methods, including bar charts and time graphs.";

export const STATISTICS = [
  { ...st(3), id: "y3-st-pictograms", title: "Read pictograms", statement: Y3_PRESENT, make: pictogram },
  { ...st(3), id: "y3-st-bar-charts", title: "Read bar charts with scales", statement: Y3_PRESENT, make: barChart },
  { ...st(3), id: "y3-st-present", title: "Check a bar chart against a table", statement: Y3_PRESENT, make: presentBars },
  { ...st(3), id: "y3-st-questions", title: "How many more? How many altogether?",
    statement: "Solve one-step and two-step questions using information presented in scaled bar charts and pictograms and tables.",
    make: (t) => questions(t, { year: 3 }) },

  { ...st(4), id: "y4-st-time-graphs", title: "Read time graphs", statement: Y4_PRESENT, make: (t) => timeGraph(t, { year: 4 }) },
  { ...st(4), id: "y4-st-graph-choice", title: "Discrete and continuous data", statement: Y4_PRESENT, make: graphChoice },
  { ...st(4), id: "y4-st-problems", title: "Compare, total and difference problems",
    statement: "Solve comparison, sum and difference problems using information presented in bar charts, pictograms, tables and other graphs.",
    make: (t) => questions(t, { year: 4 }) },

  { ...st(5), id: "y5-st-line-graphs", title: "Line graph problems",
    statement: "Solve comparison, sum and difference problems using information presented in a line graph.",
    make: (t) => timeGraph(t, { year: 5 }) },
  { ...st(5), id: "y5-st-tables", title: "Complete and read tables",
    statement: "Complete, read and interpret information in tables, including timetables.", make: tables },

  { ...st(6), id: "y6-st-pie-charts", title: "Pie charts",
    statement: "Interpret and construct pie charts and line graphs and use these to solve problems.", make: pieChart },
  { ...st(6), id: "y6-st-line-graphs", title: "Conversion graphs",
    statement: "Interpret and construct pie charts and line graphs and use these to solve problems.", make: lineGraphY6 },
  { ...st(6), id: "y6-st-mean", title: "The mean",
    statement: "Calculate and interpret the mean as an average.", make: mean },
];
