/* A practice session: the question screen, the number pad, help when an answer isn't right yet, and the summary.

   The flow for each question:
     right first time   -> a short line on why, with "How?" to open the full working
     wrong first time   -> "Not yet": what went wrong, a hint, and another go (or "Show me how")
     right on the retry -> well done, and the why line
     wrong again        -> the worked method step by step, then the answer; a similar question comes back later */

import { makeQuestion, check, fmt, answerText, fracWords, readFraction, fmtMoney, readTime, readCoord } from "./engine.js";
import { skill as findSkill } from "./skills/index.js";
import { STRANDS } from "./curriculum.js";
import { makeProgress, planSession, addSimilar } from "./progress.js";
import { picture } from "./visuals.js";
import { play, speak, canSpeak, stopSpeaking } from "./feedback.js";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/** Escaped text with every fraction (3⁄4, ?⁄8) drawn stacked, the way children write them, and read out in words. */
const rich = (s) => esc(s).replace(/\b([23])-D\b/g, '<span class="nowrap">$1-D</span>').replace(/(\d+|\?)⁄(\d+|\?)/g, (_, n, d) =>
  `<span class="frac" role="img" aria-label="${esc(fracWords(n, d === "?" ? "?" : Number(d)))}"><span>${n}</span><span>${d}</span></span>`);
const icon = (name, cls = "") => `<svg class="icon ${cls}" aria-hidden="true"><use href="#${name}"/></svg>`;
const pickOne = (list) => list[Math.floor(Math.random() * list.length)];
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

let keyHandler = null;
const setKeys = (fn) => { if (keyHandler) document.removeEventListener("keydown", keyHandler); keyHandler = fn; if (fn) document.addEventListener("keydown", fn); };

/** Stop whatever a session is doing (speech, key handlers, the help panel), for when the player leaves it. */
export function stopPractice() {
  stopSpeaking();
  setKeys(null);
  closeSheet(document);
}

/**
 * Start a session.
 * ctx: { app, store, player, skills, title, settings: { sound, readAloud }, say, onExit }
 */
export function startPractice(ctx) {
  const progress = makeProgress(ctx.store, ctx.player.id);
  const session = {
    plan: planSession({ skills: ctx.skills, progress: progress.load() }),
    index: 0,
    firstTime: 0,
    fixed: 0,
    shown: 0,
    mastered: [],
  };
  if (!session.plan.length) return ctx.onExit();
  ask(ctx, session, progress);
}

