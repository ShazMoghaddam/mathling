/* Players: a name, a year group and, if they like, a picture. Kept only in this browser.
   No accounts, no surnames, no photos. A player who skips the picture gets their first letter in a coloured circle. */

import { YEARS } from "./curriculum.js";

export const AVATARS = [
  { id: "fox", name: "Fox", colour: "#FF7A1A", on: "#1B1A33" },
  { id: "owl", name: "Owl", colour: "#2459E0", on: "#FFFFFF" },
  { id: "rocket", name: "Rocket", colour: "#00B3A4", on: "#1B1A33" },
  { id: "cat", name: "Cat", colour: "#FF4D6D", on: "#1B1A33" },
  { id: "bear", name: "Bear", colour: "#FFC21A", on: "#1B1A33" },
  { id: "whale", name: "Whale", colour: "#6A3DF0", on: "#FFFFFF" },
  { id: "robot", name: "Robot", colour: "#2DBE60", on: "#1B1A33" },
  { id: "dino", name: "Dino", colour: "#E83FB8", on: "#1B1A33" },
  { id: "star", name: "Star", colour: "#FFB020", on: "#1B1A33" },
  { id: "flower", name: "Flower", colour: "#C084FC", on: "#1B1A33" },
  { id: "tree", name: "Tree", colour: "#15803D", on: "#FFFFFF" },
  { id: "sun", name: "Sun", colour: "#FFD43B", on: "#1B1A33" },
  { id: "plus", name: "Plus", colour: "#1FA9F0", on: "#1B1A33" },
  { id: "minus", name: "Minus", colour: "#FF5A36", on: "#1B1A33" },
  { id: "divide", name: "Divide", colour: "#84CC16", on: "#1B1A33" },
  { id: "percent", name: "Per cent", colour: "#4B3BFF", on: "#FFFFFF" },
];

// Colours for players without a picture, chosen from their name so each one stays the same.
export const LETTER_COLOURS = [
  { colour: "#2459E0", on: "#FFFFFF" }, { colour: "#FF7A1A", on: "#1B1A33" }, { colour: "#00B3A4", on: "#1B1A33" },
  { colour: "#6A3DF0", on: "#FFFFFF" }, { colour: "#FF4D6D", on: "#1B1A33" }, { colour: "#2DBE60", on: "#1B1A33" },
];

export const MAX_PLAYERS = 40;   // enough for a class sharing a set of tablets
export const MAX_NAME = 20;

/** The picture for a player, or for a player without one, their first letter on a colour chosen from their name. */
export function avatar(player) {
  const found = AVATARS.find((a) => a.id === player.avatar);
  if (found) return found;
  const name = player.name ?? "";
  const pick = LETTER_COLOURS[[...name].reduce((h, c) => (h * 31 + c.codePointAt(0)) >>> 0, 7) % LETTER_COLOURS.length];
  return { id: null, name: "", letter: ([...name.trim()][0] ?? "?").toUpperCase(), ...pick };
}

/** Tidy a typed name: trim, squash spaces, cap the length. Returns "" if nothing usable is left. */
export function cleanName(raw) {
  return String(raw ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_NAME).trim();
}

/** Check a new or edited player. Returns a friendly message, or "" if it's fine. */
export function problemWith({ name, year, avatarId }, players, editingId = null) {
  const clean = cleanName(name);
  if (!clean) return "Type a name first.";
  if (players.some((p) => p.id !== editingId && p.name.toLowerCase() === clean.toLowerCase())) {
    return `There's already a player called ${clean}. Try adding an initial.`;
  }
  if (!YEARS.includes(year)) return "Pick a year group.";
  if (avatarId && !AVATARS.some((a) => a.id === avatarId)) return "Pick a picture, or leave it blank.";
  if (!editingId && players.length >= MAX_PLAYERS) return `Mathling can keep up to ${MAX_PLAYERS} players on one device.`;
  return "";
}

export function makePlayers(store, newId = () => Math.random().toString(36).slice(2, 10)) {
  const all = () => store.get("players", []);
  const save = (list) => store.set("players", list);

  return {
    all,
    get: (id) => all().find((p) => p.id === id) ?? null,
    current() {
      const id = store.get("current", null);
      return all().find((p) => p.id === id) ?? null;
    },
    choose(id) { store.set("current", id); },
    add({ name, year, avatarId }) {
      const list = all();
      const problem = problemWith({ name, year, avatarId }, list);
      if (problem) return { problem };
      const player = { id: newId(), name: cleanName(name), year, avatar: avatarId || null, created: new Date().toISOString().slice(0, 10) };
      save([...list, player]);
      return { player };
    },
    update(id, { name, year, avatarId }) {
      const list = all();
      const problem = problemWith({ name, year, avatarId }, list, id);
      if (problem) return { problem };
      const next = list.map((p) => (p.id === id ? { ...p, name: cleanName(name), year, avatar: avatarId || null } : p));
      save(next);
      return { player: next.find((p) => p.id === id) };
    },
    remove(id) {
      save(all().filter((p) => p.id !== id));
      store.remove(`progress:${id}`);
      if (store.get("current", null) === id) store.remove("current");
    },
  };
}
