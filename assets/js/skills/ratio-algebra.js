/* Ratio and algebra, Year 6: scaling, "for every" problems, percentages, similar shapes, unequal sharing, formulae,
   sequences, missing numbers, two unknowns and combinations.

   Every skill quotes its statement from the DfE mathematics programmes of study word for word (without the bracketed
   examples). Ready-to-progress codes: 6AS/MD–3 ("solve problems involving ratio relationships") for the ratio
   problems, and 6AS/MD–4 ("solve problems with 2 unknowns") for pairs of unknowns.

   Ratios are said with "for every", not written with a colon like 2:5. Colon notation is taught at Key Stage 3; the
   Year 6 programme of study talks about the relative sizes of two quantities. */

import { fmt, gcd, fmtMoney } from "../engine.js";
import { NAMES } from "./add-subtract.js";
import { tidy, twoNames } from "./fractions.js";

const cap = (s) => s[0].toUpperCase() + s.slice(1);
/** An equation that stays on one line: its spaces don't break. */
const nb = (eq) => eq.replace(/ /g, "\u00a0");
const times = (k) => ({ 2: "twice", 3: "3 times", 4: "4 times", 5: "5 times", 6: "6 times" }[k]);
const ordinal = (n) => `${n}${n % 100 >= 11 && n % 100 <= 13 ? "th" : { 1: "st", 2: "nd", 3: "rd" }[n % 10] ?? "th"}`;

/* ---------- Ratio and proportion ---------- */

/** Recipes where the amount for one person isn't a whole number, so scaling goes through a group of people. */
const RECIPE_ITEMS = [
  { food: "pancakes", item: "eggs", unit: "", per: [1, 2, 3] },
  { food: "pancakes", item: "flour", unit: "g", per: [50, 75, 100, 150] },
  { food: "a fruit salad", item: "strawberries", unit: "", per: [5, 6, 8, 10] },
  { food: "a smoothie", item: "yoghurt", unit: "ml", per: [50, 100, 125, 150] },
  { food: "cheese scones", item: "cheese", unit: "g", per: [40, 60, 75, 90] },
];
const COPRIME = [[1, 2], [1, 3], [2, 3], [3, 2], [3, 4], [4, 3], [2, 5], [5, 2], [3, 5], [5, 3], [4, 5], [5, 4], [2, 1], [3, 1]];

function scaling({ int, pick }) {
  const r = pick(RECIPE_ITEMS);
  const [a, b] = pick(COPRIME);
  const g = int(2, 4);
  const per = pick(r.per);
  const from = a * g, to = b * g, have = a * per, answer = b * per;
  const amt = (v) => (r.unit ? `${fmt(v)} ${r.unit}` : `${fmt(v)} ${r.item}`);
  const ask = r.unit ? `How much ${r.item} is needed for ${to} people, in ${r.unit === "g" ? "grams" : "millilitres"}?` : `How many ${r.item} are needed for ${to} people?`;
  const groupStep = a === 1 ? `${from} people is 1 group of ${g}, so a group of ${g} needs ${amt(per)}.` : `${from} people is ${a} groups of ${g}. For ${g} people: ${fmt(have)} ÷ ${a} = ${amt(per)}.`;
  return {
    prompt: `A recipe for ${r.food} for ${from} people uses ${amt(have)}${r.unit ? ` of ${r.item}` : ""}. ${ask}`,
    input: "number",
    ...(r.unit ? { unit: r.unit } : {}),
    answer,
    why: `Use groups of ${g} people. ${g} people need ${amt(per)}, and ${to} people is ${b} groups: ${per} × ${b} = ${fmt(answer)}.`,
    hint: `${from} and ${to} are both in the ${g} times table. Work out the amount for ${g} people first.`,
    steps: [`${from} and ${to} are both multiples of ${g}, so think in groups of ${g} people.`, groupStep, `${to} people is ${b} group${b === 1 ? "" : "s"} of ${g}: ${per} × ${b} = ${amt(answer)}.`],
    mistakes: tidy([
      { answer: have + (to - from), key: "added-difference", label: "Adds the difference instead of scaling", says: `There are ${Math.abs(to - from)} ${to > from ? "more" : "fewer"} people, but the amounts don't go up by adding. They grow in proportion: think in groups of ${g}.` },
      ...(a > 1 ? [{ answer: have * b, key: "skipped-divide", label: "Scales up without first dividing down", says: `${amt(have)} is for ${a} groups of ${g}, not 1. Divide by ${a} first.` }] : []),
      { answer: per, key: "one-group-only", label: "Finds the amount for one group but stops there", says: `That's the amount for ${g} people. Now scale up to ${to}.` },
    ], answer),
  };
}

/** Two things in a "for every" relationship. */
const FOR_EVERY = [
  { a: "red beads", a1: "red bead", b: "blue beads", b1: "blue bead", where: "on a necklace", la: "Red", lb: "Blue" },
  { a: "boys", a1: "boy", b: "girls", b1: "girl", where: "in a choir", la: "Boys", lb: "Girls" },
  { a: "cats", a1: "cat", b: "dogs", b1: "dog", where: "at an animal rescue centre", la: "Cats", lb: "Dogs" },
  { a: "white tiles", a1: "white tile", b: "grey tiles", b1: "grey tile", where: "on a floor", la: "White", lb: "Grey" },
  { a: "apples", a1: "apple", b: "oranges", b1: "orange", where: "in a fruit box", la: "Apples", lb: "Oranges" },
  { a: "adults", a1: "adult", b: "children", b1: "child", where: "on a school trip", la: "Adults", lb: "Children" },
];

