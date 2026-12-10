/* Mathling: maths practice for Key Stage 2, Years 3 to 6, that explains every mistake.
   No dependencies and no build step. Everything a child does is kept in this browser only. */

import { makeStore } from "./store.js";
import { makePlayers, AVATARS, avatar, MAX_NAME } from "./players.js";
import { YEARS, STRANDS, strandsFor, CURRICULUM_SOURCES } from "./curriculum.js";
import { SKILLS, skillsFor } from "./skills/index.js";
import { makeProgress, ringFill, status, commonMistake } from "./progress.js";
import { startPractice, stopPractice } from "./practice.js";
import { tablesScreen, stopTables } from "./tables.js";
import { sayFractions } from "./engine.js";

const REPO = "https://github.com/ShazMoghaddam/mathling";
const SITE_BY = "https://shazmoghaddam.github.io/";
const HUNCHY = "https://shazmoghaddam.github.io/hunchy/";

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
const say = (text) => { announce.textContent = ""; setTimeout(() => { announce.textContent = sayFractions(text); }, 30); };
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const todayLong = () => new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

function face(p, size = "") {
  const a = avatar(p);
  const inside = a.id ? icon("a-" + a.id) : `<span class="letter-face" aria-hidden="true">${esc(a.letter)}</span>`;
  return `<span class="face ${size} ${a.id ? "" : "initial"}" style="--tint:${a.colour};--on:${a.on}">${inside}</span>`;
}

function render(html, focus = true) {
  app.innerHTML = html;
  window.scrollTo(0, 0);
  if (focus) (app.querySelector("h1") ?? app).focus?.({ preventScroll: true });
  app.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", (e) => { e.preventDefault(); go(b.dataset.go, b.dataset.id); }));
}

/* ---------- Moving between screens ----------
   Every screen has its own address (#/home, #/players, #/grown-ups and so on), so the browser's Back and Forward
   buttons, and a phone's back gesture, move between screens instead of leaving Mathling. */

let depth = history.state?.depth ?? 0;  // how many Mathling screens are behind this one
let route = "";
let unlocked = false;                   // the grown-up corner stays open only while you're in it
let flash = "";                         // a message to show on the next grown-up corner screen
let pending = null;                     // the practice session waiting to start

