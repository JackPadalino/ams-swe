// Small helpers for writing lesson checks (checks.js in each lesson folder).
//
// A lesson's checks.js exports a list of checks:
//
//   export default [
//     {
//       label: "Your page has an <h1>",          // shown to the student as a task
//       hint: "Add an <h1> inside <body>.",       // shown when it fails; a nudge, never the answer
//       test: ({ doc, html, preview, answers }) => doc.querySelector("h1") !== null,
//     },
//     {
//       question: "browser",                      // grades a question from lesson.json:
//       label: "Knows what reads HTML",           // the student sees the question and an
//       hint: "You're using one right now.",      // answer box instead of the label, and
//       test: ({ answers }) => …,                 // the hint shows under the box
//     },
//   ];
//
// test() gets:
//   doc      the student's index.html, parsed (a Document you can query)
//   html     the raw text of index.html
//   preview  the rendered preview page (a live Document: sizes, loaded images)
//   answers  { [questionId]: what the student typed } for the lesson's questions
// It returns true (pass) or false (fail).
//
// Practice files with examples at the top should check only the YOUR TURN
// part: see yourTurn() and inYourTurn() at the bottom of this file.

// Text inside an element with extra spaces squashed. "" for null.
export function textOf(el) {
  return (el?.textContent ?? "").replace(/\s+/g, " ").trim();
}

export function wordCount(el) {
  const text = textOf(el);
  return text ? text.split(" ").length : 0;
}

// An inline style value set with style="...", or "" if it isn't set.
export function inlineStyle(el, property) {
  return el?.style?.getPropertyValue(property) ?? "";
}

// Every element in <body> (and <body> itself) with an inline style property set.
export function elementsWithStyle(doc, property) {
  return [doc.body, ...doc.body.querySelectorAll("*")].filter((el) => inlineStyle(el, property) !== "");
}

// Elements whose style="..." couldn't be understood at all (usually a missing
// colon or a misspelled property).
export function brokenStyles(doc) {
  return [...doc.querySelectorAll("[style]")].filter((el) => el.getAttribute("style").trim() !== "" && el.style.length === 0);
}

// How many opening vs closing tags of one kind appear in the raw HTML.
export function tagCounts(html, tag) {
  const open = (html.match(new RegExp(`<${tag}(\\s[^>]*)?>`, "gi")) ?? []).length;
  const close = (html.match(new RegExp(`</${tag}\\s*>`, "gi")) ?? []).length;
  return { open, close };
}

// Lowercase, trims, and drops quotes/periods so "HTML." matches "html".
export function normalize(answer = "") {
  return answer.toLowerCase().replace(/["'`.!]/g, "").replace(/\s+/g, " ").trim();
}

// True if the answer is a number within `tolerance` of `expected`. "120px" counts as 120.
export function numberNear(answer = "", expected, tolerance = 1) {
  const n = parseFloat(answer.replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) && Math.abs(n - expected) <= tolerance;
}

// Lesson practice files start with examples, then a <!-- YOUR TURN --> comment
// where students do the challenge. Returns every element after that comment
// (at any depth), so checks can ignore the examples. Works on `doc` or
// `preview`. Empty if the comment is missing.
export function yourTurn(doc) {
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_COMMENT);
  let marker = null;
  while (walker.nextNode()) {
    if (/your turn/i.test(walker.currentNode.nodeValue)) marker = walker.currentNode;
  }
  if (!marker) return [];
  return [...doc.body.querySelectorAll("*")].filter((el) => marker.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING);
}

// The elements in the YOUR TURN part that match a CSS selector.
export function inYourTurn(doc, selector) {
  return yourTurn(doc).filter((el) => el.matches(selector));
}
