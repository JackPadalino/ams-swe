// checks.js for "Lists" (Structure & Text).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.

import { inYourTurn, tagCounts, textOf } from "@/lib/checkHelpers";

// Only the YOUR TURN part counts, so the example lists can't pass these.

// How many <li> are directly inside a list.
const itemsIn = (list) => [...list.children].filter((el) => el.tagName === "LI").length;

export default [
  {
    label: "A bulleted list (<ul>) has at least 3 items",
    hint: "Under Interests, make a <ul> and put three <li> elements directly inside it.",
    test: ({ doc }) => inYourTurn(doc, "ul").some((ul) => itemsIn(ul) >= 3),
  },
  {
    label: "There's an <h2> for your Top Friends",
    hint: "Add a section heading with the word Friends in it.",
    test: ({ doc }) => inYourTurn(doc, "h2").some((h) => textOf(h).toLowerCase().includes("friend")),
  },
  {
    label: "A numbered list (<ol>) has at least 4 items",
    hint: "Use <ol> for a ranked list, with four <li> elements inside.",
    test: ({ doc }) => inYourTurn(doc, "ol").some((ol) => itemsIn(ol) >= 4),
  },
  {
    label: "Every <li> is inside a <ul> or <ol>",
    hint: "List items can't be on their own. Check that each <li> is between a list's opening and closing tags.",
    test: ({ doc }) => [...doc.querySelectorAll("li")].every((li) => ["UL", "OL"].includes(li.parentElement?.tagName)),
  },
  {
    label: "Every list has its closing tag",
    hint: "Each <ul> needs a </ul> and each <ol> needs an </ol>.",
    test: ({ html }) => ["ul", "ol"].every((tag) => {
      const { open, close } = tagCounts(html, tag);
      return open === close;
    }),
  },
];