const startScreen = () => (players.current() ? "home" : "players");
const currentRoute = () => decodeURIComponent(location.hash.replace(/^#\/?/, "")) || startScreen();

function navigate(to, { replace = false } = {}) {
  depth = replace ? depth : depth + 1;
  history[replace ? "replaceState" : "pushState"]({ depth }, "", `#/${to}`);
  show(to);
}

/** Go back one screen, or to `fallback` if Mathling was opened on this screen. */
function back(fallback) {
  if (depth > 0) history.back();
  else navigate(fallback, { replace: true });
}

window.addEventListener("popstate", (e) => { depth = e.state?.depth ?? 0; show(currentRoute()); });

// The skip link jumps to the screen's heading without touching the address, so it never changes screen.
document.querySelector("[data-skip]")?.addEventListener("click", (e) => {
  e.preventDefault();
  (app.querySelector("h1") ?? app).focus();
});

// Each screen gets its own page title from its heading, so screen readers and browser tabs say where you are.
const TITLE = document.title;
new MutationObserver(() => {
  const heading = app.querySelector("h1");
  // A question's heading is the question itself, so practice screens are simply called Practice.
  const h1 = heading?.id === "q-text" ? "Practice" : heading?.textContent.replace(/\s+/g, " ").trim();
  const next = h1 ? `${h1} · Mathling` : TITLE;
  if (document.title !== next) document.title = next;
}).observe(app, { childList: true, subtree: true, characterData: true });

function show(to) {
  if (route === "practice" && to !== "practice") { stopPractice(); pending = null; }
  if (route.startsWith("tables")) stopTables();
  if (!to.startsWith("grown-ups")) unlocked = false;
  route = to;
  const [screen, action, id] = to.split("/");
  if (screen === "players") return whoIsPlaying();
  if (screen === "add") return playerForm();
  if (screen === "home") return home();
  if (screen === "practice") return pending ? startPractice(pending) : navigate(startScreen(), { replace: true });
  if (screen === "tables") {
    if (!players.current()) return navigate("players", { replace: true });
    return tablesScreen({ app, store, player: players.current(), settings: { sound, readAloud }, say, route: to, go: (r) => navigate(r), back });
  }
  if (screen === "grown-ups") {
    if (!unlocked) return gate();
    if (action === "add") return playerForm();
    if (action === "edit") return playerForm(players.get(id));
    if (action === "remove") return confirmRemove(players.get(id));
    const message = flash; flash = "";
    return grownUps(message);
  }
  return navigate(startScreen(), { replace: true });
}

function go(where, id) {
  if (where.startsWith("back:")) return back(where.slice(5));
  if (where === "start") return navigate(startScreen());
  if (where === "who") return navigate("players");
  if (where === "add") return navigate(route.startsWith("grown-ups") ? "grown-ups/add" : "add");
  if (where === "home") return navigate("home");
  if (where === "tables") return navigate("tables");
  if (where === "gate" || where === "grown-ups") return navigate("grown-ups");
  if (where === "edit") return navigate(`grown-ups/edit/${id}`);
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
        <a class="foot-brand" href="#/${startScreen()}" data-go="start">${icon("i-logo", "logo")}Mathling</a>
        <span>Made by <a href="${SITE_BY}" target="_blank" rel="noopener">Shaz Moghaddam</a> in London</span>
        <span>Maths for Key Stage 2, Years 3 to 6</span>
        <span>Free, no accounts, no adverts</span>
        <span class="foot-also">Enjoying Mathling? Try <a href="${HUNCHY}" target="_blank" rel="noopener">Hunchy</a>, a free quiz for any get-together.</span>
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
    const a = avatar(p);
    return `<button class="player" data-pick="${esc(p.id)}" style="--tint:${a.colour};--on:${a.on}">
        ${face(p, "big")}<span class="player-name">${esc(p.name)}</span><span class="player-meta">Year ${p.year}</span>
      </button>`;
  }).join("");
  const add = `<button class="player add${list.length ? "" : " only"}" data-go="add"><span class="face big plain">${icon("i-plus")}</span>
      <span class="player-name">Add a player</span><span class="player-meta">Name and picture</span></button>`;

  render(`
    <div class="page">
      <div class="wrap">
        <header class="brand"><a href="#/${startScreen()}" data-go="start" class="brand-link" aria-label="Mathling home">${icon("i-logo", "logo")}<span>Mathling</span></a></header>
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
  app.querySelectorAll("[data-pick]").forEach((b) => b.addEventListener("click", () => { players.choose(b.dataset.pick); navigate("home"); }));
}

/* ---------- Add or edit a player ---------- */

function playerForm(existing = null) {
  const inCorner = route.startsWith("grown-ups");
  const state = { name: existing?.name ?? "", year: existing?.year ?? null, avatarId: existing?.avatar ?? null };
  const title = existing ? `Edit ${existing.name}` : "Add a player";

  render(`
    <div class="page">
      <div class="wrap">
        <div class="bar"><button class="icon-btn" data-go="back:${inCorner ? "grown-ups" : "players"}" aria-label="Back">${icon("i-back")}</button></div>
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
            <legend>Pick a picture <span class="optional">(optional)</span></legend>
            <p class="hint">Or skip it, and we'll use the first letter of the name. Tap a picture again to unpick it.</p>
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
  app.querySelectorAll("[data-avatar]").forEach((b) => b.addEventListener("click", () => {
    state.avatarId = state.avatarId === b.dataset.avatar ? null : b.dataset.avatar; // tap again to unpick
    press("[data-avatar]", "avatar", state.avatarId);
  }));
  if (!existing) app.querySelector("#name").focus();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    state.name = app.querySelector("#name").value;
    const result = existing ? players.update(existing.id, state) : players.add(state);
    if (result.problem) { problem.textContent = result.problem; return; }
    if (inCorner) { flash = existing ? `Saved ${result.player.name}.` : `Added ${result.player.name}.`; return back("grown-ups"); }
    players.choose(result.player.id);
    navigate("home", { replace: true }); // Back from home then goes to the players screen, not the form
    say(`Welcome, ${result.player.name}.`);
  });
}

/* ---------- Home and skill map ---------- */

/** The skills for Today's practice: this year's, plus earlier skills that need more practice.
    A year with no skills yet reviews earlier years, so every player always has something to do. */
function practicePool(p) {
  const own = skillsFor({ year: p.year });
  const progress = makeProgress(store, p.id).load();
  const earlier = SKILLS.filter((s) => s.year < p.year);
  if (!own.length) return earlier;
  return [...own, ...earlier.filter((s) => status(progress.skills[s.id]) === "practise")];
}

