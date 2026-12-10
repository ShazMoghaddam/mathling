# Vendored libraries

Copied in, rather than installed, so Mathling stays a plain site with no build step and works offline.

| File | What it is | Version | Licence |
| --- | --- | --- | --- |
| `bezel-charts.js` | [Bezel Charts](https://github.com/ShazMoghaddam/bezel-charts), which draws every chart in the Statistics strand | 1.16.1 | MIT |

Mathling only uses its `toSVG()` function, which turns options into an SVG string without needing a browser, so the
tests can draw and check every chart in Node. Charts are always drawn with `hide-values`, so the numbers a child has
to read never appear on the chart itself.

To update: copy `dist/bezel-charts.js` from the new release over this file, change the version above, and run
`npm test` and `npm run check-layout`.
