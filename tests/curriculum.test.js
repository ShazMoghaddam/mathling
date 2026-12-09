// The strand map follows the National Curriculum's structure, and every colour is easy to read. Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { YEARS, STRANDS, strandsFor, CURRICULUM_SOURCES } from "../assets/js/curriculum.js";
import { AVATARS, LETTER_COLOURS } from "../assets/js/players.js";

// WCAG 2 contrast ratio between two hex colours
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

test("KS2 is Years 3 to 6", () => {
  assert.deepEqual(YEARS, [3, 4, 5, 6]);
});

test("every strand has a unique id, a label, a colour and an icon", async () => {
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  assert.equal(new Set(STRANDS.map((s) => s.id)).size, STRANDS.length);
  for (const s of STRANDS) {
    assert.ok(s.label && s.headings.length, s.id);
    assert.match(s.colour, /^#[0-9A-F]{6}$/i);
    assert.ok(s.years.every((y) => YEARS.includes(y)), `${s.id} has a year outside KS2`);
    assert.ok(html.includes(`id="s-${s.id}"`), `missing icon for ${s.id}`);
  }
});

test("ratio and algebra appear in Year 6 only, as in the programmes of study", () => {
  for (const y of [3, 4, 5]) assert.ok(!strandsFor(y).some((s) => s.id === "ratio-algebra"));
  assert.ok(strandsFor(6).some((s) => s.id === "ratio-algebra"));
});

test("fractions grow to include decimals in Year 4 and percentages in Year 5", () => {
  const label = (y) => strandsFor(y).find((s) => s.id === "fractions").label;
  assert.equal(label(3), "Fractions");
  assert.match(label(4), /decimals/);
  assert.match(label(5), /%/);
  assert.match(label(6), /%/);
});

test("Years 3 to 5 have 8 strands and Year 6 has 9, so the skill map grid never has a gap", () => {
  assert.deepEqual(YEARS.map((y) => strandsFor(y).length), [8, 8, 8, 9]);
});

test("text on every strand, picture and letter colour passes WCAG AA (4.5:1)", () => {
  for (const s of [...STRANDS, ...AVATARS, ...LETTER_COLOURS]) {
    const ratio = contrast(s.colour, s.on);
    assert.ok(ratio >= 4.5, `${s.id ?? s.colour}: ${s.on} on ${s.colour} is only ${ratio.toFixed(2)}:1`);
  }
});

test("curriculum sources are official and use https", () => {
  assert.equal(CURRICULUM_SOURCES.length, 3);
  for (const s of CURRICULUM_SOURCES) assert.match(s.url, /^https:\/\/www\.(gov\.uk|ncetm\.org\.uk)\//);
});
