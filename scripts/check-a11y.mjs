// The accessibility check: runs axe-core (WCAG 2.2 A and AA rules, plus best practice) on every kind of screen,
// light and dark, then plays a practice session with the keyboard alone and checks the help panel keeps focus inside.
//
// Like the layout check, it needs Playwright and axe-core, which aren't part of Mathling itself:
//   npm install --no-save playwright axe-core && npx playwright install chromium
//   python3 -m http.server 8000 &      (in another terminal, from the repo folder)
//   npm run check-a11y
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const SITE = (process.argv[2] ?? "http://localhost:8000").replace(/\/$/, "");
const AXE = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");
const RULES = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"];
// One skill of each kind of answer and picture: a number, choice, fraction, pair, coordinates, time, order and chart.
const SKILLS = ["y4-fr-add-subtract", "y6-st-pie-charts", "y6-al-two-unknowns", "y3-ps-reasoning", "y6-ge-four-quadrants", "y3-me-nearest-minute", "y5-st-tables", "y3-pv-order"];
const problems = [];

async function axe(page, where) {
  await page.addScriptTag({ content: AXE });
  const found = await page.evaluate(async (rules) => (await window.axe.run(document, { runOnly: rules })).violations
    .map((v) => `[${v.impact}] ${v.id}: ${v.help} (${v.nodes[0].target.join(" ")})`), RULES);
  for (const f of found) problems.push(`${where}: ${f}`);
}

const browser = await chromium.launch();
async function open(theme, width = 390) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  // Test hooks, added only in this browser: expose the current question and let the script choose the questions.
  await page.route("**/assets/js/practice.js", async (route) => {
    const res = await route.fetch();
    const body = (await res.text())
      .replace("const q = makeQuestion(sk, item.seed);", "const q = makeQuestion(sk, item.seed); window.__q = q;")
      .replace("plan: planSession(", "plan: window.__plan ?? planSession(");
    await route.fulfill({ response: res, body });
  });
  await page.goto(SITE);
  await page.evaluate((t) => {
    localStorage.clear();
    localStorage.setItem("mathling:theme", JSON.stringify(t));
    localStorage.setItem("mathling:players", JSON.stringify([{ id: "p0", name: "Ava", year: 4, avatar: "fox" }, { id: "p1", name: "Ben", year: 6, avatar: "plus" }]));
    localStorage.setItem("mathling:current", '"p0"');
  }, theme);
  return page;
}
const plan = (page, ids) => page.evaluate((list) => { window.__plan = list.map((skillId, i) => ({ skillId, seed: 3 + i * 8 })); }, ids);

// 1. axe on every screen, light and dark
for (const theme of ["light", "dark"]) {
  const page = await open(theme);
  for (const screen of ["players", "add", "home", "tables", "tables/check"]) {
    await page.goto(`${SITE}/#/${screen}`); await page.reload(); await page.waitForSelector("h1"); await axe(page, `${theme}, ${screen}`);
  }
  await page.goto(`${SITE}/#/grown-ups`); await page.waitForSelector("#sum"); await axe(page, `${theme}, grown-up gate`);
  const [a, b] = (await page.textContent("label.sum")).match(/\d+/g).map(Number);
  await page.fill("#sum", String(a * b)); await page.click("button[type=submit]"); await page.waitForSelector(".grown");
  await axe(page, `${theme}, grown-up corner`);
  for (const id of SKILLS) {
    await page.goto(`${SITE}/#/home`); await page.waitForSelector("[data-today]");
    await plan(page, [id]); await page.click("[data-today]"); await page.waitForSelector("#q-text");
    const q = await page.evaluate(() => window.__q);
    await axe(page, `${theme}, ${id} question`);
    // A wrong answer opens the help panel; then the worked method
    if (await page.$("#answer")) { await page.fill("#answer", "9999"); await page.dispatchEvent("#answer", "input"); await page.click("[data-check]"); }
    else if (await page.$("#frac-n")) { await page.fill("#frac-n", "99"); await page.fill("#frac-d", "98"); await page.click("[data-check]"); }
    else if (await page.$("#coord-x")) { await page.click("#coord-x"); await page.keyboard.type("9"); await page.click("#coord-y"); await page.keyboard.type("9"); await page.click("[data-check]"); }
    else if (q.input === "choice") await page.click(`[data-option="${q.options.findIndex((o) => o.value !== q.answer)}"]`);
    else continue;
    await page.waitForTimeout(250); await axe(page, `${theme}, ${id} not yet`);
    if (await page.$("[data-show]")) { await page.click("[data-show]"); await page.waitForTimeout(250); await axe(page, `${theme}, ${id} worked method`); }
  }
  await page.close();
}

// 2. A practice session with the keyboard alone: number, choice, fraction and pair answers
{
  const page = await open("light", 1280);
  await page.goto(`${SITE}/#/home`); await page.reload(); await page.waitForSelector("[data-today]");
  // Seeds chosen so the fraction is a plain one: a top and a bottom, no whole number.
  await page.evaluate(() => { window.__plan = [["y4-md-tables", 3], ["y3-ps-reasoning", 5], ["y4-fr-add-subtract", 7], ["y6-al-two-unknowns", 3]].map(([skillId, seed]) => ({ skillId, seed })); });
  await page.keyboard.press("Tab");
  if (!(await page.evaluate(() => document.activeElement.matches("[data-today]")))) problems.push("keyboard: Tab from the heading doesn't reach today's practice");
  await page.keyboard.press("Enter"); await page.waitForSelector("#q-text");
  for (let i = 0; i < 4; i++) {
    const q = await page.evaluate(() => window.__q);
    if (q.input === "choice") await page.keyboard.press(String(q.options.findIndex((o) => o.value === q.answer) + 1));
    else {
      const [first, second] = q.input === "fraction" ? [q.answer.n, q.answer.d] : q.input === "pair" ? [q.answer.x, q.answer.y] : [q.answer];
      await page.keyboard.type(String(first));
      if (second !== undefined) { await page.keyboard.press(q.input === "pair" ? "ArrowRight" : "ArrowDown"); await page.keyboard.type(String(second)); }
      await page.keyboard.press("Enter");
    }
    await page.waitForTimeout(300);
    const right = await page.evaluate(() => document.activeElement.matches("[data-next]"));
    if (!right) problems.push(`keyboard: answering ${q.skill} (${q.input}) didn't land on the next button`);
    await page.keyboard.press("Enter"); await page.waitForTimeout(300);
  }
  if (!(await page.$(".done-card"))) problems.push("keyboard: the session didn't reach its summary");

  // 3. The help panel keeps focus inside until it closes, and Escape closes it
  await page.goto(`${SITE}/#/home`); await page.waitForSelector("[data-today]");
  await plan(page, ["y4-md-tables"]); await page.click("[data-today]"); await page.waitForSelector("#answer");
  await page.keyboard.type("9999"); await page.keyboard.press("Enter"); await page.waitForSelector(".sheet");
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press("Tab");
    if (!(await page.evaluate(() => !!document.activeElement.closest(".sheet") || document.activeElement === document.body))) { problems.push("help panel: Tab left the panel while it was open"); break; }
  }
  await page.keyboard.press("Escape"); await page.waitForTimeout(200);
  if (await page.$(".sheet")) problems.push("help panel: Escape didn't close it");
  if (await page.$("[inert]")) problems.push("help panel: the page behind it stayed inert after it closed");
  await page.close();
}
await browser.close();

if (problems.length) { console.log(problems.join("\n")); console.log(`\n${problems.length} accessibility problems.`); process.exit(1); }
console.log("No accessibility problems found by axe-core, the keyboard run or the help panel check.");
