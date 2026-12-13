// checks.js for "Dev Skills: Writing Readable Code" (What is HTML?).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.

import { textOf } from "@/lib/checkHelpers";
import { findSyntaxError } from "@/lib/findSyntaxError";

// Dev Skills: readable code. Two questions, then checks on how Sam's page is
// written (lines, indentation, comments), and that nothing on it changed.

// The file's lines.
const lines = (html) => html.split("\n");
// How far a line is indented. A tab counts as two spaces, like it looks in
// the editor, so code indented with tabs (or a mix) passes too.
const indentOf = (line) => line.match(/^[ \t]*/)[0].replaceAll("\t", "  ").length;
// The first line matching a pattern.
const lineWith = (html, pattern) => lines(html).find((line) => pattern.test(line));
// Whether the line with `inner` is indented more than the line with `outer`.
const deeper = (html, inner, outer) => {
  const i = lineWith(html, inner);
  const o = lineWith(html, outer);
  return i !== undefined && o !== undefined && indentOf(i) > indentOf(o);
};

export default [
  {
    question: "comments",
    label: "Knows what the browser does with comments",
    hint: "Lesson 2 said what happens to comments. Do they ever show up on the page?",
    test: ({ answers }) => /ignore|skip|nothing|doesn.?t show|not show|hide|won.?t show|never show|doesn.?t display|not display/i.test(answers.comments ?? ""),
  },
  {
    question: "indent",
    label: "Explains why developers indent code",
    hint: "Think about what indenting shows you: which parts are where?",
    test: ({ answers }) => /inside|nest|read|see|organi[sz]|which|where|part|understand|clear|neat/i.test(answers.indent ?? "") && (answers.indent ?? "").trim().split(/\s+/).length >= 4,
  },
  {
    label: "Every element is on its own line",
    hint: "Find the long line near the top of <body>. Press Enter between each element so each one starts its own line.",
    test: ({ html }) => lines(html).every((line) => (line.match(/<(h1|p|hr)\b/gi) ?? []).length <= 1),
  },
  {
    label: "<head> and <body> are indented inside <html>",
    hint: "Add two spaces before <head>, </head>, <body> and </body>.",
    test: ({ html }) => deeper(html, /<head>/i, /<html>/i) && deeper(html, /<body>/i, /<html>/i),
  },
  {
    label: "Everything in <head> and <body> is indented one more level",
    hint: "The <title> goes in two more spaces than <head>. Each line inside <body> goes in two more spaces than <body>.",
    test: ({ html }) =>
      deeper(html, /<title>/i, /<head>/i) &&
      lines(html)
        .filter((line) => /^\s*<(h1|p|hr)\b/i.test(line))
        .every((line) => indentOf(line) > indentOf(lineWith(html, /<body>/i))),
  },
  {
    label: "At least two comments label parts of the page",
    hint: "Inside <body>, add comments like <!-- Mood --> above the parts of the page they describe.",
    test: ({ doc }) => {
      const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_COMMENT);
      let count = 0;
      while (walker.nextNode()) if (walker.currentNode.nodeValue.trim()) count++;
      return count >= 2;
    },
  },
  {
    label: "The page still shows everything it did",
    hint: "Did something get deleted while you were cleaning up? Sam's page has a heading, three paragraphs and a line.",
    test: ({ doc }) =>
      textOf(doc.querySelector("h1")) === "Sam's Page" &&
      doc.querySelectorAll("p").length === 3 &&
      doc.querySelector("hr") !== null &&
      doc.querySelector("p em") !== null &&
      doc.querySelector("p b") !== null,
  },
  {
    label: "No HTML mistakes",
    hint: "Read your cleaned-up page tag by tag. Every tag that opens should close, in order.",
    test: ({ html }) => findSyntaxError(html) === null,
  },
];
