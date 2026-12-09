/* Pictures drawn by code for questions: number lines, place value charts and column sums.
   Each returns an SVG or HTML string with a text description for screen readers. */

import { fmt } from "./engine.js";

const PLACES = ["Thousands", "Hundreds", "Tens", "Ones"];

export function picture(p) {
  if (!p) return "";
  if (p.kind === "number-line") return numberLine(p);
  if (p.kind === "place-value") return placeValue(p);
  if (p.kind === "columns") return columns(p);
  return "";
}

function numberLine({ from, to, divisions, marker = null, point = null }) {
  const W = 330, L = 22, R = W - 22, Y = 52;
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
    pointer = `<circle class="dot" cx="${px}" cy="${Y}" r="7"/><text class="point" x="${px}" y="26" text-anchor="middle">${fmt(point)}</text>`;
    label += ` A dot shows ${fmt(point)}.`;
  }
  return `<figure class="pic"><svg viewBox="0 0 ${W} 96" role="img" aria-label="${label}">
      ${pointer}
      <line class="axis" x1="${L}" y1="${Y}" x2="${R}" y2="${Y}"/>
      <g class="ticks">${ticks}</g>
      <text x="${L}" y="86" text-anchor="middle">${fmt(from)}</text>
      <text x="${R}" y="86" text-anchor="middle">${fmt(to)}</text>
    </svg></figure>`;
}

function placeValue({ digits, highlight }) {
  const cols = PLACES.slice(4 - digits.length);
  const label = `A place value chart: ${digits.map((d, i) => `${d} ${cols[i].toLowerCase()}`).join(", ")}.`;
  return `<figure class="pic"><div class="pv" role="img" aria-label="${label}">
      ${cols.map((c, i) => `<div class="pv-col ${i === highlight ? "on" : ""}"><span class="pv-head">${c}</span><span class="pv-digit">${digits[i]}</span></div>`).join("")}
    </div></figure>`;
}

function columns({ top, bottom, op }) {
  const size = Math.max(String(top).length, String(bottom).length) + 1;
  const cells = (n, lead = "") => {
    const s = String(n).padStart(size - 1, " ");
    return [lead, ...s].map((c) => `<span>${c.trim() ? c : ""}</span>`).join("");
  };
  const label = `${top} ${op === "+" ? "plus" : "minus"} ${bottom}, written in columns.`;
  return `<figure class="pic"><div class="cols" role="img" aria-label="${label}" style="--n:${size}">
      ${cells(top)}${cells(bottom, op)}
      <span class="cols-rule"></span>
      <span></span>${Array.from({ length: size - 1 }, () => `<span class="cols-blank"></span>`).join("")}
    </div></figure>`;
}
