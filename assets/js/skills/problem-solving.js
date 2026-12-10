/* Problem solving, Years 3 to 6: multi-step problems that mix strands, missing digit and working backwards puzzles,
   and "always, sometimes or never true?" reasoning.

   Problem solving isn't a heading of its own in the DfE programmes of study: it's one of the three aims of the
   mathematics curriculum, for every year. So every skill here quotes that aim word for word. The strand statements
   belong to their own skills in the other strands. The ready-to-progress criteria don't cover it. */

import { fmt, fmtMoney } from "../engine.js";
import { NAMES } from "./add-subtract.js";
import { tidy } from "./fractions.js";

const nb = (eq) => eq.replace(/ /g, " ");
const plural = (n, word) => `${n} ${word}${n === 1 ? "" : "s"}`;

/* ---------- Multi-step problems ---------- */

/** Each maker returns { prompt, answer, steps, why, hint, slips: [[answer, key, label, says]], unit?, money? }. */
const MULTI = {
  3: [
    ({ int, pick }) => {
      const n = pick(NAMES), a = int(12, 20), b = int(3, 7), c = int(2, 5);
      return { prompt: `${n} has £${a}. ${n} buys a book for £${b} and a game for £${c}. How much money is left?`, money: true, answer: a - b - c,
        steps: [`First take away the book: £${a} − £${b} = £${a - b}.`, `Then take away the game: £${a - b} − £${c} = £${a - b - c}.`],
        hint: "There are two things to pay for. Take each one away in turn.",
        slips: [[a - b, "one-step-only", "Does the first step of a word problem and stops", `That's what's left after the book. Don't forget the game.`], [a - b + c, "wrong-operation", "Adds when the problem needs taking away", "Buying something means the money goes down: take it away."]] };
    },
    ({ int, pick }) => {
      const n = pick(NAMES), k = int(2, 6), per = pick([4, 5, 8, 10]), g = int(3, 9);
      if (k * per <= g) return null;
      return { prompt: `${n} buys ${k} packs of stickers. Each pack has ${per} stickers. ${n} gives ${g} stickers to a friend. How many stickers does ${n} have now?`, answer: k * per - g,
        steps: [`${k} packs of ${per}: ${k} × ${per} = ${k * per} stickers.`, `Then ${g} are given away: ${k * per} − ${g} = ${k * per - g}.`],
        hint: "Work out how many stickers there are in all the packs first.",
        slips: [[k * per, "one-step-only", "Does the first step of a word problem and stops", `That's how many there were before ${n} gave some away.`], [k + per - g, "added-not-multiplied", "Adds when the problem needs multiplying", `${k} packs of ${per} means ${k} lots of ${per}: multiply.`]] };
    },
    ({ int }) => {
      const a = int(20, 45), b = int(5, 15), c = int(4, 18);
      return { prompt: `There are ${a} people on a bus. At the next stop, ${b} people get off and ${c} people get on. How many people are on the bus now?`, answer: a - b + c,
        steps: [`${b} get off: ${a} − ${b} = ${a - b}.`, `${c} get on: ${a - b} + ${c} = ${a - b + c}.`],
        hint: "Getting off means fewer people. Getting on means more.",
        slips: [[a - b, "one-step-only", "Does the first step of a word problem and stops", `Don't forget the ${c} people who got on.`], [a - b - c, "wrong-operation", "Takes away when the problem needs adding", "People getting on makes more, so add them."], [a + b + c, "wrong-operation", "Adds when the problem needs taking away", "People getting off makes fewer, so take them away."]] };
    },
    ({ int, pick }) => {
      const n = pick(NAMES), s = pick([2, 3, 4, 5]), w = int(3, 8), x = int(3, 9);
      if (s * w <= x) return null;
      return { prompt: `${n} saves £${s} every week for ${w} weeks, then spends £${x} on a present. How much money does ${n} have left?`, money: true, answer: s * w - x,
        steps: [`Saved: £${s} × ${w} = £${s * w}.`, `Spent £${x}: £${s * w} − £${x} = £${s * w - x}.`],
        hint: "Work out how much was saved altogether first.",
        slips: [[s * w, "one-step-only", "Does the first step of a word problem and stops", "That's what was saved. Now take away the present."], [s + w - x, "added-not-multiplied", "Adds when the problem needs multiplying", `£${s} every week for ${w} weeks is ${w} lots of £${s}: multiply.`]] };
    },
  ],
  4: [
    ({ int, pick }) => {
      const n = pick(NAMES), k = int(2, 4), p = pick([15, 25, 35, 45, 55, 65]), m = pick([1, 2, 5]);
      if (k * p >= m * 100) return null;
      return { prompt: `${n} buys ${k} pens at ${p}p each and pays with a £${m} coin. How much change does ${n} get, in pence?`, unit: "p", answer: m * 100 - k * p,
        steps: [`${k} pens at ${p}p: ${k} × ${p} = ${k * p}p.`, `£${m} is ${m * 100}p. Change: ${m * 100} − ${k * p} = ${m * 100 - k * p}p.`],
        hint: `Find the cost of all the pens. Then change £${m} into pence.`,
        slips: [[m * 100 - p, "one-step-only", "Uses one item's price when the problem has several", `${n} buys ${k} pens, not 1. Find the cost of all ${k}.`], [k * p, "one-step-only", "Does the first step of a word problem and stops", "That's the cost of the pens. Now find the change."], [m - k * p > 0 ? m - k * p : -1, "mixed-units", "Mixes pounds and pence", `£${m} is ${m * 100}p. Use pence for everything.`]] };
    },
    ({ int, pick }) => {
      const L = int(2, 5), k = int(2, 5), c = pick([25, 35, 40, 45, 55, 60, 75]);
      if (k * c >= L * 100) return null;
      return { prompt: `A ribbon is ${L} m long. ${k} pieces, each ${c} cm long, are cut from it. How much ribbon is left, in centimetres?`, unit: "cm", answer: L * 100 - k * c,
        steps: [`${k} pieces of ${c} cm: ${k} × ${c} = ${k * c} cm.`, `${L} m is ${L * 100} cm. Left: ${L * 100} − ${k * c} = ${L * 100 - k * c} cm.`],
        hint: "Change metres into centimetres, then take away all the pieces.",
        slips: [[L * 100 - c, "one-step-only", "Uses one item's price when the problem has several", `${k} pieces are cut, not 1.`], [k * c, "one-step-only", "Does the first step of a word problem and stops", "That's how much was cut off. How much is left?"]] };
    },
    ({ int, pick }) => {
      const kg = pick([1, 2]), k = int(2, 4), g = pick([150, 200, 225, 250, 300, 350, 400]);
      if (k * g >= kg * 1000) return null;
      return { prompt: `A bag holds ${kg} kg of flour. ${k} cakes are baked, each using ${g} g of flour. How much flour is left in the bag, in grams?`, unit: "g", answer: kg * 1000 - k * g,
        steps: [`${k} cakes use ${k} × ${g} = ${fmt(k * g)} g.`, `${kg} kg is ${fmt(kg * 1000)} g. Left: ${fmt(kg * 1000)} − ${fmt(k * g)} = ${fmt(kg * 1000 - k * g)} g.`],
        hint: "Change kilograms into grams, then take away the flour for all the cakes.",
        slips: [[kg * 1000 - g, "one-step-only", "Uses one item's price when the problem has several", `There are ${k} cakes, not 1.`], [kg * 100 - k * g > 0 ? kg * 100 - k * g : -1, "mixed-units", "Uses 100 g in a kilogram", "There are 1,000 g in 1 kg, not 100."]] };
    },
  ],
  5: [
    ({ int, pick }) => {
      const d = pick([4, 5, 8]), n = int(1, d - 1), T = d * int(20, 40), k = pick([15, 20, 25, 30]);
      const taken = (T * n) / d;
      if (taken + k >= T) return null;
      return { prompt: `A theatre has ${fmt(T)} seats. ${n}⁄${d} of them are sold in the morning, and ${k} more in the afternoon. How many seats are still empty?`, answer: T - taken - k,
        steps: [`1⁄${d} of ${fmt(T)} is ${fmt(T)} ÷ ${d} = ${fmt(T / d)}, so ${n}⁄${d} is ${fmt(T / d)} × ${n} = ${fmt(taken)}.`, `Add the afternoon: ${fmt(taken)} + ${k} = ${fmt(taken + k)} sold.`, `Empty: ${fmt(T)} − ${fmt(taken + k)} = ${fmt(T - taken - k)}.`],
        hint: `Find ${n}⁄${d} of ${fmt(T)} first: divide by ${d}, then multiply by ${n}.`,
        slips: [[T - taken, "one-step-only", "Leaves out a step of a multi-step problem", `Don't forget the ${k} seats sold in the afternoon.`], [taken + k, "found-sold", "Answers a different question from the one asked", "That's how many were sold. The question asks how many are empty."], ...(n > 1 ? [[T - T / d - k, "unit-fraction-only", "Finds one part of a fraction but forgets to multiply by the top number", `That uses 1⁄${d}. ${n}⁄${d} is ${n} times as many.`]] : [])] };
    },
    ({ int, pick }) => {
      const n = pick(NAMES), m = pick([20, 25, 30, 35, 40]), s = pick([45, 50, 60, 75]), H = pick([3, 4]);
      const total = 5 * m + s;
      if (total >= H * 60) return null;
      return { prompt: `${n} practises the piano for ${m} minutes every day from Monday to Friday, and ${s} minutes on Saturday. How many more minutes does ${n} need to reach ${H} hours for the week?`, unit: "min", answer: H * 60 - total,
        steps: [`Monday to Friday is 5 days: 5 × ${m} = ${5 * m} minutes.`, `Add Saturday: ${5 * m} + ${s} = ${total} minutes.`, `${H} hours is ${H * 60} minutes, so ${H * 60} − ${total} = ${H * 60 - total} more.`],
        hint: "Find the total time first. Then change the hours into minutes.",
        slips: [[H * 100 - total > 0 ? H * 100 - total : -1, "hours-as-100", "Uses 100 minutes in an hour", "There are 60 minutes in an hour, not 100."], [H * 60 - 5 * m, "one-step-only", "Leaves out a step of a multi-step problem", "Don't forget Saturday."], [total, "one-step-only", "Does the first step of a word problem and stops", "That's the time so far. How many more minutes are needed?"]] };
    },
    ({ int, pick }) => {
      const adult = pick([8.5, 9.5, 10.5, 12.5]), child = pick([4, 5, 6]), A = int(1, 2), C = int(2, 3);
      const cost = adult * A + child * C;
      const pay = cost < 40 ? 40 : 50;
      return { prompt: `Zoo tickets cost £${fmtMoney(adult)} for an adult and £${child} for a child. ${A} ${A === 1 ? "adult" : "adults"} and ${C} children go, and they pay with £${pay}. How much change do they get?`, money: true, keys: ["."], answer: Math.round((pay - cost) * 100) / 100,
        steps: [`Adults: £${fmtMoney(adult)} × ${A} = £${fmtMoney(adult * A)}. Children: £${child} × ${C} = £${child * C}.`, `Total: £${fmtMoney(adult * A)} + £${child * C} = £${fmtMoney(cost)}.`, `Change: £${pay} − £${fmtMoney(cost)} = £${fmtMoney(pay - cost)}.`],
        hint: "Work out the adults' tickets and the children's tickets, add them, then find the change.",
        slips: [[Math.round((pay - adult - child) * 100) / 100, "one-of-each", "Uses one item's price when the problem has several", `There ${A === 1 ? "is 1 adult" : `are ${A} adults`} and ${C} children. Multiply each price by how many.`], [cost, "one-step-only", "Does the first step of a word problem and stops", "That's what the tickets cost. Now find the change."]] };
    },
  ],
  6: [
    ({ pick }) => {
      const P = pick([40, 60, 80, 120, 160, 200]), p = pick([10, 20, 25, 50]), v = pick([5, 10, 15]);
      const sale = (P * (100 - p)) / 100;
      return { prompt: `A coat costs £${P}. In the sale it has ${p}% off, and then a £${v} voucher is used. How much is paid for the coat?`, money: true, answer: sale - v,
        steps: [`${p}% of £${P} is £${(P * p) / 100}.`, `Sale price: £${P} − £${(P * p) / 100} = £${sale}.`, `Use the voucher: £${sale} − £${v} = £${sale - v}.`],
        hint: `Find ${p}% of £${P} and take it off. Then take off the voucher.`,
        slips: [[sale, "one-step-only", "Leaves out a step of a multi-step problem", `Don't forget the £${v} voucher.`], [(P * p) / 100 - v > 0 ? (P * p) / 100 - v : -1, "found-the-percentage", "Uses the amount taken off as the price", `£${(P * p) / 100} is the amount taken off, not the sale price.`], [P - p - v, "took-off-number", "Takes the percentage away as a number", `${p}% isn't £${p}: it means ${p} out of every 100.`]] };
    },
    ({ int, pick }) => {
      const q = pick([50, 75, 100, 125]), N = int(6, 20), bag = 500;
      const need = q * N, bags = Math.ceil(need / bag);
      if (need % bag === 0) return null;
      return { prompt: `A bread recipe uses ${q} g of flour for each person. Flour comes in ${bag} g bags. How many bags are needed to make bread for ${N} people?`, answer: bags,
        steps: [`Flour needed: ${q} × ${N} = ${fmt(need)} g.`, `${fmt(need)} ÷ ${bag} = ${Math.floor(need / bag)} remainder ${need % bag}.`, `The extra ${need % bag} g needs another bag, so ${bags} bags.`],
        hint: "Find the total flour first. Then think about what to do with a remainder.",
        slips: [[Math.floor(need / bag), "rounded-down", "Rounds down when the context needs rounding up", `${Math.floor(need / bag)} bags isn't quite enough: there's ${need % bag} g still to find.`], [need, "one-step-only", "Does the first step of a word problem and stops", "That's the flour needed in grams. How many bags is that?"]] };
    },
    ({ int, pick }) => {
      const [a, b] = pick([[2, 3], [3, 2], [1, 2], [3, 4], [2, 5]]), k = pick([2, 3, 4]);
      const unit = int(1, 4) * k, T = (a + b) * unit, girls = b * unit;
      return { prompt: `In a class of ${T} children, there are ${a} ${a === 1 ? "boy" : "boys"} for every ${b} girls. 1⁄${k} of the girls walk to school. How many girls walk to school?`, answer: girls / k,
        steps: [`There are ${a} + ${b} = ${a + b} parts, so 1 part is ${T} ÷ ${a + b} = ${unit}.`, `Girls: ${b} × ${unit} = ${girls}.`, `1⁄${k} of ${girls} is ${girls} ÷ ${k} = ${girls / k}.`],
        hint: "Find how many girls there are first, using the parts.",
        slips: [[girls, "one-step-only", "Leaves out a step of a multi-step problem", `That's all the girls. Only 1⁄${k} of them walk.`], [T / k, "whole-class", "Uses the whole class instead of the group asked about", `1⁄${k} of the girls, not of the whole class.`], [b * unit === T / 2 ? -1 : T / 2 / k, "shared-equally", "Shares equally when the shares aren't equal", `Boys and girls aren't half each: there are ${a} boys for every ${b} girls.`]] };
    },
    ({ int, pick }) => {
      const n = pick(NAMES), s = pick([4, 5, 6, 8, 10]), w = pick([4, 5, 8, 10, 12]), p = pick([25, 50, 75, 10, 20]);
      const saved = s * w, spent = (saved * p) / 100;
      if (!Number.isInteger(spent)) return null;
      return { prompt: `${n} saves £${s} a week for ${w} weeks, then spends ${p}% of the savings on a bike helmet. How much money is left?`, money: true, answer: saved - spent,
        steps: [`Saved: £${s} × ${w} = £${saved}.`, `${p}% of £${saved} is £${spent}.`, `Left: £${saved} − £${spent} = £${saved - spent}.`],
        hint: "Find the total saved first. Then find the percentage and take it away.",
        slips: [[spent, "found-the-percentage", "Gives the percentage spent instead of what's left", "That's what was spent on the helmet. How much is left?"], [saved, "one-step-only", "Does the first step of a word problem and stops", "That's what was saved. Now take away what was spent."]] };
    },
  ],
};

