// checks.js for "Dev Skills: Debugging" (Browser DevTools).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.

import { inlineStyle, normalize, tagCounts } from "@/lib/checkHelpers";
import { findSyntaxError } from "@/lib/findSyntaxError";

// Dev Skills: debugging. Two questions about debugging tools, then one check
// per bug in Jordan's page, then a last check that no HTML mistakes are left.
export default [
  {
    question: "panel",
    label: "Knows the DevTools panel that shows HTML",
    hint: "Open DevTools and look at the tabs along the top. The one you used to inspect elements in the DevTools lessons.",
    test: ({ answers }) => ["elements", "element", "elements panel", "the elements panel"].includes(normalize(answers.panel)),
  },
  {
    question: "colon",
    label: "Knows what goes between a CSS property and its value",
    hint: "Look at any style you've written, like color: red; What comes right after color?",
    test: ({ answers }) => [":", "colon", "a colon"].includes(normalize(answers.colon)),
  },
  {
    label: "Bug 1 fixed: the page has its background color and font",
    hint: "Inspect <body>. In the Styles pane, its styles are crossed out. Compare them with property: value; carefully.",
    test: ({ doc }) => inlineStyle(doc.body, "background-color") !== "" && inlineStyle(doc.body, "font-family") !== "",
  },
  {
    label: "Bug 2 fixed: the big title is purple",
    hint: "Inspect the <h1>. Its style is crossed out. Is the property name spelled the way CSS spells it?",
    test: ({ doc }) => inlineStyle(doc.querySelector("h1"), "color") !== "",
  },
  {
    label: "Bug 3 fixed: the robot picture shows up",
    hint: "Inspect the broken picture and compare its src with the avatar file names you know. Capital letters count.",
    test: ({ preview }) => [...preview.querySelectorAll("img")].some((img) => img.complete && img.naturalWidth > 0),
  },
  {
    label: "Bug 4 fixed: only \"video games\" is bold",
    hint: "Inspect the bold text after the first paragraph. Which tag did Jordan open but never close?",
    test: ({ html }) => {
      const { open, close } = tagCounts(html, "b");
      return open > 0 && open === close;
    },
  },
  {
    label: "Bug 5 fixed: the games list has bullets",
    hint: "Look closely at the tag around the games. Is it really the tag for a bulleted list?",
    test: ({ doc }) => !doc.querySelector("lu") && [...doc.querySelectorAll("ul")].some((ul) => ul.querySelectorAll(":scope > li").length >= 3),
  },
  {
    label: "Bug 6 fixed: the NASA link goes to NASA",
    hint: "Hover over the link in the preview, or inspect it. What does every link to another website need at the start of its href?",
    test: ({ doc }) => [...doc.querySelectorAll("a[href]")].some((a) => /^https?:\/\/(www\.)?nasa\.gov/i.test(a.getAttribute("href").trim())),
  },
  {
    label: "No HTML mistakes are left anywhere",
    hint: "Read through the whole page once more, tag by tag. Every tag that opens should close, in order.",
    test: ({ html }) => findSyntaxError(html) === null,
  },
];
