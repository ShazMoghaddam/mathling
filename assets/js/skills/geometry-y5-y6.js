/* Shape and angles, Years 5 and 6: 3-D shapes from 2-D pictures, angles in degrees, protractors, angles on a line,
   around a point and vertically opposite, rectangles, regular polygons, missing angles in shapes, nets, circles,
   reflections and translations, and coordinates in all four quadrants.

   Every skill quotes its statement from the DfE mathematics programmes of study word for word, and carries its
   ready-to-progress code from the DfE's mathematics guidance (2020) where one clearly applies.

   The curriculum also asks children to draw shapes and angles. The app can't check a drawing, so those statements
   are practised by choosing the right picture. Protractor angles are in steps of 5°, so they can be read exactly. */

import { coord, fmtCoord, fmt } from "../engine.js";
import { SHAPES, SOLIDS } from "../shapes.js";
import { CUBE_NETS, NOT_CUBE_NETS } from "../visuals.js";
import { pictureOptions } from "./geometry.js";

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const deg = (n) => `${n}°`;

/* ---------- Year 5 ---------- */

const FACE_WORDS = {
  cube: "6 square faces", cuboid: "6 rectangular faces", "square-based pyramid": "1 square face and 4 triangular faces",
  "triangular prism": "2 triangular faces and 3 rectangular faces", "triangular-based pyramid": "4 triangular faces",
  cylinder: "2 circular faces and 1 curved surface", cone: "1 circular face and 1 curved surface", sphere: "1 curved surface and no flat faces",
};

function solidsFrom2d({ pick, shuffle }) {
  const name = pick(Object.keys(FACE_WORDS));
  const others = shuffle(Object.keys(FACE_WORDS).filter((n) => n !== name)).slice(0, 3);
  if (pick([true, false])) {
    return {
      prompt: `Which 3-D shape has ${FACE_WORDS[name]}?`,
      input: "choice",
      answer: name,
      options: shuffle([name, ...others]).map((v) => ({ value: v, label: cap(v) })),
      why: `A ${name} has ${FACE_WORDS[name]}.`,
      hint: "Picture each shape and count its faces: squares, rectangles, triangles or circles.",
      steps: [`Think about the faces of each shape.`, `${FACE_WORDS[name][0].toUpperCase() + FACE_WORDS[name].slice(1)}: that's a ${name}.`],
      mistakes: others.map((o) => ({ answer: o, key: "solid-faces", label: "Mixes up the faces of 3-D shapes", says: `A ${o} has ${FACE_WORDS[o]}.` })),
    };
  }
  const turned = ["cylinder", "cone", "triangular prism"].includes(name) && pick([true, false]);
  return {
    prompt: "This is a drawing of a 3-D shape. What is it?",
    input: "choice",
    answer: name,
    options: shuffle([name, ...others]).map((v) => ({ value: v, label: cap(v) })),
    picture: { kind: "solid", name, turned },
    why: `It has ${FACE_WORDS[name]}: a ${name}.`,
    hint: "The dashed lines are edges at the back. Work out what shape each face is.",
    steps: ["A flat drawing of a 3-D shape shows the back edges as dashed lines.", `Its faces: ${FACE_WORDS[name]}.`, `So it's a ${name}.`],
    mistakes: others.map((o) => ({ answer: o, key: "solid-faces", label: "Mixes up the faces of 3-D shapes", says: `A ${o} has ${FACE_WORDS[o]}.` })),
  };
}

const TYPES = ["Acute", "Right angle", "Obtuse", "Reflex"];
const typeOf = (d) => (d < 90 ? "Acute" : d === 90 ? "Right angle" : d < 180 ? "Obtuse" : "Reflex");

function angleTypes({ int, pick, shuffle }) {
  if (pick([true, false])) {
    const d = pick([int(5, 85), 90, int(95, 175), int(185, 355)]);
    const answer = typeOf(d);
    return {
      prompt: `What type of angle is ${deg(d)}?`,
      input: "choice",
      answer,
      options: TYPES.map((v) => ({ value: v, label: v })),
      why: `${deg(d)} is ${answer === "Acute" ? "less than 90°" : answer === "Right angle" ? "exactly 90°" : answer === "Obtuse" ? "between 90° and 180°" : "more than 180°"}: ${answer === "Right angle" ? "a right angle" : answer.toLowerCase()}.`,
      hint: "Acute is less than 90°. Obtuse is between 90° and 180°. Reflex is more than 180°.",
      steps: ["Acute: less than 90°. Right angle: 90°. Obtuse: between 90° and 180°. Reflex: between 180° and 360°.", `${deg(d)} is ${answer === "Right angle" ? "a right angle" : answer.toLowerCase()}.`],
      mistakes: TYPES.filter((t) => t !== answer).map((t) => ({ answer: t, key: t === "Reflex" || answer === "Reflex" ? "reflex" : "acute-obtuse", label: t === "Reflex" || answer === "Reflex" ? "Mixes up obtuse and reflex angles" : "Mixes up acute and obtuse angles",
        says: `${t === "Right angle" ? "A right angle" : t} means ${{ Acute: "less than 90°", "Right angle": "exactly 90°", Obtuse: "between 90° and 180°", Reflex: "more than 180°" }[t]}.` })),
    };
  }
  // Estimate an angle from a picture.
  const d = int(2, 34) * 10 + pick([0, 5]);
  if (d === 90 || d === 180 || d >= 350) return angleTypes({ int, pick, shuffle });
  const candidates = [d, 180 - d, d + 60, d - 60, 360 - d].filter((x) => x > 0 && x < 360 && x !== d);
  const wrongs = [...new Set(candidates)].filter((x) => Math.abs(x - d) >= 40).slice(0, 3);
  while (wrongs.length < 3) { const x = int(1, 35) * 10; if (Math.abs(x - d) >= 40 && !wrongs.includes(x)) wrongs.push(x); }
  return {
    prompt: "Which is the best estimate for the size of this angle?",
    input: "choice",
    answer: deg(d),
    options: shuffle([d, ...wrongs]).map((v) => ({ value: deg(v), label: deg(v) })),
    picture: { kind: "angle", deg: d, rotate: int(0, 11) * 30 },
    why: `It's ${typeOf(d) === "Reflex" ? "more than 180°" : typeOf(d) === "Obtuse" ? "between 90° and 180°" : "less than 90°"}, and about ${deg(d)}.`,
    hint: "Compare with a right angle (90°) and a straight line (180°) first.",
    steps: ["Is it smaller than a right angle, between a right angle and a straight line, or more than a straight line?", `It's ${typeOf(d).toLowerCase()}, so it's about ${deg(d)}.`],
    mistakes: wrongs.map((w) => ({ answer: deg(w), key: w === 180 - d ? "wrong-scale" : w === 360 - d ? "reflex-confusion" : "estimate-angle",
      label: w === 180 - d ? "Reads the wrong scale on a protractor" : w === 360 - d ? "Mixes up an angle with the reflex angle around it" : "Misjudges the size of an angle",
      says: `${deg(w)} is ${typeOf(w) === "Right angle" ? "a right angle" : typeOf(w).toLowerCase()}. Compare with 90° and 180° first.` })),
  };
}

