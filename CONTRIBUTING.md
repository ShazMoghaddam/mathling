# Contributing to Mathling

Thanks for helping. Mathling is used by children, so accuracy, kindness and simplicity come before everything else.

## Ways to help

- **Spotted a wrong answer or a confusing explanation?** [Open a maths check](https://github.com/ShazMoghaddam/mathling/issues/new?template=maths-check.yml).
- **Have an idea** for a skill or a kind of question? [Share it](https://github.com/ShazMoghaddam/mathling/issues/new?template=idea.yml).
  Teachers' ideas are especially welcome.
- **Want to change the code?** Open a pull request. The checks below run on it automatically.

## House rules

- **The maths must be right.** Questions are made by code, and the tests work every answer out again a second way.
- **Methods match what primary schools in England teach**: column methods, number lines, bar models, and the language
  used in the DfE's mathematics guidance.
- **Mistakes are never punished.** No red crosses, no lives, no failure screens, and timers only in optional practice.
- **Plain, friendly English.** Short sentences. The words should never be harder than the maths.
- **No emojis and no em dashes.** Icons are line art in `index.html`.
- **No dependencies, no tracking, nothing leaves the device.**
- **Accessible:** contrast of at least 4.5:1, buttons at least 44 px, everything works with a keyboard.
- **Nothing cut off:** run the layout check after changing anything on screen.

## Running it

```bash
python3 -m http.server 8000   # then open http://localhost:8000
npm test                      # Node 22 or later
npm run check-layout          # needs Playwright; see the README
```

## Pull requests

- Branch from `main`, and keep each pull request to one change.
- Fill in the checklist in the pull request template.
- For a release, add an entry to `CHANGELOG.md` and bump the version in `sw.js` and `package.json` to match. The
  tests check that all three agree.

---

Created by **Shaz Moghaddam** · London
[Website](https://shazmoghaddam.github.io) · [LinkedIn](https://www.linkedin.com/in/shazmoghaddam)
