// checks.js for the practice challenge "Freddy's trading card" (Style It Inline study guide).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.
// Practice starts from a bare HTML file, so every check is about what the
// student built. Labels say what the page should do, and hints point the way
// without giving the code: the goal picture is the only answer students see.

 import { brokenStyles, inlineStyle, textOf } from "@/lib/checkHelpers";

 // The card: a <div> around Freddy's picture and name.
 const cardOf = (doc) => [...doc.querySelectorAll("div")].find((div) => div.querySelector("img") && /freddy/i.test(textOf(div)));

 export default [
   {
     label: "Freddy's picture shows up",
     hint: "Check the picture's path in the notes, letter by letter.",
     test: ({ preview }) => [...preview.querySelectorAll("img")].some((img) => /frog\.svg/i.test(img.src) && img.complete && img.naturalWidth > 0),
   },
   {
     label: "Freddy's name is a heading, and his stats are on the card",
     hint: "Pick a heading size for the name, then put each stat in its own paragraph.",
     test: ({ doc }) => /freddy/i.test(textOf(doc.querySelector("h1, h2, h3"))) && /jump/i.test(textOf(doc.body)) && /sing/i.test(textOf(doc.body)),
   },
   {
     label: "A box wraps the whole card",
     hint: "Which element is an invisible box for grouping other elements? Put it around the picture, the name and the stats.",
     test: ({ doc }) => cardOf(doc) !== undefined && /sing/i.test(textOf(cardOf(doc))),
   },
   {
     label: "The card is narrow, not the whole page wide",
     hint: "Every box can be given a size. Which property sets how wide it is?",
     test: ({ doc }) => inlineStyle(cardOf(doc), "width") !== "" || inlineStyle(cardOf(doc), "max-width") !== "",
   },
   {
     label: "The card has a border",
     hint: "A border needs three things: how thick, what kind of line, and what color.",
     test: ({ doc }) => !["", "none"].includes(inlineStyle(cardOf(doc), "border-top-style")),
   },
   {
     label: "The card's corners are rounded",
     hint: "Check the Boxes table in this study guide for the property that rounds corners.",
     test: ({ doc }) => inlineStyle(cardOf(doc), "border-top-left-radius") !== "",
   },
   {
     label: "There's space between the card's border and what's inside",
     hint: "Space inside a border and space outside it are two different properties. You want the inside one.",
     test: ({ doc }) => inlineStyle(cardOf(doc), "padding-top") !== "",
   },
   {
     label: "The card has its own background color",
     hint: "Put the background on the card's box, not on <body>.",
     test: ({ doc }) => inlineStyle(cardOf(doc), "background-color") !== "" || inlineStyle(cardOf(doc), "background") !== "",
   },
   {
     label: "Freddy's picture is a circle",
     hint: "Round the picture's corners as far as they go. Which value turns a square into a circle?",
     test: ({ doc }) => [...doc.querySelectorAll("img")].some((img) => inlineStyle(img, "border-top-left-radius") === "50%"),
   },
   {
     label: "The browser understands all of your styles",
     hint: "One of your style attributes isn't working. Check colons, semicolons and spelling.",
     test: ({ doc }) => brokenStyles(doc).length === 0,
   },
 ];