function multiStep(year) {
  return (t) => {
    let m; do { m = t.pick(MULTI[year])(t); } while (!m);
    return {
      prompt: m.prompt,
      input: "number",
      ...(m.unit ? { unit: m.unit } : {}),
      ...(m.money ? { money: true } : {}),
      ...(m.keys ? { keys: m.keys } : {}),
      answer: m.answer,
      why: m.steps[m.steps.length - 1],
      hint: m.hint,
      steps: m.steps,
      mistakes: tidy(m.slips.map(([answer, key, label, says]) => ({ answer: Math.round(answer * 100) / 100, key, label, says })), m.answer),
    };
  };
}

/* ---------- Puzzles ---------- */

/** Replace one digit of a number with a shape: place 0 is the ones. */
const hide = (n, place, shape) => { const s = String(n); const i = s.length - 1 - place; return s.slice(0, i) + shape + s.slice(i + 1); };
const digit = (n, place) => Math.floor(n / 10 ** place) % 10;

function missingDigits({ int, pick }) {
  const add = pick([true, false]);
  let X, Y, R;
  do {
    if (add) { X = int(12, 89); Y = int(12, 89); R = X + Y; } else { X = int(30, 99); Y = int(11, X - 10); R = X - Y; }
  } while (R >= 100 || R < 10 || digit(Y, 1) === 0);
  const a = digit(X, 0), b = digit(Y, 1);
  const carry = add ? a + digit(Y, 0) >= 10 : a < digit(Y, 0);
  const eq = nb(`${hide(X, 0, "▲")} ${add ? "+" : "−"} ${hide(Y, 1, "■")} = ${R}`);
  const ones = add ? `▲ + ${digit(Y, 0)} ends in ${digit(R, 0)}, so ▲ = ${a} (${a} + ${digit(Y, 0)} = ${a + digit(Y, 0)}${carry ? ", so carry 1 ten" : ""}).`
    : `▲ − ${digit(Y, 0)} ends in ${digit(R, 0)}, so ▲ = ${a}${carry ? ` (exchange a ten: 1${a} − ${digit(Y, 0)} = ${10 + a - digit(Y, 0)})` : ""}.`;
  const tens = add ? `Tens: ${digit(X, 1)} + ■${carry ? " + 1" : ""} = ${digit(R, 1)}, so ■ = ${b}.` : `Tens: ${digit(X, 1)}${carry ? " − 1" : ""} − ■ = ${digit(R, 1)}, so ■ = ${b}.`;
  return {
    prompt: `${eq}. Each shape stands for a missing digit. What are the missing digits?`,
    speak: `${hide(X, 0, " triangle")} ${add ? "plus" : "minus"} square ${digit(Y, 0)} equals ${R}. Each shape stands for a missing digit. What are the missing digits?`,
    input: "pair",
    names: ["▲", "■"],
    answer: { x: a, y: b },
    why: `${X} ${add ? "+" : "−"} ${Y} = ${R}.`,
    hint: carry ? `Start with the ones. Watch out: ${add ? "the ones make 10 or more, so there's a ten to carry" : "you'll need to exchange a ten"}.` : "Start with the ones column, then do the tens.",
    steps: [ones, tens, `Check: ${X} ${add ? "+" : "−"} ${Y} = ${R}. So ▲ = ${a}, ■ = ${b}.`],
    mistakes: [
      // Forgetting the carried or exchanged ten makes ■ one too big.
      ...(carry && b + 1 <= 9 ? [{ answer: { x: a, y: b + 1 }, key: "forgot-carry", label: "Forgets to carry or exchange in a missing digit puzzle", says: add ? "Don't forget the ten you carried from the ones." : "Don't forget the ten you exchanged for the ones." }] : []),
      ...(a !== b ? [{ answer: { x: b, y: a }, key: "swapped-unknowns", label: "Swaps the two unknowns", says: "Check which digit goes with which shape: ▲ is in the first number, ■ in the second." }] : []),
    ].filter((m) => !(m.answer.x === a && m.answer.y === b)),
  };
}