function protractorRead({ int, pick }) {
  const d = int(2, 34) * 5;
  const base = pick(["right", "left"]);
  return {
    prompt: "What is the size of this angle? Read the protractor.",
    input: "number",
    unit: "°",
    answer: d,
    picture: { kind: "protractor", deg: d, base },
    why: `The first arm lies on the ${base}, so start from 0 on the ${base === "right" ? "inner" : "outer"} scale. The other arm points to ${d}.`,
    hint: "Find the scale that has 0 where the first arm lies. Count up on that scale to the other arm. Check: is the angle acute or obtuse?",
    steps: [`The first arm lies along the ${base} side, where the ${base === "right" ? "inner" : "outer"} scale starts at 0.`, `Follow that scale round to the other arm: it reads ${d}.`, `${d < 90 ? "It's acute, so less than 90°" : d > 90 ? "It's obtuse, so more than 90°" : "It's a right angle"}: the angle is ${d}°.`],
    mistakes: d !== 90 ? [{ answer: 180 - d, key: "wrong-scale", label: "Reads the wrong scale on a protractor", says: `That's the other scale. The angle is ${d < 90 ? "acute, so it must be less than 90°" : "obtuse, so it must be more than 90°"}.` }] : [],
  };
}

function anglesLinePoint({ int, pick }) {
  const kind = pick(["line", "line", "point", "turn"]);
  if (kind === "turn") {
    const [turn, answer] = pick([["a quarter turn", 90], ["a half turn", 180], ["a three-quarter turn", 270], ["a whole turn", 360]]);
    return {
      prompt: `How many degrees are there in ${turn}?`,
      input: "number",
      unit: "°",
      answer,
      why: `A whole turn is 360°, so ${turn} is ${answer}°.`,
      hint: "A whole turn is 360°. A right angle, a quarter turn, is 90°.",
      steps: ["A whole turn is 360°, and a quarter turn is 90°.", `${cap(turn)} is ${answer / 90} quarter${answer > 90 ? "s" : ""}: ${answer / 90} × 90 = ${answer}°.`],
      mistakes: answer === 360 ? [{ answer: 180, key: "turn-degrees", label: "Mixes up the degrees in a half turn and a whole turn", says: "A half turn is 180°. A whole turn goes all the way round: 360°." }] : answer === 180 ? [{ answer: 360, key: "turn-degrees", label: "Mixes up the degrees in a half turn and a whole turn", says: "360° is all the way round. A half turn is half of that." }] : [],
    };
  }
  const total = kind === "line" ? 180 : 360;
  const parts = kind === "line" ? pick([2, 3]) : pick([3, 4]);
  let angles;
  do {
    angles = Array.from({ length: parts - 1 }, () => int(4, total / parts / 5 + 12) * 5);
    angles.push(total - angles.reduce((a, b) => a + b, 0));
  } while (angles[angles.length - 1] < 20 || angles.some((a) => a >= 180 && kind === "line"));
  const hide = int(0, parts - 1);
  const answer = angles[hide];
  const known = angles.filter((_, i) => i !== hide);
  return {
    prompt: kind === "line" ? "The angles are on a straight line. What is the missing angle?" : "The angles are around a point. What is the missing angle?",
    input: "number",
    unit: "°",
    answer,
    picture: { kind: "angle-set", type: kind, angles, labels: angles.map((a, i) => (i === hide ? "?" : deg(a))) },
    why: `Angles ${kind === "line" ? "on a straight line add up to 180°" : "around a point add up to 360°"}: ${total} − ${known.join(" − ")} = ${answer}°.`,
    hint: kind === "line" ? "Angles on a straight line add up to 180°: a half turn." : "Angles around a point add up to 360°: a whole turn.",
    steps: [`Angles ${kind === "line" ? "on a straight line" : "around a point"} add up to ${total}°.`, known.length > 1 ? `The known angles add up to ${known.join(" + ")} = ${known.reduce((a, b) => a + b, 0)}°.` : `The known angle is ${known[0]}°.`, `${total} − ${known.reduce((a, b) => a + b, 0)} = ${answer}°.`],
    mistakes: [{ answer: (kind === "line" ? 360 : 180) - known.reduce((a, b) => a + b, 0), key: "line-point", label: "Uses 360° for a straight line or 180° for a point", says: kind === "line" ? "A straight line is a half turn: 180°, not 360°." : "All the way round a point is a whole turn: 360°, not 180°." }]
      .filter((m) => m.answer > 0 && m.answer !== answer),
  };
}

