// checks.js for "Fonts and text" (Style It Inline).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.

import { brokenStyles, inlineStyle, inYourTurn } from "@/lib/checkHelpers";

// Except for <body>, only the YOUR TURN part counts, so the examples can't pass these.

export default [
  {
    label: "The My Profile heading has a font-size",
    hint: "Add font-size to the <h2>'s style, like font-size: 40px;",
    test: ({ doc }) => inYourTurn(doc, "h2").some((h) => inlineStyle(h, "font-size") !== ""),
  },
  {
    label: "Something below YOUR TURN is centered",
    hint: "Use text-align: center; on an element in your mini profile.",
    test: ({ doc }) => inYourTurn(doc, "[style]").some((el) => inlineStyle(el, "text-align") === "center"),
  },
  {
    label: "You picked a font-family for your page",
    hint: "Add font-family to <body>, or to something in your mini profile.",
    test: ({ doc }) => inlineStyle(doc.body, "font-family") !== "" || inYourTurn(doc, "[style]").some((el) => inlineStyle(el, "font-family") !== ""),
  },
  {
    label: "The browser understands all of your styles",
    hint: "One of your style attributes isn't working. Check colons, semicolons, spelling, and quotes. Use single quotes inside the style attribute.",
    test: ({ doc }) => brokenStyles(doc).length === 0,
  },
];
