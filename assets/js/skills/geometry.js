/* Shape and angles, Years 3 and 4: 2-D and 3-D shapes, angles and turns, lines, classifying triangles and
   quadrilaterals, symmetry, coordinates and translations.

   Every skill quotes its statement from the DfE mathematics programmes of study word for word, and carries its
   ready-to-progress code from the DfE's mathematics guidance (2020) where one clearly applies.

   Shapes come from shapes.js, which the pictures use too, so what a child sees is exactly what the skill reasons
   about. Picture options are lettered after shuffling, and the explanations name the right letter. */

import { coord, fmtCoord } from "../engine.js";
import { SHAPES, POLYGON_NAMES, SOLIDS, rotatePoints, rightAngles, symmetryLines, isSymmetryLine } from "../shapes.js";

const LETTERS = "ABCD";
/** Turn a list of { pic, ...extra } into lettered picture options, shuffled. Returns the options and the right letter. */
export function pictureOptions(shuffle, right, wrongs) {
  const all = shuffle([{ ...right, right: true }, ...wrongs]);
  const options = all.map((o, i) => ({ value: LETTERS[i], label: `Picture ${LETTERS[i]}`, pic: o.pic }));
  const answer = LETTERS[all.findIndex((o) => o.right)];
  const mistakes = all.map((o, i) => (o.right ? null : { answer: LETTERS[i], key: o.key, label: o.mistake, says: o.says })).filter(Boolean);
  return { options, answer, mistakes };
}
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const article = (w) => (/^[aeiou]/.test(w) ? "an" : "a");

/* ---------- Year 3 ---------- */

const NAMED_2D = ["equilateral triangle", "isosceles triangle", "scalene triangle", "right-angled triangle", "square", "rectangle", "rhombus", "parallelogram", "trapezium", "kite", "regular pentagon", "pentagon", "regular hexagon", "hexagon", "regular octagon"];

function shapes2d({ pick, shuffle, int }) {
  const kind = pick(["name", "name", "sides", "riddle"]);
  if (kind === "sides") {
    const n = pick([3, 4, 5, 6, 8]);
    const name = POLYGON_NAMES[n];
    const what = pick(["sides", "vertices (corners)"]);
    return {
      prompt: `How many ${what} does ${article(name)} ${name} have?`,
      input: "number",
      answer: n,
      why: `${cap(article(name))} ${name} has ${n} straight sides and ${n} vertices.`,
      hint: "A polygon has the same number of sides as vertices. Think of the name: tri means 3, quad 4, pent 5, hex 6, oct 8.",
      steps: ["The start of the name tells you how many: tri 3, quad 4, pent 5, hex 6, oct 8.", `So ${article(name)} ${name} has ${n} sides, and the same number of vertices: ${n}.`],
      mistakes: n === 6 || n === 8 ? [{ answer: n === 6 ? 8 : 6, key: "hexagon-octagon", label: "Mixes up hexagons and octagons", says: "Hex means 6 and oct means 8, like an octopus's 8 legs." }] : [],
    };
  }
  if (kind === "riddle") {
    const n = pick([3, 4, 5, 6, 8]);
    const right = POLYGON_NAMES[n];
    const others = shuffle(Object.values(POLYGON_NAMES).filter((x) => x !== right)).slice(0, 3);
    return {
      prompt: `I am a 2-D shape with ${n} straight sides and ${n} vertices. What am I?`,
      input: "choice",
      answer: right,
      options: shuffle([right, ...others]).map((v) => ({ value: v, label: cap(v) })),
      why: `A shape with ${n} straight sides is ${article(right)} ${right}.`,
      hint: "Tri means 3, quad 4, pent 5, hex 6, oct 8.",
      steps: ["Count the sides: the name tells you how many.", `${n} sides: ${right}.`],
      mistakes: others.map((o) => ({ answer: o, key: "polygon-names", label: "Mixes up the names of polygons", says: `${cap(article(o))} ${o} has ${Object.entries(POLYGON_NAMES).find(([, v]) => v === o)[0]} sides.` })),
    };
  }
  const nameKey = pick(NAMED_2D);
  const n = SHAPES[nameKey].length;
  const right = POLYGON_NAMES[n];
  const others = shuffle(Object.values(POLYGON_NAMES).filter((x) => x !== right)).slice(0, 3);
  return {
    prompt: "What is the name of this shape?",
    input: "choice",
    answer: right,
    options: shuffle([right, ...others]).map((v) => ({ value: v, label: cap(v) })),
    picture: { kind: "shape", name: nameKey, rotate: int(0, 7) * 45 },
    why: `It has ${n} straight sides, so it's ${article(right)} ${right}${n === 4 ? " (a 4-sided shape)" : ""}.`,
    hint: "Count the straight sides. Turning a shape doesn't change its name.",
    steps: ["Count the straight sides.", `There are ${n}.`, `A shape with ${n} sides is ${article(right)} ${right}.`],
    mistakes: others.map((o) => ({ answer: o, key: "polygon-names", label: "Mixes up the names of polygons", says: `Count the sides again: ${article(o)} ${o} has ${Object.entries(POLYGON_NAMES).find(([, v]) => v === o)[0]}.` })),
  };
}

const SOLID_NAMES = Object.keys(SOLIDS);

