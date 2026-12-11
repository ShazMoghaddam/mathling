# Changelog

## Unreleased

- **A one-minute film in the README** about Mathling and Hunchy, made in code with
  [Bezel Film](https://github.com/ShazMoghaddam/bezel-film).

## v1.0.0 (2026-12-10)

**Mathling 1.0: the whole Key Stage 2 curriculum, Years 3 to 6, checked for accessibility.** 210+ skills across 9
strands, each quoting its statement from the DfE programmes of study, with an explanation for every answer.

This release is the accessibility audit and its fixes:

- **A new accessibility check**, `npm run check-a11y`: axe-core runs every WCAG 2.2 A and AA rule on every kind of
  screen, light and dark, including a question of every answer type with its help panel and worked method. It also
  plays a practice session with the keyboard alone and checks the help panel keeps focus inside it.
- **The help panel keeps focus inside it** while it's open: the page behind is made inert, so Tab and screen readers
  can't wander behind it.
- **Every screen has its own page title**, taken from its heading, so screen readers and browser tabs say where you
  are. Practice screens are called "Practice".
- **Clearer focus rings on answer boxes and form fields**: a solid ring round the box you're typing in, instead of a
  pale glow that was hard to see (it was 1.2:1; it's now well over 3:1).
- **Chart colours all stand out at least 3:1** from the card behind them. The amber bars were 2.5:1 and the green
  ones only just reached 3:1, so both are now a little deeper.
- **The skip link** now says "Skip to main content" and jumps to the heading without changing screen. Before, it
  could send you back to the start in the middle of a practice session.
- **Clearer names for pair boxes** for screen readers: "The value of a", or "The value of the triangle" in the shape
  puzzles, instead of just the letter or the symbol.
- **The Mixed times tables button** now has a spoken name that matches what it shows.
- **An accessibility statement**, [docs/accessibility.md](docs/accessibility.md): what's built in, how it's checked,
  the known limits, and how to report a problem.
- Text spacing checked on every kind of screen with WCAG's larger spacing: nothing is cut off.
- 271 tests, including new ones for chart contrast, zoom and reduced motion.

## v0.16.0 (2026-12-10)

**Polish before v1.0.0: new pictures, a tighter skill map, a banner and a social preview.**

- **Four maths-sign pictures** for players: plus, minus, divide and per cent, each with a small face, like the star.
  There are now 16 pictures, so the grid of 4 still fills evenly.
- **The skill map tiles are smaller and closer together**, so more of the map fits on a phone without scrolling. The
  colours are unchanged.
- **The skill map note no longer mentions strands marked Soon**, since every strand is now open.
- **A README banner and a social preview**, drawn as HTML in Mathling's own font and colours (`docs/brand`) and
  redrawn with `npm run brand`. They show what makes Mathling different: a question, and the explanation of the slip.
  The page now shares the social preview when it's linked.
- **"Key Stage 2, Years 3 to 6"** is now the wording everywhere Mathling describes who it's for: the README, the page
  description, the app's footer, the manifest and the package.
- **Hunchy in the footer and the README**: "Enjoying Mathling? Try Hunchy, a free quiz for any get-together."
- 268 tests, including one that every player picture has its icon in the page.

## v0.15.0 (2026-12-10)

**Problem solving for Years 3 to 6: 12 skills.** Every strand now has its skills, and Mathling has 211 skills. Problem
solving isn't a heading in the programmes of study, so each skill quotes the curriculum's problem-solving aim word for
word instead.

- **Multi-step problems** that mix strands: money and number in Year 3, measures and change in Year 4, fractions, time
  and money in Year 5, and percentages, ratio and rounding up in Year 6.
- **Puzzles:** missing digits in additions and subtractions (Year 3) and in multiplications (Year 5), and working
  backwards from "I think of a number" (Year 4) through several steps and money stories (Year 6).
- **"Always, sometimes or never true?"** for every year, from odd and even numbers to primes, angles, percentages and
  algebra. Every answer comes with an example or a counter-example.
- **Missing digit puzzles use shapes**, ▲ and ■, in the two answer boxes, and read-aloud says "triangle" and "square".
- **New slips spotted and explained**, including stopping after the first step, mixing pounds and pence, using 100 g
  in a kilogram or 100 minutes in an hour, rounding down when a context needs rounding up, forgetting a carried ten,
  doing "think of a number" steps forwards instead of undoing them, and deciding "always" from one example.
- The README's "Decisions, and why" explains quoting the aim, the always-sometimes-never choices, and why multi-step
  problems have no picture.
- 267 tests, with every new skill checked over 3,000 questions against a second, separate working-out. Every missing
  digit puzzle is checked to have exactly one answer.

## v0.14.0 (2026-12-10)

**Ratio and algebra for Year 6: 12 skills**, each quoting its statement from the DfE programmes of study word for word,
with the ready-to-progress codes 6AS/MD–3 and 6AS/MD–4 where they clearly apply. Every strand of the curriculum now
has its skills, and Mathling has 199 skills.

- **Ratio and proportion:** scaling recipes up and down through groups, "for every" problems, percentages of amounts
  and measures, comparing scores with percentages, similar shapes and scale factors, and unequal sharing.
- **Algebra:** using formulae, finding any term of a sequence, choosing the rule for a sequence in words or as an nth
  term, solving and writing equations for missing numbers, pairs of unknowns, and counting combinations.
- **A new answer type for two unknowns:** two boxes, a = and b =. When any pair that fits an equation is right, any
  pair that fits is marked right, and the worked help says "one answer is".
- **New pictures:** a bar model with equal parts and a total bracket, and two similar rectangles drawn to scale.
- **Equations stay on one line**, so 5x + 2y = 12 never breaks in the middle on a small phone.
- **New slips spotted and explained**, including adding the difference instead of scaling, finding one part but not
  multiplying, sharing equally when the shares aren't equal, giving the part that's left instead of the percentage,
  comparing raw scores out of different totals, counting one step too many along a sequence, undoing an equation in
  the wrong order, ignoring the number in front of a letter, and adding choices instead of multiplying them.
- The README's "Decisions, and why" explains "for every" instead of colon notation, the bar models, marking any pair
  that fits, and picking sequence rules.
- The layout check now fills in pairs of unknowns too.
- 255 tests, with every new skill checked over 3,000 questions against a second, separate working-out.

## v0.13.0 (2026-12-10)

**Statistics for Years 3 to 6: 12 skills**, each quoting its statement from the DfE programmes of study word for word.
Statistics is now complete for Years 3 to 6, and Mathling has 187 skills.

- **Year 3:** reading pictograms with whole and half symbols, reading scaled bar charts, presenting data by spotting
  the bar drawn wrong, and one-step and two-step questions using bar charts, pictograms and tables.
- **Year 4:** reading time graphs, choosing between a bar chart and a time graph for discrete or continuous data, and
  comparison, sum and difference problems.
- **Year 5:** line graphs, including two lines on one graph, and two-way and frequency tables with a missing number.
- **Year 6:** pie charts as numbers, fractions and percentages, conversion graphs, and the mean, including a missing
  number from a given mean.
- **Every chart is drawn with [Bezel Charts](https://github.com/ShazMoghaddam/bezel-charts) 1.16.1**, copied into
  `assets/js/vendor/` so the app still needs no build step and works offline. Its hide-values option keeps numbers off
  the bars and out of tooltips, since reading the chart is the skill. Bezel Charts gained axes, scale steps, hide-values,
  pie charts and pictograms for this release, and 1.16.1 fixed a stray square Chrome drew under some pie charts.
- **A hidden data table for screen readers** sits with every chart, except where it would give the answer away.
- **New slips spotted and explained**, including counting pictogram symbols without using the key, counting gridlines
  instead of reading the scale, reading the wrong axis on a conversion graph, thinking every pie slice is the same
  size, mixing up discrete and continuous data, and forgetting to divide when finding the mean.
- The README's "Decisions, and why" explains the charts, the screen-reader tables and spotting the wrong bar.
- The layout check now allows for pictures whose viewBox doesn't start at 0, 0.
- 242 tests, with every new skill checked over 3,000 questions against a second, separate working-out.

## v0.12.0 (2026-12-09)

**Shape and angles for Years 5 and 6: 15 skills**, each quoting its statement from the DfE programmes of study word
for word, with the ready-to-progress code 5G–1 where it clearly applies. Shape and angles is now complete for Years 3
to 6, and Mathling has 175 skills.

- **Year 5:** 3-D shapes from drawings and descriptions; acute, obtuse and reflex angles, and estimating angles;
  measuring with a protractor; angles on a straight line, around a point and in turns; missing sides and angles in
  rectangles; regular and irregular polygons; reflections and translations on a grid.
- **Year 6:** recognising angles of a given size, including reflex angles; nets of cubes and other 3-D shapes; missing
  angles in triangles, isosceles triangles, quadrilaterals and regular polygons; classifying shapes by their
  properties; radius, diameter and circumference; vertically opposite angles; coordinates in all four quadrants;
  reflecting in the axes and translating.
- **A protractor picture** with both scales, as on a real one. Angles are in steps of 5° and read exactly, and reading
  the wrong scale is spotted and explained.
- **The coordinate boxes get a minus key** for negative coordinates in Year 6.
- **New pictures:** a protractor, angles on a line, around a point and crossing, polygons labelled with their angles
  (triangles drawn true to their angles), cube nets and nets of other solids, circles with their parts, mirror lines
  and shapes on coordinate grids, and grids in all four quadrants.
- **Drawing is practised by choosing the right picture**, since the app can't check a drawing yet. The README's
  "Decisions, and why" explains this, and the 5° protractor steps.
- **New slips spotted and explained**, including reading the wrong protractor scale, using 360° for a straight line,
  using 180° for a quadrilateral, forgetting to halve for an isosceles triangle, mixing up vertically opposite angles
  and angles on a line, thinking equal sides alone make a shape regular, putting a reflected point on the mirror line,
  dropping the minus sign, and reflecting in the wrong axis.
- The tests check every cube net by rolling a cube over it, square by square.
- 230 tests, with every new skill checked over 3,000 questions against a second, separate working-out.

## v0.11.0 (2026-12-09)

**Shape and angles for Years 3 and 4: 14 skills**, each quoting its statement from the DfE programmes of study word
for word, with ready-to-progress codes (3G–1, 3G–2, 4G–1, 4G–2, 4G–3) where they clearly apply. The Shape and angles
strand opens for Years 3 and 4, and Mathling has 160 skills.

- **Year 3:** naming 2-D shapes; naming 3-D shapes and counting faces, edges and vertices (including ones at the back,
  shown dashed); right angles in shapes, even when turned; turns as right angles, with a compass; angles less than,
  equal to or greater than a right angle; horizontal, vertical, parallel and perpendicular lines.
- **Year 4:** equilateral, isosceles and scalene triangles; quadrilaterals and regular polygons; acute and obtuse
  angles, and ordering angles; lines of symmetry; completing a symmetrical pattern; coordinates; translations; plotting
  the missing corner of a rectangle or square.
- **Picture answers.** Some questions now have pictures as options: "Which clock shows quarter past 3?", "Which angle
  is the biggest?", "Which completes the pattern?". Year 3 time gets the clock-face questions promised earlier.
- **Coordinates are typed into two boxes**, ( x , y ), with "across first, then up" as a reminder. Swapping x and y
  is spotted and explained.
- **New pictures:** 2-D shapes that can be turned, with right-angle marks, equal-side ticks and mirror lines; 3-D
  shapes with hidden edges dashed; angles; a compass; pairs of lines; symmetry patterns; a coordinate grid.
- **Clocks are described for screen readers** by where the hands point, so the picture options are fair for everyone.
- **One shapes library** (`shapes.js`) is shared by the pictures and the skills, so the right angles, equal sides and
  lines of symmetry a skill reasons about are exactly what's drawn.
- **New slips spotted and explained**, including missing right angles when a shape is turned, thinking a rectangle's
  diagonals are lines of symmetry, sliding a pattern instead of reflecting it, mixing up clockwise and anticlockwise,
  judging an angle by the length of its arms, swapping x and y, and moving the wrong way in a translation.
- "3-D" and "2-D" no longer break across lines.
- 215 tests, with every new skill checked over 3,000 questions against a second, separate working-out.

## v0.10.0 (2026-12-09)

**Measurement for Years 5 and 6: 16 skills**, each quoting its statement from the DfE programmes of study word for
word. Measurement is now complete for Years 3 to 6, and Mathling has 146 skills.

- **Year 5:** converting metric units with decimals; inches, pounds and pints; perimeter of composite shapes with
  missing sides; area of rectangles in cm² and m², and comparing areas; estimating the area of irregular shapes from
  whole and half squares; volume from 1 cm cubes, and estimating capacity; bus timetables and time problems; measure
  problems with decimals; scaling a recipe.
- **Year 6:** converting units to 3 decimal places, including hours as decimals (1.25 hours = 75 minutes); measure
  problems with several steps; miles and kilometres; same area, different perimeter (and the other way round); which
  formula finds an area or volume; area of triangles and parallelograms; volume of cuboids in cm³ and m³, and finding
  a missing edge.
- **Imperial conversions give the rule to use** (1 inch ≈ 2.5 cm, 1 kg ≈ 2.2 pounds, 1 pint ≈ 570 ml, 5 miles ≈
  8 km), so every answer is exact. The reasoning is in the README's "Decisions, and why".
- **New pictures:** L shapes with labelled and missing sides, cuboids built from cubes, cuboids with labelled edges,
  triangles and parallelograms with a dashed perpendicular height, half squares on grids, and a bus timetable.
- **New slips spotted and explained**, including using the slanted side instead of the height, forgetting to halve
  for a triangle, counting only the cubes you can see, counting half squares as whole ones, reading 1.5 hours as 1 hour
  5 minutes, writing 90 minutes as 1.30 hours, forgetting the journey back, catching a bus that arrives too late, and
  thinking shapes with the same area must have the same perimeter.
- 200 tests, with every new skill checked over 3,000 questions against a second, separate working-out.

## v0.9.0 (2026-12-09)

**Measurement for Years 3 and 4: 16 skills**, each quoting its statement from the DfE programmes of study word for
word. The DfE's ready-to-progress criteria don't cover measurement, so these skills have no codes. Mathling has 130
skills, and the Measurement strand opens for Years 3 and 4.

- **Year 3:** reading rulers, measuring jugs and scales; comparing, adding and taking away lengths, masses and
  capacities; perimeter of simple shapes; adding money and giving change; telling the time, including Roman numerals
  and 24-hour clocks; time to the nearest minute, and am and pm; seconds, minutes, and the days in each month and
  year; how long things take.
- **Year 4:** converting between units (km, m, cm, mm, kg, g, l, ml, hours, minutes); problems with mixed units;
  perimeter of rectangles and rectilinear shapes; area by counting squares; money in pounds and pence; estimating and
  comparing measures; analogue, digital, 12-hour and 24-hour times; converting hours, minutes, seconds, weeks, months
  and years.
- **Times are typed with a colon key**, like 3:45. Reading a clock face, 3:45 and 15:45 both count, because a clock
  face doesn't show am or pm. A 24-hour answer must be the 24-hour time. Writing a 12-hour answer as a 24-hour time
  is "Nearly there".
- **Units beside the answer box**: cm, mm, kg, g, ml, cm² and more, like the £ and % already there.
- **New pictures:** an analogue clock (with numbers or Roman numerals, and an hour hand that moves on as the minutes
  pass), a ruler in cm and mm, a measuring jug, shapes with labelled sides, and shapes made of squares on a grid.
- **Comparisons offer "They're the same"** as a third option, so there's no 50:50 guess.
- **New slips spotted and explained**, including swapping the hour and minute hands, reading the next hour when the
  hour hand is nearly there, reading the number the minute hand points to as the minutes, adding 10 instead of 12 for
  pm, treating an hour as 100 minutes, adding only the labelled sides for perimeter, mixing up area and perimeter,
  comparing 3 m with 324 cm by the numbers alone, and forgetting the pound used up when giving change.
- On very narrow phones, each strand's ring now sits above its name, so long names like "Measurement" have room.
- The README's "Decisions, and why" now covers how times are typed and marked.
- 184 tests, with every new skill checked over 3,000 questions against a second, separate working-out.

## v0.8.0 (2026-12-09)

**Fractions, decimals and percentages for Years 5 and 6: 24 skills**, each quoting its statement from the DfE
programmes of study word for word, with ready-to-progress codes (5F–2, 5F–3, 6F–1, 6F–2, 6F–3) where they clearly
apply. The Fractions strand is now complete for Years 3 to 6, and Mathling has 114 skills.

- **Year 5:** comparing fractions with related bottom numbers; equivalent fractions including tenths and hundredths;
  mixed numbers and improper fractions, both ways; adding and taking away fractions with related bottom numbers;
  multiplying fractions and mixed numbers by whole numbers; decimals as fractions; thousandths; rounding to a whole
  number or 1 decimal place; ordering decimals with up to 3 places; problems with up to 3 decimal places; per cent as
  parts per hundred; percentage equivalents of halves, quarters, fifths, tenths, twentieths, twenty-fifths and fiftieths.
- **Year 6:** simplifying fractions; common denominators; comparing fractions bigger than 1; adding and taking away
  any fractions and mixed numbers; multiplying two fractions; dividing a fraction by a whole number; fractions as
  division and as decimals (3⁄8 = 0.375); place value to 3 decimal places with × and ÷ by 10, 100 and 1,000;
  multiplying decimals by whole numbers; division with decimal answers; rounding to the accuracy asked for; moving
  between fractions, decimals and percentages.
- **Nearly there.** When a question asks for a particular form (the simplest form, a mixed number or an improper
  fraction), the right amount in another form isn't marked wrong. The child sees "Nearly there" with a nudge, and it
  doesn't use up a try. Typing the question's own fraction straight back gets its own hint.
- **A % sign** beside the answer box for percentage answers, like the £ for money.
- **Fraction bars line up two different bottom numbers**, to show finding a common denominator.
- **Every fraction name is said properly**, including "twenty-fourths", "fortieths" and "thousandths".
- **A new README section, "Decisions, and why"**, explaining the choices behind how Mathling marks and teaches, from
  "Not yet" instead of red crosses to marking fractions by value.
- **New slips spotted and explained**, including comparing fractions by their top numbers, adding the whole number to
  the top when changing a mixed number, multiplying the top and bottom by the whole number, thinking 0.405 is bigger
  than 0.5, writing 3 r 2 as 3.2, writing 1⁄4 as 14%, and dividing only the top when simplifying.
- Percentages of amounts (15% of 60) are left for the Ratio and algebra strand, where the curriculum puts them.
- **Fixed:** in the worked method, a step containing a fraction could be split across the step's number column. Each
  step's text now stays together. This affected some Year 3 and 4 fraction explanations too.
- **Fixed:** on very narrow phones (320 px), the longer strand name "Fractions, decimals, %" could overflow its button.
- 167 tests, with every new skill checked over 3,000 questions against a second, separate working-out.

## v0.7.0 (2026-12-09)

**Fractions and decimals for Years 3 and 4: 18 skills**, each quoting its statement from the DfE programmes of study
word for word, with ready-to-progress codes (3F–1, 3F–2, 3F–3, 3F–4, 4F–3) where they clearly apply. The Fractions
strand opens for Years 3 and 4, and Mathling has 90 skills. Years 5 and 6, with percentages, follow next.

- **Year 3:** counting in tenths and dividing by 10; what fraction is shaded; fractions of a set of objects; fractions
  on a number line, and how far to 1 whole; equivalent fractions with diagrams; adding and taking away fractions
  within one whole; comparing unit fractions and fractions with the same bottom number; fraction problems.
- **Year 4:** families of equivalent fractions, both ways (3⁄4 = 9⁄12 and 9⁄12 = 3⁄4); counting in hundredths and
  dividing tenths by 10; fractions of amounts, and working back to the whole (3⁄4 of a number is 18); adding and taking
  away fractions past one whole, and from whole numbers (2 − 3⁄8); tenths and hundredths as decimals; a half, a quarter
  and three quarters as decimals; dividing by 10 and 100, and the value of each digit; rounding decimals to the
  nearest whole number; comparing decimals; money and measure problems with 2 decimal places.
- **Fraction boxes.** A new way to answer: the number pad types into a top box and a bottom box, with a whole-number
  box in front when the answer can be a mixed number. On a computer, "/" or the arrow keys move between boxes. Answers
  are marked by value, so 2⁄4 is right for 1⁄2 and 7⁄4 is right for 1 3⁄4.
- **Fractions look like fractions.** Every fraction in a question, explanation or option is drawn stacked, the way
  children write it, and read aloud and to screen readers as words ("3 quarters").
- **New pictures:** fraction bars (two bars show equivalent fractions), circles cut into slices, counters in equal
  groups, and a hundred square for hundredths.
- **New slips spotted and explained**, including adding the bottom numbers, counting the lines on a number line
  instead of the gaps, adding the same number to the top and bottom, thinking a bigger bottom number means a bigger
  unit fraction, writing 1⁄4 as 0.14, comparing decimals by their last digit, and counting on from 0.09 to "0.010".
- Money answers always show pence: £1.50, never £1.5.
- The layout check now plays through the fraction boxes too.
- 141 tests, with every new skill checked over 3,000 questions against a second, separate working-out.
- One small note on wording: the GOV.UK web page reads "tenths or hundreds" in one Year 4 statement. Mathling uses
  "tenths or hundredths", as in the statutory PDF.

## v0.6.0 (2026-12-09)

**Multiplication and division for Years 5 and 6: 18 skills**, each quoting its statement from the DfE programmes of
study word for word, with ready-to-progress codes (5NF–2, 5MD–1, 5MD–2, 5MD–3, 5MD–4) where they clearly apply.
Multiplication and division is now complete for Years 3 to 6, and Mathling has 72 skills.

- **Year 5:** multiples, factors and common factors; primes up to 100 and the primes to 19; prime factors and
  composite numbers; square and cube numbers with ² and ³; × and ÷ by 10, 100 and 1,000, including decimals; mental
  methods from known facts (0.7 × 8 from 7 × 8, 16 × 25 from 4 × 25 = 100); short multiplication up to 4 digits;
  long multiplication of 3 digits by 2 digits; short division with remainders that make sense for the question; what
  the = sign means (4 × ? = 30 − 6); rates and scaling (find one, then multiply).
- **Year 6:** long multiplication up to 4 digits by 2 digits; long and short division by 2-digit numbers;
  remainders as fractions (287 ÷ 12 = 23 11⁄12); common factors, common multiples and primes; order of operations,
  in plain words ("brackets first, then × and ÷, then + and −"); problems using all four operations.
- **Remainders in context.** The same division can need rounding up (how many minibuses?), rounding down (how many
  full packs?) or just the remainder (how many are left over?). Each explanation says why.
- **Bus stop division**: a new picture that sets out short and long division the way it's written in school.
- **Long multiplication in rows**: the column picture now has a row for the ones, a row for the tens and the total,
  and every multiplication picture leaves room for all the digits of the answer.
- **New slips spotted and explained**, including thinking 1 is prime, picking a factor of only one number as a
  common factor, 5² as 10, forgetting the placeholder 0 in long multiplication, rounding a remainder the wrong way,
  working left to right instead of × and ÷ first, and reading = as "the answer is".
- Short multiplication now says "exchange 1 thousand" rather than "1 thousands".
- 120 tests, with every new skill checked over 3,000 questions against a second, separate working-out (division
  is checked by repeated subtraction, and order of operations by a separate calculator).

## v0.5.0 (2026-12-09)

**Multiplication and division for Years 3 and 4, and a Times tables screen.** 11 new skills, each quoting its
statement from the DfE programmes of study word for word, with ready-to-progress codes (3NF–2, 3NF–3, 3MD–1, 4NF–1,
4NF–3, 4MD–2, 4MD–3) where they clearly apply. 54 skills in all. Years 5 and 6 follow in the next update.

- **Year 3:** the 3, 4 and 8 times tables (with the 2s, 5s and 10s); using facts with tens (4 × 3 = 12, so
  40 × 3 = 120); 2-digit by 1-digit multiplication and division by partitioning; missing numbers; sharing, grouping,
  "times as many" and outfit problems.
- **Year 4:** every times table to 12 × 12; × 0, × 1, ÷ 1 and multiplying three numbers; using facts with tens and
  hundreds; factor pairs and multiplying in any order; short multiplication of 2- and 3-digit numbers; problems
  using the distributive law (23 × 6 = 20 × 6 + 3 × 6).
- **Times tables screen**, from a new card on the home screen. Pick any table from 2 to 12, or mixed, for a quick
  round of 12. A right answer moves straight on to keep the rhythm. A wrong one shows the fact and how to work it
  out (for the 7s: × 5 and × 2, then add), and the fact comes back at the end of the round.
- **Facts to practise.** Every times tables answer is tracked, as one fact for both orders (7 × 8 is 8 × 7). Facts
  that slip appear on the Times tables screen and in the grown-up corner, with a round just for them. Each table's
  bar fills as its facts become known (right the last two times).
- **Check practice, for Year 4 and up**: set up like the Year 4 multiplication tables check, with 25 different
  facts, 6 seconds each, multiplication only, and more of the 6, 7, 8, 9 and 12 times tables. No right or wrong
  until the end, a calm time's-up, and the timer can be switched off. It's optional and never part of Today's
  practice. Missed facts go straight into Facts to practise.
- **Times tables strategies** in every explanation: double for the 2s, double and double again for the 4s, half of
  × 10 for the 5s, × 10 take away one for the 9s, and so on.
- **Arrays** (dots in rows and columns) for Year 3 multiplication facts, and short multiplication in columns.
- The layout check now covers the times tables screens (`ONLY=tables npm run check-layout`).
- 102 tests, with every skill checked over 3,000 questions against a second, separate working-out, and check
  practice tested against the rules of the real check.

## v0.4.0 (2026-12-09)

**Addition and subtraction, complete for Years 3 to 6: 18 skills**, each quoting its statement from the DfE
programmes of study word for word, with ready-to-progress codes (3AS–1, 3AS–2, 3AS–3, 6AS/MD–2) where they clearly
apply. With place value, that's 43 skills, and Today's practice now has real work for every year group.

- **Year 3:** adding and taking away ones, tens and hundreds in your head; pairs that make 100; column addition and
  subtraction with exchanging; estimating and checking with the inverse; missing number problems.
- **Year 4:** column methods with 4 digits, including subtracting across a 0 (4,003 − 1,267); estimating and the
  inverse; two-step word problems.
- **Year 5:** column methods past 4 digits; mental methods with larger numbers, like adding 2,999 as "add 3,000, take
  away 1"; rounding to check; three-step word problems.
- **Year 6:** mental calculations with large numbers; using a calculation you know to find a related one; multi-step
  problems; estimating to a sensible degree of accuracy.
- **Column subtraction is worked the way schools teach it**, column by column, including passing an exchange across a
  0: "exchange 1 thousand for 10 hundreds, then 1 hundred for 10 tens".
- **Word problems** in everyday settings (a library, a bakery, a train, a football club, saving up for a bike) with a
  varied mix of first names. They use the child's name rather than "he" or "she". Money answers show a £ sign.
- **New slips spotted and explained**, including taking the smaller digit from the larger, exchanging without taking
  1 from the next column, making each digit up to 10 for pairs to 100 (37 + 73), stopping after the first step of a
  word problem, and rounding the answer instead of each number when estimating.
- **Fixed:** the Year 3 column addition statement now quotes the programme of study exactly ("up to 3 digits").
- Column sums shrink to fit on the smallest phones. The layout check now passes for every skill at every width, and
  can check one strand at a time (`ONLY=-as- npm run check-layout`).
- 83 tests, with every skill checked over 3,000 questions against a second, separate working-out.

## v0.3.1 (2026-12-09)

**Fixes from the first play-test: Back works, nothing gets cut off, and pictures are optional.**

- **Back and Forward now move between Mathling's screens**, including a phone's back gesture, instead of leaving the
  site. Every screen has its own address (`#/home`, `#/players`, `#/grown-ups` and so on). Going back out of a
  practice session ends it, and the grown-up corner locks again as soon as you leave it.
- **The Mathling logo goes home**, at the top of the players screen and in the footer.
- **Nothing is cut off on any screen size.** Number line labels like 697,750 now fit inside the picture, long
  answer options like 6,000,000 get a full row each, a long name wraps instead of pushing buttons off the screen, and
  on narrow phones the streak chip shows just the flame and the number.
- **A layout check for the whole app**, `scripts/check-layout.mjs`. It plays through every screen and every skill
  at 320, 390, 768 and 1,280 px wide, in the light and dark looks, and reports any text that spills out of its box or
  off a picture. It now finds no problems.
- **The picture is optional** when adding a player. Skip it and the player gets the first letter of their name in a
  coloured circle. Tap a picked picture again to unpick it.
- **Four new pictures**: a star, a flower, a tree and a sun, so there are 12, filling three even rows.

## v0.3.0 (2026-12-09)

**Place value, complete for Years 3 to 6: 25 skills**, each quoting its statement from the DfE programmes of study word
for word, with its ready-to-progress code from the DfE's mathematics guidance where one clearly applies.

- **Year 3:** count in 4s, 8s, 50s and 100s; 10 or 100 more or less; the value of each digit; splitting numbers into
  hundreds, tens and ones in more than one way (457 = 300 + 150 + 7); comparing and ordering; number lines and
  scales split into 2, 4, 5 or 10 parts; numbers in numerals and in words.
- **Year 4:** count in 6s, 7s, 9s, 25s and 1,000s; 1,000 more or less; counting back through 0 into negative
  numbers; digit value; ordering past 1,000; scales to 10,000; rounding to 10, 100 and 1,000; Roman numerals to 100.
- **Year 5:** digit value and ordering to 1,000,000; counting in powers of 10; negative numbers in context
  (temperatures); rounding to 100,000; Roman numerals to 1,000, including years.
- **Year 6:** digit value and ordering to 10,000,000; rounding any whole number; the difference between two
  temperatures across 0.
- **New ways to answer:** tap numbers into order (long numbers stack so they never get squeezed), a minus key on the
  number pad, and number sequences with a gap to fill.
- **New slips spotted and explained**, including ordering by the first digit only, not exchanging when a digit passes
  9 (395 + 10 written as 305), adding every Roman numeral (IV read as 6), and ignoring the minus sign across 0.
- **Ready-to-progress skills come up a little more often** in practice, as the DfE guidance suggests.
- **`docs/skills.md`** lists every skill with its statement and code, for parents and teachers. It's generated from
  the code, and a test checks it's up to date.
- Pictures: place value charts to millions with school headings (M, HTh, TTh, Th, H, T, O), number lines through 0,
  and number sequences.
- 64 tests, with every skill checked over 3,000 questions against a second, separate working-out.

## v0.2.0 (2026-12-09)

**The maths engine: Today's practice now works.** Every question is made by code, every answer is checked a second
way, and every mistake gets its own explanation.

- **Today's practice.** 8 questions, about five minutes. Skills that need practice come up most, and a year with no
  skills yet reviews earlier years, so every player always has something to do. Tap a strand on the skill map to
  practise just that.
- **Help with every answer.** Right first time: one line on why, with **How?** for the full working. Not yet: what
  went wrong, a hint and another go, in a panel that slides up, never in red. Still stuck, or **Show me how**: the
  worked method step by step, and a similar question comes back later in the session.
- **Mistakes that mean something.** Wrong answers are matched to real slips, like forgetting to exchange or counting
  each step on a scale as 10, and each has its own explanation.
- **The number pad**, with the keyboard working too, and **tap-to-pick** questions with keys 1 to 4.
- **Pictures drawn by code**: number lines, place value charts and column sums.
- **Read-aloud** in a British English voice, plus soft sounds and a buzz on phones, all switchable.
- **Progress that's honest.** A skill counts as mastered after 4 of the last 5 first tries are right, on at least two
  different days, so one good session isn't mistaken for learning that lasts. Strand rings fill as skills are mastered.
- **Daily streak**, shown on the home screen and at the end of each session.
- **The grown-up corner shows real progress**: what's worth more practice, what's being learnt and what's going well,
  with the slip that keeps coming up for each skill.
- **Five pilot skills** to prove every part: reading number lines in steps of 10 (Year 3) and 100 (Year 4), column
  addition with exchanging (Year 3), the value of each digit in a four-digit number (Year 4), and rounding to the
  nearest 10, 100, 1,000 or 10,000 (Year 5).
- **Checked twice.** Every skill is tested over 3,000 questions: each answer is worked out again a separate way from
  what's on screen, every slip is recognised, the method reaches the answer and there's enough variety to avoid
  repeats. 42 tests in all.
- A guide to writing skills in `assets/js/skills/README.md`.

## v0.1.0 (2026-12-09)

**The foundation for Mathling**, a maths practice app for Years 3 to 6, built to follow the National Curriculum in
England. Practice questions arrive with the maths engine in v0.2.0.

- **Players.** Each child gets their own player: a first name, a year group (3 to 6) and one of eight pictures,
  drawn as line art. One device holds up to 40 players, enough for a class.
- **Home and skill map.** A space for Today's practice, and the strands for the player's year, each in its own colour
  with a progress ring. Years 3 to 5 have 8 strands and Year 6 has 9, with ratio and algebra, laid out so the grid
  never has a gap.
- **Grown-up corner**, behind a quick times-tables question: add, edit and remove players, change year groups, and
  switch the read-aloud button, sound and the dark look on or off.
- **Bright day design.** A warm light base, a bold colour for each strand, and the Lexend typeface, chosen because it
  was designed to make reading easier. A dark look for the evening.
- **Footer** in a two-tone diagonal, linking the DfE programmes of study, the DfE's mathematics guidance and the NCETM.
- **Private by design.** No accounts, cookies or tracking. Everything is saved on the device, and fonts and icons are
  served from the site itself.
- **Works offline** and can be added to a home screen.
- **Checks on every pull request:** players, the curriculum map, WCAG AA contrast for every strand and avatar colour,
  offline files, matching version numbers, and no emojis or em dashes.
- README, MIT licence, security policy, contributing guide, issue templates and Dependabot.