function practise(p, skills, title) {
  pending = {
    app, store, player: p, skills, title,
    settings: { sound, readAloud },
    say,
    onExit: () => back("home"),
  };
  navigate("practice");
}

function home() {
  const p = players.current();
  if (!p) return navigate("players", { replace: true });
  const strands = strandsFor(p.year);
  const progress = makeProgress(store, p.id);
  const saved = progress.load();
  const days = progress.streak(todayKey());
  const pool = practicePool(p);
  // Year 6 has nine strands, so on phones the last tile spans both columns and the grid never has a gap.
  // On wide screens 8 strands sit in rows of 4 and 9 in rows of 3, for the same reason.
  const odd = strands.length % 2 === 1;

  const tiles = strands.map((s, i) => {
    const skills = skillsFor({ year: p.year, strand: s.id });
    const fill = Math.round(ringFill(skills, saved) * 100);
    const ring = `<svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16"/>${fill ? `<circle class="fill" cx="20" cy="20" r="16" pathLength="100" stroke-dasharray="${fill} 100" transform="rotate(-90 20 20)"/>` : ""}</svg>`;
    const inner = `${ring}<span class="strand-icon">${icon("s-" + s.id)}</span><span class="strand-name">${esc(s.label)}</span>`;
    const wide = odd && i === strands.length - 1 ? ` class="wide"` : "";
    const style = `--tint:${s.colour};--on:${s.on}`;
    return skills.length
      ? `<li${wide}><button class="strand" style="${style}" data-strand="${s.id}" aria-label="${esc(s.label)}: ${fill}% mastered. Practise this strand.">${inner}</button></li>`
      : `<li${wide}><div class="strand locked" style="${style}">${inner}<span class="soon">Soon</span></div></li>`;
  }).join("");

  render(`
    <div class="page">
      <div class="wrap">
        <div class="bar spread">
          <button class="who-chip" data-go="who" aria-label="Switch player. Playing as ${esc(p.name)}">${face(p, "small")}<span>${esc(p.name)}</span></button>
          <div class="bar-right">
            ${days ? `<span class="streak-chip" aria-label="${days} day practice streak">${icon("i-flame")}${days}<span class="streak-word">&nbsp;day${days === 1 ? "" : "s"}</span></span>` : ""}
            <button class="icon-btn" data-go="gate" aria-label="Grown-up corner">${icon("i-lock")}</button>
          </div>
        </div>

        <section class="practice-card" aria-labelledby="practice-title">
          <span class="date">${esc(todayLong())}</span>
          <h1 id="practice-title" tabindex="-1">Today's practice</h1>
          <p>8 questions, about five minutes, with help on every one.</p>
          <button class="piece light" data-today>Start</button>
        </section>

        <button class="tables-card" data-go="tables">
          <span class="tables-icon" aria-hidden="true">×</span>
          <span class="tables-text"><strong>Times tables</strong><span>${p.year === 3 ? "The 3s, 4s and 8s, and more" : p.year === 4 ? "Quick rounds, and check practice for the Year 4 check" : "Quick rounds to keep them sharp"}</span></span>
          ${icon("i-next")}
        </button>

        <div class="section-head">
          <h2>Year ${p.year} skill map</h2>
          <button class="link-btn" data-go="gate">Change year</button>
        </div>
        <ul class="strands count-${strands.length}" role="list">${tiles}</ul>
        <p class="note small">Tap a strand to practise just that. Its ring fills as the skills stick.</p>
      </div>
      ${siteFoot()}
    </div>`);

  app.querySelector("[data-today]").addEventListener("click", () => practise(p, pool, "Today's practice"));
  app.querySelectorAll("[data-strand]").forEach((b) => b.addEventListener("click", () => {
    const s = strands.find((x) => x.id === b.dataset.strand);
    practise(p, skillsFor({ year: p.year, strand: s.id }), `Year ${p.year} · ${s.label}`);
  }));
}

/* ---------- Grown-up corner ---------- */

