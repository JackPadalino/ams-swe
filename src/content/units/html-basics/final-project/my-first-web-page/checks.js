// checks.js for "My first web page" (Capstone Project).
//
// Exports (default): the capstone's requirements, all checked at once (no hints; each links back to a lesson to review).
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.

import { brokenStyles, elementsWithStyle, inlineStyle, tagCounts, textOf, wordCount } from "@/lib/checkHelpers";

// Capstone requirements. There are no hints: `review` is the lesson (inside
// this unit) a student can go back to if they need a refresher.

// Link text that doesn't say where the link goes.
const VAGUE = ["click here", "here", "link", "this", "click"];
// How many <li> are directly inside a list.
const itemsIn = (list) => [...list.children].filter((el) => el.tagName === "LI").length;
// The first <h2> whose text includes a word.
const h2With = (doc, word) => [...doc.querySelectorAll("h2")].find((h) => textOf(h).toLowerCase().includes(word));
// A link to a real website with text that describes it.
const goodLink = (a) => {
  const text = textOf(a).toLowerCase();
  return /^https?:\/\//i.test(a.getAttribute("href").trim()) && text.length >= 3 && !VAGUE.includes(text) && !/^https?:|^www\./.test(text);
};
// Whether an element has a border, or a background color.
const hasBorder = (el) => !["", "none"].includes(inlineStyle(el, "border-top-style"));
// Whether an element has a background color.
const hasBackground = (el) => inlineStyle(el, "background-color") !== "" || inlineStyle(el, "background") !== "";

export default [
  {
    label: "Your page has its own title in the browser tab",
    review: "what-is-html/html-files",
    test: ({ doc }) => !["", "My Page"].includes(textOf(doc.querySelector("title"))),
  },
  {
    label: "Exactly one <h1>, with your name in it",
    review: "structure/headings",
    test: ({ doc }) => doc.querySelectorAll("h1").length === 1 && !["", "Your Name Here"].includes(textOf(doc.querySelector("h1"))),
  },
  {
    label: "A mood line: a paragraph that starts with \"Mood:\"",
    review: "what-is-html/tags-and-elements",
    test: ({ doc }) => [...doc.querySelectorAll("p")].some((p) => /^mood\s*:/i.test(textOf(p))),
  },
  {
    label: "An About Me section (<h2>) followed by a paragraph of at least 20 words",
    review: "structure/headings",
    test: ({ doc }) => {
      const next = h2With(doc, "about")?.nextElementSibling;
      return next?.tagName === "P" && wordCount(next) >= 20;
    },
  },
  {
    label: "At least 4 sections, each with an <h2> heading",
    review: "structure/headings",
    test: ({ doc }) => doc.querySelectorAll("h2").length >= 4,
  },
  {
    label: "A bulleted list (<ul>) with at least 3 items",
    review: "structure/lists",
    test: ({ doc }) => [...doc.querySelectorAll("ul")].some((ul) => itemsIn(ul) >= 3),
  },
  {
    label: "A Top Friends section with a numbered list (<ol>) of at least 4",
    review: "structure/lists",
    test: ({ doc }) => h2With(doc, "friend") !== undefined && [...doc.querySelectorAll("ol")].some((ol) => itemsIn(ol) >= 4),
  },
  {
    label: "<b> and <em> are both used somewhere",
    review: "what-is-html/tags-and-elements",
    test: ({ doc }) => doc.querySelector("b") !== null && doc.querySelector("em") !== null,
  },
  {
    label: "A profile picture that shows up, with alt text that describes it",
    review: "structure/links-and-images",
    test: ({ doc, preview }) =>
      [...doc.querySelectorAll("img")].some((img) => (img.getAttribute("alt") ?? "").trim().length >= 3) &&
      [...preview.querySelectorAll("img")].some((img) => img.complete && img.naturalWidth > 0),
  },
  {
    label: "At least 2 links to other websites, with words that describe where they go",
    review: "structure/links-and-images",
    test: ({ doc }) => [...doc.querySelectorAll("a[href]")].filter(goodLink).length >= 2,
  },
  {
    label: "The whole page has a background color",
    review: "inline-styles/style-attribute",
    test: ({ doc }) => hasBackground(doc.body),
  },
  {
    label: "You chose a font-family, and your <h1> has a font-size",
    review: "inline-styles/text-styles",
    test: ({ doc }) => elementsWithStyle(doc, "font-family").length > 0 && inlineStyle(doc.querySelector("h1"), "font-size") !== "",
  },
  {
    label: "Something is centered with text-align",
    review: "inline-styles/text-styles",
    test: ({ doc }) => elementsWithStyle(doc, "text-align").some((el) => inlineStyle(el, "text-align") === "center"),
  },
  {
    label: "A profile card: a <div> around your picture with a background color, border and padding",
    review: "inline-styles/boxes",
    test: ({ doc }) =>
      [...doc.querySelectorAll("div")].some((div) => div.querySelector("img") && hasBackground(div) && hasBorder(div) && inlineStyle(div, "padding-top") !== ""),
  },
  {
    label: "Your picture has rounded corners",
    review: "inline-styles/boxes",
    test: ({ doc }) => [...doc.querySelectorAll("img")].some((img) => inlineStyle(img, "border-top-left-radius") !== ""),
  },
  {
    label: "Something has a box-shadow",
    review: "dev-tools/live-editing",
    test: ({ doc }) => elementsWithStyle(doc, "box-shadow").length > 0,
  },
  {
    label: "At least 12 elements are styled",
    review: "inline-styles/style-attribute",
    test: ({ doc }) => doc.querySelectorAll("[style]").length >= 12,
  },
  {
    label: "Every tag is closed and every style works",
    review: "what-is-html/tags-and-elements",
    test: ({ doc, html }) =>
      brokenStyles(doc).length === 0 &&
      ["p", "ul", "ol", "a", "div", "h1", "h2", "b", "em"].every((tag) => {
        const { open, close } = tagCounts(html, tag);
        return open === close;
      }),
  },
];
