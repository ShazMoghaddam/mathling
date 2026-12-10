/* Pictures drawn by code for questions: number lines, place value charts and column sums.
   Each returns an SVG or HTML string with a text description for screen readers. */

import { fmt } from "./engine.js";
import { SHAPES, rotatePoints, centre, cornerAngles, sideLengths } from "./shapes.js";
import { toSVG } from "./vendor/bezel-charts.js";

const PLACES = ["Millions", "Hundred thousands", "Ten thousands", "Thousands", "Hundreds", "Tens", "Ones"];
// Wide charts use the short headings children see in school: M, HTh, TTh, Th, H, T, O.
const SHORT = ["M", "HTh", "TTh", "Th", "H", "T", "O"];

export function picture(p) {
  if (!p) return "";
  if (p.kind === "number-line") return numberLine(p);
  if (p.kind === "place-value") return placeValue(p);
  if (p.kind === "columns") return columns(p);
  if (p.kind === "sequence") return sequence(p);
  if (p.kind === "array") return array(p);
  if (p.kind === "division") return division(p);
  if (p.kind === "bars") return bars(p);
  if (p.kind === "pie") return pie(p);
  if (p.kind === "set") return set(p);
  if (p.kind === "hundred") return hundred(p);
  if (p.kind === "clock") return clock(p);
  if (p.kind === "ruler") return ruler(p);
  if (p.kind === "jug") return jug(p);
  if (p.kind === "polygon") return polygon(p);
  if (p.kind === "grid-shape") return gridShape(p);
  if (p.kind === "l-shape") return lShape(p);
  if (p.kind === "cubes") return cubes(p);
  if (p.kind === "cuboid") return cuboid(p);
  if (p.kind === "triangle" || p.kind === "parallelogram") return slanted(p);
  if (p.kind === "timetable") return timetable(p);
  if (p.kind === "shape") return shape2d(p);
  if (p.kind === "solid") return solid(p);
  if (p.kind === "angle") return angle(p);
  if (p.kind === "compass") return compass(p);
  if (p.kind === "lines") return lines(p);
  if (p.kind === "pattern") return pattern(p);
  if (p.kind === "coord-grid") return coordGrid(p);
  if (p.kind === "protractor") return protractor(p);
  if (p.kind === "angle-set") return angleSet(p);
  if (p.kind === "corners") return corners(p);
  if (p.kind === "net") return net(p);
  if (p.kind === "circle") return circleParts(p);
  if (p.kind === "chart") return chart(p);
  if (p.kind === "table") return dataTable(p);
  if (p.kind === "bar-model") return barModel(p);
  if (p.kind === "similar") return similar(p);
  return "";
}

/** Roughly how wide a label is in the SVG, for 14px Lexend: digits and minus signs about 9px, commas about 4px. */
export const labelWidth = (text) => [...String(text)].reduce((w, c) => w + (c === "," || c === "." ? 4.5 : 9.2), 0);

function numberLine({ from, to, divisions, marker = null, point = null, zero = false }) {
  // The ends are labelled under the end ticks, so leave room for the longer label to sit centred without
  // running off the edge (697,750 needs far more room than 100).
  const W = 330, Y = 52;
  const edge = Math.max(22, Math.ceil(Math.max(labelWidth(fmt(from)), labelWidth(fmt(to))) / 2) + 6);
  const L = edge, R = W - edge;
  const x = (i) => L + ((R - L) * i) / divisions;
  const ticks = Array.from({ length: divisions + 1 }, (_, i) => {
    const big = i === 0 || i === divisions;
    return `<line x1="${x(i)}" y1="${big ? Y - 13 : Y - 8}" x2="${x(i)}" y2="${big ? Y + 13 : Y + 8}"/>`;
  }).join("");
  let pointer = "";
  let label = `A number line from ${fmt(from)} to ${fmt(to)}, split into ${divisions} equal steps.`;
  if (marker !== null) {
    const px = x(marker);
    pointer = `<path class="arrow" d="M${px} 8v24M${px - 8} 23l8 9 8-9"/>`;
    label += ` An arrow points to mark ${marker} after ${fmt(from)}.`;
  }
  if (point !== null) {
    const px = L + ((R - L) * (point - from)) / (to - from);
    // Keep the label over the dot, but never past either edge of the picture.
    const half = labelWidth(fmt(point)) / 2 + 4;
    const tx = Math.min(W - half, Math.max(half, px));
    pointer = `<circle class="dot" cx="${px}" cy="${Y}" r="7"/><text class="point" x="${tx}" y="26" text-anchor="middle">${fmt(point)}</text>`;
    label += ` A dot shows ${fmt(point)}.`;
  }
  // Lines through 0 label 0 and every fifth mark, so negative numbers are easy to place.
  let extra = "";
  if (zero) {
    const labelled = Array.from({ length: divisions + 1 }, (_, i) => i).filter((i) => i > 0 && i < divisions && (from + ((to - from) * i) / divisions) % 5 === 0);
    extra = labelled.map((i) => `<text x="${x(i)}" y="86" text-anchor="middle" class="${from + ((to - from) * i) / divisions === 0 ? "zero" : "minor"}">${fmt(from + ((to - from) * i) / divisions)}</text>`).join("");
    label = `A number line from ${fmt(from)} to ${fmt(to)} in steps of ${fmt((to - from) / divisions)}, with 0 in the middle.`;
  }
  return `<figure class="pic"><svg viewBox="0 0 ${W} 96" role="img" aria-label="${label}">
      ${pointer}${extra}
      <line class="axis" x1="${L}" y1="${Y}" x2="${R}" y2="${Y}"/>
      <g class="ticks">${ticks}</g>
      <text x="${L}" y="86" text-anchor="middle">${fmt(from)}</text>
      <text x="${R}" y="86" text-anchor="middle">${fmt(to)}</text>
    </svg></figure>`;
}

function placeValue({ digits, highlight }) {
  const cols = PLACES.slice(PLACES.length - digits.length);
  const heads = digits.length > 4 ? SHORT.slice(SHORT.length - digits.length) : cols;
  const label = `A place value chart: ${digits.map((d, i) => `${d} ${cols[i].toLowerCase()}`).join(", ")}.`;
  return `<figure class="pic"><div class="pv ${digits.length > 4 ? "wide" : ""}" role="img" aria-label="${label}">
      ${heads.map((c, i) => `<div class="pv-col ${i === highlight ? "on" : ""}"><span class="pv-head">${c}</span><span class="pv-digit">${digits[i]}</span></div>`).join("")}
    </div></figure>`;
}

function columns({ top, bottom, op }) {
  // For multiplication, leave room for every digit of the answer.
  const longest = op === "×" ? String(top * bottom).length : Math.max(String(top).length, String(bottom).length);
  const size = longest + 1;
  const blanks = (lead = "") => `<span>${lead}</span>${Array.from({ length: size - 1 }, () => `<span class="cols-blank"></span>`).join("")}`;
  // Long multiplication is written in rows: one row for the ones, one for the tens, then the two added together.
  const long = op === "×" && bottom >= 10;
  const cells = (n, lead = "") => {
    const s = String(n).padStart(size - 1, " ");
    return [lead, ...s].map((c) => `<span>${c.trim() ? c : ""}</span>`).join("");
  };
  const label = `${top} ${{ "+": "plus", "−": "minus", "×": "times" }[op]} ${bottom}, written in columns${long ? ", with a row for the ones and a row for the tens" : ""}.`;
  return `<figure class="pic"><div class="cols" role="img" aria-label="${label}" style="--n:${size}">
      ${cells(top)}${cells(bottom, op)}
      <span class="cols-rule"></span>
      ${long ? `${blanks()}${blanks("+")}<span class="cols-rule"></span>` : ""}${blanks()}
    </div></figure>`;
}

function sequence({ items }) {
  const label = `A sequence: ${items.map((v) => (v === null ? "a missing number" : fmt(v))).join(", ")}.`;
  return `<figure class="pic"><div class="seq" role="img" aria-label="${label}">
      ${items.map((v) => (v === null ? `<span class="seq-gap">?</span>` : `<span>${fmt(v)}</span>`)).join("")}
    </div></figure>`;
}

