// checks.js for "Tags and elements" (What is HTML?).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.

import { inYourTurn, tagCounts, textOf } from "@/lib/checkHelpers";

// Only the YOUR TURN part counts, so the examples at the top can't pass these.

// The student's mood line: a paragraph in YOUR TURN that starts with "Mood:".
const moodLine = (doc) => inYourTurn(doc, "p").find((p) => /^mood\s*:/i.test(textOf(p)));

export default [
  {
    label: "Under My Profile, there's a paragraph that starts with \"Mood:\"",
    hint: "Below <h2>My Profile</h2>, add a new <p> whose text starts with Mood: (for example, Mood: excited).",
    test: ({ doc }) => moodLine(doc) !== undefined,
  },
  {
    label: "A word in your mood line is <b>",
    hint: "Inside your mood paragraph, wrap one word with <b> and </b>, like the pizza example.",
    test: ({ doc }) => textOf(moodLine(doc)?.querySelector("b")) !== "",
  },
  {
    label: "A word in your mood line is <em>",
    hint: "Inside your mood paragraph, wrap a different word with <em> and </em>.",
    test: ({ doc }) => textOf(moodLine(doc)?.querySelector("em")) !== "",
  },
  {
    label: "There's an <hr> under your mood line",
    hint: "Put an <hr> after your mood paragraph's closing </p>. Remember, hr has no closing tag.",
    test: ({ doc }) => {
      const mood = moodLine(doc);
      return mood !== undefined && inYourTurn(doc, "hr").some((hr) => mood.compareDocumentPosition(hr) & Node.DOCUMENT_POSITION_FOLLOWING);
    },
  },
  {
    label: "Every <p> has a closing </p>",
    hint: "Count your <p> opening tags and </p> closing tags. They should match.",
    test: ({ html }) => {
      const { open, close } = tagCounts(html, "p");
      return open > 0 && open === close;
    },
  },
];