function missingDigitTimes({ int, pick }) {
  let A, m, place, d, count;
  do {
    A = pick([int(12, 99), int(102, 499)]); m = int(3, 9);
    place = int(0, String(A).length - 1); d = digit(A, place);
    const P = A * m;
    count = 0;
    for (let g = place === String(A).length - 1 ? 1 : 0; g <= 9; g++) if ((A - d * 10 ** place + g * 10 ** place) * m === P) count++;
  } while (count !== 1);
  const P = A * m;
  const shown = hide(A, place, "■");
  const order = pick([true, false]);
  return {
    prompt: `${nb(order ? `${shown} × ${m} = ${fmt(P)}` : `${m} × ${shown} = ${fmt(P)}`)}. What is the missing digit?`,
    input: "number",
    answer: d,
    why: `${fmt(P)} ÷ ${m} = ${A}, so the missing digit is ${d}.`,
    hint: "Division undoes multiplication. What do you get if you divide the answer?",
    steps: [`Undo the × ${m}: ${fmt(P)} ÷ ${m} = ${A}.`, `${A} fits ${shown}, so the missing digit is ${d}.`, `Check: ${A} × ${m} = ${fmt(P)}.`],
    mistakes: tidy([
      { answer: A, key: "whole-number", label: "Gives the whole number instead of the missing digit", says: `${A} is the whole number. Which digit goes in the box?` },
      { answer: digit(P, place), key: "copied-digit", label: "Copies a digit from the answer", says: `The digits of the answer don't line up with the digits of the number. Divide: ${fmt(P)} ÷ ${m}.` },
    ], d),
  };
}