function shapes3d({ pick, shuffle }) {
  const flat = SOLID_NAMES.filter((n) => !SOLIDS[n].curved);
  if (pick([true, false])) {
    const name = pick(flat);
    const what = pick(["faces", "edges", "vertices"]);
    const answer = SOLIDS[name][what];
    const words = { faces: "faces (flat surfaces)", edges: "edges (where two faces meet)", vertices: "vertices (corners)" };
    return {
      prompt: `How many ${words[what]} does this ${name} have?`,
      input: "number",
      answer,
      picture: { kind: "solid", name, turned: name === "triangular prism" && pick([true, false]) },
      why: `${cap(article(name))} ${name} has ${SOLIDS[name].faces} faces, ${SOLIDS[name].edges} edges and ${SOLIDS[name].vertices} vertices.`,
      hint: "Don't forget the ones round the back: the dashed lines show the hidden edges.",
      steps: [`Count the ${what} you can see, then the hidden ones shown by dashed lines.`, `${cap(article(name))} ${name} has ${answer} ${what}.`],
      mistakes: [
        { answer: what === "faces" ? answer - (name.includes("pyramid") ? 1 : 2) : what === "edges" ? answer - 3 : answer - 1, key: "missed-hidden", label: "Misses the faces, edges or vertices at the back of a 3-D shape", says: "Some are hidden at the back. The dashed lines show them." },
      ].filter((m) => m.answer > 0 && m.answer !== answer),
    };
  }
  const name = pick(SOLID_NAMES);
  const turned = ["cylinder", "cone", "triangular prism"].includes(name) && pick([true, false]);
  const lookalikes = { cube: ["cuboid", "square-based pyramid", "triangular prism"], cuboid: ["cube", "triangular prism", "cylinder"], "square-based pyramid": ["triangular-based pyramid", "cone", "triangular prism"],
    "triangular prism": ["triangular-based pyramid", "cuboid", "square-based pyramid"], "triangular-based pyramid": ["square-based pyramid", "triangular prism", "cone"],
    cylinder: ["cone", "sphere", "cuboid"], cone: ["cylinder", "square-based pyramid", "sphere"], sphere: ["cylinder", "cone", "cube"] }[name];
  return {
    prompt: `What is the name of this 3-D shape?${turned ? " It's been turned round." : ""}`,
    input: "choice",
    answer: name,
    options: shuffle([name, ...lookalikes]).map((v) => ({ value: v, label: cap(v) })),
    picture: { kind: "solid", name, turned },
    why: {
      cube: "Six square faces, all the same size: a cube.", cuboid: "Six rectangular faces: a cuboid.", "square-based pyramid": "A square base with triangles meeting at a point: a square-based pyramid.",
      "triangular prism": "Two triangle ends joined by rectangles: a triangular prism, whichever way up it is.", "triangular-based pyramid": "Four triangle faces meeting at points: a triangular-based pyramid.",
      cylinder: "Two circle ends joined by a curved surface: a cylinder, standing up or lying down.", cone: "A circle base and a curved surface up to a point: a cone, whichever way up.", sphere: "Round all over, like a ball: a sphere.",
    }[name],
    hint: "Look at the faces: are they squares, rectangles, triangles or circles? Turning a shape doesn't change its name.",
    steps: ["Look at the shape of the faces, and whether there's a point at the top.", "Turning a shape round doesn't change what it is.", `So it's ${article(name)} ${name}.`],
    mistakes: lookalikes.map((o) => ({ answer: o, key: "solid-names", label: "Mixes up the names of 3-D shapes", says: `${cap(article(o))} ${o} looks different: check the shape of the faces.` })),
  };
}

function anglesInShapes({ pick, int }) {
  const name = pick(["square", "rectangle", "right-angled triangle", "hexagon", "rhombus", "parallelogram", "trapezium", "kite", "isosceles triangle", "equilateral triangle"]);
  const answer = rightAngles(SHAPES[name]);
  const n = SHAPES[name].length;
  const rotate = int(0, 11) * 30;
  return {
    prompt: "How many right angles does this shape have?",
    input: "number",
    answer,
    picture: { kind: "shape", name, rotate },
    why: answer ? `${answer} of the ${n} corners ${answer === 1 ? "is a square corner" : "are square corners"}: right angles.` : "None of the corners are square corners, so there are no right angles.",
    hint: "A right angle is a square corner, like the corner of a book. Turning the shape doesn't change its angles.",
    steps: ["A right angle is a square corner, a quarter turn.", `Check each of the ${n} corners. The shape may be turned, so look at the corner itself, not which way it points.`, `So there ${answer === 1 ? "is" : "are"} ${answer} right angle${answer === 1 ? "" : "s"}.`],
    mistakes: [
      ...(rotate % 90 !== 0 && answer > 0 ? [{ answer: 0, key: "orientation", label: "Doesn't spot right angles when a shape is turned", says: "Turning the shape doesn't change its corners. A square corner is still a right angle, even at a slant." }] : []),
      ...(answer === 0 ? [{ answer: n, key: "every-corner", label: "Counts every corner as a right angle", says: "Only square corners are right angles. These corners are wider or narrower." }] : []),
    ],
  };
}

const DIRS = ["N", "E", "S", "W"];
const DIR_WORDS = { N: "north", E: "east", S: "south", W: "west" };

