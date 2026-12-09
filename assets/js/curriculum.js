/* How Mathling maps the National Curriculum in England for Years 3 to 6.

   Each strand follows a heading from the DfE's mathematics programmes of study for key stage 2. Some headings are
   joined into one strand so children see a short, friendly list:
     - "Shape and angles" covers both geometry headings: properties of shapes, and position and direction (Year 4 on).
     - "Ratio and algebra" covers the two Year 6 headings of the same names.
     - "Problem solving" isn't a heading of its own. It mixes strands into multi-step questions, which the
       programmes of study ask for in every year.

   Skills inside each strand arrive with the maths engine. This file only says which strands each year has. */

export const YEARS = [3, 4, 5, 6];

export const CURRICULUM_SOURCES = [
  {
    name: "DfE: Mathematics programmes of study, key stages 1 and 2",
    url: "https://www.gov.uk/government/publications/national-curriculum-in-england-mathematics-programmes-of-study",
  },
  {
    name: "DfE: Mathematics guidance, key stages 1 and 2 (ready-to-progress criteria)",
    url: "https://www.gov.uk/government/publications/teaching-mathematics-in-primary-schools",
  },
  {
    name: "NCETM: National Centre for Excellence in the Teaching of Mathematics",
    url: "https://www.ncetm.org.uk/",
  },
];

// `on` is the text colour that reads clearly on the strand's colour (checked to at least 4.5:1 by the tests).
export const STRANDS = [
  { id: "place-value", label: "Place value", colour: "#2459E0", on: "#FFFFFF", years: [3, 4, 5, 6],
    headings: ["Number: number and place value"] },
  { id: "add-subtract", label: "Add and subtract", colour: "#FF7A1A", on: "#1B1A33", years: [3, 4, 5, 6],
    headings: ["Number: addition and subtraction", "Number: addition, subtraction, multiplication and division (Year 6)"] },
  { id: "multiply-divide", label: "Multiply and divide", colour: "#6A3DF0", on: "#FFFFFF", years: [3, 4, 5, 6],
    headings: ["Number: multiplication and division", "Number: addition, subtraction, multiplication and division (Year 6)"] },
  { id: "fractions", label: "Fractions", colour: "#FF4D6D", on: "#1B1A33", years: [3, 4, 5, 6],
    labels: { 4: "Fractions and decimals", 5: "Fractions, decimals, %", 6: "Fractions, decimals, %" },
    headings: ["Number: fractions (including decimals from Year 4, and percentages from Year 5)"] },
  { id: "measurement", label: "Measurement", colour: "#FFC21A", on: "#1B1A33", years: [3, 4, 5, 6],
    headings: ["Measurement"] },
  { id: "geometry", label: "Shape and angles", colour: "#00B3A4", on: "#1B1A33", years: [3, 4, 5, 6],
    headings: ["Geometry: properties of shapes", "Geometry: position and direction (Year 4 on)"] },
  { id: "statistics", label: "Statistics", colour: "#2DBE60", on: "#1B1A33", years: [3, 4, 5, 6],
    headings: ["Statistics"] },
  { id: "ratio-algebra", label: "Ratio and algebra", colour: "#E83FB8", on: "#1B1A33", years: [6],
    headings: ["Ratio and proportion", "Algebra"] },
  { id: "problem-solving", label: "Problem solving", colour: "#4B3BFF", on: "#FFFFFF", years: [3, 4, 5, 6],
    headings: ["Mixes every strand into multi-step questions"] },
];

export function strandsFor(year) {
  return STRANDS.filter((s) => s.years.includes(year)).map((s) => ({ ...s, label: s.labels?.[year] ?? s.label }));
}