/** An array: dots in rows and columns, the picture schools use for multiplication. */
function array({ rows, cols }) {
  const gap = 22, r = 7, W = cols * gap + 8, H = rows * gap + 8;
  const dots = [];
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) dots.push(`<circle cx="${15 + j * gap}" cy="${15 + i * gap}" r="${r}"/>`);
  return `<figure class="pic array"><svg viewBox="0 0 ${W + 14} ${H + 14}" role="img" aria-label="An array of dots: ${rows} rows of ${cols}." style="max-width:${(W + 14) * 1.2}px">${dots.join("")}</svg></figure>`;
}

/** Short or long division set out as a "bus stop": the divisor outside, the number being divided under the bar,
    and empty boxes on top for the answer. */
function division({ dividend, divisor }) {
  const digits = String(dividend).split("");
  const label = `${dividend} divided by ${divisor}, set out as a bus stop.`;
  return `<figure class="pic"><div class="bus" role="img" aria-label="${label}" style="--n:${digits.length}">
      <span class="bus-out"></span>${digits.map(() => `<span class="cols-blank"></span>`).join("")}
      <span class="bus-div">${divisor}</span>${digits.map((d) => `<span class="bus-in">${d}</span>`).join("")}
    </div></figure>`;
}

/* ---------- Ratio ---------- */

/** A bar model, as taught in schools: one bar per person or thing, made of equal parts. Each row can show a value
    in its parts (text) and a number at its end (end), and a bracket can show the total of every row (total).
    rows: [{ label, parts, text?, end? }] */
function barModel({ rows, total = null }) {
  const most = Math.max(...rows.map((r) => r.parts));
  // Names are letters, which run wider than digits: about 10.5px each at 14px bold.
  const lab = Math.max(...rows.map((r) => [...r.label].length * 10.5)) + 16;
  const u = Math.min(44, Math.floor(210 / most)), H = 34, gap = 12;
  const ends = rows.map((r) => (r.end === undefined ? 0 : labelWidth(r.end) + 14));
  const right = lab + most * u;
  const bracket = total === null ? 0 : 20 + labelWidth(total) + 6;
  const W = right + Math.max(...ends, 0) + bracket + 6, Hall = rows.length * (H + gap) - gap + 8;
  const body = rows.map((r, i) => {
    const y = 4 + i * (H + gap);
    const boxes = Array.from({ length: r.parts }, (_, k) => `<rect x="${lab + k * u}" y="${y}" width="${u}" height="${H}"/>${r.text === undefined ? "" : `<text x="${lab + k * u + u / 2}" y="${y + H / 2}" dy=".35em" text-anchor="middle">${r.text}</text>`}`).join("");
    return `<text class="bm-name" x="${lab - 10}" y="${y + H / 2}" dy=".35em" text-anchor="end">${r.label}</text>${boxes}${r.end === undefined ? "" : `<text x="${lab + r.parts * u + 10}" y="${y + H / 2}" dy=".35em">${r.end}</text>`}`;
  }).join("");
  const bx = right + Math.max(...ends, 0) + 8;
  const br = total === null ? "" : `<path class="bm-bracket" d="M${bx} 4h6V${Hall - 4}h-6M${bx + 6} ${Hall / 2}h6"/><text x="${bx + 16}" y="${Hall / 2}" dy=".35em">${total}</text>`;
  const words = rows.map((r) => `${r.label}: ${r.parts} equal part${r.parts === 1 ? "" : "s"}${r.text !== undefined ? `, each ${r.text === "?" ? "unknown" : r.text}` : ""}${r.end !== undefined ? `, worth ${r.end === "?" ? "an unknown amount" : r.end} in all` : ""}`).join("; ");
  const label = `A bar model. ${words}${total === null ? "" : `. Altogether: ${total === "?" ? "unknown" : total}`}.`;
  return `<figure class="pic"><svg class="bar-model" viewBox="0 0 ${W.toFixed(0)} ${Hall}" role="img" aria-label="${label}" style="max-width:${Math.min(W * 1.15, 380).toFixed(0)}px">${body}${br}</svg></figure>`;
}

/** Two similar rectangles, A and B, each side labelled or marked "?". Drawn to scale. a, b: { w, h, top, side } */
function similar({ a, b, unit = "cm" }) {
  const k = Math.min(110 / Math.max(a.w, b.w), 110 / Math.max(a.h, b.h));
  const lab = (v) => (v === null ? "?" : `${fmt(v)} ${unit}`);
  const pad = 30, top = 28;
  const Hh = Math.max(a.h, b.h) * k;
  const draw = (r, x0, name) => {
    const w = r.w * k, h = r.h * k, y0 = top + (Hh - h);
    return `<rect x="${x0}" y="${y0.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`
      + `<text x="${(x0 + w / 2).toFixed(1)}" y="${(y0 - 9).toFixed(1)}" text-anchor="middle">${lab(r.top)}</text>`
      + `<text x="${(x0 + w + 8).toFixed(1)}" y="${(y0 + h / 2).toFixed(1)}" dy=".35em">${lab(r.side)}</text>`
      + `<text class="sim-name" x="${(x0 + w / 2).toFixed(1)}" y="${(top + Hh + 22).toFixed(1)}" text-anchor="middle">${name}</text>`;
  };
  const bx = pad + a.w * k + 8 + labelWidth(lab(a.side)) + 30;
  const W = bx + b.w * k + 20 + labelWidth(lab(b.side));
  // A narrow shape's top label can be wider than the shape, so the picture starts far enough left to fit it.
  const left = Math.min(pad - 10, pad + (a.w * k) / 2 - labelWidth(lab(a.top)) / 2 - 6);
  const words = (r, n) => `Rectangle ${n}: ${r.top === null ? "an unknown length" : lab(r.top)} by ${r.side === null ? "an unknown length" : lab(r.side)}`;
  return `<figure class="pic"><svg class="shape similar" viewBox="${left.toFixed(0)} 0 ${(W - left).toFixed(0)} ${(top + Hh + 32).toFixed(0)}" role="img" aria-label="${words(a, "A")}. ${words(b, "B")}." style="max-width:360px">
      ${draw(a, pad, "A")}${draw(b, bx, "B")}
    </svg><figcaption>B is an enlargement of A.</figcaption></figure>`;
}

/* ---------- Fractions ---------- */

/** Fraction bars: one or more bars the same length, each split into equal parts with some shaded. Two bars one
    above the other show equivalent fractions. rows: [{ parts, shaded }] */
function bars({ rows }) {
  const W = 300, H = 36, gap = 14;
  const svg = rows.map(({ parts, shaded }, r) => {
    const y = 4 + r * (H + gap), w = W / parts;
    return Array.from({ length: parts }, (_, i) => `<rect class="${i < shaded ? "on" : ""}" x="${4 + i * w}" y="${y}" width="${w}" height="${H}"/>`).join("");
  }).join("");
  const label = rows.map(({ parts, shaded }) => `a bar split into ${parts} equal parts with ${shaded} shaded`).join(", and ");
  return `<figure class="pic"><svg class="fr" viewBox="0 0 ${W + 8} ${rows.length * (H + gap) - gap + 8}" role="img" aria-label="${label[0].toUpperCase() + label.slice(1)}." style="max-width:${W + 8}px">${svg}</svg></figure>`;
}

/** A circle cut into equal slices, some shaded. */
function pie({ parts, shaded }) {
  const R = 60, C = 66;
  const at = (i) => { const a = (i / parts) * 2 * Math.PI - Math.PI / 2; return `${(C + R * Math.cos(a)).toFixed(2)} ${(C + R * Math.sin(a)).toFixed(2)}`; };
  const slices = Array.from({ length: parts }, (_, i) =>
    `<path class="${i < shaded ? "on" : ""}" d="M${C} ${C}L${at(i)}A${R} ${R} 0 ${parts === 1 ? 1 : 0} 1 ${at(i + 1)}Z"/>`).join("");
  return `<figure class="pic"><svg class="fr" viewBox="0 0 132 132" role="img" aria-label="A circle cut into ${parts} equal slices with ${shaded} shaded." style="max-width:150px">${slices}</svg></figure>`;
}