function turns({ pick, int, shuffle }) {
  if (pick([true, false])) {
    const [turn, n] = pick([["a half turn", 2], ["a three-quarter turn", 3], ["a full turn", 4], ["a quarter turn", 1]]);
    return {
      prompt: `How many right angles make ${turn}?`,
      input: "number",
      answer: n,
      why: `A right angle is a quarter turn, so ${turn} is ${n} right angle${n > 1 ? "s" : ""}.`,
      hint: "A right angle is a quarter turn. How many quarters?",
      steps: ["1 right angle is a quarter turn.", `${cap(turn)} is ${n} quarter${n > 1 ? "s" : ""}, so ${n} right angle${n > 1 ? "s" : ""}.`],
      mistakes: n > 1 ? [{ answer: n === 4 ? 360 : n * 90, key: "degrees-not-right-angles", label: "Gives degrees when asked for right angles", says: "That's in degrees. The question asks how many right angles." }] : [],
    };
  }
  const start = pick(DIRS);
  const n = int(1, 3);
  const clockwise = pick([true, false]);
  const end = DIRS[(DIRS.indexOf(start) + (clockwise ? n : 4 - n)) % 4];
  const wrongWay = DIRS[(DIRS.indexOf(start) + (clockwise ? 4 - n : n)) % 4];
  const options = shuffle(DIRS.map((d) => DIR_WORDS[d]));
  return {
    prompt: `You face ${DIR_WORDS[start]} and turn ${clockwise ? "clockwise" : "anticlockwise"} through ${n} right angle${n > 1 ? "s" : ""}. Which way do you face now?`,
    input: "choice",
    answer: DIR_WORDS[end],
    options: options.map((v) => ({ value: v, label: cap(v) })),
    picture: { kind: "compass", facing: start },
    why: `Each right angle ${clockwise ? "clockwise" : "anticlockwise"} moves one point round: ${[0, 1, 2, 3].slice(0, n + 1).map((i) => DIR_WORDS[DIRS[(DIRS.indexOf(start) + (clockwise ? i : 4 - i)) % 4]]).join(", then ")}.`,
    hint: "Clockwise is the way a clock's hands go. Each right angle moves you one point: N, E, S, W.",
    steps: [`${clockwise ? "Clockwise" : "Anticlockwise"} goes ${clockwise ? "N, E, S, W" : "N, W, S, E"}.`, `Start at ${DIR_WORDS[start]} and move ${n} point${n > 1 ? "s" : ""}.`, `You face ${DIR_WORDS[end]}.`],
    mistakes: [
      ...(wrongWay !== end ? [{ answer: DIR_WORDS[wrongWay], key: "clockwise-anticlockwise", label: "Mixes up clockwise and anticlockwise", says: `That's turning the other way. Clockwise is the way a clock's hands move.` }] : []),
      ...DIRS.filter((d) => d !== end && d !== wrongWay).map((d) => ({ answer: DIR_WORDS[d], key: "turns", label: "Counts the wrong number of right angles in a turn", says: `Count ${n} point${n > 1 ? "s" : ""} round from ${DIR_WORDS[start]}.` })),
    ],
  };
}

const RIGHT_CHOICES = ["Less than a right angle", "A right angle", "Greater than a right angle"];

function rightAngleCompare({ pick, int, shuffle }) {
  if (pick([true, true, false])) {
    const deg = pick([int(20, 75), 90, 90, int(105, 165)]);
    const answer = deg < 90 ? RIGHT_CHOICES[0] : deg === 90 ? RIGHT_CHOICES[1] : RIGHT_CHOICES[2];
    const rotate = int(0, 11) * 30;
    return {
      prompt: "Is this angle less than, equal to or greater than a right angle?",
      input: "choice",
      answer,
      options: RIGHT_CHOICES.map((v) => ({ value: v, label: v })),
      picture: { kind: "angle", deg, rotate },
      why: deg === 90 ? "The arms make a square corner, so it's a right angle." : deg < 90 ? "The arms are closer together than a square corner, so it's less than a right angle." : "The arms are wider apart than a square corner, so it's greater than a right angle.",
      hint: "Imagine the corner of a book in the angle. Does it fit exactly, is the angle narrower, or wider?",
      steps: ["A right angle is a square corner.", "Compare the gap between the arms with a square corner, whichever way the angle is turned.", `It's ${answer.toLowerCase()}.`],
      mistakes: RIGHT_CHOICES.filter((c) => c !== answer).map((c) => ({ answer: c, key: rotate % 90 && deg === 90 ? "orientation" : "angle-size", label: rotate % 90 && deg === 90 ? "Doesn't spot right angles when a shape is turned" : "Misjudges an angle against a right angle",
        says: deg === 90 ? "It's turned, but the corner is still square: a right angle." : `Compare it with a square corner: it's ${deg < 90 ? "narrower" : "wider"}.` })),
    };
  }
  // Which picture shows a right angle?
  const rot = () => int(0, 11) * 30;
  const wrongDegs = shuffle([int(30, 60), int(62, 80), int(100, 120), int(125, 160)]).slice(0, 3);
  const { options, answer, mistakes } = pictureOptions(shuffle,
    { pic: { kind: "angle", deg: 90, rotate: rot(), small: true } },
    wrongDegs.map((d) => ({ pic: { kind: "angle", deg: d, rotate: rot(), small: true }, key: "angle-size", mistake: "Misjudges an angle against a right angle", says: `That angle is ${d < 90 ? "narrower" : "wider"} than a square corner.` })));
  return {
    prompt: "Which picture shows a right angle?",
    input: "choice",
    answer,
    options,
    why: `Picture ${answer} has a square corner, even though it's turned.`,
    hint: "Look for a square corner, like the corner of a book. It might be turned.",
    steps: ["A right angle is a square corner, a quarter turn.", `Picture ${answer} is the only square corner.`],
    mistakes,
  };
}

function linesY3({ pick, int, shuffle }) {
  if (pick([true, false, false])) {
    const kind = pick(["horizontal", "vertical", "slanted"]);
    const answer = { horizontal: "Horizontal", vertical: "Vertical", slanted: "Neither" }[kind];
    const opts = ["Horizontal", "Vertical", "Neither"];
    return {
      prompt: "Is this line horizontal, vertical or neither?",
      input: "choice",
      answer,
      options: opts.map((v) => ({ value: v, label: v })),
      picture: { kind: "lines", show: kind },
      why: { horizontal: "It goes straight across, like the horizon: horizontal.", vertical: "It goes straight up and down: vertical.", slanted: "It slopes, so it's neither horizontal nor vertical." }[kind],
      hint: "Horizontal goes across like the horizon. Vertical goes straight up and down.",
      steps: ["Horizontal: straight across, like the horizon.", "Vertical: straight up and down.", `This line is ${answer === "Neither" ? "slanted, so neither" : answer.toLowerCase()}.`],
      mistakes: opts.filter((o) => o !== answer).map((o) => ({ answer: o, key: "horizontal-vertical", label: "Mixes up horizontal and vertical lines", says: "Horizontal goes across like the horizon. Vertical goes up and down." })),
    };
  }
  const kind = pick(["parallel", "perpendicular", "neither"]);
  const rotate = int(0, 35) * 5;
  const answer = cap(kind);
  const opts = ["Parallel", "Perpendicular", "Neither"];
  return {
    prompt: "Are these lines parallel, perpendicular or neither?",
    input: "choice",
    answer,
    options: opts.map((v) => ({ value: v, label: v })),
    picture: { kind: "lines", show: kind, rotate },
    why: { parallel: "They go in the same direction and stay the same distance apart: parallel.", perpendicular: "They meet at a right angle: perpendicular.", neither: "They aren't the same direction and don't meet at a right angle: neither." }[kind],
    hint: "Parallel lines never meet, like train tracks. Perpendicular lines meet at a right angle.",
    steps: ["Parallel: same direction, always the same distance apart.", "Perpendicular: they meet or cross at a right angle.", `These lines are ${kind === "neither" ? "neither" : kind}.`],
    mistakes: opts.filter((o) => o !== answer).map((o) => ({ answer: o, key: "parallel-perpendicular", label: "Mixes up parallel and perpendicular lines", says: "Parallel lines never meet. Perpendicular lines meet at a right angle." })),
  };
}