function ask(ctx, session, progress) {
  const item = session.plan[session.index];
  const sk = findSkill(item.skillId);
  const q = makeQuestion(sk, item.seed);
  const strand = STRANDS.find((s) => s.id === sk.strand);
  const turn = { q, sk, tries: 0, firstMistake: null, wrongChoices: new Set() };
  const done = session.index / session.plan.length;

  const answerArea = q.input === "number" || q.input === "time" ? numberPad(q) : q.input === "fraction" ? fractionPad(q) : q.input === "coord" || q.input === "pair" ? coordPad(q) : q.input === "order" ? orderPad(q) : choices(q);
  ctx.app.innerHTML = `
    <div class="page practice">
      <div class="wrap">
        <div class="bar">
          <button class="icon-btn" data-quit aria-label="Stop and go home">${icon("i-close")}</button>
          <div class="progress" role="progressbar" aria-label="Practice" aria-valuemin="0" aria-valuemax="${session.plan.length}" aria-valuenow="${session.index}" aria-valuetext="Question ${session.index + 1} of ${session.plan.length}"><span style="width:${Math.max(4, done * 100)}%"></span></div>
          ${ctx.settings.readAloud && canSpeak() ? `<button class="icon-btn soft" data-speak aria-label="Read the question aloud">${icon("i-sound")}</button>` : `<span class="icon-gap"></span>`}
        </div>
        <article class="question" style="--tint:${strand.colour};--on:${strand.on}">
          <div class="stripe"><span>Year ${sk.year} · ${esc(strand.label)}</span><span>${{ number: "Type the answer", time: "Type the time", coord: "Type x and y", pair: "Type two numbers", fraction: "Type the fraction", choice: "Pick one", order: "Put in order" }[q.input]}</span></div>
          <div class="ask">
            <h1 id="q-text" tabindex="-1">${rich(q.prompt)}</h1>
            ${picture(q.picture)}
          </div>
        </article>
        ${answerArea}
        <div id="reveal" aria-live="polite"></div>
      </div>
    </div>`;
  window.scrollTo(0, 0);

  const app = ctx.app;
  app.querySelector("[data-quit]").addEventListener("click", () => { stopPractice(); ctx.onExit(); });
  app.querySelector("[data-speak]")?.addEventListener("click", () => speak(q.speak ?? q.prompt));
  app.querySelector("#q-text").focus({ preventScroll: true });

  const submit = (given, button) => answer(ctx, session, progress, turn, given, button);

  if (q.input === "number" || q.input === "time") {
    const input = app.querySelector("#answer");
    const form = app.querySelector("form.pad");
    app.querySelectorAll("[data-key]").forEach((b) => b.addEventListener("click", () => {
      const k = b.dataset.key;
      if (k === "del") input.value = input.value.slice(0, -1);
      else if (k === "−") input.value = input.value.startsWith("−") ? input.value.slice(1) : "−" + input.value; // the minus key switches the sign
      else if (input.value.replace(/[^\d]/g, "").length < 9) input.value += k;
      input.dispatchEvent(new Event("input"));
    }));
    input.addEventListener("input", () => { input.value = input.value.replace(q.input === "time" ? /[^\d:.]/g : /[^\d.,\-−]/g, ""); app.querySelector("[data-check]").disabled = !input.value; });
    form.addEventListener("submit", (e) => { e.preventDefault(); if (input.value) submit(input.value); });
    // On a computer the keyboard types straight in. On touch screens the number pad is used instead of the phone's keyboard.
    if (!matchMedia("(pointer: coarse)").matches) input.focus({ preventScroll: true });
    setKeys(null);
  } else if (q.input === "fraction") {
    wireFraction(app, submit);
    setKeys(null);
  } else if (q.input === "coord" || q.input === "pair") {
    wireCoord(app, submit);
    setKeys(null);
  } else if (q.input === "order") {
    wireOrder(app, q, submit);
    setKeys(null);
  } else {
    app.querySelectorAll("[data-option]").forEach((b) => b.addEventListener("click", () => submit(q.options[+b.dataset.option].value, b)));
    setKeys((e) => {
      const n = Number(e.key) - 1;
      const b = app.querySelectorAll("[data-option]")[n];
      if (b && !b.disabled && !e.metaKey && !e.ctrlKey) submit(q.options[+b.dataset.option].value, b);
    });
  }
}

/** How units are read out to screen readers. */
const UNIT_WORDS = { mm: "millimetres", cm: "centimetres", m: "metres", km: "kilometres", g: "grams", kg: "kilograms",
  ml: "millilitres", l: "litres", p: "pence", min: "minutes", "°": "degrees", "cm²": "square centimetres", "m²": "square metres" };

function numberPad(q) {
  const after = q.percent ? "%" : q.unit ?? "";
  const extra = q.input === "time" ? `<button type="button" class="key soft" data-key=":" aria-label="Colon">:</button>`
    : q.keys?.includes("−") ? `<button type="button" class="key soft" data-key="−" aria-label="Minus sign">−</button>`
    : q.keys?.includes(".") ? `<button type="button" class="key" data-key=".">.</button>` : `<span class="key-gap"></span>`;
  const digit = (d) => `<button type="button" class="key" data-key="${d}">${d}</button>`;
  return `
    <form class="pad" novalidate>
      <div class="answer-wrap ${q.money ? "money" : ""} ${after ? "has-after" : ""}">${q.money ? `<span class="unit" aria-hidden="true">£</span>` : ""}<input id="answer" class="answer-box" inputmode="none" autocomplete="off" aria-label="Your answer${q.money ? ", in pounds" : q.percent ? ", as a percentage" : q.unit ? `, in ${UNIT_WORDS[q.unit] ?? q.unit}` : q.input === "time" ? ", a time like 3:45" : ""}" placeholder="${q.input === "time" ? "?:??" : "?"}">${after ? `<span class="unit after" aria-hidden="true">${esc(after)}</span>` : ""}</div>
      <div class="keys">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(digit).join("")}
        ${extra}${digit(0)}
        <button type="button" class="key soft" data-key="del" aria-label="Delete">${icon("i-del")}</button>
      </div>
      <button type="submit" class="piece primary check" data-check disabled>Check</button>
    </form>`;
}

