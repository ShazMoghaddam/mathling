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