/* ---------- Year 4 ---------- */

const TRIANGLE_TYPES = { "equilateral triangle": "Equilateral", "isosceles triangle": "Isosceles", "scalene triangle": "Scalene", "right-angled triangle": "Scalene" };

function triangles({ pick, int }) {
  const name = pick(Object.keys(TRIANGLE_TYPES));
  const answer = TRIANGLE_TYPES[name];
  const opts = ["Equilateral", "Isosceles", "Scalene"];
  return {
    prompt: "Is this triangle equilateral, isosceles or scalene? The marks show sides that are the same length.",
    input: "choice",
    answer,
    options: opts.map((v) => ({ value: v, label: v })),
    picture: { kind: "shape", name, rotate: int(0, 35) * 10, ticks: true, marks: true },
    why: { Equilateral: "All 3 sides are the same length (and all 3 angles are equal): equilateral.", Isosceles: "2 sides are the same length: isosceles.", Scalene: `No sides are the same length: scalene${name === "right-angled triangle" ? ". It has a right angle too, but its sides are all different" : ""}.` }[answer],
    hint: "Look at the marks: equilateral has 3 equal sides, isosceles has 2, scalene has none.",
    steps: ["Equilateral: all 3 sides equal. Isosceles: 2 sides equal. Scalene: no sides equal.", `This triangle has ${answer === "Equilateral" ? "3" : answer === "Isosceles" ? "2" : "no"} equal sides.`, `So it's ${answer.toLowerCase()}.`],
    mistakes: opts.filter((o) => o !== answer).map((o) => ({ answer: o, key: "triangle-types", label: "Mixes up equilateral, isosceles and scalene triangles", says: `${o} means ${o === "Equilateral" ? "3" : o === "Isosceles" ? "2" : "no"} equal sides. Count the marked sides.` })),
  };
}

const QUADS = ["square", "rectangle", "rhombus", "parallelogram", "trapezium", "kite"];
const QUAD_FACTS = {
  square: "4 equal sides and 4 right angles", rectangle: "2 pairs of equal sides and 4 right angles", rhombus: "4 equal sides but no right angles",
  parallelogram: "2 pairs of parallel sides but no right angles", trapezium: "just 1 pair of parallel sides", kite: "2 pairs of equal sides next to each other",
};

function quadrilaterals({ pick, int, shuffle }) {
  const kind = pick(["name", "riddle", "regular"]);
  if (kind === "regular") {
    const regulars = ["equilateral triangle", "square", "regular pentagon", "regular hexagon", "regular octagon"];
    const irregular = ["rectangle", "rhombus", "isosceles triangle", "pentagon", "hexagon", "kite", "parallelogram"];
    const right = pick(regulars);
    const wrongs = shuffle(irregular).slice(0, 3);
    const { options, answer, mistakes } = pictureOptions(shuffle,
      { pic: { kind: "shape", name: right, rotate: int(0, 7) * 45, ticks: true, label: "A shape." } },
      wrongs.map((w) => ({ pic: { kind: "shape", name: w, rotate: int(0, 7) * 45, ticks: true, label: "A shape." }, key: "regular-polygons", mistake: "Thinks a shape is regular when its sides or angles aren't all equal",
        says: `A regular shape has all its sides equal and all its angles equal. ${cap(w.replace(/^(regular )/, ""))}s don't.` })));
    return {
      prompt: "Which shape is a regular polygon? The marks show equal sides.",
      input: "choice",
      answer,
      options,
      why: `Picture ${answer} is ${article(right)} ${right}: all its sides and all its angles are equal.`,
      hint: "Regular means every side is the same length and every angle is the same size.",
      steps: ["A regular polygon has all sides equal and all angles equal.", `Picture ${answer}, ${article(right)} ${right}, is the only one like that.`],
      mistakes,
    };
  }
  if (kind === "riddle") {
    const name = pick(QUADS);
    const others = shuffle(QUADS.filter((q) => q !== name)).slice(0, 3);
    return {
      prompt: `I am a quadrilateral with ${QUAD_FACTS[name]}. What am I?`,
      input: "choice",
      answer: name,
      options: shuffle([name, ...others]).map((v) => ({ value: v, label: cap(v) })),
      why: `A ${name} has ${QUAD_FACTS[name]}.`,
      hint: "Think about equal sides, right angles and parallel sides.",
      steps: [`${QUAD_FACTS[name][0].toUpperCase() + QUAD_FACTS[name].slice(1)}.`, `That's a ${name}.`],
      mistakes: others.map((o) => ({ answer: o, key: "quadrilateral-names", label: "Mixes up the properties of quadrilaterals", says: `A ${o} has ${QUAD_FACTS[o]}.` })),
    };
  }
  const name = pick(QUADS);
  const others = shuffle(QUADS.filter((q) => q !== name)).slice(0, 3);
  const rotate = int(0, 11) * 30;
  return {
    prompt: "What is this quadrilateral called? The marks show equal sides and right angles.",
    input: "choice",
    answer: name,
    options: shuffle([name, ...others]).map((v) => ({ value: v, label: cap(v) })),
    picture: { kind: "shape", name, rotate, ticks: true, marks: true },
    why: `It has ${QUAD_FACTS[name]}: a ${name}${rotate % 90 ? ", even though it's turned" : ""}.`,
    hint: "Look at the equal sides and the right angles. Turning a shape doesn't change what it is.",
    steps: ["Check the sides: which are equal, and which are parallel?", "Check the angles: are any right angles?", `It has ${QUAD_FACTS[name]}, so it's a ${name}.`],
    mistakes: others.map((o) => ({ answer: o, key: name === "square" && o === "rhombus" || name === "rhombus" && o === "square" ? "square-rhombus" : "quadrilateral-names",
      label: name === "square" && o === "rhombus" || name === "rhombus" && o === "square" ? "Mixes up a square turned on its corner with a rhombus" : "Mixes up the properties of quadrilaterals",
      says: `A ${o} has ${QUAD_FACTS[o]}. Check the marks.` })),
  };
}