/** A set of counters in equal groups, for fractions of an amount: 12 counters in 4 groups of 3. */
function set({ groups, each }) {
  const gap = 18, r = 6, perRow = Math.min(each, 5), rowsIn = Math.ceil(each / perRow);
  const gw = perRow * gap + 10, gh = rowsIn * gap + 10;
  const across = groups <= 5 ? groups : Math.ceil(groups / 2);
  const W = across * (gw + 8), H = Math.ceil(groups / across) * (gh + 8);
  const out = [];
  for (let g = 0; g < groups; g++) {
    const gx = (g % across) * (gw + 8) + 4, gy = Math.floor(g / across) * (gh + 8) + 4;
    out.push(`<rect class="grp" x="${gx}" y="${gy}" width="${gw}" height="${gh}" rx="10"/>`);
    for (let i = 0; i < each; i++) out.push(`<circle cx="${gx + 14 + (i % perRow) * gap}" cy="${gy + 14 + Math.floor(i / perRow) * gap}" r="${r}"/>`);
  }
  return `<figure class="pic"><svg class="fr set" viewBox="0 0 ${W} ${H}" role="img" aria-label="${groups * each} counters in ${groups} equal groups of ${each}." style="max-width:${Math.min(W * 1.15, 340)}px">${out.join("")}</svg></figure>`;
}

/** A hundred square with some squares shaded, a column of ten at a time, so tenths show too. */
function hundred({ shaded }) {
  const s = 22, cells = [];
  for (let i = 0; i < 100; i++) {
    const col = Math.floor(i / 10), row = i % 10;
    cells.push(`<rect class="${i < shaded ? "on" : ""}" x="${4 + col * s}" y="${4 + row * s}" width="${s}" height="${s}"/>`);
  }
  return `<figure class="pic"><svg class="fr" viewBox="0 0 228 228" role="img" aria-label="A hundred square with ${shaded} of the 100 small squares shaded." style="max-width:200px">${cells.join("")}</svg></figure>`;
}

/* ---------- Measurement ---------- */

const ROMAN = ["XII", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];

