// Draws the README banner (docs/banner.png) and the social preview (docs/social-preview.png) from the HTML pages
// in docs/brand, at twice their size so they stay sharp. Change the words or the skill count there, then run this.
//
// Like the layout check, it needs Playwright, which isn't part of Mathling itself:
//   npm install --no-save playwright && npx playwright install chromium
//   python3 -m http.server 8000 &      (in another terminal, from the repo folder)
//   npm run brand
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://localhost:8000";
const PAGES = [
  { page: "banner.html", out: "docs/banner.png", width: 800, height: 300 },
  { page: "social-preview.html", out: "docs/social-preview.png", width: 640, height: 320 },
];

const browser = await chromium.launch();
for (const { page, out, width, height } of PAGES) {
  const tab = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 2 });
  await tab.goto(`${base}/docs/brand/${page}`);
  await tab.waitForSelector("body[data-ready]");
  await (await tab.$("#shot")).screenshot({ path: out });
  console.log(`${out}: ${width * 2} × ${height * 2}`);
}
await browser.close();