const ANGLE_TYPES = ["Acute", "Right angle", "Obtuse"];

function anglesY4({ pick, int, shuffle }) {
  if (pick([true, false])) {
    const deg = pick([int(15, 80), 90, int(100, 170)]);
    const answer = deg < 90 ? "Acute" : deg === 90 ? "Right angle" : "Obtuse";
    return {
      prompt: "Is this angle acute, a right angle or obtuse?",
      input: "choice",
      answer,
      options: ANGLE_TYPES.map((v) => ({ value: v, label: v })),
      picture: { kind: "angle", deg, rotate: int(0, 11) * 30 },
      why: { Acute: "It's less than a right angle: acute.", "Right angle": "It's exactly a square corner: a right angle.", Obtuse: "It's more than a right angle but less than a straight line: obtuse." }[answer],
      hint: "Acute is less than a right angle. Obtuse is between a right angle and a straight line.",
      steps: ["Acute: less than a right angle. Obtuse: more than a right angle, less than 2 right angles.", `Compare with a square corner: this one is ${answer === "Acute" ? "smaller" : answer === "Obtuse" ? "bigger" : "the same"}.`, `So it's ${answer === "Right angle" ? "a right angle" : answer.toLowerCase()}.`],
      mistakes: ANGLE_TYPES.filter((a) => a !== answer).map((a) => ({ answer: a, key: "acute-obtuse", label: "Mixes up acute and obtuse angles", says: "Acute angles are small (less than a right angle). Obtuse angles are wide." })),
    };
  }
  // Order: which angle is the biggest or smallest? Turned differently, so the child compares the openings.
  const biggest = pick([true, false]);
  let degs;
  do { degs = shuffle([int(20, 170), int(20, 170), int(20, 170), int(20, 170)]); } while (degs.some((d, i) => degs.some((e, j) => i !== j && Math.abs(d - e) < 20)));
  const target = biggest ? Math.max(...degs) : Math.min(...degs);
  const pics = degs.map((d) => ({ pic: { kind: "angle", deg: d, rotate: int(0, 11) * 30, small: true }, d }));
  const right = pics.find((p) => p.d === target);
  const { options, answer, mistakes } = pictureOptions(shuffle, right, pics.filter((p) => p !== right).map((p) => ({ ...p, key: "angle-size", mistake: "Judges the size of an angle by the length of its arms or which way it points", says: `Compare how wide the arms open, not how long they are or which way they point. That one is ${p.d < target ? "narrower" : "wider"}.` })));
  return {
    prompt: `Which angle is the ${biggest ? "biggest" : "smallest"}?`,
    input: "choice",
    answer,
    options,
    why: `Picture ${answer} has the ${biggest ? "widest" : "narrowest"} opening between its arms.`,
    hint: "The size of an angle is how far it turns between the arms. Ignore which way it points.",
    steps: ["An angle's size is the amount of turn between its two arms.", "Compare each with a right angle first: smaller, about the same, or bigger?", `Picture ${answer} is the ${biggest ? "biggest" : "smallest"}.`],
    mistakes,
  };
}

const SYMMETRIC = ["square", "rectangle", "rhombus", "kite", "isosceles triangle", "equilateral triangle", "trapezium", "regular pentagon", "regular hexagon", "regular octagon"];