/** A fraction: a top box and a bottom box, with a whole-number box in front when the answer can be a mixed number.
    The number pad types into whichever box is picked, and the arrow key moves to the next box. */
function fractionPad(q) {
  const digit = (d) => `<button type="button" class="key" data-key="${d}">${d}</button>`;
  const box = (id, label, extra = "", hint = "?") => `<input id="${id}" class="answer-box frac-box ${extra}" inputmode="none" autocomplete="off" maxlength="4" aria-label="${label}" placeholder="${hint}">`;
  return `
    <form class="pad frac-pad" novalidate>
      <div class="frac-entry">
        ${q.mixed ? box("frac-w", "Whole number. Leave it empty if there isn't one", "frac-whole", "") : ""}
        <div class="frac-stack">${box("frac-n", "Top number, the numerator")}<span class="frac-line" aria-hidden="true"></span>${box("frac-d", "Bottom number, the denominator")}</div>
      </div>
      <div class="nearly-slot" aria-live="polite"></div>
      <p class="frac-tip muted small">${q.mixed ? "A whole number goes in the big box, if there is one." : "Tap a box, then type."}</p>
      <div class="keys">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(digit).join("")}
        <button type="button" class="key soft" data-key="next" aria-label="Next box">${icon("i-next")}</button>${digit(0)}
        <button type="button" class="key soft" data-key="del" aria-label="Delete">${icon("i-del")}</button>
      </div>
      <button type="submit" class="piece primary check" data-check disabled>Check</button>
    </form>`;
}

function wireFraction(app, submit) {
  const boxes = ["#frac-w", "#frac-n", "#frac-d"].map((id) => app.querySelector(id)).filter(Boolean);
  const [w, n, d] = [app.querySelector("#frac-w"), app.querySelector("#frac-n"), app.querySelector("#frac-d")];
  let active = n;
  const pickBox = (b) => { active = b; boxes.forEach((x) => x.classList.toggle("on", x === b)); };
  const value = () => ({ w: w?.value ?? "", n: n.value, d: d.value });
  const refresh = () => { app.querySelector("[data-check]").disabled = !readFraction(value()); };
  boxes.forEach((b) => {
    b.addEventListener("focus", () => pickBox(b));
    b.addEventListener("click", () => pickBox(b));
    b.addEventListener("input", () => { b.value = b.value.replace(/\D/g, "").slice(0, 4); refresh(); });
    b.addEventListener("input", () => app.querySelector(".reveal.nearly")?.remove());
    // "/" or the arrow keys move between boxes, as on paper: top, then bottom.
    b.addEventListener("keydown", (e) => {
      if (e.key === "/" || e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); const next = boxes[boxes.indexOf(b) + 1]; if (next) next.focus(); }
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") { const prev = boxes[boxes.indexOf(b) - 1]; if (prev && !b.selectionStart) { e.preventDefault(); prev.focus(); } }
    });
  });
  app.querySelectorAll("[data-key]").forEach((k) => k.addEventListener("click", () => {
    const key = k.dataset.key;
    if (key === "next") pickBox(boxes[(boxes.indexOf(active) + 1) % boxes.length]);
    else if (key === "del") active.value = active.value.slice(0, -1);
    else if (active.value.length < 4) active.value += key;
    app.querySelector(".reveal.nearly")?.remove();
    refresh();
  }));
  app.querySelector("form.pad").addEventListener("submit", (e) => { e.preventDefault(); const v = value(); if (readFraction(v)) submit(v); });
  pickBox(n);
  if (!matchMedia("(pointer: coarse)").matches) n.focus({ preventScroll: true });
}

/** Coordinates: ( x , y ) in two boxes, typed with the number pad. The arrow key moves from x to y.
    A pair of unknowns uses the same pad, set out as a = [ ] b = [ ]. */