function forEvery({ int, pick }) {
  const c = pick(FOR_EVERY);
  const [a, b] = pick(COPRIME.filter(([x, y]) => x !== y));
  const k = int(2, 9);
  const A = a * k, B = b * k, T = A + B;
  const rule = `For every ${a} ${a === 1 ? c.a1 : c.a} there ${b === 1 ? "is" : "are"} ${b} ${b === 1 ? c.b1 : c.b}`;
  const kind = pick(["other", "other", "total"]);
  if (kind === "other") {
    return {
      prompt: `${rule} ${c.where}. There are ${B} ${c.b}. How many ${c.a} are there?`,
      input: "number",
      answer: A,
      picture: { kind: "bar-model", rows: [{ label: c.la, parts: a, end: "?" }, { label: c.lb, parts: b, end: fmt(B) }] },
      why: `${B} ${c.b} make ${b} equal parts, so 1 part is ${B} ÷ ${b} = ${k}. ${cap(c.a)}: ${a} × ${k} = ${A}.`,
      hint: `Draw it as a bar model: ${c.b} are ${b} equal parts. What is 1 part worth?`,
      steps: [`${cap(c.b)} are ${b} equal parts and ${c.a} are ${a}.`, `${B} ${c.b} in ${b} parts: 1 part is ${B} ÷ ${b} = ${k}.`, `${cap(c.a)}: ${a} part${a === 1 ? "" : "s"} × ${k} = ${A}.`],
      mistakes: tidy([
        { answer: B - (b - a), key: "added-difference", label: "Adds or takes away instead of thinking in groups", says: `It's not about having ${Math.abs(b - a)} more or fewer: ${c.b} come in groups of ${b}. Find 1 part first.` },
        { answer: k, key: "one-part-only", label: "Finds one part but forgets to multiply", says: `${k} is 1 part. ${cap(c.a)} are ${a} parts.` },
        ...((B * b) % a === 0 ? [{ answer: (B * b) / a, key: "ratio-backwards", label: "Uses the relationship the wrong way round", says: `Check which way round it goes: there are ${b} ${c.b} for every ${a} ${c.a}.` }] : []),
      ], A),
    };
  }
  const askA = pick([true, false]);
  const want = askA ? A : B, wantName = askA ? c.a : c.b, wantParts = askA ? a : b;
  return {
    prompt: `${rule} ${c.where}. There are ${T} altogether. How many ${wantName} are there?`,
    input: "number",
    answer: want,
    picture: { kind: "bar-model", rows: [{ label: c.la, parts: a }, { label: c.lb, parts: b }], total: fmt(T) },
    why: `There are ${a} + ${b} = ${a + b} equal parts, so 1 part is ${T} ÷ ${a + b} = ${k}. ${cap(wantName)}: ${wantParts} × ${k} = ${want}.`,
    hint: `Count all the parts in the bar model. ${T} is shared between all of them.`,
    steps: [`${cap(c.a)} are ${a} parts and ${c.b} are ${b} parts: ${a + b} parts altogether.`, `1 part is ${T} ÷ ${a + b} = ${k}.`, `${cap(wantName)}: ${wantParts} × ${k} = ${want}.`],
    mistakes: tidy([
      { answer: k, key: "one-part-only", label: "Finds one part but forgets to multiply", says: `${k} is 1 part. ${cap(wantName)} are ${wantParts} parts.` },
      ...(T % 2 === 0 ? [{ answer: T / 2, key: "shared-equally", label: "Shares equally when the shares aren't equal", says: `The two groups aren't the same size: there are ${b} ${c.b} for every ${a} ${c.a}.` }] : []),
      { answer: askA ? B : A, key: "wrong-share", label: "Gives the other share", says: `That's the number of ${askA ? c.b : c.a}. The question asks for ${wantName}.` },
      ...(T % wantParts === 0 ? [{ answer: T / wantParts, key: "parts-of-one", label: "Divides by one share's parts instead of all the parts", says: `Share ${T} between all ${a + b} parts, not just ${wantParts}.` }] : []),
    ], want),
  };
}

/* Percentages of amounts, by finding 10%, 5%, 25% or 50% first. */
const PERCENTS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 75, 80, 90];
const MEASURES = [
  { big: "kg", small: "g", k: 1000, word: "grams" },
  { big: "m", small: "cm", k: 100, word: "centimetres" },
  { big: "litres", small: "ml", k: 1000, word: "millilitres" },
  { big: "km", small: "m", k: 1000, word: "metres" },
];

/** How to find p% of an amount, the way it's taught: halves and quarters, or 10% and 5%. */
function percentSteps(p, amount, u) {
  const ten = amount / 10, five = amount / 20;
  if (p === 50) return [`50% is a half.`, `Half of ${u(amount)} is ${u(amount / 2)}.`];
  if (p === 25) return [`25% is a quarter.`, `${u(amount)} ÷ 4 = ${u(amount / 4)}.`];
  if (p === 75) return [`75% is three quarters. A quarter is ${u(amount)} ÷ 4 = ${u(amount / 4)}.`, `Three quarters: ${fmt(amount / 4)} × 3 = ${u((amount * 3) / 4)}.`];
  if (p === 10) return [`10% means 10 out of every 100, so divide by 10.`, `${u(amount)} ÷ 10 = ${u(ten)}.`];
  if (p === 5) return [`10% is ${u(amount)} ÷ 10 = ${u(ten)}.`, `5% is half of that: ${u(five)}.`];
  if (p % 10 === 0) return [`10% is ${u(amount)} ÷ 10 = ${u(ten)}.`, `${p}% is ${p / 10} lots of 10%: ${fmt(ten)} × ${p / 10} = ${u((amount * p) / 100)}.`];
  const tens = (p - 5) / 10;
  return [`10% is ${u(amount)} ÷ 10 = ${u(ten)}, and 5% is half of that: ${u(five)}.`, ...(tens > 1 ? [`${tens * 10}% is ${fmt(ten)} × ${tens} = ${u(ten * tens)}.`] : []), `${p}% = ${tens * 10}% + 5%: ${fmt(ten * tens)} + ${fmt(five)} = ${u((amount * p) / 100)}.`];
}

function percentOf({ int, pick }) {
  const p = pick(PERCENTS);
  const unitPick = (p % 10 === 5) ? 20 : p % 25 === 0 && p % 10 !== 0 ? 4 : 10;
  const kind = pick(["number", "number", "measure", "money"]);
  if (kind === "measure") {
    const m = pick(MEASURES);
    const bigAmount = pick([1, 2, 3, 4, 5, 6, 8]);
    const amount = bigAmount * m.k, answer = (amount * p) / 100;
    return {
      prompt: `What is ${p}% of ${bigAmount} ${m.big}? Give your answer in ${m.word}.`,
      input: "number",
      unit: m.small,
      answer,
      why: `${bigAmount} ${m.big} is ${fmt(amount)} ${m.small}, and ${p}% of ${fmt(amount)} is ${fmt(answer)}.`,
      hint: `Change ${bigAmount} ${m.big} into ${m.word} first. Then find 10% or 50% and build up.`,
      steps: [`${bigAmount} ${m.big} = ${fmt(amount)} ${m.small}.`, ...percentSteps(p, amount, (v) => `${fmt(v)} ${m.small}`)],
      mistakes: tidy([
        { answer: amount - answer, key: "found-the-rest", label: "Finds the part that's left instead of the percentage", says: `That's what's left over, ${100 - p}%. The question asks for ${p}%.` },
        ...(p !== 10 ? [{ answer: amount / 10, key: "stopped-at-ten", label: "Finds 10% but doesn't go on to the percentage asked for", says: `That's 10%. Now build it up to ${p}%.` }] : []),
      ], answer),
    };
  }
  const money = kind === "money";
  // Money amounts are multiples of £20 and other amounts are multiples of 20, 4 or 10, so every answer is whole.
  const amount = money ? pick([20, 40, 60, 80, 120, 160, 200, 240, 300, 400]) : int(2, 30) * unitPick * pick([1, 2, 3, 5]);
  const answer = (amount * p) / 100;
  const show = (v) => (money ? `£${fmtMoney(v)}` : fmt(v));
  return {
    prompt: money ? `A coat costs £${fmt(amount)}. There's ${p}% off in the sale. How much money is taken off?` : `What is ${p}% of ${fmt(amount)}?`,
    input: "number",
    ...(money ? { money: true } : {}),
    answer,
    why: `${p}% of ${show(amount)} is ${show(answer)}.`,
    hint: p % 10 === 5 ? "Find 10% by dividing by 10. Half of that is 5%." : p === 25 || p === 75 ? "25% is a quarter." : "Find 10% by dividing by 10, then build up.",
    steps: money ? [...percentSteps(p, amount, show), `So £${fmtMoney(answer)} is taken off.`] : percentSteps(p, amount, show),
    mistakes: tidy([
      { answer: amount - answer, key: "found-the-rest", label: "Finds the part that's left instead of the percentage", says: money ? `That's the sale price, what's left to pay. The question asks how much is taken off.` : `That's ${100 - p}%, what's left over. The question asks for ${p}%.` },
      ...(p !== 10 ? [{ answer: amount / 10, key: "stopped-at-ten", label: "Finds 10% but doesn't go on to the percentage asked for", says: `That's 10%. Now build it up to ${p}%.` }] : []),
      { answer: amount - p, key: "took-off-number", label: "Takes the percentage away as a number", says: `${p}% isn't ${money ? "£" : ""}${p}: it means ${p} out of every 100.` },
    ], answer),
  };
}