function symmetry({ pick, int, shuffle }) {
  if (pick([true, false])) {
    const name = pick([...SYMMETRIC, "parallelogram", "scalene triangle"]);
    const answer = symmetryLines(SHAPES[name]).length;
    return {
      prompt: "How many lines of symmetry does this shape have?",
      input: "number",
      answer,
      picture: { kind: "shape", name, rotate: int(0, 11) * 15 },
      why: answer ? `There ${answer === 1 ? "is 1 line" : `are ${answer} lines`} you could fold it along so the two halves match exactly.` : "There's nowhere to fold it so both halves match exactly, so it has no lines of symmetry.",
      hint: "Imagine folding the shape so one half lands exactly on the other. How many different folds work?",
      steps: ["A line of symmetry is a fold line where both halves match exactly.", "Try folds across, up and down, and corner to corner.", `This shape has ${answer}.`],
      mistakes: [
        ...(name === "rectangle" || name === "parallelogram" ? [{ answer: answer + 2, key: "diagonal-symmetry", label: "Thinks the diagonals of a rectangle or parallelogram are lines of symmetry", says: "Folding along a diagonal doesn't make the halves match. Try it with a sheet of paper." }] : []),
        ...(answer > 0 ? [{ answer: answer - 1, key: "missed-a-line", label: "Misses a line of symmetry", says: "There's one more. Try the folds corner to corner, and across the middle." }] : []),
      ].filter((m) => m.answer !== answer && m.answer >= 0),
    };
  }
  // Which dashed line is a line of symmetry?
  const name = pick(["square", "rectangle", "rhombus", "kite", "isosceles triangle", "trapezium", "regular hexagon"]);
  const lines = symmetryLines(SHAPES[name]);
  const rotate = int(0, 5) * 30;
  const goodLine = pick(lines);
  const pts = SHAPES[name];
  // Lines through corners and through the middles of sides that aren't lines of symmetry: the tempting wrong ones.
  const candidates = [];
  for (let t = 0; t < 180; t += 15) if (!lines.some((l) => Math.abs(l - t) < 1)) candidates.push(t);
  const diagonal = (Math.atan2(pts[2][1] - pts[0][1], pts[2][0] - pts[0][0]) * 180) / Math.PI;
  const diag = ((diagonal % 180) + 180) % 180;
  const wrongLines = [...(!isSymmetryLine(pts, diag) ? [diag] : []), ...shuffle(candidates)].slice(0, 3);
  const pic = (l) => ({ kind: "shape", name, rotate, line: l + rotate, label: "A shape with a dashed line through it." });
  const { options, answer, mistakes } = pictureOptions(shuffle, { pic: pic(goodLine) },
    wrongLines.map((l, i) => ({ pic: pic(l), key: i === 0 && l === diag ? "diagonal-symmetry" : "not-symmetry", mistake: i === 0 && l === diag ? "Thinks the diagonals of a rectangle or parallelogram are lines of symmetry" : "Picks a line that isn't a line of symmetry",
      says: "If you folded along that line, the two halves wouldn't land on each other exactly." })));
  return {
    prompt: `Which picture shows a line of symmetry of the ${name}?`,
    input: "choice",
    answer,
    options,
    why: `Fold along the line in Picture ${answer} and the two halves match exactly.`,
    hint: "Imagine folding along the dashed line. Would one half land exactly on the other?",
    steps: ["A line of symmetry is a fold line where both halves match exactly.", "Check each dashed line: would the halves land on each other?", `Only Picture ${answer} works.`],
    mistakes,
  };
}

/** Complete a pattern: the shaded squares on one side of a mirror line, reflected to the other. */
function completeSymmetry({ int, pick, shuffle }) {
  const mirror = pick(["v", "h"]);
  const half = 3, other = 4;
  const cols = mirror === "v" ? half * 2 : other, rows = mirror === "v" ? other : half * 2;
  // Shaded squares on the first half only.
  let cells;
  do {
    cells = [];
    for (let a = 0; a < half; a++) for (let b = 0; b < other; b++) if (pick([true, false, false])) cells.push(mirror === "v" ? [a, b] : [b, a]);
  } while (cells.length < 3 || cells.length > 6);
  const reflect = ([c, r]) => (mirror === "v" ? [cols - 1 - c, r] : [c, rows - 1 - r]);
  const shift = ([c, r]) => (mirror === "v" ? [c + half, r] : [c, r + half]);
  const flipOtherWay = ([c, r]) => (mirror === "v" ? [cols - 1 - c, rows - 1 - r] : [cols - 1 - c, rows - 1 - r]);
  const full = (f) => [...cells, ...cells.map(f)];
  const key = (list) => list.map((p) => p.join(",")).sort().join(";");
  const right = full(reflect);
  // One reflected square nudged to an empty square next to it.
  const oneOff = (() => {
    const taken = new Set(right.map((p) => p.join(",")));
    for (let i = cells.length; i < right.length; i++) {
      const [c, rr] = right[i];
      const moved = mirror === "v" ? [c, (rr + 1) % rows] : [(c + 1) % cols, rr];
      if (!taken.has(moved.join(","))) { const r = right.slice(); r[i] = moved; return r; }
    }
    return right;
  })();
  const wrongs = [
    { cells: full(shift), key: "slid-not-reflected", mistake: "Slides a pattern across the mirror line instead of reflecting it", says: "That's the same pattern slid across. A reflection flips it, like a mirror." },
    { cells: full(flipOtherWay), key: "reflected-wrong-way", mistake: "Reflects a pattern in the wrong direction", says: "That's been flipped the wrong way as well. Each square should be the same distance from the mirror line on the other side." },
    { cells: oneOff, key: "one-square-off", mistake: "Puts one square in the wrong place when reflecting", says: "Nearly! One square isn't the same distance from the mirror line as the one it reflects." },
  ].filter((w, i, all) => key(w.cells) !== key(right) && all.findIndex((x) => key(x.cells) === key(w.cells)) === i);
  if (wrongs.length < 2) return completeSymmetry({ int, pick, shuffle });
  const pic = (c) => ({ kind: "pattern", cols, rows, cells: c, mirror, small: true });
  const { options, answer, mistakes } = pictureOptions(shuffle, { pic: pic(right) }, wrongs.map((w) => ({ ...w, pic: pic(w.cells) })));
  return {
    prompt: `The dashed line is a mirror line. Which picture correctly completes the pattern?`,
    input: "choice",
    answer,
    options,
    picture: { kind: "pattern", cols, rows, cells, mirror },
    why: `In Picture ${answer}, every shaded square is reflected: the same distance from the mirror line on the other side.`,
    hint: "Each square's reflection is the same distance from the mirror line, on the other side. Squares next to the line stay next to it.",
    steps: ["Take each shaded square in turn.", "Count how far it is from the mirror line, and shade the square the same distance away on the other side.", `That's Picture ${answer}.`],
    mistakes,
  };
}

const POINT_LABELS = ["A", "B", "C", "D"];

function scatterPoints(int, count, n = 8) {
  const pts = [];
  while (pts.length < count) {
    const p = { x: int(0, n), y: int(0, n) };
    if (!pts.some((q) => (q.x === p.x && q.y === p.y) || (q.x === p.y && q.y === p.x))) pts.push(p);
  }
  return pts.map((p, i) => ({ ...p, label: POINT_LABELS[i] }));
}

