// checks.js for the practice challenge "The lunch line poem" (What is HTML? study guide).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.
// Practice starts from a bare HTML file, so every check is about what the
// student built. Labels say what the page should do, and hints point the way
// without giving the code: the goal picture is the only answer students see.

 import { textOf } from "@/lib/checkHelpers";

 // The file's lines.
 const lines = (html) => html.split("\n");
 // How far a line is indented (a tab counts as two spaces).
 const indentOf = (line) => line.match(/^[ \t]*/)[0].replaceAll("\t", "  ").length;
 // The first line matching a pattern.
 const lineWith = (html, pattern) => lines(html).find((line) => pattern.test(line));
 // Whether the line with `inner` is indented more than the line with `outer`.
 const deeper = (html, inner, outer) => {
   const i = lineWith(html, inner);
   const o = lineWith(html, outer);
   return i !== undefined && o !== undefined && indentOf(i) > indentOf(o);
 };

 // The paragraph with the poem in it.
 const poemOf = (doc) => [...doc.querySelectorAll("p")].find((p) => /pizza/i.test(textOf(p)));

 export default [
   {
     label: "The Lunch Line is the main heading",
     hint: "Use the biggest heading for the page's title.",
     test: ({ doc }) => /lunch line/i.test(textOf(doc.querySelector("h1"))),
   },
   {
     label: "A line goes across the page between the heading and the poem",
     hint: "Which empty element draws a line across the page?",
     test: ({ doc }) => doc.querySelector("h1 ~ hr") !== null && doc.querySelector("hr ~ p") !== null,
   },
   {
     label: "The whole poem is in one paragraph",
     hint: "Put all four lines of the poem inside a single paragraph, from \"The line is long\" to \"I knew they would.\"",
     test: ({ doc }) => poemOf(doc) !== undefined && /line is long/i.test(textOf(poemOf(doc))) && /knew they would/i.test(textOf(poemOf(doc))),
   },
   {
     label: "The poem shows on four lines",
     hint: "One empty element starts a new line without starting a new paragraph. You need one at the end of each line except the last.",
     test: ({ doc }) => poemOf(doc).querySelectorAll("br").length >= 3,
   },
   {
     label: "Each element starts its own line",
     hint: "Look for a line of code with two elements on it. Press Enter between them.",
     test: ({ html }) => lines(html).every((line) => (line.match(/<(h1|p|hr)\b/gi) ?? []).length <= 1),
   },
   {
     label: "Your code is indented to show what's inside what",
     hint: "Look at the readable code habits in this study guide. Anything inside another element goes in two more spaces.",
     test: ({ html }) =>
       deeper(html, /<head>/i, /<html>/i) &&
       deeper(html, /<body>/i, /<html>/i) &&
       deeper(html, /<h1/i, /<body>/i) &&
       deeper(html, /<p/i, /<body>/i),
   },
   {
     label: "A comment says who made the page",
     hint: "Comments are notes for people reading the code, and the browser skips them. How does a comment start and end?",
     test: ({ html }) => /<body[^>]*>\s*<!--\s*\S[\s\S]*?-->/i.test(html),
   },
 ];