/** An analogue clock. The hour hand moves on between the numbers as the minutes pass, as on a real clock. */
function clock({ h, m, roman = false }) {
  const C = 100, R = 92;
  const at = (angle, r) => [C + r * Math.sin((angle * Math.PI) / 180), C - r * Math.cos((angle * Math.PI) / 180)].map((v) => v.toFixed(2));
  const ticks = Array.from({ length: 60 }, (_, i) => {
    const big = i % 5 === 0;
    const [x1, y1] = at(i * 6, R - (big ? 11 : 6)), [x2, y2] = at(i * 6, R - 2);
    return `<line class="${big ? "big" : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }).join("");
  const numbers = Array.from({ length: 12 }, (_, i) => {
    const [x, y] = at(i * 30, R - (roman ? 26 : 24));
    return `<text x="${x}" y="${y}" dy=".35em" text-anchor="middle"${roman ? ' class="roman"' : ""}>${roman ? ROMAN[i] : i === 0 ? 12 : i}</text>`;
  }).join("");
  const hourAngle = ((h % 12) + m / 60) * 30, minuteAngle = m * 6;
  const [hx, hy] = at(hourAngle, 48), [mx, my] = at(minuteAngle, 74);
  const where = (angle) => { const n = Math.round(angle / 30) % 12 || 12; const exact = Math.abs(angle / 30 - Math.round(angle / 30)) < 0.05; return `${exact ? "at" : "near"} the ${n}`; };
  const label = `An analogue clock${roman ? " with Roman numerals" : ""}. The short hour hand is ${where(hourAngle)} and the long minute hand points ${where(minuteAngle).replace("near", "between marks near")}.`;
  return `<figure class="pic"><svg class="clock" viewBox="0 0 200 200" role="img" aria-label="${label}" style="max-width:220px">
      <circle class="face" cx="${C}" cy="${C}" r="${R + 4}"/>
      <g class="ticks">${ticks}</g>${numbers}
      <line class="hand hour" x1="${C}" y1="${C}" x2="${hx}" y2="${hy}"/>
      <line class="hand minute" x1="${C}" y1="${C}" x2="${mx}" y2="${my}"/>
      <circle class="pin" cx="${C}" cy="${C}" r="5"/>
    </svg></figure>`;
}

/** A ruler in centimetres with millimetre marks, and a bar starting at 0 to be measured. */
function ruler({ length, value, unit = "cm" }) {
  const W = 320, L = 14, R = W - 14, step = (R - L) / (length * 10);
  const marks = Array.from({ length: length * 10 + 1 }, (_, i) => {
    const h = i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 7;
    return `<line x1="${L + i * step}" y1="44" x2="${L + i * step}" y2="${44 + h}"/>`;
  }).join("");
  const labels = Array.from({ length: length + 1 }, (_, i) => `<text x="${L + i * 10 * step}" y="76" text-anchor="middle">${i}</text>`).join("");
  const end = L + value * 10 * step;
  return `<figure class="pic"><svg class="ruler" viewBox="0 0 ${W} 86" role="img" aria-label="A ruler marked in centimetres and millimetres, with a strip lined up at 0." style="max-width:${W + 20}px">
      <rect class="strip" x="${L}" y="14" width="${(end - L).toFixed(2)}" height="22" rx="4"/>
      <rect class="body" x="4" y="40" width="${W - 8}" height="44" rx="6"/>
      <g class="marks">${marks}</g>${labels}<text class="unit-label" x="${W - 12}" y="76" text-anchor="end">${unit === "cm" ? "" : unit}</text>
    </svg></figure>`;
}

/** A measuring jug with a scale up the side and liquid up to a level. */
function jug({ max, step, value, unit = "ml" }) {
  const H = 190, top = 20, bottom = top + H, x0 = 70, x1 = 190;
  const y = (v) => bottom - (H * v) / max;
  const minor = step / 2;
  const marks = Array.from({ length: Math.round(max / minor) + 1 }, (_, i) => {
    const v = i * minor, big = Math.abs(v / step - Math.round(v / step)) < 1e-9;
    return `<line x1="${x0}" y1="${y(v)}" x2="${x0 + (big ? 18 : 10)}" y2="${y(v)}"/>${big ? `<text x="${x0 - 8}" y="${y(v)}" dy=".35em" text-anchor="end">${fmt(v)}</text>` : ""}`;
  }).join("");
  return `<figure class="pic"><svg class="jug" viewBox="0 0 240 ${bottom + 14}" role="img" aria-label="A measuring jug marked in ${unit} up to ${fmt(max)} ${unit}, with water inside." style="max-width:220px">
      <rect class="water" x="${x0}" y="${y(value)}" width="${x1 - x0}" height="${bottom - y(value)}"/>
      <path class="glass" d="M${x0} ${top - 8}V${bottom}H${x1}V${top - 8}"/>
      <g class="marks">${marks}</g><text class="unit-label" x="${x1 + 6}" y="${top}" >${unit}</text>
    </svg></figure>`;
}

/** A shape with each side labelled. Not drawn to scale, like the shapes in a maths book. */
function polygon({ sides, unit = "cm" }) {
  const n = sides.length, C = 110, R = 72;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2 + (n === 4 ? Math.PI / 4 : 0);
    return [C + R * Math.cos(a) * (n === 4 ? 1.25 : 1), C * 0.9 + R * Math.sin(a) * (n === 4 ? 0.8 : 1)];
  });
  const labels = pts.map((p, i) => {
    const q = pts[(i + 1) % n];
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    const dx = mx - C, dy = my - C * 0.9, len = Math.hypot(dx, dy) || 1;
    return `<text x="${(mx + (dx / len) * 20).toFixed(1)}" y="${(my + (dy / len) * 20).toFixed(1)}" dy=".35em" text-anchor="middle">${sides[i] === null ? "?" : `${fmt(sides[i])} ${unit}`}</text>`;
  }).join("");
  const label = `A shape with ${n} sides, labelled ${sides.map((v) => (v === null ? "unknown" : `${fmt(v)} ${unit}`)).join(", ")}.`;
  return `<figure class="pic"><svg class="shape" viewBox="-10 0 240 210" role="img" aria-label="${label}" style="max-width:280px">
      <polygon points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ")}"/>${labels}
    </svg></figure>`;
}

/** A shape made of squares on a grid. cells: [[column, row], ...]. Each square is 1 unit. */
function gridShape({ cells, cols, rows, unit = "cm", halves = [] }) {
  const s = 26, pad = 6, W = cols * s + pad * 2, H = rows * s + pad * 2;
  const grid = [];
  for (let c = 0; c <= cols; c++) grid.push(`<line x1="${pad + c * s}" y1="${pad}" x2="${pad + c * s}" y2="${pad + rows * s}"/>`);
  for (let r = 0; r <= rows; r++) grid.push(`<line x1="${pad}" y1="${pad + r * s}" x2="${pad + cols * s}" y2="${pad + r * s}"/>`);
  const filled = cells.map(([c, r]) => `<rect x="${pad + c * s}" y="${pad + r * s}" width="${s}" height="${s}"/>`).join("")
    // Half squares, cut corner to corner: corner says which corner of the square is filled.
    + halves.map(([c, r, corner]) => {
      const x = pad + c * s, y = pad + r * s;
      const pts = { tl: [[x, y], [x + s, y], [x, y + s]], tr: [[x, y], [x + s, y], [x + s, y + s]], bl: [[x, y], [x, y + s], [x + s, y + s]], br: [[x + s, y], [x + s, y + s], [x, y + s]] }[corner];
      return `<polygon points="${pts.map((p) => p.join(",")).join(" ")}"/>`;
    }).join("");
  return `<figure class="pic"><svg class="grid-shape" viewBox="0 0 ${W} ${H}" role="img" aria-label="A shape made of squares on a grid. Each square is 1 ${unit} by 1 ${unit}." style="max-width:${Math.min(W * 1.3, 340)}px">
      <g class="grid">${grid.join("")}</g><g class="cells">${filled}</g>
    </svg><figcaption>Each square is 1 ${unit} by 1 ${unit}.</figcaption></figure>`;
}

/** An L shape made of two rectangles, with each side labelled or marked "?". Drawn roughly to scale.
    sides go clockwise from the top: top, right, inner step across, inner step down, bottom, left. */
function lShape({ W, H, w, h, labels, unit = "cm" }) {
  const k = Math.min(180 / W, 150 / H), ox = 64, oy = 26;
  const X = (v) => (ox + v * k).toFixed(1), Y = (v) => (oy + v * k).toFixed(1);
  const pts = [[0, 0], [W, 0], [W, h], [w, h], [w, H], [0, H]];
  // [x, y, nudge x, nudge y, anchor]: side labels sit just outside the shape, reading away from it.
  const mids = [[W / 2, 0, 0, -14, "middle"], [W, h / 2, 8, 0, "start"], [(W + w) / 2, h, 0, 16, "middle"], [w, (h + H) / 2, 8, 0, "start"], [w / 2, H, 0, 18, "middle"], [0, H / 2, -8, 0, "end"]];
  const text = labels.map((v, i) => `<text x="${(Number(X(mids[i][0])) + mids[i][2]).toFixed(1)}" y="${(Number(Y(mids[i][1])) + mids[i][3]).toFixed(1)}" dy=".35em" text-anchor="${mids[i][4]}">${v === null ? "?" : `${fmt(v)} ${unit}`}</text>`).join("");
  const label = `An L shape. Its sides, going round from the top: ${labels.map((v) => (v === null ? "unknown" : `${fmt(v)} ${unit}`)).join(", ")}.`;
  return `<figure class="pic"><svg class="shape" viewBox="0 0 ${128 + W * k} ${54 + H * k}" role="img" aria-label="${label}" style="max-width:320px">
      <polygon points="${pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")}"/>${text}
    </svg><figcaption>Not drawn to scale.</figcaption></figure>`;
}

/** A cuboid built from 1 cm cubes, drawn at an angle. */
function cubes({ l, w, h }) {
  const s = 22, dx = 11, dy = 9;
  const W = l * s + w * dx + 8, H = h * s + w * dy + 8;
  const out = [];
  // Front face, top face and right face, each as a grid of squares.
  for (let i = 0; i < l; i++) for (let j = 0; j < h; j++) out.push(`<rect class="front" x="${4 + i * s}" y="${4 + w * dy + j * s}" width="${s}" height="${s}"/>`);
  for (let i = 0; i < l; i++) for (let k = 0; k < w; k++) {
    const x = 4 + i * s + k * dx, y = 4 + (w - k) * dy;
    out.push(`<polygon class="top" points="${x},${y} ${x + s},${y} ${x + s + dx},${y - dy} ${x + dx},${y - dy}"/>`);
  }
  for (let k = 0; k < w; k++) for (let j = 0; j < h; j++) {
    const x = 4 + l * s + k * dx, y = 4 + (w - k) * dy + j * s;
    out.push(`<polygon class="side" points="${x},${y} ${x + dx},${y - dy} ${x + dx},${y - dy + s} ${x},${y + s}"/>`);
  }
  return `<figure class="pic"><svg class="cubes" viewBox="0 0 ${W} ${H}" role="img" aria-label="A cuboid built from centimetre cubes: ${l} long, ${w} deep and ${h} high." style="max-width:${Math.min(W * 1.4, 320)}px">${out.join("")}</svg></figure>`;
}

/** A cuboid with its length, width and height labelled. */
function cuboid({ l, w, h, unit = "cm" }) {
  const L = 140, Hh = 80, D = 50, ox = 62, oy = 60;
  const f = [[ox, oy], [ox + L, oy], [ox + L, oy + Hh], [ox, oy + Hh]];
  const back = (p) => [p[0] + D * 0.8, p[1] - D * 0.6];
  return `<figure class="pic"><svg class="cuboid" viewBox="0 0 330 180" role="img" aria-label="A cuboid ${fmt(l)} ${unit} long, ${fmt(w)} ${unit} wide and ${fmt(h)} ${unit} high." style="max-width:300px">
      <polygon class="top" points="${[f[0], f[1], back(f[1]), back(f[0])].map((p) => p.join(",")).join(" ")}"/>
      <polygon class="side" points="${[f[1], f[2], back(f[2]), back(f[1])].map((p) => p.join(",")).join(" ")}"/>
      <polygon class="front" points="${f.map((p) => p.join(",")).join(" ")}"/>
      <text x="${ox + L / 2}" y="${oy + Hh + 20}" text-anchor="middle">${fmt(l)} ${unit}</text>
      <text x="${ox - 6}" y="${oy + Hh / 2}" dy=".35em" text-anchor="end">${fmt(h)} ${unit}</text>
      <text x="${ox + L + D * 0.4 + 10}" y="${oy + Hh + 2 - D * 0.3}" text-anchor="start">${fmt(w)} ${unit}</text>
    </svg></figure>`;
}

/** A triangle or parallelogram with its base, perpendicular height (dashed) and a slanted side labelled. */
function slanted({ kind, base, height, slant, unit = "cm" }) {
  const B = 180, Hh = 100, ox = 30, oy = 20, off = 50;
  const pts = kind === "triangle" ? [[ox, oy + Hh], [ox + B, oy + Hh], [ox + off, oy]] : [[ox, oy + Hh], [ox + B, oy + Hh], [ox + B + off, oy], [ox + off, oy]];
  const label = `A ${kind} with a base of ${fmt(base)} ${unit}, a perpendicular height of ${fmt(height)} ${unit}${slant ? ` and a slanted side of ${fmt(slant)} ${unit}` : ""}.`;
  return `<figure class="pic"><svg class="shape" viewBox="0 0 ${kind === "triangle" ? 260 : 300} 160" role="img" aria-label="${label}" style="max-width:300px">
      <polygon points="${pts.map((p) => p.join(",")).join(" ")}"/>
      <line class="height" x1="${ox + off}" y1="${oy}" x2="${ox + off}" y2="${oy + Hh}"/>
      <rect class="right-angle" x="${ox + off}" y="${oy + Hh - 10}" width="10" height="10"/>
      <text x="${ox + B / 2}" y="${oy + Hh + 22}" text-anchor="middle">${fmt(base)} ${unit}</text>
      <text x="${ox + off + 8}" y="${oy + Hh / 2}" dy=".35em" text-anchor="start">${fmt(height)} ${unit}</text>
      ${slant ? `<text x="${ox + off / 2 - 8}" y="${oy + Hh / 2}" dy=".35em" text-anchor="end">${fmt(slant)} ${unit}</text>` : ""}
    </svg><figcaption>Not drawn to scale. The dashed line is the height.</figcaption></figure>`;
}

/** A bus or train timetable: one row per stop, one column per journey. */
function timetable({ stops, times }) {
  const t = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  return `<figure class="pic"><table class="timetable" aria-label="Bus timetable">
      <thead><tr><th scope="col">Stop</th>${times.map((_, i) => `<th scope="col">Bus ${i + 1}</th>`).join("")}</tr></thead>
      <tbody>${stops.map((stop, r) => `<tr><th scope="row">${stop}</th>${times.map((col) => `<td>${t(col[r])}</td>`).join("")}</tr>`).join("")}</tbody>
    </table></figure>`;
}

/* ---------- Shape and angles ---------- */

/** Fit a list of points into a box, keeping its shape. */
function fit(pts, W, H, pad = 14) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const k = Math.min((W - pad * 2) / (x1 - x0 || 1), (H - pad * 2) / (y1 - y0 || 1));
  const ox = (W - (x1 - x0) * k) / 2 - x0 * k, oy = (H - (y1 - y0) * k) / 2 - y0 * k;
  return { pts: pts.map(([x, y]) => [ox + x * k, oy + y * k]), k, ox, oy };
}
const P = (pts) => pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" ");

/** A 2-D shape, turned to any angle, with right-angle marks, equal-side ticks or a dashed line if asked for. */
function shape2d({ name, rotate = 0, marks = false, ticks = false, line = null, label }) {
  const W = 200, H = 160;
  if (name === "circle" || name === "semicircle") {
    const shapeSvg = name === "circle" ? `<circle cx="100" cy="80" r="62"/>` : `<path d="M30 110 A70 70 0 0 1 170 110 Z" transform="rotate(${rotate} 100 80)"/>`;
    return `<figure class="pic"><svg class="shape geo" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label ?? `A ${name}.`}" style="max-width:220px">${shapeSvg}</svg></figure>`;
  }
  const raw = rotatePoints(SHAPES[name], rotate);
  const { pts, k, ox, oy } = fit(line === null ? raw : raw, W, H, 22);
  const out = [`<polygon points="${P(pts)}"/>`];
  if (marks) cornerAngles(pts).forEach((a, i) => {
    if (Math.abs(a - 90) > 0.5) return;
    const p = pts[i], a1 = pts[(i + pts.length - 1) % pts.length], b1 = pts[(i + 1) % pts.length];
    const u = [(a1[0] - p[0]) / Math.hypot(a1[0] - p[0], a1[1] - p[1]) * 12, (a1[1] - p[1]) / Math.hypot(a1[0] - p[0], a1[1] - p[1]) * 12];
    const v = [(b1[0] - p[0]) / Math.hypot(b1[0] - p[0], b1[1] - p[1]) * 12, (b1[1] - p[1]) / Math.hypot(b1[0] - p[0], b1[1] - p[1]) * 12];
    out.push(`<path class="mark" d="M${(p[0] + u[0]).toFixed(1)} ${(p[1] + u[1]).toFixed(1)} L${(p[0] + u[0] + v[0]).toFixed(1)} ${(p[1] + u[1] + v[1]).toFixed(1)} L${(p[0] + v[0]).toFixed(1)} ${(p[1] + v[1]).toFixed(1)}"/>`);
  });
  if (ticks) {
    // Equal sides get the same number of small ticks across their middles.
    const lens = sideLengths(pts);
    const groups = [];
    lens.forEach((l, i) => { const g = groups.find((x) => Math.abs(x.len - l) < 0.5); g ? g.sides.push(i) : groups.push({ len: l, sides: [i] }); });
    groups.filter((g) => g.sides.length > 1).forEach((g, gi) => g.sides.forEach((i) => {
      const a = pts[i], b = pts[(i + 1) % pts.length], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]), t = [(b[0] - a[0]) / len, (b[1] - a[1]) / len], nrm = [-t[1], t[0]];
      for (let j = 0; j <= gi; j++) {
        const off = (j - gi / 2) * 6, c = [m[0] + t[0] * off, m[1] + t[1] * off];
        out.push(`<line class="mark" x1="${(c[0] - nrm[0] * 7).toFixed(1)}" y1="${(c[1] - nrm[1] * 7).toFixed(1)}" x2="${(c[0] + nrm[0] * 7).toFixed(1)}" y2="${(c[1] + nrm[1] * 7).toFixed(1)}"/>`);
      }
    }));
  }
  if (line !== null) {
    const [cx, cy] = centre(pts), a = (line * Math.PI) / 180, r = 110;
    out.push(`<line class="mirror" x1="${(cx - Math.cos(a) * r).toFixed(1)}" y1="${(cy - Math.sin(a) * r).toFixed(1)}" x2="${(cx + Math.cos(a) * r).toFixed(1)}" y2="${(cy + Math.sin(a) * r).toFixed(1)}"/>`);
  }
  return `<figure class="pic"><svg class="shape geo" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label ?? `A shape with ${SHAPES[name].length} straight sides.`}" style="max-width:220px">${out.join("")}</svg></figure>`;
}

