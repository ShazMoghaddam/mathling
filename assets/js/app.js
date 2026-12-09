/* Mathling: maths practice for Years 3 to 6 that explains every mistake.
   No dependencies and no build step. Everything a child does is kept in this browser only. */

import { makeStore } from "./store.js";
import { makePlayers, AVATARS, avatar, MAX_NAME } from "./players.js";
import { YEARS, strandsFor, CURRICULUM_SOURCES } from "./curriculum.js";

const REPO = "https://github.com/ShazMoghaddam/mathling";
const SITE_BY = "https://shazmoghaddam.github.io/";

const app = document.getElementById("app");
const announce = document.getElementById("announce");
const store = makeStore();
const players = makePlayers(store);

let sound = store.get("sound", true);
let theme = store.get("theme", "light");
let readAloud = store.get("read-aloud", true);

// Text goes into the page through esc(), so a player's name can never inject markup.
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const icon = (name, cls = "") => `<svg class="icon ${cls}" aria-hidden="true"><use href="#${name}"/></svg>`;
const say = (text) => { announce.textContent = ""; setTimeout(() => { announce.textContent = text; }, 30); };
const todayLong = () => new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

function face(p, size = "") {
  const a = avatar(p.avatar);
  return `<span class="face ${size}" style="--tint:${a.colour};--on:${a.on}">${icon("a-" + a.id)}</span>`;
}

function render(html, focus = true) {
  app.innerHTML = html;
  window.scrollTo(0, 0);
  if (focus) (app.querySelector("h1") ?? app).focus?.({ preventScroll: true });
  app.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => go(b.dataset.go, b.dataset.id)));
}

function go(where, id) {
  if (where === "who") return whoIsPlaying();
  if (where === "add") return playerForm();
  if (where === "home") return home();
  if (where === "gate") return gate();
  if (where === "grown-ups") return grownUps();
  if (where === "edit") return playerForm(players.get(id), "grown-ups");
}

function applyTheme() {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#14132A" : "#FFFAF3");
}

/* ---------- Footer ---------- */

function siteFoot() {
  return `
    <footer class="site-foot">
      <div class="foot-col">
        <span class="foot-brand">${icon("i-logo", "logo")}Mathling</span>
        <span>Made by <a href="${SITE_BY}" target="_blank" rel="noopener">Shaz Moghaddam</a> in London</span>
        <span>Free, no accounts, no adverts</span>
      </div>
      <div class="foot-col">
        <span class="foot-head">Built to follow the National Curriculum in England</span>
        ${CURRICULUM_SOURCES.map((s) => `<a href="${s.url}" target="_blank" rel="noopener">${esc(s.name)}</a>`).join("")}
      </div>
      <div class="foot-col">
        <span class="foot-head">About</span>
        <a href="${REPO}#how-the-maths-is-checked" target="_blank" rel="noopener">How the maths is checked</a>
        <a href="${REPO}#privacy" target="_blank" rel="noopener">Privacy: everything stays on this device</a>
        <a href="${REPO}" target="_blank" rel="noopener">Code on GitHub</a>
      </div>
    </footer>`;
}

/* ---------- Who's playing? ---------- */

function whoIsPlaying() {
  const list = players.all();
  const cards = list.map((p) => {
    const a = avatar(p.avatar);
    return `<button class="player" data-pick="${esc(p.id)}" style="--tint:${a.colour};--on:${a.on}">
        ${face(p, "big")}<span class="player-name">${esc(p.name)}</span><span class="player-meta">Year ${p.year}</span>
      </button>`;
  }).join("");
  const add = `<button class="player add${list.length ? "" : " only"}" data-go="add"><span class="face big plain">${icon("i-plus")}</span>
      <span class="player-name">Add a player</span><span class="player-meta">Name and picture</span></button>`;

  render(`
    <div class="page">
      <div class="wrap">
        <header class="brand">${icon("i-logo", "logo")}<span>Mathling</span></header>
        <section class="intro">
          <h1 tabindex="-1">${list.length ? "Who's playing?" : "Hello! Let's get you set up."}</h1>
          <p>${list.length ? "Tap your picture to carry on where you left off." : "Add a player for each child. Everyone gets their own progress."}</p>
        </section>
        <div class="players">${cards}${add}</div>
        <p class="note">${icon("i-lock")}No accounts, no adverts. Progress stays on this device.</p>
        <button class="link-btn quiet-link" data-go="gate">${icon("i-lock")}Grown-up corner</button>
      </div>
      ${siteFoot()}
    </div>`);
  app.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => { players.choose(b.dataset.pick); home(); }));
}

/* ---------- Add or edit a player ---------- */

