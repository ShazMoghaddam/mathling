/* Times tables: pick a table for a quick round, practise the facts that keep slipping, or (from Year 4) try check
   practice, set up like the Year 4 multiplication tables check: 25 questions, 6 seconds each.

   Quick rounds keep the rhythm: a right answer moves straight on. A wrong one shows the fact and a way to work it
   out, and the fact comes back later in the round. Check practice is optional, never part of Today's practice,
   and the timer can be switched off. */

import { strategy } from "./skills/multiply-divide.js";
import { makeProgress, factKey } from "./progress.js";
import { play, speak, canSpeak, stopSpeaking } from "./feedback.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const icon = (name, cls = "") => `<svg class="icon ${cls}" aria-hidden="true"><use href="#${name}"/></svg>`;
const shuffle = (list) => { const a = list.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export const ROUND = 12;      // questions in a quick round
export const CHECK = { questions: 25, seconds: 6 };
const YEAR3_TABLES = [2, 3, 4, 5, 8, 10];
const ALL_TABLES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

let timer = null;             // the check practice countdown, cleared whenever the screen changes
let pause = null;             // the short pause before the next question
export function stopTables() {
  cancelAnimationFrame(timer); clearTimeout(pause); timer = null; pause = null;
  stopSpeaking();
}

/* ---------- Building questions ---------- */

/** One fact as a question: a × t, t × a, or (now and then) the matching division. */
export function factQuestion(a, t, { divide = false } = {}) {
  const p = a * t;
  if (divide) return { a, t, text: `${p} ÷ ${t}`, speak: `${p} divided by ${t}`, answer: a, full: `${p} ÷ ${t} = ${a}` };
  const [x, y] = Math.random() < 0.5 ? [a, t] : [t, a];
  return { a, t, text: `${x} × ${y}`, speak: `${x} times ${y}`, answer: p, full: `${x} × ${y} = ${p}` };
}

/** A quick round: the facts 2 × t to 12 × t (plus one more for 12 questions), about a quarter as divisions. */
export function roundFor(table, year) {
  const tables = table === "mixed" ? (year === 3 ? YEAR3_TABLES : ALL_TABLES) : [table];
  const pairs = table === "mixed"
    ? Array.from({ length: ROUND }, () => [2 + Math.floor(Math.random() * 11), tables[Math.floor(Math.random() * tables.length)]])
    : shuffle([2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1 + Math.floor(Math.random() * 12)]).map((a) => [a, table]);
  return pairs.map(([a, t], i) => factQuestion(a, t, { divide: i % 4 === 3 }));
}

/**
 * Check practice, following the published rules for the Year 4 check: 25 multiplication questions from the 2 to 12
 * times tables, each fact once, with more from the 6, 7, 8, 9 and 12 times tables, which children find hardest.
 */
export function checkQuestions() {
  const weighted = [6, 7, 8, 9, 12, 6, 7, 8, 9, 12, 2, 3, 4, 5, 10, 11];
  const seen = new Set(), list = [];
  while (list.length < CHECK.questions) {
    const t = weighted[Math.floor(Math.random() * weighted.length)];
    const a = 2 + Math.floor(Math.random() * 11);
    const k = factKey(a, t);
    if (seen.has(k)) continue;
    seen.add(k);
    list.push(factQuestion(a, t));
  }
  return list;
}

/** Practise the facts that keep slipping, mixed with a few the child knows, so the round never feels like a test. */
export function shakyRound(shaky) {
  const qs = shaky.slice(0, ROUND).map(({ a, b }) => factQuestion(a, b));
  while (qs.length < Math.min(ROUND, Math.max(6, shaky.length))) qs.push(factQuestion(2 + Math.floor(Math.random() * 11), 2 + Math.floor(Math.random() * 11)));
  return shuffle(qs);
}

/* ---------- Screens ---------- */

/**
 * ctx: { app, store, player, settings, say, go(route), back(fallback), route }
 * route: "tables", "tables/play/<n|mixed|shaky>" or "tables/check"
 */
export function tablesScreen(ctx) {
  stopTables();
  const [, action, which] = ctx.route.split("/");
  if (action === "play") return playRound(ctx, which);
  if (action === "check") return checkIntro(ctx);
  return picker(ctx);
}

function picker(ctx) {
  const { app, player } = ctx;
  const progress = makeProgress(ctx.store, player.id);
  const shaky = progress.shakyFacts();
  const mine = player.year === 3 ? YEAR3_TABLES : ALL_TABLES;
  const tile = (t) => {
    const known = progress.tableKnown(t);
    return `<li><button class="tt ${mine.includes(t) ? "" : "extra"}" data-play="${t}" aria-label="The ${t} times table. ${known} of 11 facts known.">
        <span class="tt-num">× ${t}</span>
        <span class="tt-bar" aria-hidden="true"><span style="width:${Math.round((known / 11) * 100)}%"></span></span>
      </button></li>`;
  };
  app.innerHTML = `
    <div class="page tables">
      <div class="wrap">
        <div class="bar"><button class="icon-btn" data-back aria-label="Back">${icon("i-back")}</button></div>
        <h1 tabindex="-1">Times tables</h1>
        <p class="lead">Pick a table for a quick round of ${ROUND}. The bar fills as you learn each fact.</p>
        ${shaky.length ? `
          <section class="tt-shaky">
            <div><h2>Facts to practise</h2><p>${shaky.slice(0, 6).map((f) => `${f.a} × ${f.b}`).join(", ")}${shaky.length > 6 ? ` and ${shaky.length - 6} more` : ""}</p></div>
            <button class="piece primary" data-play="shaky">Practise these</button>
          </section>` : ""}
        <ul class="tt-grid" role="list">
          ${ALL_TABLES.map(tile).join("")}
          <li><button class="tt mixed" data-play="mixed" aria-label="Mixed tables"><span class="tt-num">Mixed</span><span class="tt-sub">All your tables</span></button></li>
        </ul>
        ${player.year === 3 ? `<p class="note small">In Year 3 you learn the 3, 4 and 8 times tables, building on the 2s, 5s and 10s. The others are there when you're ready.</p>` : ""}
        ${player.year >= 4 ? `
          <section class="tt-check">
            <div>
              <h2>Check practice</h2>
              <p>${CHECK.questions} questions, ${CHECK.seconds} seconds each, like the Year 4 multiplication tables check. Optional, and you can switch the timer off.</p>
            </div>
            <button class="piece quiet" data-check>Try it</button>
          </section>` : ""}
      </div>
    </div>`;
  window.scrollTo(0, 0);
  app.querySelector("h1").focus({ preventScroll: true });
  app.querySelector("[data-back]").addEventListener("click", () => ctx.back("home"));
  app.querySelectorAll("[data-play]").forEach((b) => b.addEventListener("click", () => ctx.go(`tables/play/${b.dataset.play}`)));
  app.querySelector("[data-check]")?.addEventListener("click", () => ctx.go("tables/check"));
}

/* ---------- A quick round ---------- */

function playRound(ctx, which) {
  const progress = makeProgress(ctx.store, ctx.player.id);
  const table = which === "mixed" || which === "shaky" ? which : Number(which);
  if (table !== "mixed" && table !== "shaky" && !ALL_TABLES.includes(table)) return ctx.back("tables");
  const title = table === "mixed" ? "Mixed tables" : table === "shaky" ? "Facts to practise" : `The ${table} times table`;
  const queue = table === "shaky" ? shakyRound(progress.shakyFacts()) : roundFor(table, ctx.player.year);
  const state = { queue, i: 0, firstTime: 0, retried: new Set(), total: queue.length };
  askFact(ctx, progress, state, title);
}

function askFact(ctx, progress, state, title) {
  const { app } = ctx;
  const q = state.queue[state.i];
  app.innerHTML = `
    <div class="page practice tables">
      <div class="wrap">
        <div class="bar">
          <button class="icon-btn" data-quit aria-label="Stop and go back to times tables">${icon("i-close")}</button>
          <div class="progress" role="progressbar" aria-label="${esc(title)}" aria-valuemin="0" aria-valuemax="${state.queue.length}" aria-valuenow="${state.i}"><span style="width:${Math.max(4, (state.i / state.queue.length) * 100)}%"></span></div>
          ${ctx.settings.readAloud && canSpeak() ? `<button class="icon-btn soft" data-speak aria-label="Read the question aloud">${icon("i-sound")}</button>` : `<span class="icon-gap"></span>`}
        </div>
        <article class="question tt-card" style="--tint:#6A3DF0;--on:#FFFFFF">
          <div class="stripe"><span>${esc(title)}</span><span>${state.i + 1} of ${state.queue.length}</span></div>
          <div class="ask"><h1 id="q-text" class="tt-q" tabindex="-1">${esc(q.text)} = ?</h1></div>
        </article>
        ${pad()}
        <div id="reveal" aria-live="polite"></div>
      </div>
    </div>`;
  wirePad(app, (given) => {
    const right = Number(given) === q.answer;
    progress.recordFact(q.a, q.t, right);
    if (right) {
      if (!state.retried.has(state.i)) state.firstTime++;
      play("right", ctx.settings.sound);
      app.querySelector(".answer-box").classList.add("is-right");
      app.querySelector("#reveal").innerHTML = `<p class="tt-right">${icon("i-check")}Right</p>`;
      ctx.say("Right");
      pause = setTimeout(() => next(ctx, progress, state, title), 650); // keep the rhythm going
      return;
    }
    play("notyet", ctx.settings.sound);
    // The fact comes back at the end of the round, once.
    if (!state.queue[state.i].again) state.queue.push({ ...factQuestion(q.a, q.t), again: true });
    app.querySelector(".pad").classList.add("answered");
    app.querySelector("#reveal").innerHTML = `
      <section class="reveal notyet">
        <h2>Not yet: ${esc(q.full)}</h2>
        <ol class="steps">${strategy(q.a, q.t).map((s) => `<li>${esc(s)}</li>`).join("")}</ol>
        <p class="muted small">${esc(q.text)} will come back at the end of this round.</p>
        <button class="piece primary" data-next>Next</button>
      </section>`;
    ctx.say(`Not yet. ${q.full}. ${strategy(q.a, q.t).join(" ")}`);
    const nextBtn = app.querySelector("[data-next]");
    nextBtn.addEventListener("click", () => next(ctx, progress, state, title));
    nextBtn.focus();
  });
  app.querySelector("[data-quit]").addEventListener("click", () => { stopTables(); ctx.back("tables"); });
  app.querySelector("[data-speak]")?.addEventListener("click", () => speak(`What is ${q.speak}?`));
  app.querySelector("#q-text").focus({ preventScroll: true });
  if (!matchMedia("(pointer: coarse)").matches) app.querySelector("#answer").focus({ preventScroll: true });
}

function next(ctx, progress, state, title) {
  stopTables();
  state.i++;
  if (state.i < state.queue.length) return askFact(ctx, progress, state, title);
  play("done", ctx.settings.sound);
  const again = state.queue.length - state.total;
  ctx.app.innerHTML = `
    <div class="page">
      <div class="wrap narrow">
        <section class="done-card">
          <p class="muted">${esc(title)}</p>
          <h1 tabindex="-1">Round done</h1>
          <p class="lead">${state.firstTime === state.total ? "Every one right first time." : `${state.firstTime} of ${state.total} right first time${again ? `, and you went back over ${again} fact${again === 1 ? "" : "s"}` : ""}.`}</p>
        </section>
        <div class="actions two">
          <button class="piece quiet" data-tables>All tables</button>
          <button class="piece primary" data-again>Go again</button>
        </div>
      </div>
    </div>`;
  ctx.app.querySelector("h1").focus();
  ctx.say(`Round done. ${state.firstTime} of ${state.total} right first time.`);
  ctx.app.querySelector("[data-tables]").addEventListener("click", () => ctx.back("tables"));
  ctx.app.querySelector("[data-again]").addEventListener("click", () => tablesScreen(ctx));
}

/* ---------- Check practice ---------- */

function checkIntro(ctx) {
  if (ctx.player.year < 4) return ctx.back("tables");
  const { app } = ctx;
  app.innerHTML = `
    <div class="page">
      <div class="wrap narrow">
        <div class="bar"><button class="icon-btn" data-back aria-label="Back">${icon("i-back")}</button></div>
        <h1 tabindex="-1">Check practice</h1>
        <p class="lead">${CHECK.questions} times tables questions, like the multiplication tables check in Year 4. You'll find out how you did at the end.</p>
        <ul class="tally" role="list">
          <li>Type each answer and press Check, or Enter.</li>
          <li>You get ${CHECK.seconds} seconds for each one. If time runs out, it just moves on.</li>
          <li>It's practice, so it doesn't matter how many you get. The facts you miss go into Facts to practise.</li>
        </ul>
        <div class="row-switch">
          <span><strong id="timer-label">Timer</strong><span class="muted small">Switch it off to take your time.</span></span>
          <button class="switch" role="switch" aria-checked="true" aria-labelledby="timer-label" data-timer><span></span></button>
        </div>
        <button class="piece primary" data-start>Start</button>
      </div>
    </div>`;
  app.querySelector("h1").focus();
  app.querySelector("[data-back]").addEventListener("click", () => ctx.back("tables"));
  const sw = app.querySelector("[data-timer]");
  sw.addEventListener("click", () => sw.setAttribute("aria-checked", String(sw.getAttribute("aria-checked") !== "true")));
  app.querySelector("[data-start]").addEventListener("click", () => {
    const state = { list: checkQuestions(), i: 0, results: [], timed: sw.getAttribute("aria-checked") === "true" };
    checkQuestion(ctx, state);
  });
}

function checkQuestion(ctx, state) {
  stopTables();
  const { app } = ctx;
  const progress = makeProgress(ctx.store, ctx.player.id);
  const q = state.list[state.i];
  app.innerHTML = `
    <div class="page practice tables">
      <div class="wrap">
        <div class="bar">
          <button class="icon-btn" data-quit aria-label="Stop check practice">${icon("i-close")}</button>
          <div class="progress" role="progressbar" aria-label="Check practice" aria-valuemin="0" aria-valuemax="${CHECK.questions}" aria-valuenow="${state.i}"><span style="width:${Math.max(4, (state.i / CHECK.questions) * 100)}%"></span></div>
          <span class="icon-gap"></span>
        </div>
        <article class="question tt-card" style="--tint:#6A3DF0;--on:#FFFFFF">
          <div class="stripe"><span>Check practice</span><span>${state.i + 1} of ${CHECK.questions}</span></div>
          <div class="ask">
            <h1 id="q-text" class="tt-q" tabindex="-1">${esc(q.text)} = ?</h1>
            ${state.timed ? `<div class="tt-timer" role="timer" aria-label="${CHECK.seconds} seconds for this question"><span></span></div>` : ""}
          </div>
        </article>
        ${pad()}
        <div id="reveal" aria-live="polite"></div>
      </div>
    </div>`;
  let done = false;
  const finish = (given, timedOut = false) => {
    if (done) return;
    done = true;
    stopTables();
    const right = !timedOut && Number(given) === q.answer;
    progress.recordFact(q.a, q.t, right);
    state.results.push({ q, right, timedOut });
    app.querySelector(".pad").classList.add("answered");
    // Like the real check, no right or wrong during the questions. A time-out shows the answer, calmly.
    app.querySelector("#reveal").innerHTML = timedOut ? `<p class="tt-timeout">Time's up: ${esc(q.full)}</p>` : "";
    pause = setTimeout(() => {
      state.i++;
      if (state.i < CHECK.questions) checkQuestion(ctx, state); else checkSummary(ctx, state);
    }, timedOut ? 1600 : 400);
  };
  wirePad(app, (given) => finish(given));
  app.querySelector("[data-quit]").addEventListener("click", () => { stopTables(); ctx.back("tables"); });
  app.querySelector("#q-text").focus({ preventScroll: true });
  if (!matchMedia("(pointer: coarse)").matches) app.querySelector("#answer").focus({ preventScroll: true });
  if (state.timed) {
    // Drawn by script rather than a CSS animation, so the bar still counts down with reduced motion switched on.
    const bar = app.querySelector(".tt-timer span");
    const start = performance.now();
    const tick = (now) => {
      const left = Math.max(0, 1 - (now - start) / (CHECK.seconds * 1000));
      bar.style.width = `${left * 100}%`;
      if (left <= 0) return finish(app.querySelector("#answer").value, true);
      timer = requestAnimationFrame(tick);
    };
    timer = requestAnimationFrame(tick);
  }
}

