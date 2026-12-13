// checks.js for "Headings and sections" (Structure & Text).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.

import { inYourTurn, textOf, wordCount } from "@/lib/checkHelpers";

// Only the YOUR TURN part counts (except the one-<h1> rule, which is for the whole page).
const findH2 = (doc, word) => inYourTurn(doc, "h2").find((h) => textOf(h).toLowerCase().includes(word));

export default [
  {
    label: "Your page still has exactly one <h1>",
    hint: "A page gets one <h1>, and the examples already have it. Use <h2> for your sections.",
    test: ({ doc }) => doc.querySelectorAll("h1").length === 1,
  },
  {
    label: "There's an <h2> that says About Me",
    hint: "Below your mood line, add <h2>About Me</h2>.",
    test: ({ doc }) => findH2(doc, "about me") !== undefined,
  },
  {
    label: "Right under About Me is a paragraph of 15+ words",
    hint: "Put a <p> right after the About Me heading, with nothing in between, and write at least 15 words.",
    test: ({ doc }) => {
      const next = findH2(doc, "about me")?.nextElementSibling;
      return next?.tagName === "P" && wordCount(next) >= 15;
    },
  },
  {
    label: "There's an <h2> for Interests",
    hint: "Add another section heading with the word Interests in it.",
    test: ({ doc }) => findH2(doc, "interest") !== undefined,
  },
];