/** Steps of a "think of a number" puzzle: [words, do, undo, undo words]. */
const OPS = {
  add: (k) => [`add ${k}`, (v) => v + k, (v) => v - k, `take away ${k}`],
  sub: (k) => [`take away ${k}`, (v) => v - k, (v) => v + k, `add ${k}`],
  mul: (k) => [k === 2 ? "double it" : `multiply it by ${k}`, (v) => v * k, (v) => v / k, k === 2 ? "halve it" : `divide by ${k}`],
  div: (k) => [k === 2 ? "halve it" : `divide it by ${k}`, (v) => v / k, (v) => v * k, k === 2 ? "double it" : `multiply by ${k}`],
};

function thinkOfANumber(count) {
  return ({ int, pick }) => {
    let start, ops, end;
    do {
      start = int(2, 30);
      ops = [];
      const kinds = [];
      for (let i = 0; i < count; i++) {
        const kind = pick(["add", "sub", "mul", "div"]);
        kinds.push(kind);
        ops.push(OPS[kind](kind === "mul" || kind === "div" ? int(2, 5) : int(3, 25)));
      }
      let v = start, ok = true;
      for (const o of ops) { v = o[1](v); if (!Number.isInteger(v) || v < 1) ok = false; }
      end = v;
      if (ok && new Set(kinds).size < count) ok = false; // no two steps of the same kind
      if (ok) break;
    } while (true);
    const words = ops.map((o) => o[0]);
    const said = count === 2 ? `${words[0]}, then ${words[1]}` : `${words.slice(0, -1).join(", ")}, then ${words[count - 1]}`;
    const undo = ops.slice().reverse();
    const trail = [];
    let v = end;
    for (const o of undo) { const nv = o[2](v); trail.push(`Undo "${o[0]}": ${o[3]}. ${fmt(v)} → ${fmt(nv)}.`); v = nv; }
    // Slips: doing the steps forwards on the answer, or undoing them in the wrong order.
    let fw = end; for (const o of ops) fw = o[1](fw);
    let wrongOrder = end; for (const o of ops) wrongOrder = o[2](wrongOrder);
    return {
      prompt: `I think of a number. I ${said}. The answer is ${end}. What was my number?`,
      input: "number",
      answer: start,
      why: `Undo each step, starting from the last one: you get back to ${start}.`,
      hint: "Work backwards from the answer. Undo the last step first, and do the opposite of each step.",
      steps: [...trail, `So the number was ${start}. Check: ${[start, ...ops.map((o, i) => { let x = start; for (const p of ops.slice(0, i + 1)) x = p[1](x); return x; })].map(fmt).join(" → ")}.`],
      mistakes: tidy([
        { answer: Number.isInteger(fw) ? fw : -1, key: "went-forwards", label: "Does the steps forwards instead of undoing them", says: "That does the steps again. Do the opposite of each step, and start from the last one." },
        { answer: Number.isInteger(wrongOrder) ? wrongOrder : -1, key: "wrong-order", label: "Undoes the steps in the wrong order", says: "Undo the last step first, then work back to the first one." },
      ], start),
    };
  };
}