function checkSummary(ctx, state) {
  play("done", ctx.settings.sound);
  const right = state.results.filter((r) => r.right).length;
  const missed = state.results.filter((r) => !r.right);
  ctx.app.innerHTML = `
    <div class="page">
      <div class="wrap narrow">
        <section class="done-card">
          <p class="muted">Check practice</p>
          <h1 tabindex="-1">${right} out of ${CHECK.questions}</h1>
          <p class="lead">${right === CHECK.questions ? "Every one right. Those facts are really sticking." : `${missed.length === 1 ? "One fact" : `${missed.length} facts`} to work on. They're now in Facts to practise.`}</p>
          ${missed.length ? `<ul class="tt-missed" role="list">${missed.map((r) => `<li>${esc(r.q.full)}${r.timedOut ? ` <span class="muted small">(ran out of time)</span>` : ""}</li>`).join("")}</ul>` : ""}
        </section>
        <div class="actions two">
          <button class="piece quiet" data-tables>All tables</button>
          <button class="piece primary" data-again>${missed.length ? "Practise these" : "Try again"}</button>
        </div>
      </div>
    </div>`;
  ctx.app.querySelector("h1").focus();
  ctx.say(`${right} out of ${CHECK.questions}.`);
  ctx.app.querySelector("[data-tables]").addEventListener("click", () => ctx.back("tables"));
  ctx.app.querySelector("[data-again]").addEventListener("click", () => ctx.go(missed.length ? "tables/play/shaky" : "tables/check"));
}

/* ---------- The number pad ---------- */

function pad() {
  const digit = (d) => `<button type="button" class="key" data-key="${d}">${d}</button>`;
  return `
    <form class="pad" novalidate>
      <div class="answer-wrap"><input id="answer" class="answer-box" inputmode="none" autocomplete="off" aria-label="Your answer" placeholder="?"></div>
      <div class="keys">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(digit).join("")}
        <span class="key-gap"></span>${digit(0)}
        <button type="button" class="key soft" data-key="del" aria-label="Delete">${icon("i-del")}</button>
      </div>
      <button type="submit" class="piece primary check" data-check disabled>Check</button>
    </form>`;
}

function wirePad(app, onSubmit) {
  const input = app.querySelector("#answer");
  const check = app.querySelector("[data-check]");
  app.querySelectorAll("[data-key]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.key === "del") input.value = input.value.slice(0, -1);
    else if (input.value.length < 3) input.value += b.dataset.key;
    input.dispatchEvent(new Event("input"));
  }));
  input.addEventListener("input", () => { input.value = input.value.replace(/\D/g, "").slice(0, 3); check.disabled = !input.value; });
  app.querySelector("form.pad").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!input.value || input.readOnly) return;
    input.readOnly = true;
    app.querySelectorAll("[data-key], [data-check]").forEach((b) => { b.disabled = true; });
    onSubmit(input.value);
  });
}