/** 3-D shapes, drawn with hidden edges dashed. turned shows a shape the "other" way up. */
function solid({ name, turned = false }) {
  const d = {
    cube: `<path d="M30 50 h60 v60 h-60 Z"/><path d="M30 50 l25 -25 h60 l-25 25"/><path d="M90 110 l25 -25 v-60"/><path class="hidden" d="M30 110 l25 -25 h60 M55 85 v-60"/>`,
    cuboid: `<path d="M20 55 h90 v50 h-90 Z"/><path d="M20 55 l25 -22 h90 l-25 22"/><path d="M110 105 l25 -22 v-50"/><path class="hidden" d="M20 105 l25 -22 h90 M45 83 v-50"/>`,
    "square-based pyramid": `<path d="M25 100 L95 100 L120 80 L70 15 Z"/><path d="M25 100 L70 15 L95 100"/><path class="hidden" d="M25 100 L50 80 L120 80 M50 80 L70 15"/>`,
    "triangular prism": turned ? `<path d="M40 105 L70 55 L100 105 Z"/><path d="M70 55 L95 20 M100 105 L125 70 L95 20"/><path class="hidden" d="M40 105 L65 70 L125 70 M65 70 L95 20"/>`
      : `<path d="M20 100 L45 60 L70 100 Z"/><path d="M45 60 L115 60 L140 100 L70 100"/><path class="hidden" d="M20 100 L90 100 M90 100 L115 60"/>`,
    "triangular-based pyramid": `<path d="M25 100 L110 100 L70 20 Z"/><path d="M110 100 L70 20"/><path class="hidden" d="M25 100 L80 78 L110 100 M80 78 L70 20"/>`,
    cylinder: turned ? `<ellipse cx="30" cy="65" rx="14" ry="32"/><path d="M30 33 H110 M30 97 H110"/><path d="M110 33 A14 32 0 0 1 110 97"/><path class="hidden" d="M110 33 A14 32 0 0 0 110 97"/>`
      : `<ellipse cx="70" cy="25" rx="38" ry="12"/><path d="M32 25 V100 M108 25 V100"/><path d="M32 100 A38 12 0 0 0 108 100"/><path class="hidden" d="M32 100 A38 12 0 0 1 108 100"/>`,
    cone: turned ? `<ellipse cx="70" cy="25" rx="40" ry="12"/><path d="M30 25 L70 108 L110 25"/>`
      : `<path d="M30 98 L70 15 L110 98"/><path d="M30 98 A40 12 0 0 0 110 98"/><path class="hidden" d="M30 98 A40 12 0 0 1 110 98"/>`,
    sphere: `<circle cx="70" cy="62" r="46"/><path d="M24 62 A46 13 0 0 0 116 62"/><path class="hidden" d="M24 62 A46 13 0 0 1 116 62"/>`,
  }[name];
  return `<figure class="pic"><svg class="solid" viewBox="0 0 150 120" role="img" aria-label="A 3-D shape${turned ? ", turned round" : ""}. Dashed lines are edges at the back." style="max-width:200px">${d}</svg></figure>`;
}

