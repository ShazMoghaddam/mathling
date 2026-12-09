# Writing a skill

A skill is one small thing a child learns, like "read a number line in steps of 100". Each skill makes endless
questions from a seed, and every question carries its own explanation, hint, worked method and the mistakes children
commonly make.

## The shape of a skill

```js
export const Y4_NUMBER_LINE = {
  id: "y4-pv-number-line",          // y<year>-<strand short name>-<what it is>, unique
  year: 4,                          // 3 to 6
  strand: "place-value",            // an id from assets/js/curriculum.js, taught in that year
  title: "Read a number line in steps of 100",              // shown to grown-ups
  statement: "Identify, represent and estimate numbers...", // the programme of study statement, word for word
  rtp: "4NPV–4",                    // optional: the ready-to-progress code, only where it clearly applies
  make({ int, pick, shuffle, rng }) { return { /* a question */ }; },
};
```

`make()` gets helpers built on a seeded random number generator. Use only these for anything random, never
`Math.random()`, so the same seed always gives the same question.

## The shape of a question

| Field | What it is |
|---|---|
| `prompt` | What the child reads. Short and plain, ending in `?` or `.` |
| `speak` | Optional. How read-aloud should say it, if the prompt has a picture or symbols |
| `input` | `"number"` for the number pad, `"choice"` for tap-to-pick, or `"order"` to tap numbers into order |
| `answer` | The right number, the right option's `value`, or (for `"order"`) the values in the right order |
| `options` | For `"choice"`: 3 or 4 `{ value, label }`, and every wrong one must also be in `mistakes`. For `"order"`: the tiles |
| `ends` | For `"order"`: the labels at each end, like `["Smallest", "Largest"]` |
| `keys` | Optional extra number pad keys: `["−"]` for negative answers, `["."]` for decimals |
| `picture` | Optional. `{ kind: "number-line" \| "place-value" \| "columns" \| "sequence", ... }`, drawn by `visuals.js` |
| `why` | One line shown when the answer is right. Says why, not just "well done" |
| `hint` | A nudge after a first wrong answer. Never gives the answer away |
| `steps` | The worked method, one step per line, using methods taught in primary schools in England |
| `mistakes` | `[{ answer, key, says, label }]`: wrong answers that come from a known slip |

For each mistake, `says` is for the child ("You counted each step as 10"), `label` is for the grown-up corner
("Counts each step as 10 when it's worth 100") and `key` groups the same slip across questions.

## Adding one

1. Write it in its strand's file in this folder, or start a new file for a new strand.
2. List it in `index.js`.
3. Add a second, separate way of working out its answer to `SECOND_WAY` in `tests/skills.test.js`, read only from
   what's on screen (the prompt and the picture).
4. If you made a new file, add it to `SHELL` in `sw.js` so it works offline. A test will remind you.
5. Run `npm run skills-doc` to update `docs/skills.md`.
6. Run `npm test`. Every skill is checked over 3,000 questions: the answer matches the second way, every slip is
   recognised and none equals the answer, options don't repeat, the method reaches the answer, there's no broken text,
   and there's enough variety that children won't see repeats.
