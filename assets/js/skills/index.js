/* Every skill Mathling can practise. Add a new skill to its strand's file, then list it here.
   See README.md in this folder for how to write one. */

import { PLACE_VALUE } from "./place-value.js";
import { ADD_SUBTRACT } from "./add-subtract.js";
import { MULTIPLY_DIVIDE } from "./multiply-divide.js";
import { MULTIPLY_DIVIDE_Y5_Y6 } from "./multiply-divide-y5-y6.js";
import { FRACTIONS } from "./fractions.js";
import { FRACTIONS_Y5_Y6 } from "./fractions-y5-y6.js";
import { MEASUREMENT } from "./measurement.js";
import { MEASUREMENT_Y5_Y6 } from "./measurement-y5-y6.js";
import { GEOMETRY } from "./geometry.js";
import { GEOMETRY_Y5_Y6 } from "./geometry-y5-y6.js";
import { STATISTICS } from "./statistics.js";
import { RATIO_ALGEBRA } from "./ratio-algebra.js";
import { PROBLEM_SOLVING } from "./problem-solving.js";

export const SKILLS = [
  ...PLACE_VALUE,
  ...ADD_SUBTRACT,
  ...MULTIPLY_DIVIDE,
  ...MULTIPLY_DIVIDE_Y5_Y6,
  ...FRACTIONS,
  ...FRACTIONS_Y5_Y6,
  ...MEASUREMENT,
  ...MEASUREMENT_Y5_Y6,
  ...GEOMETRY,
  ...GEOMETRY_Y5_Y6,
  ...STATISTICS,
  ...RATIO_ALGEBRA,
  ...PROBLEM_SOLVING,
];

export const skill = (id) => SKILLS.find((s) => s.id === id) ?? null;
export const skillsFor = ({ year, strand = null }) => SKILLS.filter((s) => s.year === year && (!strand || s.strand === strand));
