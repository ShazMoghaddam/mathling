// Accessibility checks that don't need a browser. The full audit, with axe-core in a real browser, is
// scripts/check-a11y.mjs; see docs/accessibility.md.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CHART_COLOURS } from "../assets/js/visuals.js";

const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test("every chart colour stands out at least 3:1 from the card behind it, light and dark", () => {
  const card = { light: "#FFFFFF", dark: "#1F1E3D" };
  for (const theme of ["light", "dark"]) {
    for (const c of CHART_COLOURS[theme]) assert.ok(contrast(c, card[theme]) >= 3, `${theme} ${c} is only ${contrast(c, card[theme]).toFixed(2)}:1`);
  }
});

test("the page can be zoomed: the viewport never stops pinch-zoom", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const viewport = html.match(/<meta name="viewport" content="([^"]+)"/)[1];
  assert.ok(!/user-scalable\s*=\s*no|maximum-scale\s*=\s*1(\.0)?\b/.test(viewport), viewport);
  assert.match(html, /<html lang="en-GB">/);
});

test("motion is switched off for anyone who asks their device for less", () => {
  const css = readFileSync(new URL("../assets/styles.css", import.meta.url), "utf8");
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[^}]*animation: none !important/);
});
