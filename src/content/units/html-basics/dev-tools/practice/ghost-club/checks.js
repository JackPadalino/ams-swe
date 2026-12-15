// checks.js for the practice challenge "Ghost Club card" (Browser DevTools study guide).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.
// Practice starts from a bare HTML file, so every check is about what the
// student built. Labels say what the page should do, and hints point the way
// without giving the code: the goal picture is the only answer students see.

 import { brokenStyles, inlineStyle, numberNear, textOf } from "@/lib/checkHelpers";

 // The card: the <div> around the ghost picture.
 const cardOf = (doc) => [...doc.querySelectorAll("div")].find((div) => div.querySelector("img"));
 // The ghost picture as the browser drew it.
 const ghostIn = (preview) => [...preview.querySelectorAll("img")].find((img) => /ghost\.svg/i.test(img.src));

 export default [
   {
     label: "A card wraps the picture, heading and lists",
     hint: "Which element is an invisible box for grouping other elements? Put it around everything.",
     test: ({ doc }) => cardOf(doc) !== undefined && /ghost club/i.test(textOf(cardOf(doc).querySelector("h1, h2, h3"))) && cardOf(doc).querySelectorAll("li").length >= 7,
   },
   {
     label: "The members have bullets and the rules have numbers",
     hint: "Members can go in any order, but rules are numbered. Which list is which?",
     test: ({ doc }) =>
       [...doc.querySelectorAll("ul")].some((ul) => /casper/i.test(textOf(ul))) && [...doc.querySelectorAll("ol")].some((ol) => /sunrise/i.test(textOf(ol))),
   },
   {
     label: "The card is 300px wide, white, with a border and space inside",
     hint: "Check the Boxes part of the Style It Inline study guide: width, background-color, border and padding.",
     test: ({ doc }) => {
       const card = cardOf(doc);
       return inlineStyle(card, "width") === "300px" && (inlineStyle(card, "background-color") !== "" || inlineStyle(card, "background") !== "") && !["", "none"].includes(inlineStyle(card, "border-top-style")) && inlineStyle(card, "padding-top") !== "";
     },
   },
   {
     label: "The card has a hard shadow",
     hint: "Look at Shadows in this study guide. A shadow with no blur looks hard, like the picture.",
     test: ({ doc }) => !["", "none"].includes(inlineStyle(cardOf(doc), "box-shadow")),
   },
   {
     label: "The ghost is 45% as wide as the card",
     hint: "Set the picture's width as a percent, not px.",
     test: ({ doc }) => inlineStyle(doc.querySelector("img"), "width") === "45%",
   },
   {
     label: "The browser understands all of your styles",
     hint: "One of your style attributes isn't working. Check colons, semicolons and spelling.",
     test: ({ doc }) => brokenStyles(doc).length === 0,
   },
   {
     question: "items",
     label: "Counts the list items with the Console",
     hint: "Open your page in its own tab, then open the Console. This study guide's Console commands table has a command that counts list items.",
     test: ({ answers, preview }) => numberNear(answers.items ?? "", preview.querySelectorAll("li").length, 0),
   },
   {
     question: "width",
     label: "Finds the picture's real width",
     hint: "Inspect the ghost picture, then open the Computed tab next to Styles. Look for width.",
     test: ({ answers, preview }) => ghostIn(preview) !== undefined && numberNear(answers.width ?? "", ghostIn(preview).getBoundingClientRect().width, 1),
   },
 ];
