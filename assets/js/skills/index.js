/* Every skill Mathling can practise. Add a new skill to its strand's file, then list it here. */

import { Y3_NUMBER_LINE, Y4_NUMBER_LINE, Y4_DIGIT_VALUE, Y5_ROUNDING } from "./place-value.js";
import { Y3_ADD_COLUMNS } from "./add-subtract.js";

export const SKILLS = [
  Y3_NUMBER_LINE,
  Y3_ADD_COLUMNS,
  Y4_NUMBER_LINE,
  Y4_DIGIT_VALUE,
  Y5_ROUNDING,
];

export const skill = (id) => SKILLS.find((s) => s.id === id) ?? null;
export const skillsFor = ({ year, strand = null }) => SKILLS.filter((s) => s.year === year && (!strand || s.strand === strand));
