// appClipboard.js: the "no pasting from outside the app" rule.
//
// Students may paste text they copied inside this app (from a lesson, a hint,
// or their own code), but not text from anywhere else. We remember what was
// last copied, cut or dragged inside the app, and a paste is allowed only if
// it matches.
//
// Exports:
//   trackAppClipboard()  call once at startup (main.jsx) to start listening
//   isFromApp(text)      true if pasted text came from inside the app
// Variables:
//   lastCopied           the last text copied, cut or dragged inside the app

let lastCopied = "";

// Whitespace differences (line endings, indentation) don't count.
const squash = (text) => text.replace(/\s+/g, "");

// Saves text as the latest thing copied inside the app (ignores empty selections).
function remember(text) {
  if (text) lastCopied = text;
}

// Call once at startup.
export function trackAppClipboard() {
  // Capture phase: whatever is selected on the page.
  document.addEventListener("copy", () => remember(window.getSelection()?.toString()), true);
  document.addEventListener("cut", () => remember(window.getSelection()?.toString()), true);
  document.addEventListener("dragstart", () => remember(window.getSelection()?.toString()), true);
  // Bubble phase: the code editor puts its own text on the clipboard, which is more exact.
  const fromEvent = (event) => remember(event.clipboardData?.getData("text/plain"));
  document.addEventListener("copy", fromEvent);
  document.addEventListener("cut", fromEvent);
}

// True if this pasted (or dropped) text came from inside the app.
export function isFromApp(text) {
  if (!text) return true;
  return lastCopied !== "" && squash(text) === squash(lastCopied);
}
