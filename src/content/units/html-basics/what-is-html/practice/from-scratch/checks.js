// checks.js for the practice challenge "My favorite snack" (What is HTML? study guide).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.
// Practice starts from a bare HTML file, so every check is about what the
// student built. Labels say what the page should do, and hints point the way
// without giving the code: the goal picture is the only answer students see.

 import { textOf } from "@/lib/checkHelpers";

 // The page's paragraphs that have words in them.
 const paragraphs = (doc) => [...doc.querySelectorAll("p")].filter((p) => textOf(p) !== "");

 export default [
   {
     label: "The browser tab says My Favorite Snack",
     hint: "The tab's name is set by an element in the part of the file that doesn't show on the page.",
     test: ({ doc }) => doc.title.trim().toLowerCase() === "my favorite snack",
   },
   {
     label: "A big main heading names your snack",
     hint: "There are six sizes of heading. Use the biggest one, inside <body>.",
     test: ({ doc }) => textOf(doc.body.querySelector("h1")) !== "",
   },
   {
     label: "Two paragraphs tell us about it",
     hint: "Each paragraph is its own element. Put each one inside <body>.",
     test: ({ doc }) => paragraphs(doc).length >= 2,
   },
   {
     label: "A line goes across the page between the paragraphs",
     hint: "One empty element draws a line across the page. Where does it go, compared to the two paragraphs?",
     test: ({ doc }) => {
       const [first, second] = paragraphs(doc);
       return [...doc.querySelectorAll("hr")].some(
         (hr) => first.compareDocumentPosition(hr) & Node.DOCUMENT_POSITION_FOLLOWING && hr.compareDocumentPosition(second) & Node.DOCUMENT_POSITION_FOLLOWING,
       );
     },
   },
 ];