/** An angle: two arms from a point, with an arc (or a square for a right angle). rotate turns the whole angle. */
function angle({ deg, rotate = 0, small = false }) {
  const C = [90, 90], R = 70;
  const a1 = (-rotate * Math.PI) / 180, a2 = (-(rotate + deg) * Math.PI) / 180;
  const end = (a) => [C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)];
  const [e1, e2] = [end(a1), end(a2)];
  const arcR = 22;
  const mark = Math.abs(deg - 90) < 0.01
    ? (() => { const u = [Math.cos(a1) * 14, Math.sin(a1) * 14], v = [Math.cos(a2) * 14, Math.sin(a2) * 14]; return `<path class="mark" d="M${C[0] + u[0]} ${C[1] + u[1]} L${C[0] + u[0] + v[0]} ${C[1] + u[1] + v[1]} L${C[0] + v[0]} ${C[1] + v[1]}"/>`; })()
    : `<path class="arc" d="M${(C[0] + arcR * Math.cos(a1)).toFixed(1)} ${(C[1] + arcR * Math.sin(a1)).toFixed(1)} A${arcR} ${arcR} 0 ${deg > 180 ? 1 : 0} 0 ${(C[0] + arcR * Math.cos(a2)).toFixed(1)} ${(C[1] + arcR * Math.sin(a2)).toFixed(1)}"/>`;
  return `<figure class="pic"><svg class="angle" viewBox="0 0 180 180" role="img" aria-label="An angle between two straight lines." style="max-width:${small ? 130 : 190}px">
      <path class="arm" d="M${e1[0].toFixed(1)} ${e1[1].toFixed(1)} L${C[0]} ${C[1]} L${e2[0].toFixed(1)} ${e2[1].toFixed(1)}"/>${mark}<circle class="pin" cx="${C[0]}" cy="${C[1]}" r="3.5"/>
    </svg></figure>`;
}

/** A compass with an arrow showing which way someone is facing. */
function compass({ facing }) {
  const dir = { N: 0, E: 90, S: 180, W: 270 }[facing];
  return `<figure class="pic"><svg class="compass" viewBox="0 0 180 180" role="img" aria-label="A compass. The arrow points ${{ N: "north", E: "east", S: "south", W: "west" }[facing]}." style="max-width:180px">
      <circle cx="90" cy="90" r="62"/>
      <text x="90" y="16" text-anchor="middle">N</text><text x="170" y="95" text-anchor="middle">E</text><text x="90" y="176" text-anchor="middle">S</text><text x="10" y="95" text-anchor="middle">W</text>
      <g transform="rotate(${dir} 90 90)"><path class="needle" d="M90 90 V40"/><path class="head" d="M80 50 L90 32 L100 50 Z"/></g><circle class="pin" cx="90" cy="90" r="5"/>
    </svg></figure>`;
}

/** Lines: one line (horizontal, vertical or slanted) or a pair (parallel, perpendicular or neither), turned. */
function lines({ show: kind, rotate = 0 }) {
  const seg = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const body = {
    horizontal: seg(30, 90, 170, 90), vertical: seg(100, 20, 100, 160), slanted: seg(40, 140, 160, 40),
    parallel: seg(30, 60, 170, 60) + seg(30, 120, 170, 120),
    perpendicular: seg(30, 110, 170, 110) + seg(90, 30, 90, 110),
    neither: seg(30, 120, 170, 120) + seg(50, 40, 150, 100),
  }[kind];
  const turn = ["horizontal", "vertical", "slanted"].includes(kind) ? 0 : rotate;
  return `<figure class="pic"><svg class="lines" viewBox="0 0 200 180" role="img" aria-label="${["horizontal", "vertical", "slanted"].includes(kind) ? "A straight line." : "Two straight lines."}" style="max-width:200px"><g transform="rotate(${turn} 100 90)">${body}</g></svg></figure>`;
}

/** A grid pattern with shaded squares and a dashed mirror line down (v) or across (h) the middle. */
function pattern({ cols, rows, cells, mirror, small = false }) {
  const s = 22, pad = 4, W = cols * s + pad * 2, H = rows * s + pad * 2;
  const grid = [];
  for (let c = 0; c <= cols; c++) grid.push(`<line x1="${pad + c * s}" y1="${pad}" x2="${pad + c * s}" y2="${pad + rows * s}"/>`);
  for (let r = 0; r <= rows; r++) grid.push(`<line x1="${pad}" y1="${pad + r * s}" x2="${pad + cols * s}" y2="${pad + r * s}"/>`);
  const filled = cells.map(([c, r]) => `<rect x="${pad + c * s}" y="${pad + r * s}" width="${s}" height="${s}"/>`).join("");
  const m = mirror === "v" ? `<line class="mirror" x1="${pad + (cols / 2) * s}" y1="0" x2="${pad + (cols / 2) * s}" y2="${H}"/>` : `<line class="mirror" x1="0" y1="${pad + (rows / 2) * s}" x2="${W}" y2="${pad + (rows / 2) * s}"/>`;
  return `<figure class="pic"><svg class="grid-shape" viewBox="0 0 ${W} ${H}" role="img" aria-label="A pattern of shaded squares on a grid, with a dashed mirror line ${mirror === "v" ? "down" : "across"} the middle." style="max-width:${small ? 130 : Math.min(W * 1.4, 300)}px">
      <g class="grid">${grid.join("")}</g><g class="cells">${filled}</g>${m}
    </svg></figure>`;
}

/** A first-quadrant grid (or all four quadrants with neg) with labelled points, and optional sides joining them. */
function coordGrid({ n = 8, points = [], sides = [], neg = false, mirror = null, shapes = [] }) {
  const s = 26, lo = neg ? -n : 0, span = n - lo, pad = 32;
  const W = span * s + pad * 2, H = W;
  const X = (x) => pad + (x - lo) * s, Y = (y) => H - pad - (y - lo) * s;
  const out = [];
  for (let i = lo; i <= n; i++) {
    out.push(`<line class="g" x1="${X(i)}" y1="${Y(lo)}" x2="${X(i)}" y2="${Y(n)}"/><line class="g" x1="${X(lo)}" y1="${Y(i)}" x2="${X(n)}" y2="${Y(i)}"/>`);
    out.push(`<text class="tick" x="${X(i)}" y="${Y(neg ? 0 : lo) + 16}" text-anchor="middle">${i === 0 && neg ? "" : i < 0 ? `−${-i}` : i}</text>`);
    if (i !== 0 || neg) out.push(`<text class="tick" x="${X(neg ? 0 : lo) - 8}" y="${Y(i)}" dy=".35em" text-anchor="end">${i === 0 ? (neg ? "0" : "") : i < 0 ? `−${-i}` : i}</text>`);
  }
  out.push(`<line class="axis" x1="${X(lo)}" y1="${Y(neg ? 0 : lo)}" x2="${X(n) + 8}" y2="${Y(neg ? 0 : lo)}"/><line class="axis" x1="${X(neg ? 0 : lo)}" y1="${Y(lo)}" x2="${X(neg ? 0 : lo)}" y2="${Y(n) - 8}"/>`);
  out.push(`<text class="axis-name" x="${X(n) + 12}" y="${Y(neg ? 0 : lo)}" dy=".35em">x</text><text class="axis-name" x="${X(neg ? 0 : lo)}" y="${Y(n) - 12}" text-anchor="middle">y</text>`);
  // Shapes on the grid: each a list of { x, y } corners, filled; the second one (an image) drawn lighter.
  shapes.forEach((sh, k) => out.push(`<polygon class="grid-poly ${k ? "image" : ""}" points="${sh.map((p) => `${X(p.x)},${Y(p.y)}`).join(" ")}"/>`));
  if (mirror) out.push(mirror.x !== undefined ? `<line class="mirror" x1="${X(mirror.x)}" y1="${Y(lo) + 6}" x2="${X(mirror.x)}" y2="${Y(n) - 6}"/>` : `<line class="mirror" x1="${X(lo) - 6}" y1="${Y(mirror.y)}" x2="${X(n) + 6}" y2="${Y(mirror.y)}"/>`);
  for (const [i, j] of sides) out.push(`<line class="side" x1="${X(points[i].x)}" y1="${Y(points[i].y)}" x2="${X(points[j].x)}" y2="${Y(points[j].y)}"/>`);
  // Labels sit up and to the right of their point, unless that would land on the axis numbers.
  for (const p of points) {
    const left = neg && p.x === -1;
    const lx = left ? X(p.x) - 8 : X(p.x) + 8, ly = neg && p.y === -1 ? Y(p.y) + 18 : Y(p.y) - 8;
    out.push(`<circle class="pt" cx="${X(p.x)}" cy="${Y(p.y)}" r="5"/><text class="pt-label" x="${lx}" y="${ly}" text-anchor="${left ? "end" : "start"}">${p.label}</text>`);
  }
  return `<figure class="pic"><svg class="coord-grid" viewBox="0 0 ${W + 10} ${H}" role="img" aria-label="A coordinate grid with points ${points.map((p) => p.label).join(", ")} marked." style="max-width:340px">${out.join("")}</svg></figure>`;
}

