// checks.js for the practice challenge "Whiskers' profile" (Structure & Text study guide).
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
     label: "Whiskers' name is the main heading",
     hint: "Use the biggest heading for the most important title on the page.",
     test: ({ doc }) => /whiskers/i.test(textOf(doc.querySelector("h1"))),
   },
   {
     label: "Whiskers' picture shows up",
     hint: "An image needs an attribute that says where the picture is. Check the file's path, letter by letter.",
     test: ({ preview }) => [...preview.querySelectorAll("img")].some((img) => /cat\.svg/i.test(img.src) && img.complete && img.naturalWidth > 0),
   },
   {
     label: "The picture is described for people who can't see it",
     hint: "Images have a second attribute with words describing the picture. Screen readers read it out loud.",
     test: ({ doc }) => [...doc.querySelectorAll("img")].some((img) => (img.getAttribute("alt") ?? "").trim().length >= 3),
   },
   {
     label: "The sentence about Whiskers is on the page",
     hint: "Put the About sentence in a paragraph.",
     test: ({ doc }) => [...doc.querySelectorAll("p")].some((p) => /naps/i.test(textOf(p))),
   },
   {
     label: "The most important fact is highlighted",
     hint: "In this module you looked up a tag that works like a highlighter pen. Check \"Tags you researched\" above.",
     test: ({ doc }) => /mouse/i.test(textOf(doc.querySelector("mark"))),
   },
   {
     label: "The favorite saying is set apart as a quote",
     hint: "One of the tags you researched sets a long quote apart in its own block.",
     test: ({ doc }) => /fits/i.test(textOf(doc.querySelector("blockquote"))),
   },
   {
     label: "The link goes to the cat page on Wikipedia",
     hint: "A link's address goes in an attribute. Copy the address from the notes exactly.",
     test: ({ doc }) => [...doc.querySelectorAll("a")].some((a) => /^https:\/\/en\.wikipedia\.org\/wiki\/Cat\/?$/i.test(a.getAttribute("href") ?? "")),
   },
   {
     label: "The link's words say Learn more about cats",
     hint: "The words you click go between the link's opening and closing tags, not the address.",
     test: ({ doc }) => [...doc.querySelectorAll("a")].some((a) => /learn more about cats/i.test(textOf(a))),
   },
 ];