function coordPad(q) {
  const digit = (d) => `<button type="button" class="key" data-key="${d}">${d}</button>`;
  const box = (id, label) => `<input id="${id}" class="answer-box coord-box" inputmode="none" autocomplete="off" maxlength="3" aria-label="${label}" placeholder="?">`;
  const [a, b] = q.names ?? ["a", "b"];
  const spoken = (n) => ({ "▲": "the triangle", "■": "the square" }[n] ?? n);
  const entry = q.input === "pair"
    ? `<div class="coord-entry pair-entry"><span class="pair-name" aria-hidden="true">${a} =</span>${box("coord-x", `The value of ${spoken(a)}`)}<span class="pair-name" aria-hidden="true">${b} =</span>${box("coord-y", `The value of ${spoken(b)}`)}</div>
      <p class="frac-tip muted small">Tap a box, then type.</p>`
    : `<div class="coord-entry"><span class="coord-mark" aria-hidden="true">(</span>${box("coord-x", "x, the number across")}<span class="coord-mark" aria-hidden="true">,</span>${box("coord-y", "y, the number up")}<span class="coord-mark" aria-hidden="true">)</span></div>
      <p class="frac-tip muted small">Across first, then up.</p>`;
  return `
    <form class="pad coord-pad" novalidate>
      ${entry}
      <div class="keys">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(digit).join("")}
        ${q.keys?.includes("−") ? `<button type="button" class="key soft" data-key="−" aria-label="Minus">−</button>` : `<button type="button" class="key soft" data-key="next" aria-label="Next box">${icon("i-next")}</button>`}${digit(0)}
        <button type="button" class="key soft" data-key="del" aria-label="Delete">${icon("i-del")}</button>
      </div>
      <button type="submit" class="piece primary check" data-check disabled>Check</button>
    </form>`;
}

function wireCoord(app, submit) {
  const [x, y] = [app.querySelector("#coord-x"), app.querySelector("#coord-y")];
  const boxes = [x, y];
  let active = x;
  const pickBox = (b) => { active = b; boxes.forEach((o) => o.classList.toggle("on", o === b)); };
  const value = () => ({ x: x.value, y: y.value });
  const refresh = () => { app.querySelector("[data-check]").disabled = !readCoord(value()); };
  boxes.forEach((b) => {
    b.addEventListener("focus", () => pickBox(b));
    b.addEventListener("click", () => pickBox(b));
    b.addEventListener("input", () => { b.value = b.value.replace(/[^\d−-]/g, "").replace("-", "−").slice(0, 3); refresh(); });
    b.addEventListener("keydown", (e) => {
      if (b === x && (e.key === "," || e.key === "ArrowRight")) { e.preventDefault(); y.focus(); }
      if (b === y && e.key === "ArrowLeft" && !b.selectionStart) { e.preventDefault(); x.focus(); }
    });
  });
  app.querySelectorAll("[data-key]").forEach((k) => k.addEventListener("click", () => {
    const key = k.dataset.key;
    if (key === "next") pickBox(active === x ? y : x);
    else if (key === "del") active.value = active.value.slice(0, -1);
    else if (key === "−") active.value = active.value.startsWith("−") ? active.value.slice(1) : `−${active.value}`;
    else if (active.value.replace("−", "").length < 2) active.value += key;
    refresh();
  }));
  app.querySelector("form.pad").addEventListener("submit", (e) => { e.preventDefault(); const v = value(); if (readCoord(v)) submit(v); });
  pickBox(x);
  if (!matchMedia("(pointer: coarse)").matches) x.focus({ preventScroll: true });
}

/** Ordering: tap the numbers in order. Tap a placed number to send it back. */
function orderPad(q) {
  // Long numbers stack top to bottom so they never get squeezed; short ones sit in a row.
  const long = q.options.some((o) => o.label.length > 6);
  const [first, last] = (q.ends ?? ["First", "Last"]).map(esc);
  return `
    <div class="order-pad ${long ? "long" : ""}">
      ${long ? `<span class="order-end">${first}</span>` : `<div class="order-ends" aria-hidden="true"><span>${first}</span><span>${last}</span></div>`}
      <ol class="slots" aria-label="Your order, ${first.toLowerCase()} first">${q.options.map(() => `<li class="slot"></li>`).join("")}</ol>
      ${long ? `<span class="order-end">${last}</span>` : ""}
      <div class="pool" role="group" aria-label="Numbers to put in order">
        ${q.options.map((o, i) => `<button type="button" class="tile" data-tile="${i}">${rich(o.label)}</button>`).join("")}
      </div>
      <button type="button" class="piece primary check" data-check disabled>Check</button>
    </div>`;
}