function rectangles({ int, pick }) {
  const kind = pick(["diagonal", "perimeter", "opposite"]);
  if (kind === "diagonal") {
    const a = int(4, 17) * 5;
    const w = 2, h = Math.tan((a * Math.PI) / 180) * 2;
    return {
      prompt: `A diagonal is drawn across a rectangle. It makes an angle of ${a}° with one side at a corner. What angle does it make with the other side at that corner?`,
      input: "number",
      unit: "°",
      answer: 90 - a,
      picture: { kind: "corners", pts: [[0, h], [w, h], [w, 0], [0, 0]], labels: [`${a}°`, "", "", ""], diagonal: true },
      why: `Every corner of a rectangle is a right angle, 90°. So 90 − ${a} = ${90 - a}°.`,
      hint: "What do you know about the angles at the corners of a rectangle?",
      steps: ["Every corner of a rectangle is 90°.", `The diagonal splits the corner into ${a}° and the missing angle.`, `90 − ${a} = ${90 - a}°.`],
      mistakes: [{ answer: 180 - a, key: "line-point", label: "Uses 360° for a straight line or 180° for a point", says: "The corner of a rectangle is 90°, not a straight line." }, { answer: a, key: "assumed-equal", label: "Assumes angles are equal when they aren't", says: "A diagonal doesn't always cut the corner in half. Use the right angle." }].filter((m) => m.answer !== 90 - a),
    };
  }
  if (kind === "perimeter") {
    const x = int(3, 15), y = int(2, 14);
    if (x === y) return rectangles({ int, pick });
    const p = 2 * (x + y);
    return {
      prompt: `A rectangle has a perimeter of ${p} cm. One side is ${x} cm. How long is the side next to it?`,
      input: "number",
      unit: "cm",
      answer: y,
      why: `Two sides of ${x} cm make ${2 * x} cm, so the other two make ${p} − ${2 * x} = ${2 * y} cm, which is ${y} cm each.`,
      hint: "A rectangle has two pairs of equal sides. Take away the two sides you know, then halve.",
      steps: [`Opposite sides of a rectangle are equal, so there are two ${x} cm sides: ${2 * x} cm.`, `The other two sides make ${p} − ${2 * x} = ${2 * y} cm.`, `Each is ${2 * y} ÷ 2 = ${y} cm.`],
      mistakes: [{ answer: p - x, key: "one-side-only", label: "Takes away only one side when finding a missing side from the perimeter", says: `There are two sides of ${x} cm, not one.` },
        { answer: 2 * y, key: "forgot-halve", label: "Forgets to halve for the two equal sides", says: `That's both of the other sides together. Halve it.` }].filter((m) => m.answer !== y),
    };
  }
  const x = int(4, 20), y = int(2, x - 1);
  return {
    prompt: "This is a rectangle. How long is the side marked ?",
    input: "number",
    unit: "cm",
    answer: x,
    picture: { kind: "polygon", sides: [x, y, null, null] },
    why: `Opposite sides of a rectangle are equal, so the missing side matches the ${x} cm side.`,
    hint: "In a rectangle, opposite sides are the same length.",
    steps: ["Opposite sides of a rectangle are equal.", `The side marked ? is opposite the ${x} cm side.`, `So it's ${x} cm.`],
    mistakes: [{ answer: y, key: "adjacent-not-opposite", label: "Uses the side next to it instead of the opposite side", says: `That's the side next to it. Use the side opposite.` }],
  };
}

function regularIrregular({ int, pick, shuffle }) {
  const kind = pick(["reason", "reason", "perimeter"]);
  if (kind === "perimeter") {
    const n = pick([3, 4, 5, 6, 8]), side = int(2, 15);
    const name = { 3: "triangle", 4: "quadrilateral", 5: "pentagon", 6: "hexagon", 8: "octagon" }[n];
    return {
      prompt: `A regular ${name} has sides of ${side} cm. What is its perimeter?`,
      input: "number",
      unit: "cm",
      answer: n * side,
      why: `A regular ${name} has ${n} equal sides: ${n} × ${side} = ${n * side} cm.`,
      hint: `Regular means all the sides are equal. How many sides does a ${name} have?`,
      steps: [`A ${name} has ${n} sides, and regular means they're all equal.`, `${n} × ${side} = ${n * side} cm.`],
      mistakes: [{ answer: 4 * side, key: "assumed-four", label: "Uses 4 sides for every shape", says: `A ${name} has ${n} sides.` }].filter((m) => m.answer !== n * side),
    };
  }
  const cases = [
    { what: "has 5 equal sides, but its angles are not all equal", answer: "No: its angles aren't all equal", slip: "Yes: all its sides are equal", key: "sides-only", label: "Thinks equal sides alone make a shape regular", says: "Regular needs equal sides and equal angles." },
    { what: "has 4 right angles, but two of its sides are longer than the others", answer: "No: its sides aren't all equal", slip: "Yes: all its angles are equal", key: "angles-only", label: "Thinks equal angles alone make a shape regular", says: "Regular needs equal angles and equal sides. A rectangle isn't regular." },
    { what: "has 6 equal sides and 6 equal angles", answer: "Yes: its sides and angles are all equal", slip: "No: it has too many sides", key: "regular-polygons", label: "Thinks a shape is regular when its sides or angles aren't all equal", says: "Any number of sides can be regular, if they're all equal and so are the angles." },
    { what: "has 3 equal sides and 3 angles of 60°", answer: "Yes: its sides and angles are all equal", slip: "No: triangles can't be regular", key: "regular-polygons", label: "Thinks a shape is regular when its sides or angles aren't all equal", says: "An equilateral triangle is a regular polygon." },
    { what: "has 4 equal sides, and angles of 70°, 110°, 70° and 110°", answer: "No: its angles aren't all equal", slip: "Yes: all its sides are equal", key: "sides-only", label: "Thinks equal sides alone make a shape regular", says: "That's a rhombus: equal sides, but not equal angles, so not regular." },
  ];
  const c = pick(cases);
  const all = ["Yes: its sides and angles are all equal", "No: its angles aren't all equal", "No: its sides aren't all equal", c.slip];
  const opts = shuffle([...new Set(all)]).slice(0, 4);
  if (!opts.includes(c.answer)) opts[0] = c.answer;
  return {
    prompt: `A polygon ${c.what}. Is it a regular polygon?`,
    input: "choice",
    answer: c.answer,
    options: [...new Set(opts)].map((v) => ({ value: v, label: v })),
    why: `A regular polygon has all its sides equal and all its angles equal. ${c.answer}.`,
    hint: "Regular means two things: every side is equal and every angle is equal.",
    steps: ["Regular polygons have all sides equal and all angles equal.", `This one ${c.what}.`, `${c.answer}.`],
    mistakes: [...new Set(opts)].filter((o) => o !== c.answer).map((o) => ({ answer: o, key: o === c.slip ? c.key : "regular-polygons", label: o === c.slip ? c.label : "Thinks a shape is regular when its sides or angles aren't all equal", says: o === c.slip ? c.says : "Check both the sides and the angles." })),
  };
}

