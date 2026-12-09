/* Pictures drawn by code for questions: number lines, place value charts and column sums.
   Each returns an SVG or HTML string with a text description for screen readers. */

import { fmt } from "./engine.js";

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
  const label = `An analogue clock${roman ? " with Roman numerals" : ""}. The short hour hand and the long minute hand show a time.`;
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
function gridShape({ cells, cols, rows, unit = "cm" }) {
  const s = 26, pad = 6, W = cols * s + pad * 2, H = rows * s + pad * 2;
  const grid = [];
  for (let c = 0; c <= cols; c++) grid.push(`<line x1="${pad + c * s}" y1="${pad}" x2="${pad + c * s}" y2="${pad + rows * s}"/>`);
  for (let r = 0; r <= rows; r++) grid.push(`<line x1="${pad}" y1="${pad + r * s}" x2="${pad + cols * s}" y2="${pad + r * s}"/>`);
  const filled = cells.map(([c, r]) => `<rect x="${pad + c * s}" y="${pad + r * s}" width="${s}" height="${s}"/>`).join("");
  return `<figure class="pic"><svg class="grid-shape" viewBox="0 0 ${W} ${H}" role="img" aria-label="A shape made of squares on a grid. Each square is 1 ${unit} by 1 ${unit}." style="max-width:${Math.min(W * 1.3, 340)}px">
      <g class="grid">${grid.join("")}</g><g class="cells">${filled}</g>
    </svg><figcaption>Each square is 1 ${unit} by 1 ${unit}.</figcaption></figure>`;
}