function percentCompare({ int, pick }) {
  const OUT = [10, 20, 25, 50];
  const [n1, n2] = twoNames(pick);
  let o1, o2; do { o1 = pick(OUT); o2 = pick(OUT); } while (o1 === o2);
  const pct = (o) => int(Math.ceil(0.4 * o), o - 1) * (100 / o);
  let p1 = pct(o1), p2 = pct(o2);
  if (int(1, 5) === 1) p2 = p1 % (100 / o2) === 0 ? p1 : p2; // sometimes they did equally well
  const s1 = (p1 * o1) / 100, s2 = (p2 * o2) / 100;
  const test = pick(["a spelling test", "a maths quiz", "a times tables check", "a science test"]);
  if (pick([true, false]) && p1 !== p2) {
    // How much did one of them score as a percentage?
    return {
      prompt: `${n1} scored ${s1} out of ${o1} in ${test}. What percentage is that?`,
      input: "number",
      percent: true,
      answer: p1,
      why: `${o1} × ${100 / o1} = 100, so ${s1} out of ${o1} is ${s1} × ${100 / o1} = ${p1} out of 100: ${p1}%.`,
      hint: `What do you multiply ${o1} by to make 100? Do the same to ${s1}.`,
      steps: [`Per cent means out of 100. ${o1} × ${100 / o1} = 100.`, `${s1} × ${100 / o1} = ${p1}, so it's ${p1} out of 100: ${p1}%.`],
      mistakes: tidy([
        { answer: s1, key: "score-as-percent", label: "Treats a score out of something else as a percentage", says: `${s1} is out of ${o1}, not out of 100. Scale it up to out of 100.` },
        { answer: 100 - p1, key: "found-the-rest", label: "Finds the part that's left instead of the percentage", says: `That's the percentage ${n1} got wrong.` },
      ], p1),
    };
  }
  const same = "They did equally well";
  const answer = p1 === p2 ? same : p1 > p2 ? n1 : n2;
  const rawBetter = s1 === s2 ? null : s1 > s2 ? n1 : n2;
  const opts = [n1, n2, same];
  return {
    prompt: `In ${test}, ${n1} scored ${s1} out of ${o1} and ${n2} scored ${s2} out of ${o2}. Who did better?`,
    input: "choice",
    answer,
    options: opts.map((v) => ({ value: v, label: v })),
    why: `${n1} scored ${p1}% and ${n2} scored ${p2}%.`,
    hint: "The tests are out of different totals. Change both scores into percentages, out of 100.",
    steps: [`${n1}: ${s1} out of ${o1} is ${s1} × ${100 / o1} = ${p1} out of 100, so ${p1}%.`, `${n2}: ${s2} out of ${o2} is ${s2} × ${100 / o2} = ${p2} out of 100, so ${p2}%.`, p1 === p2 ? `${p1}% = ${p2}%, so they did equally well.` : `${Math.max(p1, p2)}% is more than ${Math.min(p1, p2)}%, so ${answer} did better.`],
    mistakes: opts.filter((o) => o !== answer).map((o) => ({ answer: o,
      key: o === rawBetter || (o === same && s1 === s2) ? "compared-raw-scores" : "percent-compare",
      label: o === rawBetter || (o === same && s1 === s2) ? "Compares scores out of different totals without changing them to percentages" : "Compares percentages wrongly",
      says: o === rawBetter ? `${o} got more marks, but out of a bigger total. Compare percentages: ${n1} ${p1}%, ${n2} ${p2}%.` : `Change both to percentages: ${n1} ${p1}%, ${n2} ${p2}%.` })),
  };
}

