// checks.js for "Live editing and the Console" (Browser DevTools).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.

import { brokenStyles, elementsWithStyle, normalize, numberNear, textOf } from "@/lib/checkHelpers";

export default [
  {
    label: "Something on your page has a box-shadow",
    hint: "Find a shadow you like in DevTools, then type that box-shadow into a style attribute in your code.",
    test: ({ doc }) => elementsWithStyle(doc, "box-shadow").length > 0,
  },
  {
    question: "title",
    label: "You ran document.title in the Console",
    hint: "Open your page in a new tab first, then type document.title in that tab's Console.",
    test: ({ doc, answers }) => normalize(answers.title) !== "" && normalize(answers.title) === normalize(textOf(doc.querySelector("title"))),
  },
  {
    question: "liCount",
    label: "You counted your list items in the Console",
    hint: "Type the whole line, including the quotes around li, and press Enter. It answers with a number.",
    test: ({ doc, answers }) => numberNear(answers.liCount, doc.querySelectorAll("li").length, 0),
  },
  {
    label: "The browser understands all of your styles",
    hint: "One of your style attributes isn't working. Check colons, semicolons and spelling.",
    test: ({ doc }) => brokenStyles(doc).length === 0,
  },
];
