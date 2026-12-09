// Checks every screen and every skill for layout problems: text running off the screen, out of its box, or off
// the edge of a picture. It opens Mathling in a real browser at a small phone (320 px), a standard phone (390 px),
// a tablet and a desktop, plays through every skill many times (right answers, "Not yet" and the worked method),
// and reports anything that doesn't fit.
//
// It needs Playwright, which isn't part of Mathling itself:
//   npm install --no-save playwright && npx playwright install chromium
//   python3 -m http.server 8000 &      (in another terminal, from the repo folder)
//   npm run check-layout               (or: node scripts/check-layout.mjs http://localhost:8000 30 320)
//
// The second argument is how many questions to try per skill (default 20), and the third checks one width only.
// ONLY=-as- checks just the skills whose id contains "-as-" (handy after adding a strand).

import { chromium } from "playwright";
import { SKILLS } from "../assets/js/skills/index.js";

const SITE = process.argv[2] ?? "http://localhost:8000";
const PER_SKILL = Number(process.argv[3] ?? 20);
const ALL_SIZES = [[320, 640], [390, 844], [768, 1024], [1280, 860]];
// A third argument picks one width, e.g. 320, so several widths can be checked side by side.
const SIZES = process.argv[4] ? ALL_SIZES.filter(([w]) => w === Number(process.argv[4])) : ALL_SIZES;
const LONG_NAME = "Maximiliana Rose"; // as long as names get in practice (the limit is 20 characters)

const problems = new Map(); // message -> first place it was seen

// Runs in the page: finds anything that spills past the screen, out of a clipping box, or off an SVG picture.
function audit() {
  const found = [];
  const vw = document.documentElement.clientWidth;
  const name = (el) => `${el.tagName.toLowerCase()}${el.className && typeof el.className === "string" ? "." + el.className.trim().split(/\s+/).join(".") : ""} "${(el.textContent || "").trim().slice(0, 40)}"`;
  if (document.documentElement.scrollWidth > vw + 1) found.push(`page scrolls sideways (${document.documentElement.scrollWidth}px wide)`);
  for (const el of document.querySelectorAll("#app *, .sheet-layer *")) {
    if (el.closest("svg") && el.tagName !== "svg") continue;
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden") continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    if (r.left < -1 || r.right > vw + 1) found.push(`off the screen: ${name(el)}`);
    const clips = ["hidden", "clip", "auto", "scroll"].includes(cs.overflowX);
    if (clips && el.scrollWidth > el.clientWidth + 1 && !el.matches(".progress, .progress *, .sheet")) found.push(`cut off inside its box: ${name(el)}`);
    if (el.matches("button, .tile, .option, .key, .chip, .seq span, .pv-digit, .pv-head, .answer-box, .strand-name, .player-name") && el.scrollWidth > el.clientWidth + 1) {
      found.push(`text wider than its button or box: ${name(el)}`);
    }
  }
  for (const svg of document.querySelectorAll("#app svg[viewBox], .sheet-layer svg[viewBox]")) {
    const [, , w, h] = svg.getAttribute("viewBox").split(/\s+/).map(Number);
    for (const t of svg.querySelectorAll("text")) {
      const b = t.getBBox();
      if (b.x < -0.5 || b.x + b.width > w + 0.5 || b.y < -0.5 || b.y + b.height > h + 0.5) found.push(`picture label off the edge: "${t.textContent}"`);
    }
  }
  return found;
}

async function check(page, where) {
  for (const p of await page.evaluate(audit)) if (!problems.has(p)) problems.set(p, where);
}

