![Mathling: maths practice for Key Stage 2, Years 3 to 6, that explains every mistake](docs/banner.png)

# Mathling

**Maths practice for Key Stage 2, Years 3 to 6, that explains every mistake.**

[![Checks](https://github.com/ShazMoghaddam/mathling/actions/workflows/checks.yml/badge.svg)](https://github.com/ShazMoghaddam/mathling/actions/workflows/checks.yml)
[![Licence: MIT](https://img.shields.io/badge/licence-MIT-4B3BFF.svg)](LICENSE)
![No dependencies](https://img.shields.io/badge/dependencies-none-2DBE60.svg)

**[Open Mathling](https://shazmoghaddam.github.io/mathling/)**

Mathling is a free web app for practising maths at Key Stage 2, Years 3 to 6, built to follow the National Curriculum in England. Short
daily sessions mix the skills a child is working on with ones that need another look. When an answer isn't right,
Mathling doesn't just show the right one. It explains the mistake the child actually made, gives a hint and another
go, then walks through the method.

It runs in any browser on a phone, tablet, laptop or desktop. No app to install, no account, no adverts, and nothing
leaves the device.

> **v1.0.0: the whole Key Stage 2 curriculum.** Place value, addition and subtraction, multiplication and division,
> fractions, decimals and percentages, measurement, shape and angles, statistics and problem solving for Years 3 to 6,
> and ratio and algebra for Year 6, with a Times tables screen: 210+ skills. See [every skill](docs/skills.md) and
> [how it's made accessible](docs/accessibility.md).

## See it in a minute

A one-minute film about Mathling and its sibling, [Hunchy](https://shazmoghaddam.github.io/hunchy/), made in code
with [Bezel Film](https://github.com/ShazMoghaddam/bezel-film), my open-source toolkit for short films. The numbers in
it: 210+ skills across 9 strands, and every skill tested over 3,000 generated questions
([how the maths is checked](#how-the-maths-is-checked)).

https://github.com/user-attachments/assets/656e5bb9-c4fa-431e-a8a0-3764fe7b06d9

## How it helps children learn

| When the answer is... | Mathling shows |
|---|---|
| **Right** | One short line on why it's right, so a lucky guess still teaches the method. A **How?** link opens the full working. |
| **Not yet** | What went wrong ("you counted each step as 10"), a hint and another go. Then the worked method, one step at a time, and a similar question a little later. |
| **Times tables drills** | A right answer moves straight on, to keep the rhythm. A wrong one still gets help. |
| **A fraction** | Typed into a top box and a bottom box, the way it's written in school, with a whole-number box for mixed numbers. Any equivalent fraction counts: 2⁄4 is right for 1⁄2. |

There are no red crosses, no lives to lose and no failure screens. Wrong answers are shown in amber as **Not yet**,
because a mistake is part of learning. Timers and leaderboards are never part of normal practice.

## Who it's for

- **Children** at Key Stage 2, Years 3 to 6, each with their own player: a first name, a year group and, if they
  like, one of 16 pictures, from a fox or a rocket to a smiling plus sign. Skip the picture and they get the first
  letter of their name. No surnames, photos or email addresses.
- **Parents and carers**, who can see in the grown-up corner which skills are going well and which need a bit more
  practice.
- **Teachers**: one device can hold up to 40 players, so a class can share a set of tablets.

## What it covers

The skill map follows the headings in the DfE's programmes of study. Each year group gets its own skills, so Year 6 is
never just Year 3 with bigger numbers.

| Strand | Year 3 | Year 4 | Year 5 | Year 6 | Programme of study heading |
|---|:-:|:-:|:-:|:-:|---|
| Place value | Yes | Yes | Yes | Yes | Number and place value |
| Add and subtract | Yes | Yes | Yes | Yes | Addition and subtraction |
| Multiply and divide | Yes | Yes | Yes | Yes | Multiplication and division |
| Fractions | Fractions | + decimals | + percentages | + percentages | Fractions (including decimals and percentages) |
| Measurement | Yes | Yes | Yes | Yes | Measurement |
| Shape and angles | Yes | Yes | Yes | Yes | Properties of shapes; position and direction (from Year 4) |
| Statistics | Yes | Yes | Yes | Yes | Statistics |
| Ratio and algebra | | | | Yes | Ratio and proportion; algebra |
| Problem solving | Yes | Yes | Yes | Yes | Multi-step problems, puzzles and "always, sometimes or never?" reasoning |

Skills that the DfE's guidance marks as **ready-to-progress criteria** (the core ideas a child needs before moving on
to the next year) come up a little more often in practice.

**[docs/skills.md](docs/skills.md) lists every skill** with the programme of study statement it quotes, word for word,
and its ready-to-progress code. It's generated from the code, so it always matches the app.

## Built to follow the National Curriculum in England

- [Mathematics programmes of study: key stages 1 and 2](https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study) (DfE, statutory)
- [Mathematics guidance: key stages 1 and 2](https://www.gov.uk/government/publications/teaching-mathematics-in-primary-schools), with the ready-to-progress criteria (DfE, non-statutory, 2020)
- [NCETM](https://www.ncetm.org.uk/), the National Centre for Excellence in the Teaching of Mathematics

Mathling is an independent project. It follows these documents but hasn't been reviewed or endorsed by the DfE or the
NCETM.

## How the maths is checked

A maths app is only useful if every answer is right, so the checking is built in rather than added on.

- **Every question is made by code**, not typed by hand, so an answer can't be mistyped.
- **The tests work every answer out again a second, separate way**, reading only what's on screen, across 3,000
  questions per skill, before anything can be merged.
- **Every slip is checked too**: a wrong answer the app explains can never accidentally be the right one.
- **Every wrong option comes from a real mistake**, such as forgetting to exchange or reading a scale in the wrong
  steps, and each one has its own explanation.
- **Methods match what primary schools in England teach**, such as column methods, number lines and bar models.

Every skill is tested over 3,000 generated questions on every pull request. Spotted something wrong? [Open a maths check](https://github.com/ShazMoghaddam/mathling/issues/new?template=maths-check.yml).

## Times tables

A card on the home screen opens the Times tables screen.

- **Quick rounds.** Pick a table from 2 to 12, or mixed, for 12 questions. A right answer moves straight on to keep
  the rhythm. A wrong one shows the fact and how to work it out, and the fact comes back at the end of the round.
  Year 3 mixed rounds use the 2, 3, 4, 5, 8 and 10 times tables, as in the programme of study.
- **Facts to practise.** Every answer is tracked, with 7 × 8 and 8 × 7 counted as one fact. A fact is known once
  it's right twice in a row, and shaky if one of its last three answers was wrong. Shaky facts get their own round,
  and show in the grown-up corner.
- **Check practice (Year 4 and up, optional).** Set up like the Year 4 multiplication tables check: 25 different
  multiplication facts from the 2 to 12 times tables, 6 seconds each, with more of the 6, 7, 8, 9 and 12 times
  tables. There's no right or wrong until the end, time running out just shows the answer calmly, and the timer can
  be switched off. It's never part of Today's practice, because speed is never the main point in Mathling.

## How progress works

- **Today's practice** is 8 questions, about five minutes. Skills that need more practice come up most, then ones
  being learnt and new ones, and mastered ones now and then so they stay fresh.
- **A skill is mastered** when 4 of its last 5 first tries are right, practised on at least two different days.
- **Worth more practice** means 2 of the last 4 first tries weren't right. Those skills come up more, and the grown-up
  corner shows them with the slip that keeps coming up.
- **The streak** counts days in a row with a finished session. Missing a day starts it again, but never touches
  progress.

## Decisions, and why

Some choices shape how Mathling feels to use. Here's each one and the reasoning behind it, so parents, teachers and
contributors know it's deliberate.

| Decision | Why |
|---|---|
| **No red crosses, lives or failure screens.** A wrong answer is "Not yet", in amber. | Children who are afraid of being wrong stop trying. A mistake is information: it shows what to practise next. |
| **Every answer comes with a reason**, right or wrong. | A right guess still needs the method, and a wrong answer needs more than "try again". |
| **Common slips get their own explanation.** | "You added the bottom numbers" teaches far more than "not quite". Each slip is also counted for the grown-up corner, so patterns show up. |
| **Fractions are marked by value.** 2⁄4 is right for 1⁄2, and 7⁄4 is right for 1 3⁄4. | Equivalent fractions are the same number. Marking 2⁄4 wrong would teach children that they aren't, which is the opposite of the curriculum. |
| **Except when the question asks for a form.** "Simplify 6⁄8" needs 3⁄4. | Then the form is the skill being tested. A correct amount in the wrong form is "Nearly there", not wrong, and doesn't use up a try: the child gets credit for the maths so far and a nudge to finish. Typing the question straight back gets its own hint. |
| **Fractions are typed into a top box and a bottom box**, not picked from a list. | It's how children write fractions in school, it stops lucky guesses, and it lets the app spot slips like adding the bottom numbers. |
| **Times are typed with a colon key**, like 3:45 or 15:45. | It's how times are written, it works for 12-hour and 24-hour clocks, and it lets the app spot slips like swapping the hands. Picking from four clock times would let a child guess right a quarter of the time. |
| **Reading a clock face, 3:45 and 15:45 are both right.** | A clock face doesn't show morning or afternoon. When a question asks for a 24-hour time, writing the morning time instead is a real slip, and is explained as one. |
| **Multiple choice only where the question is a real choice**, such as which unit to use or am or pm. | When a child has to work something out, a typed answer shows what they actually did. Comparisons offer "They're the same" too, so there's no 50:50 guess. |
| **Imperial conversions give the rule to use**, such as "Use 1 inch ≈ 2.5 cm". | The real equivalents are only approximate. Giving the rule makes every answer exact and keeps the focus on the method, which is what the curriculum asks for. |
| **Coordinates are typed into two boxes**, ( x , y ), rather than tapped on the grid. | It's how coordinates are written, it works with a keyboard and screen readers, and it's easy on small phones. It also lets the app spot the classic slip of swapping x and y. |
| **Some answers are pictures**, such as "Which clock shows quarter past 3?" or "Which completes the pattern?". | Some ideas can only be shown, not said. Each picture is described for screen readers, without giving the answer away. |
| **Shapes are often turned**, and right angles, lines of symmetry and names still have to be spotted. | Children often think a square turned on its corner is a different shape, or that a right angle must point up. The curriculum asks for shapes "in different orientations". |
| **Drawing is practised by choosing the right picture.** "Draw given angles" becomes "Which picture shows 135°?", and making nets becomes "Which net folds into a cube?". | The app can't check a drawing fairly yet. Choosing between pictures still tests the same understanding, and every wrong picture comes from a real mistake. |
| **Protractor angles are in steps of 5°, read exactly.** | On a phone screen, reading to the nearest degree is fiddly. Steps of 5° keep every answer clear-cut, and reading the wrong scale (130° instead of 50°) is still spotted and explained. |
| **Charts are drawn with [Bezel Charts](https://github.com/ShazMoghaddam/bezel-charts)**, with its hide-values option on. | Reading a chart is the skill, so no chart shows its numbers on the bars or in a tooltip. Bezel Charts is open source and made by the same person, and using it here found gaps that were then added to it for everyone. |
| **Every chart has a hidden data table for screen readers**, except when spotting a wrong bar is the question. | A blind child can't read a bar's height, but they can still answer from the same numbers. Where the question is "which bar is wrong?", a table would give the answer away, so the chart is described in words instead. |
| **Presenting data is practised by spotting the bar drawn wrong.** | As with angles and nets, the app can't check a drawn chart yet. Finding the one bar that doesn't match the table tests the same skill: reading the scale and matching each number to its bar. |
| **Graphs use friendly numbers.** Every point sits on a gridline, and pie charts split into halves, thirds, quarters, sixths and eighths. | The curriculum is about reading and using graphs, not guessing between gridlines. Clear-cut values keep every answer exact. |
| **Ratios are said with "for every", never written with a colon like 2:5.** | Colon notation is taught at Key Stage 3. The Year 6 curriculum talks about the relative sizes of two quantities, and "for every 2 red there are 5 blue" says exactly that. |
| **Ratio and sharing questions come with a bar model.** | Bar models are how most schools in England teach these problems. Seeing the equal parts makes the method (find 1 part, then scale) easy to follow, and the worked help uses the same picture. |
| **"Find a pair that fits" accepts any right pair.** For 2a + b = 10, a = 3 and b = 4 is right, and so is a = 1 and b = 8. | Finding pairs is the skill, and there's usually more than one. Marking just one pair right would tell a child their correct answer was wrong. When the worked help shows a pair, it says "one answer is". |
| **Sequence rules are picked, not typed.** | A rule in words, like "add 4 each time", can be written many ways and can't be checked fairly when typed. Every wrong rule on offer comes from a real slip, like using the first number as the step. |
| **Problem solving skills quote the curriculum's aim**, not a strand statement. | Problem solving isn't a heading in the programmes of study: it's one of the three aims of the whole curriculum, for every year. The strand statements already belong to their own skills, and the aim describes exactly what this strand practises: breaking problems into simpler steps and keeping going. |
| **"Always, sometimes or never true?" is multiple choice**, and every answer comes with an example or a counter-example. | It's a standard reasoning task in primary schools in England. The three choices are the real answers, and the explanation shows how to test a statement: one counter-example is enough to show it isn't always true. |
| **Multi-step problems have no picture.** | Reading the words and choosing the steps is the skill being practised. A picture would do part of that for the child. The worked help sets out every step. |
| **Remainders depend on the question.** 31 children in minibuses of 8 needs 4 minibuses, not 3 r 7. | That's what the curriculum asks for ("interpret remainders appropriately for the context"), and it's where children most often go wrong. |
| **Order of operations is said in plain words**: brackets first, then × and ÷, then + and −. | Mnemonics like BODMAS and BIDMAS can suggest division always comes before multiplication, or addition before subtraction. Plain words avoid that. |
| **Halfway rounds up** (2.5 rounds to 3). | It's the rule taught in primary schools in England. |
| **Money always shows pence**: £1.50, never £1.5. | That's how prices are written, and £1.5 looks like a mistake. |
| **Timers are never part of normal practice.** The times tables check practice is optional, and its timer can be turned off. | Time pressure makes many children anxious, and anxious children learn less. The check practice exists because Year 4 children sit a real timed check. |
| **Ready-to-progress skills come up a little more often.** | The DfE marks these as the ideas children most need before moving on. |
| **A skill is mastered only after practice on two different days.** | Getting something right four times in one sitting can be short-term memory. Coming back another day shows it's stuck. |
| **Statements are quoted word for word from the DfE**, without the bracketed examples. | So anyone can check a skill against the curriculum. Where GOV.UK's web page has a typo ("tenths or hundreds" in Year 4), Mathling uses the wording from the statutory PDF. |
| **Percentages of amounts (like 15% of 60) are in Ratio and algebra, not Fractions.** | That's where the Year 6 curriculum puts them. Year 5 still covers percentages as parts per hundred, and their fraction and decimal equivalents. |
| **No accounts, no adverts, nothing leaves the device.** | Children's data is safest when it's never collected. |

## Privacy

- No accounts, no sign-in, no adverts, no cookies, no analytics and no tracking of any kind.
- Players and progress are saved in the browser's own storage on that device, and nowhere else. Nothing is sent to a
  server, because there isn't one.
- The fonts and icons are served from this site, so no third party sees a visit.
- Removing a player in the grown-up corner deletes their progress from the device straight away.

## The grown-up corner

Open it from the lock button and answer a quick times-tables question, like 7 × 8. That's a speed bump to keep younger
children out, not a password: there's nothing secret behind it. Inside you can see each child's progress, add, edit and remove
players, change a year group, and switch the read-aloud button, sound and the dark look on or off.

## Accessibility

- Lexend, a typeface designed to make reading easier, so the words never get in the way of the maths
- Every colour pairing passes WCAG AA contrast, and the tests check it
- Aims to meet WCAG 2.2 AA, checked by axe-core on every kind of screen, light and dark, and by a keyboard-only
  practice run (`scripts/check-a11y.mjs`). The full picture is in [docs/accessibility.md](docs/accessibility.md)
- Large buttons (at least 44 px), full keyboard support (type answers, press 1 to 4 to pick, Enter for next, Escape
  to close help) and visible focus rings
- Every screen has its own page title and moves focus to its heading, and the help panel keeps focus inside it
- Every picture has a text description for screen readers, and feedback is announced as it appears
- A read-aloud button for each question, in a British English voice where the device has one
- Works on any screen size, checked from a 320 px phone up to a desktop by `scripts/check-layout.mjs`, and respects
  the device's reduced-motion setting
- The browser's Back and Forward buttons, and a phone's back gesture, move between screens
- Works offline once it has loaded, and can be added to a home screen like an app

## Run it yourself

Mathling is plain HTML, CSS and JavaScript with no build step and no dependencies. On a Mac:

```bash
git clone https://github.com/ShazMoghaddam/mathling.git
cd mathling
python3 -m http.server 8000
```

Then open http://localhost:8000. To run the tests (Node 22 or later):

```bash
npm test
```

After adding or changing a skill, regenerate the skills list:

```bash
npm run skills-doc
```

To check that nothing on any screen is cut off or runs off the edge, run the layout check. It plays through every
screen and every skill at 320, 390, 768 and 1,280 px wide in a real browser. It needs Playwright, which isn't part of
Mathling itself, and the local server running on port 8000:

```bash
npm install --no-save playwright && npx playwright install chromium
npm run check-layout          # about 10 minutes; add a width to check just one, e.g. node scripts/check-layout.mjs http://localhost:8000 20 320
```

The README banner and the social preview are HTML pages in `docs/brand`, drawn in Mathling's own font and colours.
After changing their words or the skill count, redraw both PNGs with the same Playwright set-up:

```bash
npm run brand                 # writes docs/banner.png (1600 × 600) and docs/social-preview.png (1280 × 640)
```

To check accessibility, run axe-core on every kind of screen and a keyboard-only practice run. It needs axe-core as
well as Playwright:

```bash
npm install --no-save playwright axe-core && npx playwright install chromium
npm run check-a11y            # about 2 minutes
```

## Project layout

```
index.html                 the page, with its icons and avatars
assets/styles.css          the Bright day design, light and dark
assets/js/app.js           the screens: players, home, skill map, grown-up corner
assets/js/practice.js      a practice session: questions, number pad, help, summary
assets/js/tables.js        the Times tables screen: quick rounds, facts to practise, check practice
assets/js/engine.js        makes questions from skills and checks answers
assets/js/skills/          every skill, grouped by strand (see its README to add one)
assets/js/progress.js      mastery, streaks, times tables facts and planning a session
assets/js/visuals.js       number lines, place value charts and column sums, drawn as SVG
assets/js/feedback.js      sound, buzz and read-aloud
assets/js/players.js       adding, editing and removing players
assets/js/curriculum.js    the strands for each year, mapped to the programmes of study
assets/js/store.js         saving to this browser only
sw.js                      keeps a copy of the app for offline play
manifest.webmanifest       lets phones add Mathling to the home screen
tests/                     every skill over 3,000 questions, the engine, progress, players, curriculum, contrast
docs/skills.md             every skill with its curriculum statement, generated by scripts/skills-doc.js
docs/brand/                the banner and social preview as HTML, drawn to docs/banner.png and docs/social-preview.png
docs/accessibility.md      how Mathling is made accessible, how it's checked, and its known limits
scripts/check-layout.mjs   plays every screen and skill at four widths and reports anything cut off
scripts/check-a11y.mjs     runs axe-core on every kind of screen and plays a session with the keyboard alone
scripts/brand.mjs          redraws the banner and social preview
```

## Roadmap

| Version | What arrives |
|---|---|
| v0.1.0 | The foundation: players, skill map, grown-up corner, offline play, design |
| v0.2.0 | The maths engine: generated questions, the number pad, help with every answer, progress, five pilot skills |
| v0.3.0 | Place value for Years 3 to 6: 25 skills, ordering questions, negative numbers, Roman numerals |
| v0.4.0 | Addition and subtraction for Years 3 to 6: 18 skills, column subtraction, word problems |
| v0.5.0 | Multiplication and division for Years 3 and 4, the Times tables screen and check practice |
| v0.6.0 | Multiplication and division for Years 5 and 6: factors, primes, long multiplication and division |
| v0.7.0 | Fractions and decimals for Years 3 and 4: 18 skills, the fraction boxes, fraction bars and a hundred square |
| v0.8.0 | Fractions, decimals and percentages for Years 5 and 6: 24 skills, "nearly there" for answers in another form |
| v0.9.0 | Measurement for Years 3 and 4: 16 skills, clocks, rulers, jugs, perimeter and area |
| v0.10.0 | Measurement for Years 5 and 6: 16 skills, timetables, imperial units, area and volume |
| v0.11.0 | Shape and angles for Years 3 and 4: 14 skills, picture answers and coordinates |
| v0.12.0 | Shape and angles for Years 5 and 6: 15 skills, protractors, nets, circles and four quadrants |
| v0.13.0 | Statistics for Years 3 to 6: 12 skills, pictograms, bar charts, tables, line graphs, pie charts and the mean, drawn with Bezel Charts |
| v0.14.0 | Ratio and algebra for Year 6: 12 skills, bar models, similar shapes, sequences, equations and pairs of unknowns |
| v0.15.0 | Problem solving for Years 3 to 6: 12 skills, multi-step problems, puzzles and "always, sometimes or never?" |
| v0.16.0 | Maths-sign pictures, a tighter skill map, the banner and social preview, and Hunchy in the footer |
| **v1.0.0** | The accessibility audit and fixes, an accessibility statement, and the launch (this release) |

## Also by Shaz

**Enjoying Mathling?** Try [Hunchy](https://shazmoghaddam.github.io/hunchy/), a free quiz for any get-together:
higher or lower, yes or no, or pick the answer, with 2,300+ questions across 18 subjects. The code is on
[GitHub](https://github.com/ShazMoghaddam/hunchy).

## Licence

The code is [MIT licensed](LICENSE). The Lexend font is under the [SIL Open Font License](assets/fonts/LICENSE.txt).

---

Created by **Shaz Moghaddam** · London
[Website](https://shazmoghaddam.github.io) · [LinkedIn](https://www.linkedin.com/in/shazmoghaddam)
