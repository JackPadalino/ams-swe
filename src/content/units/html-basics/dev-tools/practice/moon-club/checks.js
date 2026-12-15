// checks.js for the practice challenge "Moon Club page" (Browser DevTools study guide).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.
// Practice starts from a bare HTML file, so every check is about what the
// student built. Labels say what the page should do, and hints point the way
// without giving the code: the goal picture is the only answer students see.

 import { brokenStyles, inlineStyle, numberNear, textOf } from "@/lib/checkHelpers";

 export default [
   {
     label: "The page is dark blue with white words",
     hint: "Put both colors on the element that holds everything on the page. One property colors the background, another colors the words.",
     test: ({ doc }) => (inlineStyle(doc.body, "background-color") !== "" || inlineStyle(doc.body, "background") !== "") && inlineStyle(doc.body, "color") !== "",
   },
   {
     label: "The title is gold",
     hint: "Gold is one of the color names CSS knows. Put it on the title.",
     test: ({ doc }) => /moon club/i.test(textOf(doc.querySelector("h1"))) && inlineStyle(doc.querySelector("h1"), "color") !== "",
   },
   {
     label: "Zork's picture shows up, 110px wide",
     hint: "Check the picture's path letter by letter, then set how wide it is.",
     test: ({ preview }) => [...preview.querySelectorAll("img")].some((img) => /alien\.svg/i.test(img.src) && img.naturalWidth > 0 && Math.round(img.getBoundingClientRect().width) === 110),
   },
   {
     label: "Only \"Thursday night\" is slanted",
     hint: "One tag makes text slanted (italic). Close it right after \"night\".",
     test: ({ doc }) => {
       const slanted = doc.querySelectorAll("i, em");
       return slanted.length === 1 && /^thursday night$/i.test(textOf(slanted[0]));
     },
   },
   {
     label: "The things to bring are a list with bullets",
     hint: "Which kind of list uses bullets? Each thing needs its own tag inside it.",
     test: ({ doc }) => [...doc.querySelectorAll("ul")].some((ul) => ul.querySelectorAll("li").length >= 3 && /cocoa/i.test(textOf(ul))),
   },
   {
     label: "The link goes to the Moon page",
     hint: "Copy the address exactly into the link's attribute. Inspect the link to see what the browser got.",
     test: ({ doc }) => [...doc.querySelectorAll("a")].some((a) => /^https:\/\/en\.wikipedia\.org\/wiki\/Moon\/?$/i.test(a.getAttribute("href") ?? "")),
   },
   {
     label: "The browser understands all of your styles",
     hint: "One of your style attributes isn't working. Check colons, semicolons and spelling.",
     test: ({ doc }) => brokenStyles(doc).length === 0,
   },
   {
     question: "h1size",
     label: "Reads the title's size in the Computed tab",
     hint: "Right-click your title in the preview and choose Inspect. Click Computed next to Styles, and find font-size.",
     test: ({ answers, preview }) => numberNear(answers.h1size ?? "", parseFloat(preview.defaultView.getComputedStyle(preview.querySelector("h1")).fontSize), 0.5),
   },
 ];
