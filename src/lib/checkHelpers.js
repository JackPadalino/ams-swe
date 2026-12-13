// checkHelpers.js: small helpers for writing lesson checks (checks.js files).
//
// Exports: textOf, wordCount, inlineStyle, elementsWithStyle, brokenStyles,
// tagCounts, normalize, namesTag, numberNear, yourTurn, inYourTurn,
// searchQuestionTip. Each is described above its definition, and the format
// of a checks.js file is described just below.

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
//       question: "searchMark",                   // a search question (Dev Skills):
//       label: "Writes a good search question",   // tip() explains what to improve, and
//       test: ({ answers }) => !tip(answers),     // shows on the first wrong try instead
//       tip: ({ answers }) => searchQuestionTip(answers.searchMark, { … }),  // of "not quite"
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

// How many words are in an element's text.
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

// True if the answer names this tag, written as "ul", "<ul>" or "</ul>".
export function namesTag(answer = "", tag) {
  return normalize(answer).replace(/[<>/\s]/g, "") === tag;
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

// Is this a good search question, the way Dev Skills lessons teach them?
//   "How do I highlight text in HTML?"
// Returns null when it's good, or a tip saying what to improve.
//   topic:     words that show they named what they want, e.g. ["highlight"]
//   example:   what to suggest if they didn't, e.g. "highlight text"
//   answer:    a pattern that would mean they already know the answer, e.g. /<\s*mark|mark tag/i
//   languages: what counts as naming the language (default html and css)
export function searchQuestionTip(text = "", { topic, example, answer, languages = ["html", "css"] }) {
  const question = text.trim();
  const words = question.split(/\s+/).filter(Boolean);
  if (words.length < 4) return "Give it a few more words, so a search engine knows exactly what you mean.";
  if (!/^(how|what|which|why|where|can|is|does|do)\b/i.test(question)) {
    return "Phrase it as a question: start with \"How do I…\" or \"What…\".";
  }
  if (!new RegExp(`\\b(${languages.join("|")})\\b`, "i").test(question)) {
    return "Say which language it's in: add \"in HTML\" (or \"in CSS\"), so you get web results, not Google Docs or Word.";
  }
  if (answer && answer.test(question)) {
    return "If you already knew the answer, you wouldn't need to search! Ask it the way you would before you know.";
  }
  if (!topic.some((word) => question.toLowerCase().includes(word))) {
    return `Say exactly what you want to do, like "${example}".`;
  }
  return null;
}