function spentMoney({ int, pick }) {
  const n = pick(NAMES);
  const [part, frac] = pick([[2, "half"], [3, "a third"], [4, "a quarter"]]);
  const k = int(2, 9), left = int(3, 15);
  const afterFrac = left + k;
  if (afterFrac % (part - 1) !== 0) return spentMoney({ int, pick });
  const start = (afterFrac / (part - 1)) * part;
  const thing = pick(["a book", "a football", "a jigsaw", "a T-shirt"]);
  return {
    prompt: `${n} spends ${frac} of their money on ${thing}, then £${k} on lunch, and has £${left} left. How much money did ${n} start with?`,
    input: "number",
    money: true,
    answer: start,
    why: `Before lunch there was £${left} + £${k} = £${afterFrac}. That's ${part - 1}⁄${part} of the money, so ${n} started with £${start}.`,
    hint: "Work backwards. Add the lunch back on first.",
    steps: [`Undo the lunch: £${left} + £${k} = £${afterFrac}.`, part === 2 ? `That's the half that was left, so double it: £${afterFrac} × 2 = £${start}.` : `That's the ${part - 1}⁄${part} that was left after spending ${frac}. 1⁄${part} is £${afterFrac} ÷ ${part - 1} = £${afterFrac / (part - 1)}.`, ...(part === 2 ? [] : [`The whole: £${afterFrac / (part - 1)} × ${part} = £${start}.`]), `${n} started with £${start}.`],
    mistakes: tidy([
      { answer: afterFrac, key: "one-step-only", label: "Undoes one step but not the other", says: `£${afterFrac} is what was left before lunch. Now undo spending ${frac}.` },
      { answer: (left * part) + k, key: "wrong-order", label: "Undoes the steps in the wrong order", says: "Undo the last step first: add the lunch back on before you undo the fraction." },
      ...(part > 2 ? [{ answer: afterFrac * part, key: "fraction-left", label: "Treats the part that's left as one part of the fraction", says: `After spending ${frac}, ${part - 1}⁄${part} is left, not 1⁄${part}.` }] : []),
    ], start),
  };
}