/** A protractor laid on an angle. Both scales are drawn, as on a real one: the outer counts from the left, the inner
    from the right. base says which side the first arm lies along. */
function protractor({ deg, base = "right" }) {
  const C = [160, 170], R = 140, r2 = 108;
  const pt = (a, rad) => [C[0] + rad * Math.cos((a * Math.PI) / 180), C[1] - rad * Math.sin((a * Math.PI) / 180)];
  const out = [`<path class="body" d="M${C[0] - R - 8} ${C[1]} A${R + 8} ${R + 8} 0 0 1 ${C[0] + R + 8} ${C[1]} Z"/>`];
  for (let a = 0; a <= 180; a += 5) {
    const big = a % 10 === 0;
    const [x1, y1] = pt(a, R), [x2, y2] = pt(a, R - (big ? 12 : 7));
    out.push(`<line class="tick" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`);
    if (a % 20 === 0) {
      const lift = a === 0 || a === 180 ? -9 : 0;
      const [ox, oy0] = pt(a, R - 22), [ix, iy0] = pt(a, r2 - 20);
      const oy = oy0 + lift, iy = iy0 + lift;
      out.push(`<text class="outer" x="${ox.toFixed(1)}" y="${oy.toFixed(1)}" dy=".35em" text-anchor="middle">${180 - a}</text>`);
      out.push(`<text class="inner" x="${ix.toFixed(1)}" y="${iy.toFixed(1)}" dy=".35em" text-anchor="middle">${a}</text>`);
    }
  }
  out.push(`<path class="inner-arc" d="M${C[0] - r2} ${C[1]} A${r2} ${r2} 0 0 1 ${C[0] + r2} ${C[1]}"/>`);
  // The arms: one along the base line, one at the angle.
  const startA = base === "right" ? 0 : 180, armA = base === "right" ? deg : 180 - deg;
  const [bx, by] = pt(startA, R + 26), [ax, ay] = pt(armA, R + 26);
  out.push(`<line class="arm" x1="${C[0]}" y1="${C[1]}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}"/><line class="arm" x1="${C[0]}" y1="${C[1]}" x2="${ax.toFixed(1)}" y2="${ay.toFixed(1)}"/>`);
  out.push(`<circle class="pin" cx="${C[0]}" cy="${C[1]}" r="4"/>`);
  return `<figure class="pic"><svg class="protractor" viewBox="-14 0 348 190" role="img" aria-label="A protractor on an angle. One arm lies along the ${base} side of the base line. The outer scale counts from the left, the inner scale from the right." style="max-width:380px">${out.join("")}</svg>
    <figcaption>The outer numbers count from the left. The inner numbers count from the right.</figcaption></figure>`;
}

/** Angles meeting at a point: on a straight line ("line"), all the way round ("point"), or two crossing lines
    ("cross"). angles go anticlockwise from the right; labels say what to write in each. */
function angleSet({ type, angles, labels }) {
  const C = [150, type === "line" ? 130 : 110], R = 100;
  const at = (a, rad) => [C[0] + rad * Math.cos((a * Math.PI) / 180), C[1] - rad * Math.sin((a * Math.PI) / 180)];
  const out = [];
  let start = type === "line" ? 0 : 20;
  const rays = [start];
  angles.forEach((a) => { start += a; rays.push(start); });
  if (type === "line") out.push(`<line class="arm" x1="${C[0] - R - 10}" y1="${C[1]}" x2="${C[0] + R + 10}" y2="${C[1]}"/>`);
  if (type === "cross") { const [x1, y1] = at(rays[0], R), [x2, y2] = at(rays[0] + 180, R), [x3, y3] = at(rays[1], R), [x4, y4] = at(rays[1] + 180, R); out.push(`<line class="arm" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><line class="arm" x1="${x3}" y1="${y3}" x2="${x4}" y2="${y4}"/>`); }
  else rays.forEach((a) => { const [x, y] = at(a, R); out.push(`<line class="arm" x1="${C[0]}" y1="${C[1]}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`); });
  let a0 = rays[0];
  angles.forEach((a, i) => {
    const mid = a0 + a / 2, rr = a < 30 ? 64 : 44;
    const [x1, y1] = at(a0, 26), [x2, y2] = at(a0 + a, 26);
    out.push(`<path class="arc" d="M${x1.toFixed(1)} ${y1.toFixed(1)} A26 26 0 ${a > 180 ? 1 : 0} 0 ${x2.toFixed(1)} ${y2.toFixed(1)}"/>`);
    const [tx, ty] = at(mid, rr);
    out.push(`<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" dy=".35em" text-anchor="middle">${labels[i]}</text>`);
    a0 += a;
  });
  out.push(`<circle class="pin" cx="${C[0]}" cy="${C[1]}" r="3.5"/>`);
  const what = { line: "Angles on a straight line", point: "Angles around a point", cross: "Two straight lines crossing" }[type];
  return `<figure class="pic"><svg class="angle-set" viewBox="0 0 300 ${type === "line" ? 150 : 220}" role="img" aria-label="${what}, labelled ${labels.join(", ")}." style="max-width:330px">${out.join("")}</svg><figcaption>Not drawn to scale.</figcaption></figure>`;
}

/** A polygon with a label at each corner (an angle or "?"). Drawn from its real corners, or not to scale. */
function corners({ pts, labels, diagonal = false, scale = false }) {
  const W = 260, H = 190;
  const { pts: P2 } = fit(pts, W, H, 34);
  const [cx, cy] = centre(P2);
  const out = [`<polygon points="${P(P2)}"/>`];
  if (diagonal) out.push(`<line class="diag" x1="${P2[0][0].toFixed(1)}" y1="${P2[0][1].toFixed(1)}" x2="${P2[2][0].toFixed(1)}" y2="${P2[2][1].toFixed(1)}"/>`);
  P2.forEach(([x, y], i) => {
    if (!labels[i]) return;
    const dx = cx - x, dy = cy - y, len = Math.hypot(dx, dy) || 1;
    out.push(`<text x="${(x + (dx / len) * 26).toFixed(1)}" y="${(y + (dy / len) * 26).toFixed(1)}" dy=".35em" text-anchor="middle">${labels[i]}</text>`);
  });
  return `<figure class="pic"><svg class="shape geo" viewBox="0 0 ${W} ${H}" role="img" aria-label="A shape with its angles labelled ${labels.filter(Boolean).join(", ")}." style="max-width:280px">${out.join("")}</svg>${scale ? "" : "<figcaption>Not drawn to scale.</figcaption>"}</figure>`;
}

