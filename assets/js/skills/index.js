/* Every skill Mathling can practise. Add a new skill to its strand's file, then list it here.
   See README.md in this folder for how to write one. */

import { PLACE_VALUE } from "./place-value.js";
import { ADD_SUBTRACT } from "./add-subtract.js";
import { MULTIPLY_DIVIDE } from "./multiply-divide.js";

export const SKILLS = [
  ...PLACE_VALUE,
  ...ADD_SUBTRACT,
  ...MULTIPLY_DIVIDE,
];

export const skill = (id) => SKILLS.find((s) => s.id === id) ?? null;
export const skillsFor = ({ year, strand = null }) => SKILLS.filter((s) => s.year === year && (!strand || s.strand === strand));
