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
  const app = await read("assets/js/app.js");
  const imports = [...app.matchAll(/from "\.\/([\w-]+\.js)"/g)].map((m) => `assets/js/${m[1]}`);
  for (const file of imports) assert.ok(sw.includes(`"${file}"`), `${file} is missing from SHELL in sw.js`);
});

test("no em dashes or emojis in anything a player or reader sees", async () => {
  const files = ["index.html", "assets/js/app.js", "assets/js/curriculum.js", "assets/js/players.js", "README.md", "CHANGELOG.md"];
  for (const f of files) {
    const text = await read(f);
    assert.ok(!text.includes("—"), `${f} contains an em dash`);
    assert.ok(!/\p{Extended_Pictographic}/u.test(text), `${f} contains an emoji`);
  }
});