function similarShapes({ int, pick }) {
  let w, h; do { w = int(2, 7); h = int(2, 6); } while (w === h);
  const sf = int(2, 5);
  const W = w * sf, H = h * sf;
  const kind = pick(["big", "big", "small", "factor"]);
  if (kind === "factor") {
    return {
      prompt: `Rectangle B is an enlargement of rectangle A. What is the scale factor?`,
      input: "number",
      answer: sf,
      picture: { kind: "similar", a: { w, h, top: w, side: h }, b: { w: W, h: H, top: W, side: null } },
      why: `${w} cm became ${W} cm: ${w} × ${sf} = ${W}. So the scale factor is ${sf}.`,
      hint: "Compare the sides that match: the top of A and the top of B. What do you multiply by?",
      steps: [`Match the sides: the top of A is ${w} cm and the top of B is ${W} cm.`, `${W} ÷ ${w} = ${sf}, so every length is multiplied by ${sf}. The scale factor is ${sf}.`],
      mistakes: tidy([{ answer: W - w, key: "added-difference", label: "Uses the difference instead of the scale factor", says: `B's top is ${W - w} cm longer, but in an enlargement every length is multiplied by the same number. ${W} ÷ ${w} = ?` }], sf),
    };
  }
  const which = pick(["top", "side"]);
  const [known, knownBig, ask] = which === "top" ? [h, H, w] : [w, W, h];
  if (kind === "big") {
    const answer = which === "top" ? W : H;
    return {
      prompt: `Rectangle B is an enlargement of rectangle A. What is the missing length on B?`,
      input: "number",
      unit: "cm",
      answer,
      picture: { kind: "similar", a: { w, h, top: w, side: h }, b: { w: W, h: H, top: which === "top" ? null : W, side: which === "side" ? null : H } },
      why: `The scale factor is ${knownBig} ÷ ${known} = ${sf}, so the missing length is ${ask} × ${sf} = ${answer} cm.`,
      hint: "Find the scale factor from the sides you know on both shapes. Then use it on the missing side.",
      steps: [`On both shapes you know the ${which === "top" ? "side" : "top"}: ${known} cm on A and ${knownBig} cm on B.`, `${knownBig} ÷ ${known} = ${sf}, so the scale factor is ${sf}.`, `The missing length: ${ask} × ${sf} = ${answer} cm.`],
      mistakes: tidy([
        { answer: ask + (knownBig - known), key: "added-difference", label: "Adds the difference instead of using the scale factor", says: `An enlargement multiplies every length by the same number. It doesn't add the same amount.` },
        { answer: known * sf === answer ? -1 : known * sf, key: "wrong-side", label: "Scales the wrong side", says: `${knownBig} cm is already on B: it matches the ${known} cm side of A. Scale the side that matches the missing one.` },
      ], answer),
    };
  }
  // Missing length on the smaller shape.
  return {
    prompt: `Rectangle B is an enlargement of rectangle A. What is the missing length on A?`,
    input: "number",
    unit: "cm",
    answer: ask,
    picture: { kind: "similar", a: { w, h, top: which === "top" ? null : w, side: which === "side" ? null : h }, b: { w: W, h: H, top: W, side: H } },
    why: `The scale factor is ${knownBig} ÷ ${known} = ${sf}, so the missing length is ${which === "top" ? W : H} ÷ ${sf} = ${ask} cm.`,
    hint: "Find the scale factor from the sides you know on both shapes. A is smaller, so divide.",
    steps: [`On both shapes you know the ${which === "top" ? "side" : "top"}: ${known} cm on A and ${knownBig} cm on B.`, `${knownBig} ÷ ${known} = ${sf}, so B is ${sf} times as big as A.`, `A is smaller, so divide: ${which === "top" ? W : H} ÷ ${sf} = ${ask} cm.`],
    mistakes: tidy([
      { answer: (which === "top" ? W : H) * sf, key: "multiplied-not-divided", label: "Multiplies by the scale factor when going from big to small", says: "A is the smaller shape, so its lengths are smaller. Divide by the scale factor." },
      { answer: (which === "top" ? W : H) - (knownBig - known), key: "added-difference", label: "Adds the difference instead of using the scale factor", says: "An enlargement multiplies every length by the same number. It doesn't add the same amount." },
    ], ask),
  };
}

function sharing({ int, pick }) {
  const [small, big] = twoNames(pick);
  const things = pick(["stickers", "football cards", "marbles", "sweets", "badges", "stamps"]);
  const m = pick([2, 3, 4, 5]);
  const k = int(3, 15);
  const S = k, B = k * m, T = S + B;
  const askBig = pick([true, false]);
  const phrase = pick(["times", "fraction"]);
  const relation = phrase === "times" || m > 4
    ? `${big} has ${times(m)} as many ${things} as ${small}`
    : `${small} has ${{ 2: "half", 3: "a third", 4: "a quarter" }[m]} as many ${things} as ${big}`;
  const answer = askBig ? B : S, who = askBig ? big : small;
  return {
    prompt: `${relation}. They have ${T} ${things} altogether. How many ${things} does ${who} have?`,
    input: "number",
    answer,
    picture: { kind: "bar-model", rows: [{ label: small, parts: 1 }, { label: big, parts: m }], total: fmt(T) },
    why: `${small} has 1 part and ${big} has ${m}, so there are ${m + 1} parts. 1 part is ${T} ÷ ${m + 1} = ${k}, so ${who} has ${answer}.`,
    hint: `Draw ${small} as 1 part and ${big} as ${m} parts. How many parts altogether?`,
    steps: [`${small} has 1 part and ${big} has ${m} equal parts: ${m + 1} parts altogether.`, `1 part is ${T} ÷ ${m + 1} = ${k}.`, askBig ? `${big} has ${m} parts: ${m} × ${k} = ${B}.` : `${small} has 1 part: ${k}.`],
    mistakes: tidy([
      ...(T % 2 === 0 ? [{ answer: T / 2, key: "shared-equally", label: "Shares equally when the shares aren't equal", says: `They don't have the same: ${big} has ${times(m)} as many as ${small}.` }] : []),
      ...(T % m === 0 ? [{ answer: T / m, key: "divided-by-multiplier", label: "Divides by the multiplier instead of the number of parts", says: `There are ${m + 1} parts altogether, not ${m}: don't forget ${small}'s part.` }] : []),
      { answer: askBig ? S : B, key: "wrong-share", label: "Gives the other share", says: `That's how many ${askBig ? small : big} has. The question asks about ${who}.` },
    ], answer),
  };
}

/* ---------- Algebra ---------- */

