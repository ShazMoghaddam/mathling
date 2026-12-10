# Accessibility

Mathling is for every child at Key Stage 2, Years 3 to 6, including children who use a keyboard, a screen reader,
zoom or switch access, and children who find reading hard. It aims to meet the
[Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/) at level AA.

## How it's checked

| Check | How | When |
|---|---|---|
| Automated rules | [axe-core](https://github.com/dequelabs/axe-core) runs every WCAG 2.2 A and AA rule, plus its best-practice rules, on every kind of screen in light and dark: setting up, players, the skill map, times tables, check practice, the grown-up corner, and a question of every answer type with its help panel and worked method | `npm run check-a11y` |
| Keyboard | The same script plays a practice session with the keyboard alone (number, choice, fraction and pair answers), and checks the help panel keeps focus inside until it closes | `npm run check-a11y` |
| Layout and zoom | Every screen and every skill at 320, 390, 768 and 1,280 px. A 320 px screen is what a laptop shows at 400% zoom, so nothing needs scrolling sideways at any zoom level | `npm run check-layout` |
| Text spacing | Every screen with WCAG's larger line, letter, word and paragraph spacing switched on: no text is cut off | Checked for v1.0.0 |
| Colour contrast | Text and buttons pass AA (4.5:1), and chart colours, focus rings and box borders stand out at least 3:1 | `npm test`, every push |

## What's built in

- **Keyboard:** type answers on the keyboard, press 1 to 4 to pick an option, Enter to check and go on, and Escape to
  close the help panel. The arrow keys move between the two boxes of a fraction or a pair. Every control has a clear
  focus ring, and the box you're typing in has a solid ring round it.
- **Screen readers:** every screen moves focus to its heading and has its own page title. Every picture, chart and
  clock is described in words without giving the answer away, and every chart has a hidden table of its numbers.
  Fractions are read as words, like "3 eighths". Feedback is announced as it appears.
- **The help panel** is a proper dialog: focus moves into it, the page behind can't be reached until it closes, and
  Escape closes it.
- **Reading:** the Lexend typeface, short sentences, and a read-aloud button for every question.
- **Time:** nothing is timed except the optional Year 4 check practice, and its timer can be switched off.
- **Motion:** animations switch off when the device asks for reduced motion.
- **Zoom:** pinch-zoom and browser zoom always work, up to 400%.

## Known limits

- Mathling hasn't yet been tested by children who use screen readers or switch access day to day. Automated checks
  and keyboard runs catch a lot, but not everything. Feedback from real use is the most useful thing to send.
- The protractor and clock pictures are described in words, but reading a protractor is a visual skill at heart. A
  child who can't see the picture can still answer from the description, which gives the angle's position without
  the answer.

## Something not working for you?

Please [open an issue](https://github.com/ShazMoghaddam/mathling/issues) and say what happened, on which device,
and with which browser or assistive technology. It will be looked at first.
