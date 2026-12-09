// Release housekeeping: versions agree, offline play has every file it needs, and the house style holds.
import test from "node:test";
import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = (p) => readFile(new URL(p, root), "utf8");

test("the service worker, package.json and CHANGELOG agree on the version", async () => {
  const sw = await read("sw.js");
  const changelog = await read("CHANGELOG.md");
  const pkg = JSON.parse(await read("package.json"));
  const swVersion = sw.match(/const VERSION = "mathling-v([\d.]+)"/)[1];
  const latest = changelog.match(/^## v([\d.]+)/m)[1];
  assert.equal(swVersion, latest, "bump VERSION in sw.js to match CHANGELOG.md");
  assert.equal(pkg.version, latest, "bump version in package.json to match CHANGELOG.md");
});

test("every file the service worker keeps for offline play exists", async () => {
  const sw = await read("sw.js");
  const shell = JSON.parse(sw.match(/const SHELL = (\[[\s\S]*?\]);/)[1].replace(/,\s*\]/, "]"));
  for (const file of shell.filter((f) => f !== "./")) await access(new URL(file, root));
});

test("every script the app loads is kept for offline play", async () => {
  const sw = await read("sw.js");
  // Follow every import from app.js, so a new module can't be forgotten.
  const seen = new Set();
  const visit = async (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    const text = await read(file);
    const dir = file.slice(0, file.lastIndexOf("/") + 1);
    for (const m of text.matchAll(/from "(\.{1,2}\/[\w/.-]+\.js)"/g)) await visit(new URL(m[1], new URL(dir, "file:///")).pathname.slice(1));
  };
  await visit("assets/js/app.js");
  assert.ok(seen.size > 5);
  for (const file of seen) assert.ok(sw.includes(`"${file}"`), `${file} is missing from SHELL in sw.js`);
});

test("no em dashes or emojis in anything a player or reader sees", async () => {
  const files = ["index.html", "README.md", "CHANGELOG.md", "assets/js/app.js", "assets/js/curriculum.js", "assets/js/players.js",
    "assets/js/practice.js", "assets/js/skills/place-value.js", "assets/js/skills/add-subtract.js", "assets/js/skills/multiply-divide.js", "assets/js/tables.js", "docs/skills.md"];
  for (const f of files) {
    const text = await read(f);
    assert.ok(!text.includes("—"), `${f} contains an em dash`);
    assert.ok(!/\p{Extended_Pictographic}/u.test(text), `${f} contains an emoji`);
  }
});

test("docs/skills.md lists every skill and is up to date", async () => {
  const { skillsDoc } = await import("../scripts/skills-doc.js");
  assert.equal(await read("docs/skills.md"), skillsDoc(), "run npm run skills-doc and commit docs/skills.md");
});