/** A triangle on a grid, reflected in a mirror line or translated. */
function reflectTranslate({ int, pick }) {
  const kind = pick(["reflect", "reflect", "translate", "same"]);
  if (kind === "same") {
    const what = pick(["reflected", "translated"]);
    const opts = ["Its position", "Its size", "Its shape", "Its angles"];
    return {
      prompt: `A shape is ${what}. What changes?`,
      input: "choice",
      answer: "Its position",
      options: opts.map((v) => ({ value: v, label: v })),
      why: `${what === "reflected" ? "A reflection flips" : "A translation slides"} the shape to a new place, but its shape, size and angles stay the same.`,
      hint: "Think of sliding a card across a table, or seeing it in a mirror. Does the card itself change?",
      steps: [`${what === "reflected" ? "Reflecting" : "Translating"} moves the shape.`, "Its size, shape and angles stay exactly the same.", "Only its position changes."],
      mistakes: opts.slice(1).map((o) => ({ answer: o, key: "transformation-changes", label: "Thinks a reflection or translation changes a shape's size or shape", says: "The shape is exactly the same afterwards. Only where it is changes." })),
    };
  }
  const tri = [{ x: int(1, 3), y: int(1, 3) }];
  tri.push({ x: tri[0].x + int(1, 2), y: tri[0].y }, { x: tri[0].x, y: tri[0].y + int(1, 2) });
  const labelled = tri.map((p, i) => ({ ...p, label: "ABC"[i] }));
  const corner = pick([0, 1, 2]);
  const p = tri[corner];
  if (kind === "translate") {
    const dx = int(1, 4), dy = pick([-1, 1]) * int(0, 2) || 1;
    const end = { x: p.x + dx, y: p.y + dy };
    if (end.y < 0 || end.x > 8) return reflectTranslate({ int, pick });
    return {
      prompt: `The triangle is translated ${dx} right and ${Math.abs(dy)} ${dy > 0 ? "up" : "down"}. Where does corner ${"ABC"[corner]} end up?`,
      input: "coord",
      answer: coord(end.x, end.y),
      picture: { kind: "coord-grid", n: 8, points: labelled, shapes: [tri] },
      why: `${"ABC"[corner]} is at ${fmtCoord(p)}. ${dx} right adds ${dx} to x and ${Math.abs(dy)} ${dy > 0 ? "up adds to" : "down takes from"} y: ${fmtCoord(end)}.`,
      hint: "Every corner moves the same amount. Right and left change x; up and down change y.",
      steps: [`Corner ${"ABC"[corner]} starts at ${fmtCoord(p)}.`, `x: ${p.x} + ${dx} = ${end.x}. y: ${p.y} ${dy > 0 ? "+" : "−"} ${Math.abs(dy)} = ${end.y}.`, `It ends up at ${fmtCoord(end)}. The triangle's size and shape don't change.`],
      mistakes: [{ answer: coord(p.x + dy, p.y + dx), key: "swapped-directions", label: "Mixes up which coordinate changes for left, right, up and down", says: "Right and left change x, the first number." }]
        .filter((m) => m.answer.y >= 0 && !(m.answer.x === end.x && m.answer.y === end.y)),
    };
  }
  // Reflect in a vertical or horizontal mirror line to the right of or above the triangle.
  const vertical = pick([true, false]);
  const k = vertical ? Math.max(...tri.map((q) => q.x)) + int(1, 2) : Math.max(...tri.map((q) => q.y)) + int(1, 2);
  const img = vertical ? { x: 2 * k - p.x, y: p.y } : { x: p.x, y: 2 * k - p.y };
  if (img.x > 8 || img.y > 8) return reflectTranslate({ int, pick });
  const dist = vertical ? k - p.x : k - p.y;
  return {
    prompt: `The triangle is reflected in the dashed mirror line. Where does corner ${"ABC"[corner]} end up?`,
    input: "coord",
    answer: coord(img.x, img.y),
    picture: { kind: "coord-grid", n: 8, points: labelled, shapes: [tri], mirror: vertical ? { x: k } : { y: k } },
    why: `${"ABC"[corner]} is ${dist} square${dist > 1 ? "s" : ""} ${vertical ? "left of" : "below"} the mirror line, so its image is ${dist} square${dist > 1 ? "s" : ""} ${vertical ? "right of" : "above"} it: ${fmtCoord(img)}.`,
    hint: "A reflection is the same distance from the mirror line on the other side. Count the squares to the line.",
    steps: [`Corner ${"ABC"[corner]} is at ${fmtCoord(p)}, and the mirror line is at ${vertical ? "x" : "y"} = ${k}.`, `It's ${dist} square${dist > 1 ? "s" : ""} from the line, so go ${dist} more on the other side: ${vertical ? "x" : "y"} = ${k} + ${dist} = ${vertical ? img.x : img.y}.`, `The image is at ${fmtCoord(img)}.`],
    mistakes: [
      { answer: coord(vertical ? k : p.x, vertical ? p.y : k), key: "onto-the-line", label: "Puts a reflected point on the mirror line", says: "The image is as far beyond the line as the point is before it." },
      { answer: coord(img.y, img.x), key: "swapped-coordinates", label: "Swaps the x and y coordinates", says: "Across comes first, then up." },
    ].filter((m) => !(m.answer.x === img.x && m.answer.y === img.y) && m.answer.x >= 0 && m.answer.y >= 0),
  };
}

/* ---------- Year 6 ---------- */

function drawAngles({ int, pick, shuffle }) {
  // Acute and obtuse angles in steps of 5°, or a reflex angle.
  const reflex = pick([false, false, true]);
  const d = reflex ? int(37, 71) * 5 : int(3, 35) * 5;
  if (d === 90 || d === 180 || d === 270) return drawAngles({ int, pick, shuffle });
  const top = reflex ? 355 : 175;
  const pool = [reflex ? 360 - d : 180 - d, d + 45, d - 45, d + 90, d - 90].filter((x) => x > 10 && x < top && x !== d && Math.abs(x - d) >= 30);
  const wrongs = [...new Set(pool)].slice(0, 3);
  while (wrongs.length < 3) { const x = int(3, top / 5) * 5; if (x !== d && x !== 180 && Math.abs(x - d) >= 30 && !wrongs.includes(x)) wrongs.push(x); }
  const { options, answer, mistakes } = pictureOptions(shuffle,
    { pic: { kind: "angle", deg: d, rotate: int(0, 11) * 30, small: true } },
    wrongs.map((w) => ({ pic: { kind: "angle", deg: w, rotate: int(0, 11) * 30, small: true }, key: w === 180 - d ? "wrong-scale" : "estimate-angle",
      mistake: w === 180 - d ? "Reads the wrong scale on a protractor" : w === 360 - d ? "Mixes up an angle with the reflex angle around it" : "Misjudges the size of an angle",
      says: `That angle is ${typeOf(w) === "Right angle" ? "a right angle" : typeOf(w).toLowerCase()}, about ${deg(w)}. ${deg(d)} is ${typeOf(d).toLowerCase()}.` })));
  return {
    prompt: `Which picture shows an angle of ${deg(d)}?`,
    input: "choice",
    answer,
    options,
    why: `${deg(d)} is ${typeOf(d).toLowerCase()}${d < 90 ? `, ${90 - d}° less than a right angle` : d < 180 ? `, ${d - 90}° more than a right angle` : `, ${d - 180}° more than a straight line`}. That's Picture ${answer}.`,
    hint: "Is it acute or obtuse? Then compare with a right angle: how much more or less?",
    steps: [`${deg(d)} is ${typeOf(d).toLowerCase()}.`, `Compare each angle with a right angle (90°) and a straight line (180°).`, `Picture ${answer} is ${deg(d)}.`],
    mistakes,
  };
}

