/* Progress for each player: how each skill is going, the mistakes that keep coming up, and the daily streak.
   Kept in this browser only, under "mathling:progress:<player id>". */

export const SESSION = 8;              // questions in a practice session: about five minutes
const RECENT = 6;                      // how many recent first tries a skill remembers
const MASTERED = { tries: 5, right: 4, days: 2 }; // 4 of the last 5 first tries right, across at least 2 days
const MAX_EXTRA = 3;                   // similar questions added to a session after mistakes

const empty = () => ({ skills: {}, days: [], sessions: 0, facts: {} });

/** Times tables facts are stored once for both orders: 7 × 8 and 8 × 7 are the same fact, "7×8". */
export const factKey = (a, b) => `${Math.min(a, b)}×${Math.max(a, b)}`;

/** A fact is known when its last two answers were right, and shaky when one of its last three was wrong. */
export const factKnown = (f) => !!f && f.recent.length >= 1 && f.recent.slice(-2).every(Boolean);
export const factShaky = (f) => !!f && f.recent.slice(-3).some((r) => !r);

/** Where a skill stands: "new", "learning", "practise" (needs more practice) or "mastered".
    Mastered means it has stuck: 4 of the last 5 first tries right, practised on at least 2 different days,
    so one good session isn't mistaken for learning that lasts. */
export function status(entry) {
  if (!entry || !entry.recent?.length) return "new";
  const last = entry.recent.slice(-MASTERED.tries);
  const days = new Set(entry.days ?? []).size;
  if (last.length >= MASTERED.tries && last.filter(Boolean).length >= MASTERED.right && days >= MASTERED.days) return "mastered";
  const lastFour = entry.recent.slice(-4);
  if (lastFour.length >= 3 && lastFour.filter((r) => !r).length >= 2) return "practise";
  return "learning";
}

const dayBefore = (key) => { const d = new Date(key + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() - 1); return d.toISOString().slice(0, 10); };

/** Days in a row with a finished session, counting today or yesterday as still going. */
export function streak(days, today) {
  const set = new Set(days);
  let day = set.has(today) ? today : dayBefore(today);
  let n = 0;
  while (set.has(day)) { n++; day = dayBefore(day); }
  return n;
}

export function makeProgress(store, playerId) {
  const key = `progress:${playerId}`;
  const load = () => ({ ...empty(), ...store.get(key, {}) });
  const save = (p) => store.set(key, p);

  return {
    load,
    /** Record a question's outcome. firstTry: right first time. mistake: { key, label } of a known slip, if any.
        day: the date it was practised, "YYYY-MM-DD". */
    record(skillId, { firstTry, mistake = null, day = new Date().toISOString().slice(0, 10) }) {
      const p = load();
      const e = p.skills[skillId] ?? { tries: 0, recent: [], days: [], mistakes: {} };
      e.tries++;
      e.recent = [...e.recent, firstTry].slice(-RECENT);
      e.days = [...new Set([...(e.days ?? []), day])].sort().slice(-RECENT);
      if (mistake?.key) {
        const m = e.mistakes[mistake.key] ?? { count: 0, label: mistake.label };
        e.mistakes[mistake.key] = { count: m.count + 1, label: mistake.label ?? m.label };
      }
      p.skills[skillId] = e;
      save(p);
      return status(e);
    },
    /** Record one times tables answer: right or not, for the fact a × b. */
    recordFact(a, b, right) {
      const p = load();
      const k = factKey(a, b);
      const f = p.facts[k] ?? { recent: [] };
      f.recent = [...f.recent, right].slice(-RECENT);
      p.facts[k] = f;
      save(p);
    },
    /** Facts with a recent slip, most recent trouble first: [{ a, b, key }]. */
    shakyFacts() {
      const facts = load().facts;
      return Object.entries(facts).filter(([, f]) => factShaky(f))
        .sort((x, y) => x[1].recent.filter(Boolean).length - y[1].recent.filter(Boolean).length)
        .map(([key]) => { const [a, b] = key.split("×").map(Number); return { a, b, key }; });
    },
    /** How many of the facts 2 × t to 12 × t are known. */
    tableKnown(t) {
      const facts = load().facts;
      let n = 0;
      for (let a = 2; a <= 12; a++) if (factKnown(facts[factKey(a, t)])) n++;
      return n;
    },
    finishSession(today) {
      const p = load();
      p.sessions++;
      if (!p.days.includes(today)) p.days = [...p.days, today].sort().slice(-400);
      save(p);
      return streak(p.days, today);
    },
    status: (skillId) => status(load().skills[skillId]),
    streak: (today) => streak(load().days, today),
  };
}

/** The most common slip for a skill, for the grown-up corner. */
export function commonMistake(entry) {
  const list = Object.values(entry?.mistakes ?? {}).sort((a, b) => b.count - a.count);
  return list[0]?.count >= 2 ? list[0].label : null;
}

/** How full a strand's ring is: the share of its skills mastered, from 0 to 1. */
export function ringFill(skills, progress) {
  if (!skills.length) return 0;
  return skills.filter((s) => status(progress.skills[s.id]) === "mastered").length / skills.length;
}

/**
 * Plan a practice session: SESSION questions, mixing skills so the same one never comes twice in a row when there's
 * a choice. Skills that need practice come up most, then ones being learnt, then new ones, and mastered ones now and
 * then so they stay fresh. Ready-to-progress skills get extra weight.
 */
export function planSession({ skills, progress, rng = Math.random, length = SESSION }) {
  const weight = { practise: 5, learning: 3, new: 3, mastered: 1 };
  if (!skills.length) return [];
  const plan = [];
  let last = null;
  for (let i = 0; i < length; i++) {
    const pool = skills.length > 1 ? skills.filter((s) => s.id !== last) : skills;
    // Ready-to-progress skills (the DfE's core ideas for each year) count for a little more.
    const weights = pool.map((s) => weight[status(progress.skills[s.id])] * (s.rtp ? 1.5 : 1));
    let r = rng() * weights.reduce((a, b) => a + b, 0);
    let chosen = pool[pool.length - 1];
    for (let j = 0; j < pool.length; j++) { r -= weights[j]; if (r < 0) { chosen = pool[j]; break; } }
    plan.push({ skillId: chosen.id, seed: Math.floor(rng() * 2 ** 31) });
    last = chosen.id;
  }
  return plan;
}

/** After a mistake, put a similar question (same skill, new numbers) three questions later. */
export function addSimilar(plan, index, skillId, seed) {
  const extras = plan.filter((p) => p.similar).length;
  if (extras >= MAX_EXTRA) return plan;
  const at = Math.min(index + 3, plan.length);
  return [...plan.slice(0, at), { skillId, seed, similar: true }, ...plan.slice(at)];
}