function wireOrder(app, q, submit) {
  const placed = [];
  const slots = [...app.querySelectorAll(".slot")];
  const draw = () => {
    slots.forEach((slot, i) => {
      const o = placed[i];
      slot.innerHTML = o === undefined ? "" : `<button type="button" class="tile placed" data-placed="${i}" aria-label="${esc(q.options[o].label)}, position ${i + 1}. Tap to take it back.">${esc(q.options[o].label)}</button>`;
    });
    app.querySelectorAll("[data-tile]").forEach((b) => { b.hidden = placed.includes(+b.dataset.tile); });
    app.querySelector("[data-check]").disabled = placed.length < q.options.length;
    app.querySelectorAll("[data-placed]").forEach((b) => b.addEventListener("click", () => { placed.splice(+b.dataset.placed, 1); draw(); }));
  };
  app.querySelectorAll("[data-tile]").forEach((b) => b.addEventListener("click", () => { placed.push(+b.dataset.tile); draw(); }));
  app.querySelector("[data-check]").addEventListener("click", () => submit(placed.map((i) => q.options[i].value)));
}

function choices(q) {
  // Long options (like 6,000,000 or a number in words) get a full row each, so they're never squeezed.
  const pics = q.options.some((o) => o.pic);
  const long = !pics && q.options.some((o) => o.label.length > 6);
  // Picture options show the picture; the label is still there for screen readers and for the feedback.
  return `<div class="options ${(q.options.length === 4 && !long) || pics ? "four" : ""} ${pics ? "pics" : ""}" role="group" aria-labelledby="q-text">
      ${q.options.map((o, i) => `<button class="option" data-option="${i}" aria-keyshortcuts="${i + 1}"><span class="letter" aria-hidden="true">${"ABCD"[i]}</span>${o.pic ? `${picture(o.pic)}<span class="sr-only">${rich(o.label)}</span>` : `<span>${rich(o.label)}</span>`}</button>`).join("")}
    </div>`;
}

function answer(ctx, session, progress, turn, given, button) {
  const { q } = turn;
  const result = check(q, given);
  if (result.empty) return;
  // The right amount, written another way than the question asked: not wrong, so it doesn't count as a try.
  if (result.nearly) {
    // Shown right under the answer boxes, so it's seen without scrolling.
    (ctx.app.querySelector(".nearly-slot") ?? ctx.app.querySelector("#reveal")).innerHTML = `
      <section class="reveal nearly" aria-labelledby="nearly-title">
        <h2 id="nearly-title">Nearly there</h2>
        <p>${rich(result.says)}</p>
      </section>`;
    ctx.say(`Nearly there. ${result.says}`);
    return;
  }
  turn.tries++;
  const app = ctx.app;
  const reveal = app.querySelector("#reveal");
  const shown = q.input === "time" ? (readTime(given) ? answerText(q, readTime(given)) : String(given))
    : q.input === "number" ? answerText(q, Number(String(given).replace(/[\s,£]/g, "").replace("−", "-")))
    : q.input === "fraction" ? answerText(q, readFraction(given)) : q.input === "coord" || q.input === "pair" ? answerText(q, readCoord(given)) : answerText(q, given);

  if (result.right) {
    play("right", ctx.settings.sound);
    lock(app, q, given, true);
    if (turn.tries === 1) session.firstTime++; else session.fixed++;
    finishTurn(session, progress, turn, turn.tries === 1);
    reveal.innerHTML = `
      <section class="reveal good" aria-labelledby="verdict">
        <h2 id="verdict">${icon("i-check")}${turn.tries === 1 ? pickOne(["Right!", "Spot on.", "That's it.", "Nicely done."]) : "Got it on your second go."}</h2>
        <p>${rich(q.why)}</p>
        <details><summary>How?</summary><ol class="steps">${q.steps.map((s) => `<li><span>${rich(s)}</span></li>`).join("")}</ol></details>
        <button class="piece primary" data-next>${session.index + 1 >= session.plan.length ? "Finish" : "Next question"}</button>
      </section>`;
    ctx.say(`Right. ${q.why}`);
    return nextButton(ctx, session, progress);
  }

  play("notyet", ctx.settings.sound);
  if (turn.tries === 1) {
    turn.firstMistake = result.key ? { key: result.key, label: result.label } : null;
    if (q.input === "choice" && button) { button.disabled = true; button.classList.add("tried"); turn.wrongChoices.add(given); }
    sheet(ctx, `
      <div class="sheet-head">
        <span class="bulb">${icon("s-problem-solving")}</span>
        <div><h2 id="sheet-title">Not yet. Let's look again.</h2><p class="muted">You answered ${rich(shown)}</p></div>
      </div>
      <p>${rich(result.says ?? "Have another look at the question.")}</p>
      <p class="hint-line"><strong>Hint:</strong> ${rich(q.hint)}</p>
      <div class="actions two">
        <button class="piece primary" data-retry>Try again</button>
        <button class="piece quiet" data-show>Show me how</button>
      </div>`, {
      retry: () => {
        closeSheet(app);
        const input = app.querySelector("#answer");
        if (input) { input.value = ""; input.dispatchEvent(new Event("input")); if (!matchMedia("(pointer: coarse)").matches) input.focus(); }
        const cx = app.querySelector("#coord-x");
        if (cx) {
          app.querySelectorAll(".coord-box").forEach((b) => { b.value = ""; });
          cx.dispatchEvent(new Event("input")); cx.click();
          if (!matchMedia("(pointer: coarse)").matches) cx.focus();
        }
        const top = app.querySelector("#frac-n");
        if (top) {
          app.querySelectorAll(".frac-box").forEach((b) => { b.value = ""; });
          top.dispatchEvent(new Event("input")); top.click();
          if (!matchMedia("(pointer: coarse)").matches) top.focus();
        }
      },
      show: () => worked(ctx, session, progress, turn),
    });
    ctx.say(`Not yet. ${result.says ?? ""} Hint: ${q.hint}`);
    return;
  }
  if (!turn.firstMistake && result.key) turn.firstMistake = { key: result.key, label: result.label };
  worked(ctx, session, progress, turn, result.says);
}