const browser = await chromium.launch();
for (const [width, height] of SIZES) {
  const page = await (await browser.newContext({ viewport: { width, height } })).newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e)));
  // Test hooks, added only in this browser: expose the current question and let the script choose the questions.
  await page.route("**/assets/js/practice.js", async (route) => {
    const res = await route.fetch();
    const body = (await res.text())
      .replace("const q = makeQuestion(sk, item.seed);", "const q = makeQuestion(sk, item.seed); window.__q = q;")
      .replace("plan: planSession(", "plan: window.__plan ?? planSession(");
    await route.fulfill({ response: res, body });
  });
  const at = (label) => `${width}px, ${label}`;

  // Setting up, players and the grown-up corner, light and dark
  for (const theme of ["light", "dark"]) {
    await page.goto(SITE);
    await page.evaluate((t) => { localStorage.clear(); localStorage.setItem("mathling:theme", JSON.stringify(t)); }, theme);
    await page.reload(); await page.waitForSelector("h1");
    await check(page, at(`welcome, ${theme}`));
    await page.click("[data-go=add]"); await check(page, at("add a player"));
    await page.click("[data-year='6']"); await page.click("[data-avatar='whale']");
    await page.click("button[type=submit]"); await check(page, at("add a player, no name"));
    await page.evaluate((name) => {
      const list = [3, 4, 5, 6].map((year, i) => ({ id: `p${i}`, name: i ? `${name.slice(0, 12)} ${i}` : name, year, avatar: ["fox", "owl", "rocket", "dino"][i] }));
      localStorage.setItem("mathling:players", JSON.stringify(list));
      localStorage.setItem("mathling:current", '"p0"');
      localStorage.setItem("mathling:progress:p0", JSON.stringify({ sessions: 12, days: ["2026-12-08", "2026-12-09"], skills: {
        "y3-pv-number-line": { tries: 9, recent: [true, false, true, false], days: ["2026-12-09"], mistakes: { "wrong-step": { count: 3, label: "Reads each step on a scale as the wrong amount" } } },
        "y3-pv-order": { tries: 6, recent: [true, true, true, true, true], days: ["2026-12-08", "2026-12-09"], mistakes: {} },
        "y3-as-column-add": { tries: 3, recent: [true, false, true], days: ["2026-12-09"], mistakes: {} } } }));
    }, LONG_NAME);
    await page.goto(`${SITE}/#/players`); await page.waitForSelector("h1"); await check(page, at(`who's playing, ${theme}`));
    for (const id of ["p0", "p1", "p2", "p3"]) {
      await page.evaluate((id) => localStorage.setItem("mathling:current", JSON.stringify(id)), id);
      await page.goto(`${SITE}/#/home`); await page.reload(); await page.waitForSelector("h1");
      await check(page, at(`home for ${id}, ${theme}`));
    }
    await page.goto(`${SITE}/#/grown-ups`); await page.waitForSelector("#sum"); await check(page, at("grown-up gate"));
    const [a, b] = (await page.textContent("label.sum")).match(/\d+/g).map(Number);
    await page.fill("#sum", String(a * b)); await page.click("button[type=submit]");
    await page.waitForSelector(".grown"); await check(page, at(`grown-up corner, ${theme}`));
    await page.click("[data-remove]"); await check(page, at("remove a player"));
  }

  // Every skill: the question, the help panel, the worked method, and a right answer with its "How?"
  await page.evaluate(() => localStorage.setItem("mathling:current", '"p0"'));
  await page.goto(`${SITE}/#/home`); await page.reload(); await page.waitForSelector("[data-today]");
  for (const skill of SKILLS.filter((s) => !process.env.ONLY || s.id.includes(process.env.ONLY))) {
    await page.evaluate(({ id, n }) => { window.__plan = Array.from({ length: n }, (_, i) => ({ skillId: id, seed: i * 7919 + 3 })); }, { id: skill.id, n: PER_SKILL });
    await page.goto(`${SITE}/#/home`); await page.waitForSelector("[data-today]");
    await page.click("[data-today]");
    for (let i = 0; i < PER_SKILL + 3; i++) {
      if (await page.$(".done-card")) break;
      const q = await page.evaluate(() => window.__q);
      const where = at(`${q.skill}, seed ${q.seed}: ${q.prompt}`);
      await check(page, where);
      const answer = async (value) => {
        if (q.input === "order") {
          for (const v of value) await page.click(`[data-tile="${q.options.findIndex((o) => o.value === v)}"]`);
          await page.click("[data-check]");
        } else if (q.input === "number") {
          await page.fill("#answer", String(value).replace("-", "−")); await page.dispatchEvent("#answer", "input"); await page.click("[data-check]");
        } else await page.click(`[data-option="${q.options.findIndex((o) => o.value === value)}"]`);
      };
      if (i % 2 === 0) {
        const wrong = q.mistakes[0]?.answer ?? (q.input === "number" ? q.answer + 1 : null);
        if (wrong !== null) {
          await answer(wrong);
          await check(page, `${where} (not yet)`);
          await page.click("[data-show]");
          await check(page, `${where} (worked method)`);
          await page.click(".sheet [data-next]");
          continue;
        }
      }
      if (q.input === "number") { await page.fill("#answer", String(q.answer).replace("-", "−")); await check(page, `${where} (answer typed)`); }
      await answer(q.answer);
      await page.click(".reveal summary");
      await check(page, `${where} (right, with How?)`);
      await page.click("[data-next]");
    }
    await check(page, at(`summary after ${skill.id}`));
  }
  if (errors.length) for (const e of errors) problems.set(`page error: ${e}`, at("anywhere"));
  console.log(`${width}px: checked`);
}
await browser.close();

if (problems.size) {
  console.log(`\n${problems.size} layout problem${problems.size === 1 ? "" : "s"}:`);
  for (const [p, where] of problems) console.log(`- ${p}\n    first seen: ${where}`);
  process.exit(1);
}
console.log(`\nNo layout problems in ${SKILLS.filter((s) => !process.env.ONLY || s.id.includes(process.env.ONLY)).length} skills x ${PER_SKILL} questions at ${SIZES.map((s) => s[0]).join(", ")} px, plus every other screen.`);
