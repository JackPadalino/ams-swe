// checks.js for "Dev Skills: Reading Documentation" (Style It Inline).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.

import { brokenStyles, inlineStyle, inYourTurn, normalize, textOf } from "@/lib/checkHelpers";

// Dev Skills: reading documentation. Questions answered from MDN, then the
// two properties used below YOUR TURN.

// Whether a letter-spacing value is real CSS (the browser checks it).
const validSpacing = (value = "") => typeof CSS !== "undefined" && value.trim() !== "" && CSS.supports("letter-spacing", value.trim());

export default [
  {
    question: "section",
    label: "Knows where MDN lists every value",
    hint: "Look at the table in the lesson. Which part says \"every value\"?",
    test: ({ answers }) => /syntax|values/i.test(answers.section ?? ""),
  },
  {
    question: "transform",
    label: "Found the text-transform value for all capitals",
    hint: "On MDN's text-transform page, click through the values in Try it until every letter is a capital.",
    test: ({ answers }) => normalize(answers.transform) === "uppercase",
  },
  {
    question: "spacing",
    label: "Found a value letter-spacing can have",
    hint: "On MDN's letter-spacing page, look in the Syntax section for a value, like a number with a unit after it.",
    test: ({ answers }) => validSpacing(answers.spacing),
  },
  {
    question: "compat",
    label: "Knows what the Browser compatibility table is for",
    hint: "Scroll to the bottom of any MDN page and look at the table. What are the column names?",
    test: ({ answers }) => /browser|support|work|chrome|safari|firefox|compatib/i.test(answers.compat ?? "") && (answers.compat ?? "").trim().split(/\s+/).length >= 3,
  },
  {
    label: "The My Profile heading is all capitals, using text-transform",
    hint: "Give the <h2> below YOUR TURN a text-transform style with the value you found. Keep the words typed normally.",
    test: ({ doc }) => inYourTurn(doc, "h2").some((h) => inlineStyle(h, "text-transform") === "uppercase" && textOf(h) !== textOf(h).toUpperCase()),
  },
  {
    label: "Something has its letters spread out with letter-spacing",
    hint: "Add letter-spacing to something below YOUR TURN, using a value from MDN's Syntax section.",
    test: ({ doc }) => inYourTurn(doc, "[style]").some((el) => !["", "normal"].includes(inlineStyle(el, "letter-spacing"))),
  },
  {
    label: "The browser understands all of your styles",
    hint: "One of your style attributes isn't working. Check the spelling of the property and value against MDN.",
    test: ({ doc }) => brokenStyles(doc).length === 0,
  },
];