/** The worked method, shown after a second try or when the child asks. A similar question is added for later. */
function worked(ctx, session, progress, turn, says = null) {
  const { q, sk } = turn;
  const app = ctx.app;
  lock(app, q, null, false);
  session.shown++;
  finishTurn(session, progress, turn, false);
  session.plan = addSimilar(session.plan, session.index, sk.id, Math.floor(Math.random() * 2 ** 31));
  const answerLabel = answerText(q, q.answer);
  sheet(ctx, `
    <div class="sheet-head">
      <span class="bulb">${icon("s-problem-solving")}</span>
      <div><h2 id="sheet-title">Here's how to work it out</h2>${says ? `<p class="muted">${rich(says)}</p>` : ""}</div>
    </div>
    <ol class="steps numbered">${q.steps.map((s) => `<li><span>${rich(s)}</span></li>`).join("")}</ol>
    <p class="answer-line">${q.fits ? "One answer is" : "The answer is"} <strong>${rich(answerLabel)}</strong>.</p>
    <p class="muted small">A question like this will come back later, so you can try the method yourself.</p>
    <button class="piece primary" data-next>${session.index + 1 >= session.plan.length ? "Finish" : "Next question"}</button>`, {});
  ctx.say(`Here's how to work it out. ${q.steps.join(" ")} ${q.fits ? "One answer is" : "The answer is"} ${answerLabel}.`);
  nextButton(ctx, session, progress);
}

function finishTurn(session, progress, turn, firstTry) {
  const before = progress.status(turn.sk.id);
  const after = progress.record(turn.sk.id, { firstTry, mistake: turn.firstMistake, day: todayKey() });
  if (after === "mastered" && before !== "mastered") session.mastered.push(turn.sk.title);
}

function lock(app, q, given, right) {
  app.querySelectorAll("[data-key], [data-check], [data-option], [data-tile], [data-placed]").forEach((b) => { b.disabled = true; });
  if (q.input === "order") app.querySelector(".order-pad")?.classList.add("answered", right ? "is-right" : "shown");
  if (q.input === "fraction" || q.input === "coord" || q.input === "pair") {
    app.querySelectorAll(".frac-box, .coord-box").forEach((b) => { b.readOnly = true; b.classList.remove("on"); if (right) b.classList.add("is-right"); });
    app.querySelector(".pad")?.classList.add("answered");
  }
  const input = app.querySelector("#answer");
  if (input) {
    input.readOnly = true;
    if (right) { input.classList.add("is-right"); input.value = q.input === "time" ? answerText(q, q.answer) : q.money ? fmtMoney(q.answer) : fmt(q.answer); }
    app.querySelector(".reveal.nearly")?.remove();
    // The pad has done its job: fold it away so the explanation sits right under the answer.
    app.querySelector(".pad")?.classList.add("answered");
  }
  if (q.input === "choice") {
    app.querySelectorAll("[data-option]").forEach((b) => {
      const o = q.options[+b.dataset.option];
      if (o.value === q.answer) b.classList.add("is-right");
      else if (!b.classList.contains("tried")) b.classList.add("faded");
    });
  }
}