// A quick times-tables sum keeps younger children out. It's a speed bump, not a lock: nothing here is secret.
function gate(error = "") {
  const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
  render(`
    <div class="page">
      <div class="wrap narrow">
        <div class="bar"><button class="icon-btn" data-go="back:${startScreen()}" aria-label="Back">${icon("i-back")}</button></div>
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
    if (typed === String(a * b)) { unlocked = true; show(route); }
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
        <div class="bar"><button class="icon-btn" data-go="back:${startScreen()}" aria-label="Back to Mathling">${icon("i-back")}</button></div>
        <h1 tabindex="-1">Grown-up corner</h1>
        <p class="lead">For parents and teachers. ${message ? `<strong>${esc(message)}</strong>` : ""}</p>

        <section class="panel">
          <h2>Players</h2>
          ${list.length ? `<ul class="rows" role="list">${rows}</ul>` : `<p class="muted">No players yet.</p>`}
          <button class="piece quiet" data-go="add">${icon("i-plus")}Add a player</button>
        </section>

        <section class="panel">
          <h2>Progress</h2>
          ${list.length ? list.map(progressFor).join("") : `<p class="muted">Add a player to see their progress here.</p>`}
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
  app.querySelectorAll("[data-remove]").forEach((b) => b.addEventListener("click", () => navigate(`grown-ups/remove/${b.dataset.remove}`)));
  if (message) say(message);
}

/** One player's progress: skills that need more practice (with the slip that keeps coming up), and what's going well. */
function progressFor(p) {
  const saved = makeProgress(store, p.id).load();
  const days = makeProgress(store, p.id).streak(todayKey());
  const seen = SKILLS.filter((s) => saved.skills[s.id]?.tries);
  const shaky = makeProgress(store, p.id).shakyFacts();
  const strandOf = (s) => STRANDS.find((x) => x.id === s.strand)?.label ?? "";
  const line = (s) => {
    const slip = commonMistake(saved.skills[s.id]);
    return `<li><strong>${esc(s.title)}</strong><span>Year ${s.year} · ${esc(strandOf(s))}${slip ? `. Often: ${esc(slip.toLowerCase())}` : ""}</span></li>`;
  };
  const needs = seen.filter((s) => status(saved.skills[s.id]) === "practise");
  const good = seen.filter((s) => status(saved.skills[s.id]) === "mastered");
  const learning = seen.filter((s) => status(saved.skills[s.id]) === "learning");
  return `
    <div class="kid">
      <div class="kid-head">${face(p, "small")}<strong>${esc(p.name)}</strong><span class="muted">${saved.sessions} session${saved.sessions === 1 ? "" : "s"} · ${days} day streak</span></div>
      ${shaky.length ? `<h3 class="dot amber">Times tables facts to practise</h3><p class="facts-line">${shaky.slice(0, 10).map((f) => `${f.a} × ${f.b}`).join(", ")}${shaky.length > 10 ? ` and ${shaky.length - 10} more` : ""}</p>` : ""}
      ${seen.length || shaky.length ? `
        ${needs.length ? `<h3 class="dot amber">Worth a little more practice</h3><ul class="skill-list" role="list">${needs.map(line).join("")}</ul>` : ""}
        ${learning.length ? `<h3 class="dot blue">Learning</h3><ul class="skill-list" role="list">${learning.map(line).join("")}</ul>` : ""}
        ${good.length ? `<h3 class="dot green">Going well</h3><ul class="skill-list" role="list">${good.map(line).join("")}</ul>` : ""}`
      : `<p class="muted">No practice yet.</p>`}
    </div>`;
}

function confirmRemove(p) {
  if (!p) return back("grown-ups");
  render(`
    <div class="page">
      <div class="wrap narrow">
        <h1 tabindex="-1">Remove ${esc(p.name)}?</h1>
        <p class="lead">This deletes ${esc(p.name)}'s progress from this device. It can't be undone.</p>
        <div class="actions two">
          <button class="piece quiet" data-go="back:grown-ups">Keep</button>
          <button class="piece danger" data-confirm>Remove</button>
        </div>
      </div>
    </div>`);
  app.querySelector("[data-confirm]").addEventListener("click", () => { players.remove(p.id); flash = `Removed ${p.name}.`; back("grown-ups"); });
}

/* ---------- Start ---------- */

function boot() {
  applyTheme();
  // Open on the screen in the address, or the right starting screen. A half-finished practice opens on home.
  const start = currentRoute();
  history.replaceState({ depth }, "", `#/${start}`);
  show(start);
  if ("serviceWorker" in navigator && location.protocol === "https:") {
    navigator.serviceWorker.register("sw.js").catch(() => { /* offline play just won't be available */ });
  }
}

boot();