function playerForm(existing = null, back = existing ? "grown-ups" : "who") {
  const state = { name: existing?.name ?? "", year: existing?.year ?? null, avatarId: existing?.avatar ?? null };
  const title = existing ? `Edit ${existing.name}` : "Add a player";

  render(`
    <div class="page">
      <div class="wrap">
        <div class="bar"><button class="icon-btn" data-go="${back}" aria-label="Back">${icon("i-back")}</button></div>
        <h1 tabindex="-1">${esc(title)}</h1>
        <form class="form" novalidate>
          <div class="field">
            <label for="name">First name or nickname</label>
            <input id="name" name="name" type="text" maxlength="${MAX_NAME}" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(state.name)}">
            <p class="hint">Just a first name is plenty. It stays on this device.</p>
          </div>
          <fieldset class="field">
            <legend>Year group</legend>
            <div class="chips">${YEARS.map((y) => `<button type="button" class="chip" data-year="${y}" aria-pressed="${state.year === y}">Year ${y}</button>`).join("")}</div>
          </fieldset>
          <fieldset class="field">
            <legend>Pick a picture</legend>
            <div class="avatars">${AVATARS.map((a) => `<button type="button" class="avatar-pick" data-avatar="${a.id}" aria-pressed="${state.avatarId === a.id}" aria-label="${a.name}" style="--tint:${a.colour};--on:${a.on}"><span class="face">${icon("a-" + a.id)}</span></button>`).join("")}</div>
          </fieldset>
          <p class="problem" role="alert" id="problem"></p>
          <button type="submit" class="piece primary">${existing ? "Save" : "Add player"}</button>
        </form>
      </div>
    </div>`);

  const form = app.querySelector("form");
  const problem = app.querySelector("#problem");
  const press = (sel, attr, value) => app.querySelectorAll(sel).forEach((b) => b.setAttribute("aria-pressed", String(b.dataset[attr] === String(value))));
  app.querySelectorAll("[data-year]").forEach((b) => b.addEventListener("click", () => { state.year = +b.dataset.year; press("[data-year]", "year", state.year); }));
  app.querySelectorAll("[data-avatar]").forEach((b) => b.addEventListener("click", () => { state.avatarId = b.dataset.avatar; press("[data-avatar]", "avatar", state.avatarId); }));
  if (!existing) app.querySelector("#name").focus();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    state.name = app.querySelector("#name").value;
    const result = existing ? players.update(existing.id, state) : players.add(state);
    if (result.problem) { problem.textContent = result.problem; return; }
    if (existing) return grownUps(`Saved ${result.player.name}.`);
    players.choose(result.player.id);
    home();
    say(`Welcome, ${result.player.name}.`);
  });
}

/* ---------- Home and skill map ---------- */

function home() {
  const p = players.current();
  if (!p) return whoIsPlaying();
  const strands = strandsFor(p.year);
  // Year 6 has nine strands, so on phones the last tile spans both columns and the grid never has a gap.
  // On wide screens 8 strands sit in rows of 4 and 9 in rows of 3, for the same reason.
  const odd = strands.length % 2 === 1;

  const tiles = strands.map((s, i) => `
    <li class="strand ${odd && i === strands.length - 1 ? "wide" : ""}" style="--tint:${s.colour};--on:${s.on}">
      <svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16"/><circle class="fill" cx="20" cy="20" r="16" stroke-dasharray="0 101" transform="rotate(-90 20 20)"/></svg>
      <span class="strand-icon">${icon("s-" + s.id)}</span>
      <span class="strand-name">${esc(s.label)}</span>
    </li>`).join("");

  render(`
    <div class="page">
      <div class="wrap">
        <div class="bar spread">
          <button class="who-chip" data-go="who" aria-label="Switch player. Playing as ${esc(p.name)}">${face(p, "small")}<span>${esc(p.name)}</span></button>
          <button class="icon-btn" data-go="gate" aria-label="Grown-up corner">${icon("i-lock")}</button>
        </div>

        <section class="practice-card" aria-labelledby="practice-title">
          <span class="date">${esc(todayLong())}</span>
          <h1 id="practice-title" tabindex="-1">Today's practice</h1>
          <p>Short daily practice arrives in the next update: about five minutes, with help on every question.</p>
          <span class="piece light" aria-disabled="true">Coming soon</span>
        </section>

        <div class="section-head">
          <h2>Year ${p.year} skill map</h2>
          <button class="link-btn" data-go="gate">Change year</button>
        </div>
        <ul class="strands count-${strands.length}" role="list">${tiles}</ul>
        <p class="note small">Each strand opens as its practice arrives, and its ring fills as the skills stick.${p.year < 6 ? " Ratio and algebra join in Year 6." : ""}</p>
      </div>
      ${siteFoot()}
    </div>`);
}

/* ---------- Grown-up corner ---------- */