function nextButton(ctx, session, progress) {
  const next = ctx.app.querySelector("[data-next]:last-of-type") ?? ctx.app.querySelector("[data-next]");
  const go = () => {
    stopSpeaking();
    closeSheet(ctx.app);
    session.index++;
    if (session.index >= session.plan.length) return summary(ctx, session, progress);
    ask(ctx, session, progress);
  };
  ctx.app.querySelectorAll("[data-next]").forEach((b) => b.addEventListener("click", go));
  next.focus({ preventScroll: true });
  setKeys((e) => { if (e.key === "Enter" && document.activeElement?.dataset?.next === undefined) { e.preventDefault(); go(); } });
  if (!ctx.app.querySelector(".sheet")) document.getElementById("reveal")?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
}

/** The help panel that slides up from the bottom. Focus moves into it and Escape closes it on the first try. */
function sheet(ctx, html, actions) {
  closeSheet(ctx.app);
  const el = document.createElement("div");
  el.className = "sheet-layer";
  el.innerHTML = `<section class="sheet" role="dialog" aria-modal="true" aria-labelledby="sheet-title"><span class="grip" aria-hidden="true"></span>${html}</section>`;
  ctx.app.appendChild(el);
  // Everything behind the panel is made inert, so Tab and screen readers stay inside it until it closes.
  for (const n of [...document.body.children, ...ctx.app.children]) if (n !== el && !n.contains(el) && n.id !== "announce") { n.inert = true; n.dataset.behindSheet = ""; }
  if (actions.retry) el.querySelector("[data-retry]").addEventListener("click", actions.retry);
  if (actions.show) el.querySelector("[data-show]").addEventListener("click", actions.show);
  (el.querySelector("[data-retry], [data-next]") ?? el.querySelector("button"))?.focus({ preventScroll: true });
  if (actions.retry) setKeys((e) => { if (e.key === "Escape") actions.retry(); });
}

function closeSheet(app) {
  app.querySelector(".sheet-layer")?.remove();
  document.querySelectorAll("[data-behind-sheet]").forEach((n) => { n.inert = false; delete n.dataset.behindSheet; });
}

function summary(ctx, session, progress) {
  setKeys(null);
  play("done", ctx.settings.sound);
  const days = progress.finishSession(todayKey());
  const total = session.plan.length;
  const lines = [
    `<li><strong>${session.firstTime}</strong> right first time</li>`,
    session.fixed ? `<li><strong>${session.fixed}</strong> fixed on a second go</li>` : "",
    session.shown ? `<li><strong>${session.shown}</strong> worked through together</li>` : "",
  ].join("");
  const headline = session.firstTime === total ? "Every one right first time."
    : session.fixed + session.shown > 0 ? `You worked through ${session.fixed + session.shown} tricky ${session.fixed + session.shown === 1 ? "one" : "ones"}. That's how maths sticks.`
    : "Good practice.";
  ctx.app.innerHTML = `
    <div class="page">
      <div class="wrap narrow">
        <section class="done-card">
          <p class="muted">${esc(ctx.title)}</p>
          <h1 tabindex="-1">Practice done</h1>
          <p class="lead">${esc(headline)}</p>
          <ul class="tally" role="list">${lines}</ul>
          ${session.mastered.length ? `<div class="mastered">${icon("i-check")}<span>New skill mastered: ${session.mastered.map(esc).join(", ")}</span></div>` : ""}
          <p class="streak-line">${icon("i-flame")}${days} day${days === 1 ? "" : "s"} in a row</p>
        </section>
        <div class="actions two">
          <button class="piece quiet" data-home>Home</button>
          <button class="piece primary" data-again>Practise more</button>
        </div>
      </div>
    </div>`;
  window.scrollTo(0, 0);
  ctx.app.querySelector("h1").focus();
  ctx.say(`Practice done. ${session.firstTime} right first time. ${days} days in a row.`);
  ctx.app.querySelector("[data-home]").addEventListener("click", () => { stopPractice(); ctx.onExit(); });
  ctx.app.querySelector("[data-again]").addEventListener("click", () => startPractice(ctx));
}
