// checks.js for "Dev Skills: Asking Questions, Doing Research" (Structure & Text).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.

import { inYourTurn, namesTag, searchQuestionTip, tagCounts, textOf, wordCount } from "@/lib/checkHelpers";

// Dev Skills: for each mission, a search question, the answer they found,
// then the code. Search questions get a specific tip right away.

// A check for one search question, using searchQuestionTip's rules for what makes it good.
const searchCheck = (id, rules) => ({
  question: id,
  label: "Writes a good search question",
  test: ({ answers }) => searchQuestionTip(answers[id], rules) === null,
  tip: ({ answers }) => searchQuestionTip(answers[id], rules),
});

export default [
  searchCheck("searchMark", { topic: ["highlight"], example: "highlight text", answer: /<\s*mark|\bmark (tag|element)/i }),
  {
    question: "mark",
    label: "Found the tag that highlights text",
    hint: "Search the question you wrote above. You're looking for a short tag name.",
    test: ({ answers }) => namesTag(answers.mark, "mark"),
  },
  searchCheck("searchQuote", { topic: ["quote", "quotation"], example: "show a long quote", answer: /blockquote/i }),
  {
    question: "blockquote",
    label: "Found the tag for a long quote",
    hint: "Search the question you wrote above. The tag name is two words smashed together.",
    test: ({ answers }) => namesTag(answers.blockquote, "blockquote"),
  },
  searchCheck("searchSup", {
    topic: ["raised", "superscript", "above", "exponent", "power", "up high", "higher", "top"],
    example: "make small raised text",
    answer: /<\s*sup|\bsup (tag|element)/i,
  }),
  {
    question: "sup",
    label: "Found the tag for raised text",
    hint: "Search the question you wrote above. Raised text has a special name that starts with \"super\".",
    test: ({ answers }) => namesTag(answers.sup, "sup"),
  },
  {
    label: "Some words in a paragraph are highlighted",
    hint: "Use the highlight tag you found around a few words inside a <p> below YOUR TURN.",
    test: ({ doc }) => inYourTurn(doc, "p mark").some((m) => textOf(m) !== ""),
  },
  {
    label: "A long quote (5+ words) is set apart in its own block",
    hint: "Use the quote tag you found, with a quote of at least 5 words inside it.",
    test: ({ doc }) => inYourTurn(doc, "blockquote").some((q) => wordCount(q) >= 5),
  },
  {
    label: "Some text is raised up, like the st in 1st",
    hint: "Use the raised-text tag you found around just the part that goes up, like 1<sup>…</sup>.",
    test: ({ doc }) => inYourTurn(doc, "sup").some((s) => textOf(s) !== ""),
  },
  {
    label: "All three tags are closed",
    hint: "Each new tag needs a closing tag after the words it wraps.",
    test: ({ html }) => ["mark", "blockquote", "sup"].every((tag) => {
      const { open, close } = tagCounts(html, tag);
      return open > 0 && open === close;
    }),
  },
];
