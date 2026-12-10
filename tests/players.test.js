import { readFileSync } from "node:fs";
// Players are added, edited and removed safely. Run with: npm test
import test from "node:test";
import assert from "node:assert/strict";
import { makeStore } from "../assets/js/store.js";
import { makePlayers, cleanName, problemWith, avatar, AVATARS, MAX_PLAYERS } from "../assets/js/players.js";

function memory() {
  const mem = new Map();
  return { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), mem };
}
function fresh() {
  let n = 0;
  const backend = memory();
  const store = makeStore(backend);
  return { backend, store, players: makePlayers(store, () => `p${++n}`) };
}

test("names are tidied and capped", () => {
  assert.equal(cleanName("  Ava   Rose "), "Ava Rose");
  assert.equal(cleanName("A".repeat(50)).length, 20);
  assert.equal(cleanName("   "), "");
  assert.equal(cleanName(undefined), "");
});

test("a player needs a name and a year from 3 to 6; the picture is optional", () => {
  assert.match(problemWith({ name: "", year: 4, avatarId: "fox" }, []), /name/);
  assert.match(problemWith({ name: "Leo", year: 2, avatarId: "fox" }, []), /year/);
  assert.match(problemWith({ name: "Leo", year: null, avatarId: "fox" }, []), /year/);
  assert.match(problemWith({ name: "Leo", year: 4, avatarId: "unicorn" }, []), /picture/);
  assert.equal(problemWith({ name: "Leo", year: 4, avatarId: "fox" }, []), "");
  assert.equal(problemWith({ name: "Leo", year: 4, avatarId: null }, []), "", "the picture is optional");
});

test("two players can't share a name, whatever the capitals", () => {
  const { players } = fresh();
  players.add({ name: "Ava", year: 5, avatarId: "fox" });
  assert.match(players.add({ name: "ava", year: 3, avatarId: "owl" }).problem, /already/);
  assert.equal(players.all().length, 1);
});

test("adding, choosing, editing and removing a player", () => {
  const { players, store } = fresh();
  const { player } = players.add({ name: " Sami ", year: 6, avatarId: "rocket" });
  assert.deepEqual({ ...player, created: "x" }, { id: "p1", name: "Sami", year: 6, avatar: "rocket", created: "x" });

  players.choose("p1");
  assert.equal(players.current().name, "Sami");

  const edited = players.update("p1", { name: "Sami K", year: 5, avatarId: "robot" }).player;
  assert.equal(edited.name, "Sami K");
  assert.equal(edited.year, 5);
  assert.equal(edited.created, player.created);

  store.set("progress:p1", { anything: true });
  players.remove("p1");
  assert.equal(players.all().length, 0);
  assert.equal(players.current(), null);
  assert.equal(store.get("progress:p1", null), null, "removing a player deletes their progress too");
});

test("editing a player can keep their own name", () => {
  const { players } = fresh();
  players.add({ name: "Leo", year: 3, avatarId: "owl" });
  assert.ok(players.update("p1", { name: "Leo", year: 4, avatarId: "owl" }).player);
});

test("there's a sensible limit for a classroom", () => {
  const { players } = fresh();
  for (let i = 0; i < MAX_PLAYERS; i++) assert.ok(players.add({ name: `Child ${i}`, year: 4, avatarId: "cat" }).player);
  assert.match(players.add({ name: "One more", year: 4, avatarId: "cat" }).problem, /up to/);
});

test("broken or blocked storage never stops the app", () => {
  const broken = { getItem() { throw new Error("blocked"); }, setItem() { throw new Error("full"); }, removeItem() { throw new Error("blocked"); } };
  const players = makePlayers(makeStore(broken));
  assert.deepEqual(players.all(), []);
  assert.equal(players.current(), null);
  assert.doesNotThrow(() => players.add({ name: "Ava", year: 5, avatarId: "fox" }));
  assert.doesNotThrow(() => players.remove("nobody"));
});

test("every avatar has a drawing in index.html", async () => {
  const { readFile } = await import("node:fs/promises");
  const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
  for (const a of AVATARS) assert.ok(html.includes(`id="a-${a.id}"`), `missing drawing for ${a.id}`);
});

test("a player without a picture gets their first letter on a colour that stays the same", () => {
  const { players } = fresh();
  const { player } = players.add({ name: "zara", year: 3, avatarId: null });
  assert.equal(player.avatar, null);
  const a = avatar(player);
  assert.equal(a.letter, "Z");
  assert.deepEqual(avatar(player), a, "same name, same colour");
  assert.equal(avatar({ name: "Ava", avatar: "owl" }).id, "owl");
});

test("there are 16 pictures to choose from, so the grid of 4 fills evenly", () => {
  assert.equal(AVATARS.length, 16);
  assert.equal(AVATARS.length % 4, 0);
  assert.equal(new Set(AVATARS.map((a) => a.id)).size, AVATARS.length);
});

test("every picture has an icon in the page", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  for (const a of AVATARS) assert.ok(html.includes(`<symbol id="a-${a.id}"`), `missing icon for ${a.id}`);
});
