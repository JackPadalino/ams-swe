// checks.js for "What is a web page?" (What is HTML?).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.

import { normalize, textOf } from "@/lib/checkHelpers";

// A real answer, not just any sentence that happens to contain "browser".
const BROWSER_ANSWERS = ["browser", "web browser", "internet browser"].flatMap((a) => [a, `a ${a}`, `the ${a}`, `${a}s`]);

export default [
  {
    question: "html",
    label: "You know what HTML stands for",
    hint: "Each letter stands for a word. Look for the heading that spells it out.",
    test: ({ answers }) => ["hypertext markup language", "hyper text markup language"].includes(normalize(answers.html)),
  },
  {
    question: "browser",
    label: "You know which program reads HTML",
    hint: "You're probably using one right now. Chrome and Safari are examples.",
    test: ({ answers }) => BROWSER_ANSWERS.includes(normalize(answers.browser)),
  },
  {
    label: "Your page says hello in your own words",
    hint: "Change the text between <p> and </p>. Keep the tags, change the words.",
    test: ({ doc }) => {
      const text = textOf(doc.querySelector("p"));
      return text !== "" && text !== "Welcome to my page!";
    },
  },
];
