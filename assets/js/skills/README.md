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
| `input` | `"number"` for the number pad, `"time"` for a time typed with a colon key, `"coord"` for coordinates in two boxes (answer `coord(x, y)`), `"pair"` for two unknowns in two boxes (answer `coord(x, y)` for the first and second letter, with `names` like `["a", "b"]`, and `fits` when any pair that fits an equation is right), `"fraction"` for the fraction boxes, `"choice"` for tap-to-pick, or `"order"` to tap numbers into order |
| `answer` | The right number, the right option's `value`, the values in the right order (for `"order"`), or `frac(n, d, w)` from `engine.js` for a fraction: 1 3⁄4 is `frac(3, 4, 1)` |
| `mixed` | For `"fraction"`: show a whole-number box too, so mixed numbers like 1 3⁄4 can be typed |
| `form` | For `"fraction"`, only when the question asks for a way of writing the answer: `"simplest"`, `"mixed"` or `"improper"`. The right amount in another form is "nearly there" |
| `start` | With `form`: the fraction the question starts from, so typing it straight back gets its own hint |
| `money`, `percent`, `unit` | Show £ before the answer box, or % or a unit such as `"cm"` or `"kg"` after it |
| `clock` | For `"time"`: `"any"` when reading a clock face (3:45 and 15:45 are both right), `"12"` for a 12-hour answer, `"24"` for a 24-hour answer. The answer is `time(h, m)` from `engine.js`, with hours from 0 to 23 |
| `options` | For `"choice"`: 3 or 4 `{ value, label }`, and every wrong one must also be in `mistakes`. For `"order"`: the tiles |
| `ends` | For `"order"`: the labels at each end, like `["Smallest", "Largest"]` |
| `keys` | Optional extra number pad keys: `["−"]` for negative answers, `["."]` for decimals |
| `picture` | Optional. `{ kind, ... }` drawn by `visuals.js`: `number-line`, `place-value`, `columns`, `sequence`, `array`, `division` (bus stop), `bars` (fraction bars), `pie`, `set` (counters in groups), `hundred` (a hundred square), `clock`, `ruler`, `jug`, `polygon` (a shape with labelled sides), `grid-shape` (squares on a grid, with optional half squares), `l-shape`, `cubes` (a cuboid of 1 cm cubes), `cuboid` (labelled edges), `triangle` or `parallelogram` (base and perpendicular height), `timetable`, `shape` (a named 2-D shape from `shapes.js`, turned, with marks or a mirror line), `solid` (a 3-D shape), `angle`, `compass`, `lines`, `pattern` (squares and a mirror line), `coord-grid` (with `neg` for four quadrants, `shapes` and a `mirror` line), `protractor`, `angle-set` (angles on a line, around a point or crossing), `corners` (a polygon with angle labels), `net`, `circle`, `chart` (a Bezel Charts bar chart, line graph, pie chart or pictogram, with values hidden and a data table for screen readers), `table` (a data table), `bar-model` (bars of equal parts, with values, end numbers and a total bracket) or `similar` (two similar rectangles, drawn to scale) |
| `options[].pic` | For `"choice"`: show a picture on the option instead of its label. `pictureOptions()` in `geometry.js` letters and shuffles them for you |
| `why` | One line shown when the answer is right. Says why, not just "well done" |
| `hint` | A nudge after a first wrong answer. Never gives the answer away |
| `steps` | The worked method, one step per line, using methods taught in primary schools in England |
| `mistakes` | `[{ answer, key, says, label }]`: wrong answers that come from a known slip |

Fraction answers are marked by value, so a child who types 2⁄4 for 1⁄2, or 7⁄4 for 1 3⁄4, is right. Fraction slips
are matched by value too, so every slip must be worth something different from the answer and from the other slips.
Write fractions in text with the fraction slash, `3⁄4` (or the `f(3, 4)` helper): the app draws them stacked and reads
them aloud as "3 quarters".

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