/* ---------- Always, sometimes or never ---------- */

const TRUTH = ["Always true", "Sometimes true", "Never true"];
const evenOdd = (int, odd) => int(1, 24) * 2 - (odd ? 1 : 0);
const factorCount = (n) => { let c = 0; for (let i = 1; i <= n; i++) if (n % i === 0) c++; return c; };
const PRIMES = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47];

/** Each returns { text, truth: 0 always, 1 sometimes, 2 never, why }. */
const REASONING = {
  3: [
    (int) => { const a = evenOdd(int, true), b = evenOdd(int, true); return { text: `Adding two odd numbers, like ${a} and ${b}, gives an even number.`, truth: 0, why: `Two odd numbers each have 1 left over, and the two leftovers make a pair. ${a} + ${b} = ${a + b}, which is even.` }; },
    (int) => { const a = evenOdd(int, true), b = evenOdd(int, false); return { text: `Adding an odd number and an even number, like ${a} and ${b}, gives an even number.`, truth: 2, why: `The odd number has 1 left over, and nothing pairs with it. ${a} + ${b} = ${a + b}, which is odd.` }; },
    (int) => { const a = evenOdd(int, false), b = evenOdd(int, false); return { text: `Adding two even numbers, like ${a} and ${b}, gives a number in the 4 times table.`, truth: 1, why: `It depends on the numbers: 2 + 2 = 4 is in the 4 times table, but 2 + 4 = 6 isn't.` }; },
    (int) => { const n = int(1, 12) * 10; return { text: `A number in the 10 times table, like ${n}, is also in the 5 times table.`, truth: 0, why: `10 is 2 fives, so every number in the 10 times table is in the 5 times table too: ${n} = ${n / 5} × 5.` }; },
    (int) => { const n = int(1, 12) * 5; return { text: `A number in the 5 times table, like ${n}, is also in the 10 times table.`, truth: 1, why: `10, 20 and 30 are, but 5, 15 and 25 aren't.` }; },
    (int) => { const n = int(1, 12) * 4; return { text: `A number in the 4 times table, like ${n}, is odd.`, truth: 2, why: `4 is even, and adding 4 to an even number always gives an even number. So every number in the 4 times table is even.` }; },
    (int) => { const n = int(100, 999); return { text: `A 3-digit number, like ${n}, is bigger than any 2-digit number.`, truth: 0, why: `The smallest 3-digit number is 100, and the biggest 2-digit number is 99.` }; },
    (int) => { const n = int(11, 89); return { text: `Adding 10 to a number, like ${n}, changes its ones digit.`, truth: 2, why: `Adding 10 changes the tens, not the ones: ${n} + 10 = ${n + 10}. The ones digit is still ${n % 10}.` }; },
  ],
  4: [
    (int, pick) => {
      const a = pick([4, 6, 8, 9, 10, 12]), b = pick([2, 3, 4, 5, 6].filter((x) => x < a)), n = a * int(2, 9);
      const always = a % b === 0;
      let l = a; while (l % b) l += a;
      return { text: `A multiple of ${a}, like ${n}, is also a multiple of ${b}.`, truth: always ? 0 : 1, why: always ? `${a} = ${a / b} × ${b}, so every multiple of ${a} is a multiple of ${b} too.` : `${l} is a multiple of both, but ${a} itself isn't a multiple of ${b}.` };
    },
    (int) => { const a = int(2, 9), b = int(2, 9); return { text: `When you multiply two whole numbers, like ${a} and ${b}, the answer is bigger than both of them.`, truth: 1, why: `${a} × ${b} = ${a * b} is bigger than both, but 1 × 5 = 5 isn't bigger than 5.` }; },
    (int) => { const a = int(1, 10) * 2 - 1, b = int(1, 10) * 2 - 1; return { text: `Multiplying two odd numbers, like ${a} and ${b}, gives an odd number.`, truth: 0, why: `An odd number of odd groups always leaves 1 over: ${a} × ${b} = ${a * b}, which is odd.` }; },
    (int) => { const n = 9 * int(2, 30); const s = String(n).split("").reduce((x, y) => x + Number(y), 0); return { text: `The digits of a number in the 9 times table, like ${n}, add up to a multiple of 9.`, truth: 0, why: `It works for every multiple of 9: for ${n}, ${String(n).split("").join(" + ")} = ${s}.` }; },
    (int) => { const w = int(2, 12), h = int(2, 12); return { text: `A rectangle, like one ${w} cm by ${h} cm, has 4 right angles.`, truth: 0, why: "Every rectangle has 4 right angles: that's part of what makes it a rectangle." }; },
    () => { return { text: "A quadrilateral, a shape with 4 straight sides, has 4 right angles.", truth: 1, why: "Squares and rectangles do, but a kite or a parallelogram doesn't." }; },
    (int) => { const n = int(2, 99); return { text: `Multiplying a whole number, like ${n}, by 1 makes it bigger.`, truth: 2, why: `Multiplying by 1 leaves a number the same: ${n} × 1 = ${n}.` }; },
  ],
  5: [
    (int, pick) => { const p = pick(PRIMES); return { text: `A prime number, like ${p}, is odd.`, truth: 1, why: `Most prime numbers are odd, like 7 and 13, but 2 is prime and even.` }; },
    (int) => { const r = int(2, 12), n = r * r; return { text: `A square number, like ${n}, has an odd number of factors.`, truth: 0, why: `Factors come in pairs, but one pair of a square number is a number times itself, so it's only counted once. ${n} has ${factorCount(n)} factors.` }; },
    (int, pick) => { const p = pick(PRIMES), q = pick(PRIMES); return { text: `Adding two prime numbers, like ${p} and ${q}, gives an even number.`, truth: 1, why: `3 + 5 = 8 is even, but 2 + 3 = 5 is odd.` }; },
    (int) => { const b = int(2, 12), a = b + int(1, 9); return { text: `A fraction whose top number is bigger than its bottom number, like ${a}⁄${b}, is bigger than 1.`, truth: 0, why: `${b}⁄${b} is 1 whole, and ${a}⁄${b} has more parts than that.` }; },
    (int) => { const a = int(1, 9), b = int(1, 9); return { text: `Multiplying a number by 10, like ${a}.${b} × 10, moves its digits one place to the left.`, truth: 0, why: `Each digit becomes worth 10 times as much: ${a}.${b} × 10 = ${a}${b}.` }; },
    (int) => { const a = int(3, 12), n = a * int(2, 6); return { text: `A multiple of ${a}, like ${n}, is a factor of ${a}.`, truth: 1, why: `${a} is both a multiple and a factor of ${a}, but ${a * 2} is a multiple of ${a} and not a factor of it.` }; },
    (int) => { const n = int(1, 9) * 10 + 5; return { text: `A number ending in 5, like ${n}, is a prime number.`, truth: 1, why: `5 is prime, but every other number ending in 5 can be divided by 5, like ${n} = ${n / 5} × 5.` }; },
    (int) => { const n = int(1, 99) * 10; return { text: `A whole number ending in 0, like ${n}, is a multiple of 2, 5 and 10.`, truth: 0, why: `A number ending in 0 is a multiple of 10, and 10 = 2 × 5, so it's a multiple of 2 and 5 too.` }; },
  ],
  6: [
    (int) => { const n = int(1, 50); return { text: `For a whole number n, like n = ${n}, 2n is even.`, truth: 0, why: `2n means 2 lots of n, so it always makes pairs: when n = ${n}, 2n = ${2 * n}.` }; },
    (int) => { const n = int(1, 20); return { text: `For a whole number n, like n = ${n}, 3n is bigger than n + 3.`, truth: 1, why: `When n = 1, 3n = 3 and n + 3 = 4, so it's not. When n = 2, 3n = 6 and n + 3 = 5, so it is.` }; },
    (int) => { const a = int(91, 130), b = int(91, 130); return { text: `A triangle can have two obtuse angles, like ${a}° and ${b}°.`, truth: 2, why: `Two obtuse angles add up to more than 180°, but all three angles of a triangle add up to exactly 180°. ${a}° + ${b}° = ${a + b}°.` }; },
    (int) => { const t = int(3, 15); return { text: `An isosceles triangle, with two equal sides of ${t} cm, has a right angle.`, truth: 1, why: `One with angles 45°, 45° and 90° does, but one with angles 70°, 70° and 40° doesn't.` }; },
    (int) => { const P = int(1, 9) * 100; return { text: `Increasing £${P} by 10%, then decreasing the answer by 10%, gets you back to £${P}.`, truth: 2, why: `The 10% taken off is 10% of a bigger amount. £${P} + £${P / 10} = £${P * 1.1}, then £${P * 1.1} − £${P * 0.11} = £${fmtMoney(P * 0.99)}.` }; },
    (int, pick) => { const p = pick([10, 20, 25, 50, 75, 90]), N = int(2, 30) * 20; return { text: `Finding ${p}% of an amount, like ${p}% of ${N}, gives less than the amount you started with.`, truth: 0, why: `${p}% is less than 100%, the whole amount. ${p}% of ${N} is ${(N * p) / 100}.` }; },
    (int) => { const a = int(1, 9); return { text: `The mean of a set of numbers, like ${a}, ${a + 2} and ${a + 7}, is one of the numbers in the set.`, truth: 1, why: `The mean of 2, 4 and 6 is 4, which is in the set. The mean of 1, 2 and 6 is 3, which isn't.` }; },
    (int) => { const n = int(3, 99); return { text: `Halving a number, like ${n}, and then doubling the answer gets you back to ${n}.`, truth: 0, why: `Doubling undoes halving: half of ${n} is ${fmt(n / 2)}, and double that is ${n}.` }; },
  ],
};