const FORMULAE = [
  (int, pick) => {
    const each = pick([3, 4, 5, 6, 8, 12]), fee = pick([1, 2, 3, 5]), n = int(2, 9);
    return { text: `Cinema tickets cost £${each} each, plus a £${fee} booking fee. The formula for the cost in pounds is: cost = ${each} × n + ${fee}, where n is the number of tickets.`, ask: `What is the cost of ${n} tickets?`, money: true, answer: each * n + fee,
      steps: [`Put n = ${n} into the formula: cost = ${each} × ${n} + ${fee}.`, `Multiply first: ${each} × ${n} = ${each * n}. Then add: ${each * n} + ${fee} = ${each * n + fee}. The cost is £${each * n + fee}.`],
      slips: [[each * (n + fee), "added-first", "Adds before multiplying in a formula", `Multiply first, then add: ${each} × ${n}, then + ${fee}.`], [each * n, "missed-term", "Leaves out part of a formula", `Don't forget the £${fee} booking fee.`]] };
  },
  (int) => {
    const l = int(3, 15), w = int(2, 12);
    return { text: `The perimeter of a rectangle is P = 2 × (l + w), where l is the length and w is the width.`, ask: `What is P when l = ${l} cm and w = ${w} cm?`, unit: "cm", answer: 2 * (l + w),
      steps: [`Put the numbers in: P = 2 × (${l} + ${w}).`, `Brackets first: ${l} + ${w} = ${l + w}. Then 2 × ${l + w} = ${2 * (l + w)}. P = ${2 * (l + w)} cm.`],
      slips: [[l + w, "missed-term", "Leaves out part of a formula", "Don't forget the 2 ×: there are two lengths and two widths."], [2 * l + w, "brackets", "Doesn't multiply everything in the brackets", `The 2 multiplies everything in the brackets: 2 × ${l + w}.`]] };
  },
  (int, pick) => {
    const per = pick([20, 25, 30, 40]), extra = pick([10, 15, 20, 30]), k = int(1, 5);
    return { text: `To roast a chicken, the time in minutes is T = ${per} × k + ${extra}, where k is its mass in kg.`, ask: `How long does a ${k} kg chicken take, in minutes?`, unit: "min", answer: per * k + extra,
      steps: [`Put k = ${k} in: T = ${per} × ${k} + ${extra}.`, `${per} × ${k} = ${per * k}, then + ${extra}: T = ${per * k + extra} minutes.`],
      slips: [[per * (k + extra), "added-first", "Adds before multiplying in a formula", `Multiply first, then add: ${per} × ${k}, then + ${extra}.`], [per * k, "missed-term", "Leaves out part of a formula", `Don't forget the extra ${extra} minutes.`]] };
  },
  (int, pick) => {
    const a = pick([2, 3, 4, 5, 6]), b = int(1, 9), x = int(2, 12);
    const plus = pick([true, true, false]);
    if (!plus && a * x - b < 0) return null;
    const y = plus ? a * x + b : a * x - b;
    return { text: `y = ${a}x ${plus ? "+" : "−"} ${b}.`, ask: `What is y when x = ${x}?`, answer: y,
      steps: [`${a}x means ${a} × x. Put x = ${x} in: y = ${a} × ${x} ${plus ? "+" : "−"} ${b}.`, `${a} × ${x} = ${a * x}, then ${plus ? "+" : "−"} ${b}: y = ${y}.`],
      slips: [[Number(`${a}${x}`) + (plus ? b : -b), "joined-digits", "Writes ax as the digits side by side", `${a}x means ${a} × x, not the digits ${a} and ${x} side by side.`], [a + x + (plus ? b : -b), "added-not-multiplied", "Adds the number and the letter instead of multiplying", `${a}x means ${a} × x, not ${a} + x.`]] };
  },
  (int) => {
    const n = int(2, 12);
    return { text: `Square tables are put in a row. The number of chairs that fit round them is c = 2n + 2, where n is the number of tables.`, ask: `How many chairs fit round ${n} tables?`, answer: 2 * n + 2,
      steps: [`2n means 2 × n. Put n = ${n} in: c = 2 × ${n} + 2.`, `2 × ${n} = ${2 * n}, then + 2: c = ${2 * n + 2}.`],
      slips: [[4 * n, "four-each", "Counts 4 chairs for every table", "Tables in a row share their sides, so they don't each get 4 chairs. Use the formula."], [2 * n, "missed-term", "Leaves out part of a formula", "Don't forget the + 2 for the chairs at the ends."]] };
  },
];

function formulae({ int, pick }) {
  let f; do { f = pick(FORMULAE)(int, pick); } while (!f);
  return {
    prompt: `${f.text} ${f.ask}`,
    input: "number",
    ...(f.unit ? { unit: f.unit } : {}),
    ...(f.money ? { money: true } : {}),
    answer: f.answer,
    why: f.steps[f.steps.length - 1],
    hint: "Put the numbers in place of the letters. Then multiply before you add or take away.",
    steps: f.steps,
    mistakes: tidy(f.slips.map(([answer, key, label, says]) => ({ answer, key, label, says })), f.answer),
  };
}

function sequenceTerm({ int, pick }) {
  const d = int(2, 9), a = int(1, 20);
  const shown = [0, 1, 2, 3].map((i) => a + i * d);
  const n = pick([6, 8, 10, 12, 15, 20, 25, 30, 50, 100]);
  const answer = a + (n - 1) * d;
  const rule = pick([true, false]);
  return {
    prompt: rule ? `A sequence starts at ${a} and goes up by ${d} each time. What is the ${ordinal(n)} term?` : `Here is a sequence: ${shown.join(", ")}, … It goes on the same way. What is the ${ordinal(n)} term?`,
    input: "number",
    answer,
    ...(rule ? {} : { picture: { kind: "sequence", items: [...shown, null] } }),
    why: `To get to the ${ordinal(n)} term you add ${d} a total of ${n - 1} times: ${a} + ${n - 1} × ${d} = ${fmt(answer)}.`,
    hint: `The 2nd term adds ${d} once, the 3rd term adds it twice. How many times for the ${ordinal(n)}?`,
    steps: [`The sequence goes up by ${d} each time, starting at ${a}.`, `The ${ordinal(n)} term is ${n - 1} steps after the 1st: ${n - 1} × ${d} = ${fmt((n - 1) * d)}.`, `${a} + ${fmt((n - 1) * d)} = ${fmt(answer)}.`],
    mistakes: tidy([
      { answer: a + n * d, key: "off-by-one", label: "Counts one step too many along a sequence", says: `From the 1st term to the ${ordinal(n)} is ${n - 1} steps, not ${n}.` },
      { answer: n * d, key: "forgot-start", label: "Multiplies by the step but forgets where the sequence starts", says: `${n} × ${d} would be right if the sequence were the ${d} times table. This one starts at ${a}.` },
      { answer: shown[3] + d, key: "next-term", label: "Gives the next term instead of the one asked for", says: `That's the 5th term. The question asks for the ${ordinal(n)}.` },
    ], answer),
  };
}