const SOLID_NETS = ["square-based pyramid", "triangular prism", "triangular-based pyramid", "cuboid"];

function nets({ pick, shuffle }) {
  if (pick([true, false])) {
    const good = pick(Object.values(CUBE_NETS));
    const bad = shuffle(Object.values(NOT_CUBE_NETS)).slice(0, 3);
    const { options, answer, mistakes } = pictureOptions(shuffle, { pic: { kind: "net", cells: good, small: true } },
      bad.map((cells) => ({ pic: { kind: "net", cells, small: true }, key: "not-a-net", mistake: "Thinks any 6 joined squares make a net of a cube", says: "Imagine folding it: two faces would land on top of each other and one would be left open." })));
    return {
      prompt: "Which net folds up to make a cube?",
      input: "choice",
      answer,
      options,
      why: `Fold Picture ${answer} and each square becomes a different face, with none overlapping.`,
      hint: "Pick one square as the bottom. Fold the others up. Do they make 4 sides and a lid, with no overlaps?",
      steps: ["A cube has 6 faces, so a net needs 6 squares, but not just any 6.", "No row can be longer than 4, and there can't be a 2 by 2 block.", `Picture ${answer} folds into a cube.`],
      mistakes,
    };
  }
  const solid = pick(SOLID_NETS);
  const others = shuffle(Object.keys(SOLIDS).filter((s) => s !== solid)).slice(0, 3);
  const faces = { "square-based pyramid": "1 square and 4 triangles", "triangular prism": "2 triangles and 3 rectangles", "triangular-based pyramid": "4 triangles", cuboid: "6 rectangles" }[solid];
  return {
    prompt: "Which 3-D shape does this net make?",
    input: "choice",
    answer: solid,
    options: shuffle([solid, ...others]).map((v) => ({ value: v, label: cap(v) })),
    picture: { kind: "net", solid },
    why: `The net has ${faces}: those are the faces of a ${solid}.`,
    hint: "Count the faces in the net and their shapes. Which 3-D shape has those faces?",
    steps: [`The net has ${faces}.`, `When it's folded up, those become the faces of a ${solid}.`],
    mistakes: others.map((o) => ({ answer: o, key: "solid-faces", label: "Mixes up the faces of 3-D shapes", says: `A ${o} has ${FACE_WORDS[o]}.` })),
  };
}

const POLY_N = { 5: "pentagon", 6: "hexagon", 8: "octagon", 4: "square", 3: "equilateral triangle" };

function missingAngles({ int, pick }) {
  const kind = pick(["triangle", "triangle", "isosceles", "quadrilateral", "regular"]);
  if (kind === "regular") {
    const n = pick([3, 4, 5, 6, 8]);
    const each = 180 - 360 / n;
    const name = n <= 4 ? POLY_N[n] : `regular ${POLY_N[n]}`;
    return {
      prompt: `What is the size of each angle inside a ${name}?`,
      input: "number",
      unit: "°",
      answer: each,
      picture: { kind: "corners", pts: SHAPES[n <= 4 ? (n === 3 ? "equilateral triangle" : "square") : `regular ${POLY_N[n]}`], labels: ["?"], scale: true },
      why: `The angles inside a ${n}-sided shape add up to ${(n - 2) * 180}°, and they're all equal: ${(n - 2) * 180} ÷ ${n} = ${each}°.`,
      hint: "Split the shape into triangles from one corner. Each triangle has 180°.",
      steps: [`From one corner, a ${n}-sided shape splits into ${n - 2} triangle${n > 3 ? "s" : ""}: ${n - 2} × 180 = ${(n - 2) * 180}°.`, `It's regular, so all ${n} angles are equal.`, `${(n - 2) * 180} ÷ ${n} = ${each}°.`],
      mistakes: [{ answer: 360 / n, key: "exterior-angle", label: "Works out the angle outside a polygon instead of inside", says: "That's the turn at each corner, outside the shape. The angle inside is 180° minus that." },
        { answer: n > 3 && Number.isInteger(180 / n) ? 180 / n : -1, key: "used-180", label: "Uses 180° for the angles in any polygon", says: `Only a triangle's angles add to 180°. A ${n}-sided shape has ${(n - 2) * 180}°.` }]
        .filter((m) => m.answer > 0 && m.answer !== each),
    };
  }
  if (kind === "quadrilateral") {
    let a, b, c, d;
    do { a = int(10, 30) * 5; b = int(10, 30) * 5; c = int(10, 30) * 5; d = 360 - a - b - c; } while (d < 40 || d > 170);
    return {
      prompt: "Three angles of a quadrilateral are shown. What is the missing angle?",
      input: "number",
      unit: "°",
      answer: d,
      picture: { kind: "corners", pts: [[0, 1.9], [2.2, 1.9], [2.6, 0.2], [0.4, 0]], labels: [deg(a), deg(b), deg(c), "?"] },
      why: `The angles in a quadrilateral add up to 360°: 360 − ${a} − ${b} − ${c} = ${d}°.`,
      hint: "The angles inside any quadrilateral add up to 360°.",
      steps: ["The angles in a quadrilateral add up to 360°.", `${a} + ${b} + ${c} = ${a + b + c}.`, `360 − ${a + b + c} = ${d}°.`],
      mistakes: [{ answer: 180 - (a + b + c) < 0 ? -1 : 180 - (a + b + c), key: "used-180", label: "Uses 180° for the angles in any polygon", says: "Only a triangle's angles add to 180°. A quadrilateral's add to 360°." }].filter((m) => m.answer > 0),
    };
  }
  if (kind === "isosceles") {
    const top = int(4, 28) * 5;
    if ((180 - top) % 2) return missingAngles({ int, pick });
    const base = (180 - top) / 2;
    const a = (top * Math.PI) / 360;
    return {
      prompt: `This is an isosceles triangle. The angle at the top is ${top}°. What is each of the two equal angles at the bottom?`,
      input: "number",
      unit: "°",
      answer: base,
      picture: { kind: "corners", pts: [[0, 0], [-Math.sin(a), Math.cos(a)], [Math.sin(a), Math.cos(a)]], labels: [deg(top), "?", "?"], scale: true },
      why: `180 − ${top} = ${180 - top}°, shared equally between the two bottom angles: ${180 - top} ÷ 2 = ${base}°.`,
      hint: "The angles in a triangle add up to 180°. An isosceles triangle has two equal angles.",
      steps: ["The angles in a triangle add up to 180°.", `180 − ${top} = ${180 - top}° for the two bottom angles together.`, `They're equal: ${180 - top} ÷ 2 = ${base}°.`],
      mistakes: [{ answer: 180 - top, key: "forgot-halve", label: "Forgets to halve for the two equal angles", says: "That's both bottom angles together. They're equal, so halve it." }],
    };
  }
  let a, b;
  do { a = int(4, 24) * 5; b = int(4, 24) * 5; } while (a + b >= 165);
  const c = 180 - a - b;
  // Draw the real triangle from its angles.
  const ac = Math.sin((b * Math.PI) / 180) / Math.sin(((a + b) * Math.PI) / 180);
  const C = [ac * Math.cos((a * Math.PI) / 180), -ac * Math.sin((a * Math.PI) / 180)];
  return {
    prompt: "Two angles of a triangle are shown. What is the missing angle?",
    input: "number",
    unit: "°",
    answer: c,
    picture: { kind: "corners", pts: [[0, 0], [1, 0], C], labels: [deg(a), deg(b), "?"], scale: true },
    why: `The angles in a triangle add up to 180°: 180 − ${a} − ${b} = ${c}°.`,
    hint: "The three angles inside a triangle always add up to 180°.",
    steps: ["The angles in a triangle add up to 180°.", `${a} + ${b} = ${a + b}.`, `180 − ${a + b} = ${c}°.`],
    mistakes: [{ answer: 360 - a - b, key: "used-360", label: "Uses 360° for the angles in a triangle", says: "A triangle's angles add up to 180°, not 360°." }],
  };
}