function reasoning(year) {
  return ({ int, pick }) => {
    const r = pick(REASONING[year])(int, pick);
    const answer = TRUTH[r.truth];
    const label = (t) => (r.truth === 1 && t === 0 ? "Decides from one example that something is always true"
      : r.truth === 1 ? "Misses the examples where a statement does hold"
      : "Decides always, sometimes or never without testing examples");
    return {
      prompt: `“${r.text}” Is this always, sometimes or never true?`,
      input: "choice",
      answer,
      options: TRUTH.map((v) => ({ value: v, label: v })),
      why: r.why,
      hint: "Test a few examples. If you find one that works and one that doesn't, it's sometimes true.",
      steps: ["Try some examples, including small and unusual ones like 1, 2 and 0.", r.why, `So it's ${answer.toLowerCase()}.`],
      mistakes: TRUTH.map((t, i) => [t, i]).filter(([t]) => t !== answer).map(([t, i]) => ({ answer: t, key: "always-sometimes-never", label: label(i), says: r.why })),
    };
  };
}

/* ---------- The skills ---------- */

const AIM = "Solve problems by applying their mathematics to a variety of routine and non-routine problems with increasing sophistication, including breaking down problems into a series of simpler steps and persevering in seeking solutions.";
const ps = (year) => ({ year, strand: "problem-solving", statement: AIM });

