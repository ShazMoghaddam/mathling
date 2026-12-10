// Shared pieces for the banner and social preview pages.
export const LOGO = (s) => `<svg width="${s}" height="${s}" viewBox="0 0 36 36" aria-hidden="true"><rect width="36" height="36" rx="11" fill="#4B3BFF"/><path d="M10 24V12l8 8 8-8v12" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const BULB = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>`;
const F = (n, d) => `<span class="frac"><span>${n}</span><span>${d}</span></span>`;
export const QUESTION = `<div class="q"><div class="stripe"><span>Year 4 · Fractions</span><span>Type the fraction</span></div>
  <h3>What is ${F(3, 8)} + ${F(2, 8)}?</h3>
  <div class="pad-peek"><i></i><i></i><i></i></div></div>`;
export const SHEET = `<div class="sheet"><div class="head"><span class="bulb">${BULB}</span><span>Not yet. Let's look again.<small>You answered ${F(5, 16)}</small></span></div>
  <p>You added the bottom numbers too. They're still <strong>eighths</strong>, so only the tops add up: ${F(3, 8)} + ${F(2, 8)} = ${F(5, 8)}.</p>
  <span class="tag">Hint, another go, then the method</span></div>`;
export const BAND = `<div class="band">${"<i></i>".repeat(9)}</div>`;
export const FACTS = `<div class="facts"><span><b>210+</b> skills</span><span><b>9</b> strands</span><span>National Curriculum in England</span></div>`;
