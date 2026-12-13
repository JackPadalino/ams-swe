// checks.js for "The style attribute" (Style It Inline).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.

import { brokenStyles, inlineStyle, inYourTurn } from "@/lib/checkHelpers";

// Except for <body>, only the YOUR TURN part counts, so the examples can't pass these.

export default [
  {
    label: "Your <body> has a background color",
    hint: "Add a style attribute to the <body> opening tag with background-color.",
    test: ({ doc }) => inlineStyle(doc.body, "background-color") !== "" || inlineStyle(doc.body, "background") !== "",
  },
  {
    label: "The My Profile heading has a text color",
    hint: "The property for text color is just color. Put it in a style attribute on the <h2>.",
    test: ({ doc }) => inYourTurn(doc, "h2").some((h) => inlineStyle(h, "color") !== ""),
  },
  {
    label: "At least 3 things below YOUR TURN have a style",
    hint: "Style two more things in your mini profile: the paragraph, the list, or a list item.",
    test: ({ doc }) => inYourTurn(doc, "[style]").length >= 3,
  },
  {
    label: "The browser understands all of your styles",
    hint: "One of your style attributes isn't working. Check for a missing colon, a misspelled property, or a color name that doesn't exist.",
    test: ({ doc }) => brokenStyles(doc).length === 0,
  },
];