const CLASSIFY = [
  ["I have exactly one pair of parallel sides.", "trapezium"],
  ["I have 4 equal sides and 4 right angles.", "square"],
  ["I have 4 equal sides, opposite angles equal, but no right angles.", "rhombus"],
  ["I have 2 pairs of parallel sides, opposite sides equal, and no right angles. My sides are not all equal.", "parallelogram"],
  ["I have 2 pairs of equal sides next to each other, and one line of symmetry.", "kite"],
  ["I have 4 right angles, but my sides are not all equal.", "rectangle"],
];
const TRIANGLE_CLASSIFY = [
  ["I have one right angle and two equal sides.", "right-angled isosceles triangle"],
  ["All my sides are different lengths, and all my angles are different.", "scalene triangle"],
  ["All my angles are 60°.", "equilateral triangle"],
  ["I have two equal angles and two equal sides, and no right angle.", "isosceles triangle"],
];

function classify({ pick, shuffle }) {
  if (pick([true, false, false])) {
    const [name, n] = pick([["parallelogram", 2], ["rectangle", 2], ["square", 2], ["rhombus", 2], ["trapezium", 1], ["kite", 0]]);
    return {
      prompt: `How many pairs of parallel sides does a ${name} have?`,
      input: "number",
      answer: n,
      why: `A ${name} has ${n === 0 ? "no" : n} pair${n === 1 ? "" : "s"} of parallel sides.`,
      hint: "Parallel sides go in the same direction and never meet.",
      steps: ["Parallel sides never meet, however far they go.", `A ${name} has ${n} pair${n === 1 ? "" : "s"}${n === 0 ? ": none of its sides are parallel" : ""}.`],
      mistakes: [{ answer: n === 2 ? 1 : 2, key: "parallel-pairs", label: "Miscounts pairs of parallel sides", says: `Check each pair of opposite sides of the ${name}: do they go the same way?` }],
    };
  }
  const list = pick([CLASSIFY, TRIANGLE_CLASSIFY]);
  const [clue, name] = pick(list);
  const others = shuffle(list.map((x) => x[1]).filter((n) => n !== name)).slice(0, 3);
  return {
    prompt: `${clue} What am I?`,
    input: "choice",
    answer: name,
    options: shuffle([name, ...others]).map((v) => ({ value: v, label: cap(v) })),
    why: `That's ${/^[aeiou]/.test(name) ? "an" : "a"} ${name}.`,
    hint: "Check every clue. A shape has to match all of them.",
    steps: ["Go through the clues one at a time, ruling shapes out.", `Only ${/^[aeiou]/.test(name) ? "an" : "a"} ${name} matches every clue.`],
    mistakes: others.map((o) => ({ answer: o, key: "classify-shapes", label: "Matches some properties of a shape but not all", says: `A ${o} doesn't match every clue. Check each one.` })),
  };
}

const PARTS = ["Radius", "Diameter", "Circumference", "Centre"];

function circles({ int, pick }) {
  const kind = pick(["r-to-d", "d-to-r", "name"]);
  if (kind === "name") {
    const show = pick(["radius", "diameter", "circumference"]);
    const answer = cap(show);
    return {
      prompt: "What is the part of the circle picked out in colour called?",
      input: "choice",
      answer,
      options: PARTS.map((v) => ({ value: v, label: v })),
      picture: { kind: "circle", show },
      why: { radius: "It goes from the centre to the edge: the radius.", diameter: "It goes from edge to edge through the centre: the diameter.", circumference: "It's the distance all the way round the edge: the circumference." }[show],
      hint: "Radius: centre to edge. Diameter: edge to edge through the centre. Circumference: all the way round.",
      steps: ["Radius: from the centre to the edge.", "Diameter: right across, through the centre. Circumference: the edge all the way round.", `So it's the ${show}.`],
      mistakes: PARTS.filter((p) => p !== answer).map((p) => ({ answer: p, key: "circle-parts", label: "Mixes up the parts of a circle", says: { Radius: "The radius only goes from the centre to the edge.", Diameter: "The diameter goes right across, through the centre.", Circumference: "The circumference is the edge, all the way round.", Centre: "The centre is the point in the middle." }[p] })),
    };
  }
  const r = pick([int(2, 25), int(2, 15) + 0.5]);
  const toD = kind === "r-to-d";
  const answer = toD ? r * 2 : r;
  return {
    prompt: toD ? `A circle has a radius of ${r} cm. What is its diameter?` : `A circle has a diameter of ${r * 2} cm. What is its radius?`,
    input: "number",
    keys: Number.isInteger(answer) ? undefined : ["."],
    unit: "cm",
    answer,
    picture: { kind: "circle", show: toD ? "radius" : "diameter", label: `${toD ? r : r * 2} cm` },
    why: toD ? `The diameter is twice the radius: ${r} × 2 = ${r * 2} cm.` : `The radius is half the diameter: ${r * 2} ÷ 2 = ${r} cm.`,
    hint: "The diameter goes right across the circle, so it's two radiuses long.",
    steps: ["The diameter is twice the radius.", toD ? `${r} × 2 = ${r * 2} cm.` : `So the radius is half: ${r * 2} ÷ 2 = ${r} cm.`],
    mistakes: [{ answer: toD ? r / 2 : r * 4, key: "radius-diameter", label: "Halves when it should double (or the other way) for radius and diameter", says: toD ? "The diameter is bigger than the radius: double it." : "The radius is smaller than the diameter: halve it." }],
  };
}