function coordinates({ int, pick, shuffle }) {
  let points;
  do { points = scatterPoints(int, 3); } while (points.some((p) => p.x === p.y || p.x === 0 || p.y === 0));
  const target = pick(points);
  if (pick([true, true, false])) {
    return {
      prompt: `What are the coordinates of point ${target.label}?`,
      input: "coord",
      answer: coord(target.x, target.y),
      picture: { kind: "coord-grid", points },
      why: `Point ${target.label} is ${target.x} across and ${target.y} up: ${fmtCoord(target)}.`,
      hint: "Go across first, then up: along the corridor, then up the stairs.",
      steps: [`Start at (0, 0). Go across to point ${target.label}: ${target.x}.`, `Then go up: ${target.y}.`, `So ${target.label} is at ${fmtCoord(target)}.`],
      mistakes: [{ answer: coord(target.y, target.x), key: "swapped-coordinates", label: "Swaps the x and y coordinates", says: "Across comes first, then up: along the corridor, then up the stairs." },
        ...(target.x > 0 && target.y > 0 ? [{ answer: coord(target.x + 1, target.y + 1), key: "counted-lines", label: "Counts grid lines from 1 instead of from 0", says: "The first line is 0, not 1. Read the numbers on the axes." }] : [])],
    };
  }
  const opts = shuffle(points.map((p) => p.label).concat("None of them"));
  const swapped = points.find((p) => p.x === target.y && p.y === target.x);
  return {
    prompt: `Which point is at ${fmtCoord(target)}?`,
    input: "choice",
    answer: target.label,
    options: opts.map((v) => ({ value: v, label: v.length === 1 ? `Point ${v}` : v })),
    picture: { kind: "coord-grid", points },
    why: `${fmtCoord(target)} means ${target.x} across and ${target.y} up: that's point ${target.label}.`,
    hint: "The first number is how far across. The second is how far up.",
    steps: [`Go ${target.x} across.`, `Then ${target.y} up.`, `You reach point ${target.label}.`],
    mistakes: opts.filter((o) => o !== target.label).map((o) => ({ answer: o, key: swapped && o === swapped.label ? "swapped-coordinates" : "coordinates", label: swapped && o === swapped.label ? "Swaps the x and y coordinates" : "Reads coordinates wrongly",
      says: o.length > 1 ? `One of the points is at ${fmtCoord(target)}: go ${target.x} across, then ${target.y} up.` : `Point ${o} is at ${fmtCoord(points.find((p) => p.label === o))}.` })),
  };
}

function translation({ int, pick }) {
  const start = { x: int(1, 5), y: int(1, 5) };
  const dx = int(-3, 3), dy = int(-3, 3);
  if (dx === 0 && dy === 0) return translation({ int, pick });
  const end = { x: start.x + dx, y: start.y + dy };
  if (end.x < 0 || end.y < 0 || end.x > 8 || end.y > 8) return translation({ int, pick });
  const words = [dx ? `${Math.abs(dx)} ${dx > 0 ? "right" : "left"}` : null, dy ? `${Math.abs(dy)} ${dy > 0 ? "up" : "down"}` : null].filter(Boolean).join(" and ");
  if (pick([true, true, false])) {
    return {
      prompt: `Point A is at ${fmtCoord(start)}. It moves ${words}. What are its new coordinates?`,
      input: "coord",
      answer: coord(end.x, end.y),
      picture: { kind: "coord-grid", points: [{ ...start, label: "A" }] },
      why: `${dx ? `${dx > 0 ? "Right adds to" : "Left takes from"} the x: ${start.x} ${dx > 0 ? "+" : "−"} ${Math.abs(dx)} = ${end.x}. ` : ""}${dy ? `${dy > 0 ? "Up adds to" : "Down takes from"} the y: ${start.y} ${dy > 0 ? "+" : "−"} ${Math.abs(dy)} = ${end.y}.` : ""}`.trim(),
      hint: "Left and right change the first number (x). Up and down change the second (y).",
      steps: [`Start at ${fmtCoord(start)}.`, `Across: ${start.x} ${dx >= 0 ? "+" : "−"} ${Math.abs(dx)} = ${end.x}. Up or down: ${start.y} ${dy >= 0 ? "+" : "−"} ${Math.abs(dy)} = ${end.y}.`, `The new point is ${fmtCoord(end)}.`],
      mistakes: [
        { answer: coord(start.x + dy, start.y + dx), key: "swapped-directions", label: "Mixes up which coordinate changes for left, right, up and down", says: "Left and right change x, the first number. Up and down change y, the second." },
        { answer: coord(start.x - dx, start.y - dy), key: "wrong-direction", label: "Moves the wrong way in a translation", says: "Right and up make the numbers bigger. Left and down make them smaller." },
      ].filter((m) => m.answer.x >= 0 && m.answer.y >= 0 && !(m.answer.x === end.x && m.answer.y === end.y))
        .filter((m, i, all) => all.findIndex((o) => o.answer.x === m.answer.x && o.answer.y === m.answer.y) === i),
    };
  }
  const answer = Math.abs(dx) || Math.abs(dy);
  const asked = dx ? (dx > 0 ? "right" : "left") : (dy > 0 ? "up" : "down");
  return {
    prompt: `Point A moves to point B. How many squares ${asked} does it move?`,
    input: "number",
    answer,
    picture: { kind: "coord-grid", points: [{ ...start, label: "A" }, { ...end, label: "B" }] },
    why: `A is at ${fmtCoord(start)} and B is at ${fmtCoord(end)}: ${dx ? `the x changes by ${Math.abs(dx)}` : `the y changes by ${Math.abs(dy)}`}.`,
    hint: dx ? "Compare the first numbers, x, of the two points." : "Compare the second numbers, y, of the two points.",
    steps: [`A is at ${fmtCoord(start)}. B is at ${fmtCoord(end)}.`, dx ? `Across: from ${start.x} to ${end.x} is ${Math.abs(dx)} squares ${asked}.` : `Up or down: from ${start.y} to ${end.y} is ${Math.abs(dy)} squares ${asked}.`, `So it moves ${answer} ${asked}.`],
    mistakes: dx && dy ? [{ answer: Math.abs(dy), key: "swapped-directions", label: "Mixes up which coordinate changes for left, right, up and down", says: `That's how far it moves ${dy > 0 ? "up" : "down"}. The question asks ${asked}.` }].filter((m) => m.answer !== answer) : [],
  };
}

