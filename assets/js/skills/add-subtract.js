/* Addition and subtraction skills, using the formal written methods taught in primary schools in England. */

import { fmt } from "../engine.js";

const COLUMN = ["ones", "tens", "hundreds", "thousands"];
const digitsOf = (n, size) => String(n).padStart(size, "0").split("").map(Number).reverse(); // ones first

/** Column addition, worked step by step with exchanges, the way it's written in school. */
export function columnAddition(a, b) {
  const size = Math.max(String(a).length, String(b).length);
  const da = digitsOf(a, size), db = digitsOf(b, size);
  const steps = [];
  let carry = 0, exchanges = 0;
  const written = [];
  for (let i = 0; i < size; i++) {
    const total = da[i] + db[i] + carry;
    const used = carry;
    const parts = `${da[i]} + ${db[i]}${used ? ` + ${used} exchanged` : ""} = ${total}`;
    const name = COLUMN[i];
    if (total >= 10 && i < size - 1) {
      steps.push(`${cap(name)}: ${parts}. Write ${total % 10} in the ${name} and exchange 10 ${name} for 1 ${singular(COLUMN[i + 1])}.`);
      exchanges++;
    } else if (total >= 10) {
      steps.push(`${cap(name)}: ${parts}. Write ${total}.`);
    } else {
      steps.push(`${cap(name)}: ${parts}. Write ${total}.`);
    }
    written.push(total);
    carry = total >= 10 ? 1 : 0;
  }
  return { steps, exchanges, columnTotals: written };
}

const cap = (s) => s[0].toUpperCase() + s.slice(1);
const singular = (s) => ({ tens: "ten", hundreds: "hundred", thousands: "thousand" }[s] ?? s);

export const Y3_ADD_COLUMNS = {
  id: "y3-as-column-add",
  year: 3,
  strand: "add-subtract",
  title: "Add two 3-digit numbers in columns",
  statement: "Add and subtract numbers with up to three digits, using formal written methods of columnar addition and subtraction.",
  make({ int }) {
    let a, b;
    do { a = int(101, 899); b = int(101, 899); } while (a + b > 999 || a === b);
    const answer = a + b;
    const { steps, exchanges, columnTotals } = columnAddition(a, b);

    // The usual slips: forgetting to exchange, writing a whole column total, and taking away instead of adding.
    const noExchange = Number(columnTotals.map((t, i) => {
      const da = Number(String(a).padStart(3, "0")[2 - i]), db = Number(String(b).padStart(3, "0")[2 - i]);
      return (da + db) % 10;
    }).reverse().join(""));
    const bothDigits = Number(columnTotals.map((_, i) => {
      const da = Number(String(a).padStart(3, "0")[2 - i]), db = Number(String(b).padStart(3, "0")[2 - i]);
      return da + db;
    }).reverse().join(""));

    const mistakes = [
      { answer: noExchange, key: "no-exchange", label: "Forgets to exchange (carry) in column addition",
        says: "Close! When a column adds up to 10 or more, exchange 10 of them for 1 in the next column, then add it on." },
      { answer: bothDigits, key: "wrote-both-digits", label: "Writes both digits of a column total instead of exchanging",
        says: "You wrote both digits of a column's total. Only one digit fits in each column: exchange the 10 into the next column." },
      { answer: Math.abs(a - b), key: "subtracted", label: "Takes away when the question says add",
        says: "That's the difference between the numbers. This question asks you to add them." },
    ].filter((m, i, all) => m.answer !== answer && all.findIndex((x) => x.answer === m.answer) === i);

    return {
      prompt: `What is ${a} + ${b}?`,
      input: "number",
      answer,
      picture: { kind: "columns", top: a, bottom: b, op: "+" },
      why: exchanges
        ? `${a} + ${b} = ${fmt(answer)}. You exchanged ${exchanges === 1 ? "once" : "twice"} on the way.`
        : `${a} + ${b} = ${fmt(answer)}. No column went over 9, so there was nothing to exchange.`,
      hint: "Start with the ones column. If a column adds up to 10 or more, exchange 10 for 1 in the next column.",
      steps: [...steps, `So ${a} + ${b} = ${fmt(answer)}.`],
      mistakes,
    };
  },
};