export const PROBLEM_SOLVING = [
  { ...ps(3), id: "y3-ps-multi-step", title: "Two-step problems", make: multiStep(3) },
  { ...ps(3), id: "y3-ps-missing-digits", title: "Missing digit puzzles", make: missingDigits },
  { ...ps(3), id: "y3-ps-reasoning", title: "Always, sometimes or never?", make: reasoning(3) },
  { ...ps(4), id: "y4-ps-multi-step", title: "Two-step problems with measures", make: multiStep(4) },
  { ...ps(4), id: "y4-ps-work-backwards", title: "Work backwards", make: thinkOfANumber(2) },
  { ...ps(4), id: "y4-ps-reasoning", title: "Always, sometimes or never?", make: reasoning(4) },
  { ...ps(5), id: "y5-ps-multi-step", title: "Multi-step problems", make: multiStep(5) },
  { ...ps(5), id: "y5-ps-missing-digits", title: "Missing digits in multiplication", make: missingDigitTimes },
  { ...ps(5), id: "y5-ps-reasoning", title: "Always, sometimes or never?", make: reasoning(5) },
  { ...ps(6), id: "y6-ps-multi-step", title: "Multi-step problems with percentages and ratio", make: multiStep(6) },
  { ...ps(6), id: "y6-ps-work-backwards", title: "Work backwards through several steps", make: (t) => (t.int(1, 3) === 1 ? spentMoney(t) : thinkOfANumber(3)(t)) },
  { ...ps(6), id: "y6-ps-reasoning", title: "Always, sometimes or never?", make: reasoning(6) },
];