/* Nets. Square nets are cells on a grid; the others are drawn from triangles and rectangles. */
export const CUBE_NETS = {
  cross: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]],
  t: [[0, 0], [1, 0], [2, 0], [1, 1], [1, 2], [1, 3]],
  steps: [[0, 0], [0, 1], [1, 1], [1, 2], [2, 2], [2, 3]],
  long: [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]],
  zig: [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]].map(([c, r]) => [c, r]),
};
export const NOT_CUBE_NETS = {
  row: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]].slice(0, 6),
  block: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]],
  l5: [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3]],
  plus5: [[1, 0], [0, 1], [1, 1], [2, 1], [1, 2], [1, 3]].map(([c, r], i) => (i === 5 ? [2, 2] : [c, r])),
};
function net({ cells, solid, small = false }) {
  if (cells) {
    const s = 26, cols = Math.max(...cells.map((c) => c[0])) + 1, rows = Math.max(...cells.map((c) => c[1])) + 1;
    const W = cols * s + 8, H = rows * s + 8;
    return `<figure class="pic"><svg class="net" viewBox="0 0 ${W} ${H}" role="img" aria-label="A net made of ${cells.length} squares." style="max-width:${small ? 120 : 200}px">${cells.map(([c, r]) => `<rect x="${4 + c * s}" y="${4 + r * s}" width="${s}" height="${s}"/>`).join("")}</svg></figure>`;
  }
  const shapes = {
    "square-based pyramid": `<rect x="60" y="60" width="60" height="60"/><path d="M60 60 L90 12 L120 60 M120 60 L168 90 L120 120 M120 120 L90 168 L60 120 M60 120 L12 90 L60 60"/>`,
    "triangular prism": `<rect x="10" y="60" width="50" height="60"/><rect x="60" y="60" width="50" height="60"/><rect x="110" y="60" width="50" height="60"/><path d="M60 60 L85 17 L110 60 M60 120 L85 163 L110 120"/>`,
    "triangular-based pyramid": `<path d="M10 165 L170 165 L90 26 Z"/><path d="M50 95.5 L130 95.5 L90 165 Z"/>`,
    cuboid: `<rect x="40" y="10" width="80" height="30"/><rect x="40" y="40" width="80" height="50"/><rect x="40" y="90" width="80" height="30"/><rect x="40" y="120" width="80" height="50"/><rect x="10" y="40" width="30" height="50"/><rect x="120" y="40" width="30" height="50"/>`,
  };
  return `<figure class="pic"><svg class="net" viewBox="0 0 180 182" role="img" aria-label="A net of a 3-D shape." style="max-width:${small ? 120 : 200}px">${shapes[solid]}</svg></figure>`;
}

/** A circle with one part picked out: radius, diameter or circumference, with an optional label. */
function circleParts({ show, label = "" }) {
  const C = [110, 100], R = 76;
  const part = {
    radius: `<line class="part" x1="${C[0]}" y1="${C[1]}" x2="${C[0] + R * Math.cos(-0.5)}" y2="${C[1] + R * Math.sin(-0.5)}"/>`,
    diameter: `<line class="part" x1="${C[0] - R * Math.cos(0.35)}" y1="${C[1] + R * Math.sin(0.35)}" x2="${C[0] + R * Math.cos(0.35)}" y2="${C[1] - R * Math.sin(0.35)}"/>`,
    circumference: `<circle class="part ring" cx="${C[0]}" cy="${C[1]}" r="${R}"/>`,
  }[show];
  const lx = { radius: C[0] + 44, diameter: C[0] + 6, circumference: C[0] + R + 8 }[show], ly = { radius: C[1] - 34, diameter: C[1] - 14, circumference: C[1] - R + 8 }[show];
  return `<figure class="pic"><svg class="circle-parts" viewBox="0 0 240 200" role="img" aria-label="A circle with ${show === "circumference" ? "the edge" : "a line"} picked out${label ? `, labelled ${label}` : ""}." style="max-width:240px">
      <circle class="disc" cx="${C[0]}" cy="${C[1]}" r="${R}"/><circle class="pin" cx="${C[0]}" cy="${C[1]}" r="3.5"/>${part}
      ${label ? `<text x="${lx}" y="${ly}" text-anchor="${show === "circumference" ? "start" : "middle"}">${label}</text>` : ""}
    </svg></figure>`;
}

/* ---------- Statistics: charts drawn by Bezel Charts ---------- */

/** One bold colour per bar or row, from Bezel Charts' palettes, so the bars are easy to tell apart. */
// Every colour stands out at least 3:1 from the card behind it, so bars and slices are easy to tell apart from the page.
export const CHART_COLOURS = { light: ["#6E70F0", "#E2508C", "#12957A", "#B27A00", "#2F8FE0", "#EE6431"], dark: ["#9FA1FF", "#F675A8", "#5EE6C8", "#FFC857", "#7CC4FF", "#FF8A5B"] };
const pageTheme = () => (typeof document !== "undefined" && document.documentElement.dataset.theme === "dark" ? "dark" : "light");

/** A data table: a header row, then one row per item. A "?" cell is one to work out. */
function dataTable({ head, rows, caption }) {
  return `<figure class="pic table-pic"><table class="data-table">${caption ? `<caption>${caption}</caption>` : ""}
      <thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join("")}</tr></thead>
      <tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i === 0 ? `<th scope="row">${c}</th>` : `<td>${typeof c === "number" ? fmt(c) : c}</td>`)).join("")}</tr>`).join("")}</tbody>
    </table></figure>`;
}

/**
 * A chart from Bezel Charts: bars, line, pie or pictogram, with hide-values on, so no number on the chart gives the
 * answer away. Only the scale shows: axis numbers, gridlines and the pictogram's key. Screen readers get the same
 * data as a table instead, since reading a picture they can't see isn't the skill being practised.
 * Pass table: { head, rows } to show a data table above the chart too.
 */
function chart({ type, values, labels, series = [], step, per, keyLabel, heading, icon, zero = true, table, srTable = true }) {
  const theme = pageTheme();
  const palette = CHART_COLOURS[theme];
  const multi = Array.isArray(values[0]);
  const opts = {
    values: multi ? values.map((v) => v.join(",")).join("|") : values.join(","),
    labels: labels.join(","),
    theme, frame: "none", hideValues: true, static: true, width: 300,
  };
  // The title is drawn by Mathling, not the chart, so a long one wraps instead of running off the edge.
  if (series.length) opts.series = series.join(",");
  if (step) opts.step = step;
  if (type === "bars") { opts.axis = true; opts.highlight = "none"; opts.color = multi ? palette.slice(0, values.length).join(",") : labels.map((_, i) => palette[i % palette.length]).join(","); }
  if (type === "line") { opts.straight = true; opts.markers = multi ? true : "circle"; opts.fill = "none"; if (zero) opts.zero = true; if (multi) opts.dash = true; }
  if (type === "pie") opts.color = labels.map((_, i) => palette[i % palette.length]).join(",");
  if (type === "pictogram") { opts.per = per; if (keyLabel) opts.keyLabel = keyLabel; if (icon) opts.icon = icon; opts.color = labels.map((_, i) => palette[i % palette.length]).join(","); }
  // Mathling's rounder font is a touch taller and wider than the chart's own, so a small margin
  // round the edge keeps the top and widest axis numbers inside the picture.
  const svg = toSVG(type, opts)
    .replace("<svg ", '<svg class="bz" ')
    .replace(/viewBox="0 0 ([\d.]+) ([\d.]+)" width="[\d.]+" height="[\d.]+"/,
      (_, w, h) => `viewBox="-8 -8 ${+w + 16} ${+h + 16}" width="${+w + 16}" height="${+h + 16}"`);
  const rows = multi ? labels.map((l, i) => [l, ...values.map((v) => v[i])]) : labels.map((l, i) => [l, values[i]]);
  const sr = srTable ? `<table class="sr-only"><caption>The chart's data</caption><thead><tr><th scope="col">${type === "line" ? "Time" : "Item"}</th>${multi ? series.map((s) => `<th scope="col">${s}</th>`).join("") : `<th scope="col">Value</th>`}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${fmt(c)}</td>` : `<th scope="row">${c}</th>`)).join("")}</tr>`).join("")}</tbody></table>` : "";
  return `${table ? dataTable(table) : ""}<figure class="pic chart-pic">${heading ? `<figcaption class="chart-title">${heading}</figcaption>` : ""}${svg}${sr}</figure>`;
}