function sequenceRule({ int, pick, shuffle }) {
  const d = int(2, 9);
  let c; do { c = int(-d + 1, 9); } while (c === 0);
  const a = d + c;
  const shown = [1, 2, 3, 4, 5].map((n) => d * n + c);
  const sign = (v) => (v < 0 ? `− ${-v}` : `+ ${v}`);
  if (pick([true, false])) {
    // Term to term: describe in words.
    const right = `Start at ${a} and add ${d} each time`;
    const wrong = [
      [`Start at ${a} and add ${d + 1} each time`, "wrong-gap", "Misreads the gap between terms", `Check the gaps: ${shown[1]} − ${shown[0]} = ${d}.`],
      [`Start at ${a} and add ${a} each time`, "first-as-step", "Uses the first term as the step", `${a} is where it starts. The gap between terms is ${d}.`],
      [`Start at ${a} and double each time`, "doubling", "Thinks a sequence doubles when it goes up by the same amount", a * 2 === shown[1] ? `Doubling ${shown[1]} gives ${shown[1] * 2}, but the next term is ${shown[2]}. It goes up by the same amount each time.` : `Doubling ${a} gives ${a * 2}, but the next term is ${shown[1]}. It goes up by the same amount each time.`],
    ];
    // Drop any distractor that's really the right rule, or that repeats another.
    const makes = (t) => t === right || (t.endsWith("double each time") && a * 2 === shown[1] && a * 4 === shown[2]);
    const kept = wrong.filter((w, i) => !makes(w[0]) && wrong.findIndex((x) => x[0] === w[0]) === i);
    const opts = shuffle([right, ...kept.map((w) => w[0])]);
    return {
      prompt: `Which rule makes this sequence: ${shown.slice(0, 4).join(", ")}, …?`,
      input: "choice",
      answer: right,
      options: opts.map((v) => ({ value: v, label: v })),
      why: `It starts at ${a}, and each term is ${d} more than the one before.`,
      hint: "Find the gap between each term and the next. Is it the same every time?",
      steps: [`The first term is ${a}.`, `The gaps: ${shown[1]} − ${shown[0]} = ${d}, ${shown[2]} − ${shown[1]} = ${d}, ${shown[3]} − ${shown[2]} = ${d}.`, `So the rule is: start at ${a} and add ${d} each time.`],
      mistakes: kept.map(([answer, key, label, says]) => ({ answer, key, label, says })),
    };
  }
  // Position to term: the nth term.
  const right = `${d}n ${sign(c)}`;
  const wrong = [
    [`n ${sign(d)}`, "step-added", "Adds the step to the position instead of multiplying", `Try n = 1: 1 ${sign(d)} = ${1 + d}, but the 1st term is ${a}. The terms go up in ${d}s, so it's ${d} × n.`],
    [`${d}n`, "forgot-adjust", "Uses the step but forgets to adjust for the first term", `${d}n gives ${d}, ${d * 2}, ${d * 3}, the ${d} times table. Each term here is ${Math.abs(c)} ${c > 0 ? "more" : "less"} than that.`],
    [`${d}n ${sign(-c)}`, "wrong-sign", "Adjusts the wrong way", `Try n = 1: ${d} ${sign(-c)} = ${fmt(d - c)}, but the 1st term is ${a}. Each term is ${Math.abs(c)} ${c > 0 ? "more" : "less"} than the ${d} times table.`],
    [`${a}n ${sign(d)}`, "first-as-multiplier", "Multiplies by the first term instead of the step", `Try n = 2: ${a} × 2 ${sign(d)} = ${fmt(a * 2 + d)}, but the 2nd term is ${shown[1]}. Multiply by the step, ${d}.`],
  ].filter(([t]) => t !== right);
  const unique = wrong.filter((w, i) => wrong.findIndex((x) => x[0] === w[0]) === i).slice(0, 3);
  const opts = shuffle([right, ...unique.map((w) => w[0])]);
  return {
    prompt: `The sequence ${shown.slice(0, 4).join(", ")}, … goes on the same way. Which expression gives the nth term?`,
    input: "choice",
    answer: right,
    options: opts.map((v) => ({ value: v, label: v })),
    why: `The terms go up in ${d}s, so start from ${d}n. Each term is ${Math.abs(c)} ${c > 0 ? "more" : "less"} than ${d}n, so it's ${right}.`,
    hint: `The terms go up in ${d}s. Compare them with the ${d} times table: ${d}, ${d * 2}, ${d * 3}.`,
    steps: [`The terms go up by ${d}, so the expression starts with ${d}n.`, `${d}n gives ${d}, ${d * 2}, ${d * 3}, ${d * 4}. The sequence is ${shown.slice(0, 4).join(", ")}: ${Math.abs(c)} ${c > 0 ? "more" : "less"} each time.`, `So the nth term is ${right}. Check: n = 1 gives ${d} ${sign(c)} = ${a}.`],
    mistakes: unique.map(([answer, key, label, says]) => ({ answer, key, label, says })),
  };
}

function missingNumbers({ int, pick, shuffle }) {
  const kind = pick(["solve", "solve", "think", "match"]);
  const letter = pick(["n", "a", "x", "y", "m"]);
  if (kind === "match") {
    const name = pick(NAMES);
    const k = int(2, 9), have = int(10, 40);
    const stories = [
      { story: `${name} had some marbles. ${name} was given ${k} more and now has ${have}.`, right: `${letter} + ${k} = ${have}`, wrong: [[`${letter} − ${k} = ${have}`, "Being given more means adding."], [`${k} × ${letter} = ${have}`, `${name} was given ${k} more, not ${k} times as many.`], [`${letter} + ${have} = ${k}`, `${have} is how many ${name} ended up with, so it goes after the =.`]] },
      { story: `${name} had some stickers and gave ${k} away. ${name} has ${have} left.`, right: `${letter} − ${k} = ${have}`, wrong: [[`${letter} + ${k} = ${have}`, "Giving some away means taking away."], [`${letter} ÷ ${k} = ${have}`, `${name} gave ${k} away, which is taking away, not sharing.`], [`${k} − ${letter} = ${have}`, `Start from the stickers ${name} had, ${letter}, then take ${k} away.`]] },
      { story: `${k} packs of cards have ${k * Math.max(2, Math.floor(have / k))} cards altogether. Each pack has the same number.`, right: `${k} × ${letter} = ${k * Math.max(2, Math.floor(have / k))}`, wrong: [[`${letter} + ${k} = ${k * Math.max(2, Math.floor(have / k))}`, `There are ${k} packs of ${letter} cards: that's ${k} lots of ${letter}, so multiply.`], [`${letter} ÷ ${k} = ${k * Math.max(2, Math.floor(have / k))}`, `The total is ${k} lots of ${letter}, so multiply.`], [`${letter} − ${k} = ${k * Math.max(2, Math.floor(have / k))}`, `The total is ${k} lots of ${letter}, so multiply.`]] },
    ];
    const s = pick(stories);
    const opts = shuffle([s.right, ...s.wrong.map((w) => w[0])]);
    return {
      prompt: `${s.story} Which equation matches, if ${letter} is the number ${name} started with?`.replace(` if ${letter} is the number ${name} started with`, s.right.startsWith(`${k} ×`) ? ` if ${letter} is the number of cards in each pack` : ` if ${letter} is the number ${name} started with`),
      input: "choice",
      answer: s.right,
      options: opts.map((v) => ({ value: v, label: v })),
      why: `${s.right} says the same as the story.`,
      hint: `Start with ${letter}, the number you don't know. What happens to it in the story?`,
      steps: [`${letter} stands for the number you don't know.`, `Follow the story: ${s.right}.`],
      mistakes: s.wrong.map(([answer, says]) => ({ answer, key: "equation-match", label: "Picks an equation that doesn't match the story", says })),
    };
  }
  const v = int(2, 15), m = int(2, 9), c = int(1, 20);
  const plus = pick([true, true, false]);
  if (!plus && m * v - c <= 0) return missingNumbers({ int, pick, shuffle });
  const total = plus ? m * v + c : m * v - c;
  const eq = `${m}${letter} ${plus ? "+" : "−"} ${c} = ${total}`;
  const undo = plus ? total - c : total + c;
  const think = kind === "think";
  return {
    prompt: think ? `I think of a number. I multiply it by ${m}, then ${plus ? "add" : "take away"} ${c}. The answer is ${total}. What was my number?` : `${nb(eq)}. What is ${letter}?`,
    input: "number",
    answer: v,
    why: think ? `As an equation: ${m}${letter} ${plus ? "+" : "−"} ${c} = ${total}. Undo each step: ${letter} = ${v}.` : `${m} × ${v} = ${m * v}, and ${m * v} ${plus ? "+" : "−"} ${c} = ${total}.`,
    hint: plus ? `Undo the steps in reverse: take away ${c} first, then divide by ${m}.` : `Undo the steps in reverse: add ${c} first, then divide by ${m}.`,
    steps: [...(think ? [`Write it as an equation: ${m}${letter} ${plus ? "+" : "−"} ${c} = ${total}.`] : []), `Undo the ${plus ? "+" : "−"} ${c}: ${total} ${plus ? "−" : "+"} ${c} = ${undo}, so ${m}${letter} = ${undo}.`, `Undo the × ${m}: ${undo} ÷ ${m} = ${v}, so ${letter} = ${v}.`],
    mistakes: tidy([
      { answer: undo, key: "stopped-early", label: "Undoes one step but not the other", says: `${undo} is ${m}${letter}, ${m} lots of the number. Divide by ${m}.` },
      ...((plus ? total + c : total - c) % m === 0 ? [{ answer: (plus ? total + c : total - c) / m, key: "inverse-sign", label: "Undoes adding by adding again", says: plus ? `To undo + ${c}, take ${c} away.` : `To undo − ${c}, add ${c}.` }] : []),
      ...(total % m === 0 && (total / m - (plus ? c : -c)) > 0 ? [{ answer: total / m - (plus ? c : -c), key: "wrong-order", label: "Undoes the steps in the wrong order", says: "Undo the last step first: the adding or taking away comes off before you divide." }] : []),
    ], v),
  };
}