// A quick times-tables sum keeps younger children out. It's a speed bump, not a lock: nothing here is secret.
function gate(error = "") {
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
  const back = players.current() ? "home" : "who";
  render(`
    <div class="page">
      <div class="wrap narrow">
        <div class="bar"><button class="icon-btn" data-go="${back}" aria-label="Back">${icon("i-back")}</button></div>
        <h1 tabindex="-1">Grown-ups only</h1>
        <p class="lead">To open the grown-up corner, answer this:</p>
        <form class="form" novalidate>
          <div class="field">
            <label for="sum" class="sum">What is ${a} × ${b}?</label>
            <input id="sum" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="3">
          </div>
          <p class="problem" role="alert">${esc(error)}</p>
          <button type="submit" class="piece primary">Open</button>
        </form>
      </div>
    </div>`);
  app.querySelector("#sum").focus();
  app.querySelector("form").addEventListener("submit", (e) => {
    e.preventDefault();
    const typed = app.querySelector("#sum").value.trim();
    if (typed === String(a * b)) grownUps();
    else gate("Not quite. Here's a different one.");
  });
}

function grownUps(message = "") {
  const list = players.all();
  const rows = list.map((p) => `
    <li class="row">
      ${face(p, "small")}
      <span class="row-text"><strong>${esc(p.name)}</strong><span>Year ${p.year}</span></span>
      <button class="icon-btn" data-go="edit" data-id="${esc(p.id)}" aria-label="Edit ${esc(p.name)}">${icon("i-pencil")}</button>
      <button class="icon-btn" data-remove="${esc(p.id)}" aria-label="Remove ${esc(p.name)}">${icon("i-bin")}</button>
    </li>`).join("");
  const toggle = (id, label, on, hint) => `
    <li class="row">
      <span class="row-text"><strong id="${id}-label">${label}</strong><span>${hint}</span></span>
      <button class="switch" role="switch" aria-checked="${on}" aria-labelledby="${id}-label" data-toggle="${id}"><span></span></button>
    </li>`;

  render(`
    <div class="page grown">
      <div class="wrap">
        <div class="bar"><button class="icon-btn" data-go="${players.current() ? "home" : "who"}" aria-label="Back to Mathling">${icon("i-back")}</button></div>
        <h1 tabindex="-1">Grown-up corner</h1>
        <p class="lead">For parents and teachers. ${message ? `<strong>${esc(message)}</strong>` : ""}</p>

        <section class="panel">
          <h2>Players</h2>
          ${list.length ? `<ul class="rows" role="list">${rows}</ul>` : `<p class="muted">No players yet.</p>`}
          <button class="piece quiet" data-go="add">${icon("i-plus")}Add a player</button>
        </section>

        <section class="panel">
          <h2>Progress</h2>
          <p class="muted">Once practice arrives, this shows which skills each child has mastered, which need a bit more
          practice, and the mistake that keeps coming up, so you know where to help.</p>
        </section>

        <section class="panel">
          <h2>Settings</h2>
          <ul class="rows" role="list">
            ${toggle("read-aloud", "Read-aloud button", readAloud, "Shows a button that reads each question out")}
            ${toggle("sound", "Sound and buzz", sound, "Little sounds, and a buzz on phones")}
            ${toggle("theme", "Dark look", theme === "dark", "Easier on the eyes in the evening")}
          </ul>
        </section>

        <p class="note small">${icon("i-lock")}Everything here is saved in this browser only. Nothing is sent anywhere.
          Removing a player deletes their progress from this device.</p>
      </div>
      ${siteFoot()}
    </div>`);

  app.querySelectorAll("[data-toggle]").forEach((b) => b.addEventListener("click", () => {
    const on = b.getAttribute("aria-checked") !== "true";
    b.setAttribute("aria-checked", String(on));
    if (b.dataset.toggle === "sound") { sound = on; store.set("sound", on); }
    if (b.dataset.toggle === "read-aloud") { readAloud = on; store.set("read-aloud", on); }
    if (b.dataset.toggle === "theme") { theme = on ? "dark" : "light"; store.set("theme", theme); applyTheme(); }
  }));
  app.querySelectorAll("[data-remove]").forEach((b) => b.addEventListener("click", () => confirmRemove(players.get(b.dataset.remove))));
  if (message) say(message);
}

function confirmRemove(p) {
  if (!p) return grownUps();
  render(`
    <div class="page">
      <div class="wrap narrow">
        <h1 tabindex="-1">Remove ${esc(p.name)}?</h1>
        <p class="lead">This deletes ${esc(p.name)}'s progress from this device. It can't be undone.</p>
        <div class="actions two">
          <button class="piece quiet" data-go="grown-ups">Keep</button>
          <button class="piece danger" data-confirm>Remove</button>
        </div>
      </div>
    </div>`);
  app.querySelector("[data-confirm]").addEventListener("click", () => { players.remove(p.id); grownUps(`Removed ${p.name}.`); });
}

/* ---------- Start ---------- */

function boot() {
  applyTheme();
  if (players.current()) home(); else whoIsPlaying();
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(() => { /* offline play just won't be available */ });
  }
}

boot();