function verticallyOpposite({ int, pick }) {
  const a = int(4, 32) * 5;
  if (a === 90) return verticallyOpposite({ int, pick });
  const askOpposite = pick([true, false]);
  const labels = askOpposite ? [deg(a), "", "?", ""] : [deg(a), "?", "", ""];
  const answer = askOpposite ? a : 180 - a;
  return {
    prompt: "Two straight lines cross. What is the angle marked ?",
    input: "number",
    unit: "°",
    answer,
    picture: { kind: "angle-set", type: "cross", angles: [a, 180 - a, a, 180 - a], labels },
    why: askOpposite ? `Vertically opposite angles are equal, so it's ${a}°.` : `It's on a straight line with the ${a}° angle: 180 − ${a} = ${180 - a}°.`,
    hint: "Angles opposite each other where two lines cross are equal. Angles next to each other make a straight line: 180°.",
    steps: askOpposite ? ["Where two straight lines cross, opposite angles are equal.", `The ? is opposite the ${a}° angle.`, `So it's ${a}°.`] : ["The ? and the known angle sit side by side on a straight line.", "Angles on a straight line add up to 180°.", `180 − ${a} = ${180 - a}°.`],
    mistakes: [{ answer: askOpposite ? 180 - a : a, key: "opposite-adjacent", label: "Mixes up vertically opposite angles and angles on a line", says: askOpposite ? "The ? is opposite, not next to it: opposite angles are equal." : "The ? is next to it, on a straight line, not opposite." }],
  };
}

function fourQuadrants({ int, pick, shuffle }) {
  const pts = [];
  while (pts.length < 3) {
    const p = { x: int(-5, 5), y: int(-5, 5) };
    if (p.x === 0 || p.y === 0 || Math.abs(p.x) === Math.abs(p.y) || pts.some((q) => q.x === p.x && q.y === p.y)) continue;
    pts.push(p);
  }
  if (!pts.some((p) => p.x < 0 || p.y < 0)) pts[0] = { x: -pts[0].x, y: pts[0].y };
  const points = pts.map((p, i) => ({ ...p, label: "ABC"[i] }));
  const target = pick(points.filter((p) => p.x < 0 || p.y < 0));
  if (pick([true, true, false])) {
    return {
      prompt: `What are the coordinates of point ${target.label}?`,
      input: "coord",
      keys: ["−"],
      answer: coord(target.x, target.y),
      picture: { kind: "coord-grid", n: 5, neg: true, points },
      why: `${target.label} is ${Math.abs(target.x)} ${target.x < 0 ? "left" : "right"} and ${Math.abs(target.y)} ${target.y < 0 ? "down" : "up"} from (0, 0): ${fmtCoord(target)}.`,
      hint: "Start at (0, 0). Left of it, x is negative. Below it, y is negative.",
      steps: [`From (0, 0), go across to ${target.label}: ${Math.abs(target.x)} ${target.x < 0 ? "left, so x is negative" : "right"}.`, `Then ${Math.abs(target.y)} ${target.y < 0 ? "down, so y is negative" : "up"}.`, `${target.label} is at ${fmtCoord(target)}.`],
      mistakes: [
        { answer: coord(Math.abs(target.x), Math.abs(target.y)), key: "dropped-minus", label: "Leaves out the minus sign for negative coordinates", says: "Left of 0 and below 0 the numbers are negative." },
        { answer: coord(target.y, target.x), key: "swapped-coordinates", label: "Swaps the x and y coordinates", says: "Across comes first, then up or down." },
      ].filter((m) => !(m.answer.x === target.x && m.answer.y === target.y)),
    };
  }
  const opts = shuffle([...points.map((p) => p.label), "None of them"]);
  return {
    prompt: `Which point is at ${fmtCoord(target)}?`,
    input: "choice",
    answer: target.label,
    options: opts.map((v) => ({ value: v, label: v.length === 1 ? `Point ${v}` : v })),
    picture: { kind: "coord-grid", n: 5, neg: true, points },
    why: `${fmtCoord(target)}: ${Math.abs(target.x)} ${target.x < 0 ? "left" : "right"}, then ${Math.abs(target.y)} ${target.y < 0 ? "down" : "up"}. That's point ${target.label}.`,
    hint: "A negative x is left of 0. A negative y is below 0.",
    steps: [`x is ${target.x}: go ${Math.abs(target.x)} ${target.x < 0 ? "left" : "right"}.`, `y is ${target.y}: go ${Math.abs(target.y)} ${target.y < 0 ? "down" : "up"}.`, `That's point ${target.label}.`],
    mistakes: opts.filter((o) => o !== target.label).map((o) => ({ answer: o, key: "coordinates", label: "Reads coordinates wrongly", says: o.length > 1 ? `One of the points is at ${fmtCoord(target)}.` : `Point ${o} is at ${fmtCoord(points.find((p) => p.label === o))}.` })),
  };
}