const LETTERS = [["a", "b"], ["x", "y"], ["p", "q"], ["m", "n"]];

function twoUnknowns({ int, pick }) {
  const names = pick(LETTERS);
  const [A, B] = names;
  const kind = pick(["fits", "fits", "sum-diff", "times"]);
  if (kind === "fits") {
    const ca = pick([1, 2, 3, 4, 5]), cb = pick([1, 1, 2, 3]);
    let x, y; do { x = int(1, 8); y = int(1, 10); } while (ca === cb && x === y);
    const total = ca * x + cb * y;
    const term = (c, l) => (c === 1 ? l : `${c}${l}`);
    const eq = `${term(ca, A)} + ${term(cb, B)} = ${total}`;
    const fits = { x: ca, y: cb, total };
    const ok = (p, q) => p >= 0 && q >= 0 && ca * p + cb * q === total;
    const slips = [];
    if (!ok(y, x) && y !== x) slips.push({ answer: { x: y, y: x }, key: "swapped-unknowns", label: "Swaps the two unknowns", says: `Check which number goes with which letter: ${A} = ${y} and ${B} = ${x} gives ${ca * y + cb * x}, not ${total}.` });
    if (ca > 1 || cb > 1) for (const p of [1, 2, 3]) { const q = total - p; if (!ok(p, q) && q > 0 && slips.length < 3) slips.push({ answer: { x: p, y: q }, key: "ignored-multiplier", label: "Ignores the number in front of a letter", says: `${term(ca, A)}${ca > 1 ? ` means ${ca} × ${A}` : ""}${ca > 1 && cb > 1 ? " and " : ""}${cb > 1 ? `${term(cb, B)} means ${cb} × ${B}` : ""}. With ${A} = ${p}, ${ca} × ${p} + ${cb} × ${q} = ${ca * p + cb * q}.` }); }
    return {
      prompt: `Find a pair of whole numbers that fits: ${nb(eq)}.`,
      input: "pair",
      names,
      fits,
      answer: { x, y },
      why: `Any pair that makes ${eq} true is right. For example, ${A} = ${x}, ${B} = ${y}: ${ca} × ${x} + ${cb} × ${y} = ${total}.`,
      hint: `Choose a small number for ${A}. Work out what's left for ${term(cb, B)}, then find ${B}.`,
      steps: [`Choose a value for ${A}, say ${A} = ${x}. Then ${term(ca, A)} = ${ca * x}.`, `That leaves ${total} − ${ca * x} = ${cb * y} for ${term(cb, B)}, so ${B} = ${cb * y}${cb > 1 ? ` ÷ ${cb} = ${y}` : ""}.`, `So ${A} = ${x}, ${B} = ${y} fits. Other pairs work too.`],
      mistakes: slips,
    };
  }
  if (kind === "sum-diff") {
    let x, y; do { x = int(3, 20); y = int(1, 15); } while (y >= x);
    return {
      prompt: `${nb(`${A} + ${B} = ${x + y}`)} and ${nb(`${A} − ${B} = ${x - y}`)}. What are ${A} and ${B}?`,
      input: "pair",
      names,
      answer: { x, y },
      why: `${x} + ${y} = ${x + y} and ${x} − ${y} = ${x - y}.`,
      hint: `The two numbers add to ${x + y} and are ${x - y} apart. Try pairs that add to ${x + y}.`,
      steps: [`List pairs that add to ${x + y}, and check how far apart they are.`, `${x} and ${y} add to ${x + y} and are ${x - y} apart.`, `${A} is the bigger one, because ${A} − ${B} is more than 0. So ${A} = ${x}, ${B} = ${y}.`],
      mistakes: [{ answer: { x: y, y: x }, key: "swapped-unknowns", label: "Swaps the two unknowns", says: `${A} − ${B} = ${x - y}, so ${A} must be the bigger number.` }],
    };
  }
  const k = int(2, 5), y = int(2, 12), x = k * y;
  return {
    prompt: `${nb(`${A} + ${B} = ${x + y}`)}, and ${A} is ${times(k)} ${B}. What are ${A} and ${B}?`,
    input: "pair",
    names,
    answer: { x, y },
    picture: { kind: "bar-model", rows: [{ label: A, parts: k }, { label: B, parts: 1 }], total: fmt(x + y) },
    why: `${B} is 1 part and ${A} is ${k} parts: ${k + 1} parts make ${x + y}, so 1 part is ${y}. ${A} = ${x}, ${B} = ${y}.`,
    hint: `Draw ${B} as 1 part and ${A} as ${k} parts. Share ${x + y} between all the parts.`,
    steps: [`${B} is 1 part and ${A} is ${k} equal parts: ${k + 1} parts altogether.`, `1 part is ${x + y} ÷ ${k + 1} = ${y}, so ${B} = ${y}.`, `${A} is ${k} parts: ${k} × ${y} = ${x}. So ${A} = ${x}, ${B} = ${y}.`],
    mistakes: [{ answer: { x: y, y: x }, key: "swapped-unknowns", label: "Swaps the two unknowns", says: `${A} is ${times(k)} ${B}, so ${A} is the bigger number.` },
      ...(Number.isInteger((x + y) / k) && (x + y) / k !== y ? [{ answer: { x: (x + y) - (x + y) / k, y: (x + y) / k }, key: "divided-by-multiplier", label: "Divides by the multiplier instead of the number of parts", says: `There are ${k + 1} parts altogether, not ${k}: don't forget ${B}'s part.` }] : [])].filter((m) => !(m.answer.x === x && m.answer.y === y)),
  };
}