function plotPolygon({ int, pick }) {
  const square = pick([true, false]);
  const x0 = int(1, 4), y0 = int(1, 4);
  const w = int(2, 4), h = square ? w : int(2, 4);
  if (!square && w === h) return plotPolygon({ int, pick });
  const corners = [{ x: x0, y: y0 }, { x: x0 + w, y: y0 }, { x: x0 + w, y: y0 + h }, { x: x0, y: y0 + h }];
  const missing = int(0, 3);
  const shown = corners.map((c, i) => ({ ...c, i })).filter((c) => c.i !== missing).map((c, j) => ({ x: c.x, y: c.y, label: POINT_LABELS[j] }));
  const target = corners[missing];
  const name = square ? "square" : "rectangle";
  const order = [0, 1, 2, 3].filter((i) => i !== missing);
  // The two shown corners next to the missing one share its x or its y.
  const nextX = corners.find((c, i) => i !== missing && c.x === target.x), nextY = corners.find((c, i) => i !== missing && c.y === target.y);
  return {
    prompt: `A, B and C are three corners of a ${name}. What are the coordinates of the fourth corner, D?`,
    input: "coord",
    answer: coord(target.x, target.y),
    // Draw the two sides that are already there: between shown corners that are next to each other.
    picture: { kind: "coord-grid", points: shown, sides: [[0, 1], [1, 2], [0, 2]].filter(([a, b]) => Math.abs(order[a] - order[b]) % 2 === 1) },
    why: `D lines up with ${fmtCoord(nextX)} going up and down, and with ${fmtCoord(nextY)} going across: so D is at ${fmtCoord(target)}.`,
    hint: `A ${name}'s sides go straight across and straight up. The missing corner shares its x with one corner and its y with another.`,
    steps: [`The missing corner is in line with ${fmtCoord(nextX)}, so its x is ${target.x}.`, `It's level with ${fmtCoord(nextY)}, so its y is ${target.y}.`, `So D is at ${fmtCoord(target)}.`],
    mistakes: [
      { answer: coord(target.y, target.x), key: "swapped-coordinates", label: "Swaps the x and y coordinates", says: "Across comes first, then up." },
    ].filter((m) => !(m.answer.x === target.x && m.answer.y === target.y)),
  };
}

/* ---------- The skills ---------- */

const Y3 = { year: 3, strand: "geometry" };
const Y4 = { year: 4, strand: "geometry" };
const DRAW_MAKE = "Draw 2-D shapes and make 3-D shapes using modelling materials; recognise 3-D shapes in different orientations and describe them.";
const RIGHT_ANGLES = "Identify right angles, recognise that two right angles make a half-turn, three make three quarters of a turn and four a complete turn; identify whether angles are greater than or less than a right angle.";

export const GEOMETRY = [
  { ...Y3, id: "y3-ge-2d-shapes", title: "Name 2-D shapes", statement: DRAW_MAKE, make: shapes2d },
  { ...Y3, id: "y3-ge-3d-shapes", title: "Name and describe 3-D shapes", statement: DRAW_MAKE, make: shapes3d },
  { ...Y3, id: "y3-ge-angles-in-shapes", rtp: "3G–1", title: "Right angles in shapes",
    statement: "Recognise angles as a property of shape or a description of a turn.", make: anglesInShapes },
  { ...Y3, id: "y3-ge-turns", title: "Turns and right angles", statement: RIGHT_ANGLES, make: turns },
  { ...Y3, id: "y3-ge-right-angles", rtp: "3G–1", title: "Bigger or smaller than a right angle", statement: RIGHT_ANGLES, make: rightAngleCompare },
  { ...Y3, id: "y3-ge-lines", rtp: "3G–2", title: "Horizontal, vertical, parallel and perpendicular",
    statement: "Identify horizontal and vertical lines and pairs of perpendicular and parallel lines.", make: linesY3 },

  { ...Y4, id: "y4-ge-triangles", title: "Equilateral, isosceles and scalene triangles",
    statement: "Compare and classify geometric shapes, including quadrilaterals and triangles, based on their properties and sizes.", make: triangles },
  { ...Y4, id: "y4-ge-quadrilaterals", rtp: "4G–2", title: "Quadrilaterals and regular polygons",
    statement: "Compare and classify geometric shapes, including quadrilaterals and triangles, based on their properties and sizes.", make: quadrilaterals },
  { ...Y4, id: "y4-ge-angles", title: "Acute and obtuse angles",
    statement: "Identify acute and obtuse angles and compare and order angles up to two right angles by size.", make: anglesY4 },
  { ...Y4, id: "y4-ge-symmetry", rtp: "4G–3", title: "Lines of symmetry",
    statement: "Identify lines of symmetry in 2-D shapes presented in different orientations.", make: symmetry },
  { ...Y4, id: "y4-ge-complete-symmetry", rtp: "4G–3", title: "Complete a symmetrical pattern",
    statement: "Complete a simple symmetric figure with respect to a specific line of symmetry.", make: completeSymmetry },
  { ...Y4, id: "y4-ge-coordinates", rtp: "4G–1", title: "Coordinates",
    statement: "Describe positions on a 2-D grid as coordinates in the first quadrant.", make: coordinates },
  { ...Y4, id: "y4-ge-translation", rtp: "4G–1", title: "Move a point: translations",
    statement: "Describe movements between positions as translations of a given unit to the left/right and up/down.", make: translation },
  { ...Y4, id: "y4-ge-plot", rtp: "4G–1", title: "Plot points to finish a shape",
    statement: "Plot specified points and draw sides to complete a given polygon.", make: plotPolygon },
];
