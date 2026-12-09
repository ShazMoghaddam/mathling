// Writes docs/skills.md: every skill, by year and strand, with the statement it follows and its ready-to-progress
// code. Run with: npm run skills-doc. A test checks the file is up to date, so it always matches the app.
import { writeFile } from "node:fs/promises";
import { SKILLS } from "../assets/js/skills/index.js";
import { STRANDS, YEARS, CURRICULUM_SOURCES, strandsFor } from "../assets/js/curriculum.js";

export function skillsDoc() {
  const lines = [
    "# What Mathling covers",
    "",
    "Every skill in Mathling, by year group and strand. Each one quotes the statement it follows from the DfE",
    `[mathematics programmes of study](${CURRICULUM_SOURCES[0].url}), and shows its ready-to-progress code from the`,
    `DfE's [mathematics guidance](${CURRICULUM_SOURCES[1].url}) where one clearly applies. Ready-to-progress skills come up`,
    "a little more often in practice.",
    "",
    "This file is generated from the code by `npm run skills-doc`, and a test checks it's up to date.",
    "",
    `**${SKILLS.length} skills so far.** Strands not listed for a year are still to come.`,
    "",
  ];
  for (const year of YEARS) {
    lines.push(`## Year ${year}`, "");
    for (const strand of strandsFor(year)) {
      const skills = SKILLS.filter((s) => s.year === year && s.strand === strand.id);
      if (!skills.length) continue;
      lines.push(`### ${strand.label}`, "", "| Skill | Programme of study statement | Ready to progress |", "|---|---|:-:|");
      for (const s of skills) lines.push(`| ${s.title} | ${s.statement} | ${s.rtp ?? ""} |`);
      lines.push("");
    }
  }
  lines.push("---", "", "Created by **Shaz Moghaddam** · London",
    "[Website](https://shazmoghaddam.github.io) · [LinkedIn](https://www.linkedin.com/in/shazmoghaddam)", "");
  return lines.join("\n");
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await writeFile(new URL("../docs/skills.md", import.meta.url), skillsDoc());
  console.log(`Wrote docs/skills.md with ${SKILLS.length} skills.`);
}
