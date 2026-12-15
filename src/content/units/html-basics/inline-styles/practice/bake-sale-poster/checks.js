// checks.js for the practice challenge "Bake sale poster" (Style It Inline study guide).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.
// Practice starts from a bare HTML file, so every check is about what the
// student built. Labels say what the page should do, and hints point the way
// without giving the code: the goal picture is the only answer students see.

 import { brokenStyles, inlineStyle, textOf } from "@/lib/checkHelpers";

 // Whether every heading and paragraph is centered, by itself or by <body>.
 const allCentered = (doc) =>
   inlineStyle(doc.body, "text-align") === "center" || [...doc.querySelectorAll("h1, h2, p")].every((el) => inlineStyle(el, "text-align") === "center");

 export default [
   {
     label: "The poster has its title, heading and both lines",
     hint: "Use the biggest heading for \"Bake Sale!\", a smaller one for the day and room, and a paragraph for each of the last two lines.",
     test: ({ doc }) => /bake sale/i.test(textOf(doc.querySelector("h1"))) && doc.querySelector("h2") !== null && doc.querySelectorAll("p").length >= 2,
   },
   {
     label: "The whole page has a background color",
     hint: "Which element holds everything you see on the page? Give that one the background.",
     test: ({ doc }) => inlineStyle(doc.body, "background-color") !== "" || inlineStyle(doc.body, "background") !== "",
   },
   {
     label: "Everything is centered",
     hint: "One property lines up text left, center or right. Put it on the element that holds everything, and it all moves at once.",
     test: ({ doc }) => allCentered(doc),
   },
   {
     label: "The whole page uses one new font",
     hint: "Styles on <body> pass down to everything inside it. Which property picks the font?",
     test: ({ doc }) => inlineStyle(doc.body, "font-family") !== "",
   },
   {
     label: "The big title uses a hex color",
     hint: "Check the Colors part of this study guide: what does a hex color start with?",
     test: ({ doc }) => /(^|;)\s*color\s*:\s*#[0-9a-f]{3,8}\b/i.test(doc.querySelector("h1")?.getAttribute("style") ?? ""),
   },
   {
     label: "The big title is bigger than normal",
     hint: "Which property changes how big text is? Try a size in px, bigger than 32px.",
     test: ({ preview }) => parseFloat(preview.defaultView.getComputedStyle(preview.querySelector("h1")).fontSize) > 32,
   },
   {
     label: "The bottom line is smaller than the line above it",
     hint: "Change the size of the last paragraph only. Try a size in px.",
     test: ({ preview }) => {
       const ps = [...preview.querySelectorAll("p")];
       const size = (el) => parseFloat(preview.defaultView.getComputedStyle(el).fontSize);
       return ps.length >= 2 && size(ps[ps.length - 1]) < size(ps[ps.length - 2]);
     },
   },
   {
     label: "The browser understands all of your styles",
     hint: "One of your style attributes isn't working. Check colons, semicolons and spelling.",
     test: ({ doc }) => brokenStyles(doc).length === 0,
   },
 ];