function reflectAxes({ int, pick }) {
  const p = { x: pick([-1, 1]) * int(1, 5), y: pick([-1, 1]) * int(1, 5) };
  if (Math.abs(p.x) === Math.abs(p.y)) return reflectAxes({ int, pick });
  const kind = pick(["x-axis", "y-axis", "translate"]);
  if (kind === "translate") {
    const dx = pick([-1, 1]) * int(1, 4), dy = pick([-1, 1]) * int(1, 4);
    const end = { x: p.x + dx, y: p.y + dy };
    if (Math.abs(end.x) > 5 || Math.abs(end.y) > 5) return reflectAxes({ int, pick });
    return {
      prompt: `Point P is at ${fmtCoord(p)}. It is translated ${Math.abs(dx)} ${dx > 0 ? "right" : "left"} and ${Math.abs(dy)} ${dy > 0 ? "up" : "down"}. Where is it now?`,
      input: "coord",
      keys: ["−"],
      answer: coord(end.x, end.y),
      picture: { kind: "coord-grid", n: 5, neg: true, points: [{ ...p, label: "P" }] },
      why: `x: ${fmt(p.x)} ${dx > 0 ? "+" : "−"} ${Math.abs(dx)} = ${fmt(end.x)}. y: ${fmt(p.y)} ${dy > 0 ? "+" : "−"} ${Math.abs(dy)} = ${fmt(end.y)}. So ${fmtCoord(end)}.`,
      hint: "Right adds to x, left takes away. Up adds to y, down takes away. Watch the negative numbers.",
      steps: [`Start at ${fmtCoord(p)}.`, `x: ${fmt(p.x)} ${dx > 0 ? "+" : "−"} ${Math.abs(dx)} = ${fmt(end.x)}. y: ${fmt(p.y)} ${dy > 0 ? "+" : "−"} ${Math.abs(dy)} = ${fmt(end.y)}.`, `P is now at ${fmtCoord(end)}.`],
      mistakes: [{ answer: coord(p.x - dx, p.y - dy), key: "wrong-direction", label: "Moves the wrong way in a translation", says: "Right and up add; left and down take away." },
        { answer: coord(p.x + dy, p.y + dx), key: "swapped-directions", label: "Mixes up which coordinate changes for left, right, up and down", says: "Left and right change x; up and down change y." }]
        .filter((m) => !(m.answer.x === end.x && m.answer.y === end.y))
        .filter((m, i, all) => all.findIndex((o) => o.answer.x === m.answer.x && o.answer.y === m.answer.y) === i),
    };
  }
  const xAxis = kind === "x-axis";
  const img = xAxis ? { x: p.x, y: -p.y } : { x: -p.x, y: p.y };
  return {
    prompt: `Point P is at ${fmtCoord(p)}. It is reflected in the ${kind}. Where is its image?`,
    input: "coord",
    keys: ["−"],
    answer: coord(img.x, img.y),
    picture: { kind: "coord-grid", n: 5, neg: true, points: [{ ...p, label: "P" }] },
    why: `Reflecting in the ${kind} keeps the ${xAxis ? "x" : "y"} the same and changes the sign of the ${xAxis ? "y" : "x"}: ${fmtCoord(img)}.`,
    hint: `The ${kind} is the mirror. The image is the same distance from it, on the other side.`,
    steps: [`The ${kind} is the ${xAxis ? "horizontal" : "vertical"} line through 0.`, `P is ${Math.abs(xAxis ? p.y : p.x)} ${xAxis ? (p.y > 0 ? "above" : "below") : (p.x > 0 ? "right of" : "left of")} it, so the image is ${Math.abs(xAxis ? p.y : p.x)} ${xAxis ? (p.y > 0 ? "below" : "above") : (p.x > 0 ? "left of" : "right of")} it.`, `The image is at ${fmtCoord(img)}.`],
    mistakes: [{ answer: xAxis ? coord(-p.x, p.y) : coord(p.x, -p.y), key: "wrong-axis", label: "Reflects in the wrong axis", says: `The x-axis goes across; the y-axis goes up and down. This is the ${kind}.` },
      { answer: coord(-p.x, -p.y), key: "both-signs", label: "Changes both signs when reflecting in one axis", says: "Only one number changes sign: the one that measures distance from the mirror." }],
  };
}

/* ---------- The skills ---------- */

const Y5 = { year: 5, strand: "geometry" };
const Y6 = { year: 6, strand: "geometry" };
const CLASSIFY_Y6 = "Compare and classify geometric shapes based on their properties and sizes and find unknown angles in any triangles, quadrilaterals, and regular polygons.";
const REFLECT_Y5 = "Identify, describe and represent the position of a shape following a reflection or translation, using the appropriate language, and know that the shape has not changed.";

export const GEOMETRY_Y5_Y6 = [
  { ...Y5, id: "y5-ge-3d-from-2d", title: "3-D shapes from drawings and descriptions",
    statement: "Identify 3-D shapes, including cubes and other cuboids, from 2-D representations.", make: solidsFrom2d },
  { ...Y5, id: "y5-ge-angle-types", rtp: "5G–1", title: "Acute, obtuse and reflex: estimate angles",
    statement: "Know angles are measured in degrees: estimate and compare acute, obtuse and reflex angles.", make: angleTypes },
  { ...Y5, id: "y5-ge-protractor", rtp: "5G–1", title: "Measure angles with a protractor",
    statement: "Draw given angles, and measure them in degrees (°).", make: protractorRead },
  { ...Y5, id: "y5-ge-line-point", title: "Angles on a line, around a point and in turns",
    statement: "Identify: angles at a point and one whole turn (total 360°); angles at a point on a straight line and ½ a turn (total 180°); other multiples of 90°.", make: anglesLinePoint },
  { ...Y5, id: "y5-ge-rectangles", title: "Missing sides and angles in rectangles",
    statement: "Use the properties of rectangles to deduce related facts and find missing lengths and angles.", make: rectangles },
  { ...Y5, id: "y5-ge-regular", title: "Regular and irregular polygons",
    statement: "Distinguish between regular and irregular polygons based on reasoning about equal sides and angles.", make: regularIrregular },
  { ...Y5, id: "y5-ge-reflect-translate", title: "Reflections and translations", statement: REFLECT_Y5, make: reflectTranslate },

  { ...Y6, id: "y6-ge-draw", title: "Recognise angles of a given size",
    statement: "Draw 2-D shapes using given dimensions and angles.", make: drawAngles },
  { ...Y6, id: "y6-ge-nets", title: "Nets of 3-D shapes",
    statement: "Recognise, describe and build simple 3-D shapes, including making nets.", make: nets },
  { ...Y6, id: "y6-ge-missing-angles", title: "Missing angles in triangles and polygons", statement: CLASSIFY_Y6, make: missingAngles },
  { ...Y6, id: "y6-ge-classify", title: "Classify shapes by their properties", statement: CLASSIFY_Y6, make: classify },
  { ...Y6, id: "y6-ge-circles", title: "Radius, diameter and circumference",
    statement: "Illustrate and name parts of circles, including radius, diameter and circumference and know that the diameter is twice the radius.", make: circles },
  { ...Y6, id: "y6-ge-vertically-opposite", title: "Vertically opposite angles",
    statement: "Recognise angles where they meet at a point, are on a straight line, or are vertically opposite, and find missing angles.", make: verticallyOpposite },
  { ...Y6, id: "y6-ge-four-quadrants", title: "Coordinates in all four quadrants",
    statement: "Describe positions on the full coordinate grid (all 4 quadrants).", make: fourQuadrants },
  { ...Y6, id: "y6-ge-reflect-axes", title: "Reflect in the axes, and translate",
    statement: "Draw and translate simple shapes on the coordinate plane, and reflect them in the axes.", make: reflectAxes },
];
