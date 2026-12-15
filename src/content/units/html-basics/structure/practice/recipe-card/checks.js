// checks.js for the practice challenge "Trail mix recipe" (Structure & Text study guide).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.
// Practice starts from a bare HTML file, so every check is about what the
// student built. Labels say what the page should do, and hints point the way
// without giving the code: the goal picture is the only answer students see.

 import { textOf } from "@/lib/checkHelpers";

 export default [
   {
     label: "The recipe's name is the main heading",
     hint: "Which heading is the biggest, for the most important title on a page?",
     test: ({ doc }) => /trail mix/i.test(textOf(doc.querySelector("h1"))),
   },
   {
     label: "Each part of the recipe has its own heading, one size smaller",
     hint: "\"What you need\" and \"How to make it\" are sections under the main title. Which heading size comes next?",
     test: ({ doc }) => [...doc.querySelectorAll("h2")].filter((h) => /need|make/i.test(textOf(h))).length >= 2,
   },
   {
     label: "The ingredients are a list with bullets",
     hint: "Ingredients can go in any order. Which kind of list uses bullets? Each item needs its own tag inside it.",
     test: ({ doc }) => [...doc.querySelectorAll("ul")].some((ul) => ul.querySelectorAll("li").length >= 4 && /peanuts/i.test(textOf(ul))),
   },
   {
     label: "The steps are a numbered list",
     hint: "Steps have to happen in order. Which kind of list counts for you?",
     test: ({ doc }) => [...doc.querySelectorAll("ol")].some((ol) => ol.querySelectorAll("li").length >= 3 && /stir/i.test(textOf(ol))),
   },
 ];