const CHOICES = [
  { place: "A shop", a: "tops", b: "skirts", what: "outfits of one top and one skirt" },
  { place: "A café", a: "sandwiches", b: "drinks", what: "lunches of one sandwich and one drink" },
  { place: "An ice cream van", a: "flavours", b: "toppings", what: "ice creams with one flavour and one topping" },
  { place: "A restaurant", a: "starters", b: "main courses", what: "meals of one starter and one main course" },
  { place: "A T-shirt printer", a: "colours of T-shirt", b: "logos", what: "T-shirt designs with one colour and one logo" },
  { place: "A pizza van", a: "pizza bases", b: "toppings", what: "pizzas with one base and one topping" },
];

function combinations({ int, pick }) {
  if (int(1, 4) === 1) {
    const total = int(5, 15);
    return {
      prompt: `${pick(NAMES)} says: "${nb(`a + b = ${total}`)}, and a and b are both whole numbers bigger than 0." How many different pairs could a and b be?`,
      input: "number",
      answer: total - 1,
      why: `a can be anything from 1 to ${total - 1}, and each one gives a different b. That's ${total - 1} pairs.`,
      hint: "List them in order: a = 1, then a = 2, and so on. When do you have to stop?",
      steps: [`Work through them in order: a = 1, b = ${total - 1}; a = 2, b = ${total - 2}; and so on.`, `The last one is a = ${total - 1}, b = 1, because b must be bigger than 0.`, `a goes from 1 to ${total - 1}: ${total - 1} pairs.`],
      mistakes: tidy([
        { answer: total + 1, key: "counted-zero", label: "Includes 0 when the question says bigger than 0", says: "Both numbers must be bigger than 0, so a = 0 and b = 0 don't count." },
        { answer: total, key: "off-by-one", label: "Counts one possibility too many", says: `When a = ${total}, b would be 0. That doesn't count.` },
        { answer: Math.floor((total - 1) / 2) + ((total - 1) % 2), key: "ordered-pairs", label: "Counts a pair and its swap as the same", says: "a = 1, b = 2 and a = 2, b = 1 are different pairs: a and b swap places." },
      ], total - 1),
    };
  }
  const c = pick(CHOICES);
  const m = int(2, 6), n = int(2, 6);
  return {
    prompt: `${c.place} has ${m} ${c.a} and ${n} ${c.b}. How many different ${c.what} can you make?`,
    input: "number",
    answer: m * n,
    why: `Each of the ${m} ${c.a} goes with each of the ${n} ${c.b}: ${m} × ${n} = ${m * n}.`,
    hint: `Take one of the ${c.a}. How many ways can you finish it? Then do the same for each one.`,
    steps: [`Take the first of the ${c.a}: it can go with any of the ${n} ${c.b}. That's ${n} ways.`, `Each of the ${m} ${c.a} gives ${n} ways: ${m} × ${n} = ${m * n}.`],
    mistakes: tidy([
      { answer: m + n, key: "added-not-multiplied", label: "Adds the choices instead of multiplying", says: `Each of the ${m} ${c.a} can go with every one of the ${n} ${c.b}, so it's ${m} lots of ${n}.` },
      { answer: Math.max(m, n), key: "one-each", label: "Pairs each option with only one other", says: `Each of the ${c.a} goes with every one of the ${c.b}, not just one.` },
    ], m * n),
  };
}

/* ---------- The skills ---------- */

const Y6 = { year: 6, strand: "ratio-algebra" };
const RELATIVE = "Solve problems involving the relative sizes of two quantities where missing values can be found by using integer multiplication and division facts.";
const PERCENT = "Solve problems involving the calculation of percentages and the use of percentages for comparison.";
const SEQUENCES = "Generate and describe linear number sequences.";

export const RATIO_ALGEBRA = [
  { ...Y6, id: "y6-ra-scaling", rtp: "6AS/MD–3", title: "Scale up and down", statement: RELATIVE, make: scaling },
  { ...Y6, id: "y6-ra-for-every", rtp: "6AS/MD–3", title: "\"For every\" problems", statement: RELATIVE, make: forEvery },
  { ...Y6, id: "y6-ra-percent-of", title: "Percentages of amounts", statement: PERCENT, make: percentOf },
  { ...Y6, id: "y6-ra-percent-compare", title: "Compare with percentages", statement: PERCENT, make: percentCompare },
  { ...Y6, id: "y6-ra-similar", rtp: "6AS/MD–3", title: "Similar shapes and scale factors", statement: "Solve problems involving similar shapes where the scale factor is known or can be found.", make: similarShapes },
  { ...Y6, id: "y6-ra-sharing", rtp: "6AS/MD–3", title: "Unequal sharing", statement: "Solve problems involving unequal sharing and grouping using knowledge of fractions and multiples.", make: sharing },
  { ...Y6, id: "y6-al-formulae", title: "Use a formula", statement: "Use simple formulae.", make: formulae },
  { ...Y6, id: "y6-al-sequence-term", title: "Terms of a sequence", statement: SEQUENCES, make: sequenceTerm },
  { ...Y6, id: "y6-al-sequence-rule", title: "Rules for sequences", statement: SEQUENCES, make: sequenceRule },
  { ...Y6, id: "y6-al-missing", title: "Missing numbers as equations", statement: "Express missing number problems algebraically.", make: missingNumbers },
  { ...Y6, id: "y6-al-two-unknowns", rtp: "6AS/MD–4", title: "Two unknowns", statement: "Find pairs of numbers that satisfy an equation with two unknowns.", make: twoUnknowns },
  { ...Y6, id: "y6-al-combinations", title: "Count the combinations", statement: "Enumerate possibilities of combinations of two variables.", make: combinations },
];
