// findSyntaxError.js: finds the first HTML mistake in a student's file.
//
// Browsers quietly guess their way past broken HTML, so without this a page can
// look fine (and pass checks) while the code is wrong. It's strict on purpose:
// every non-empty element must be closed, in order.
//
// Exports:
//   findSyntaxError(html)  null if the HTML is fine, or { line, message } for the first problem
// Variables:
//   VOID    elements that never have a closing tag (<hr>, <img>, …)
//   KNOWN   real HTML tags; anything else is probably a typo

// Elements that never have a closing tag.
const VOID = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"]);

// Real HTML tags students might use. Anything else is probably a typo.
const KNOWN = new Set([
  ...VOID,
  "html", "head", "title", "body", "style", "script", "noscript",
  "h1", "h2", "h3", "h4", "h5", "h6", "p", "br", "hr", "div", "span",
  "b", "i", "u", "s", "em", "strong", "small", "mark", "sub", "sup", "q", "cite", "abbr", "code", "kbd", "pre", "blockquote",
  "a", "img", "figure", "figcaption", "picture", "video", "audio", "iframe", "canvas", "svg",
  "ul", "ol", "li", "dl", "dt", "dd",
  "table", "caption", "thead", "tbody", "tfoot", "tr", "th", "td",
  "header", "footer", "nav", "main", "section", "article", "aside", "address", "details", "summary", "time",
  "form", "label", "input", "button", "select", "option", "textarea",
  "center", "font", "marquee",
]);

// Walks through every tag in order, keeping a stack of open elements, and
// reports the first one that's misspelled, unclosed or closed out of order.
export function findSyntaxError(html) {
  // The line number of a position in the file.
  const lineAt = (index) => html.slice(0, index).split("\n").length;
  const open = []; // [{ name, line }]
  let i = 0;

  while (i < html.length) {
    const lt = html.indexOf("<", i);
    if (lt === -1) break;
    const next = html[lt + 1] ?? "";

    // Comments
    if (html.startsWith("<!--", lt)) {
      const end = html.indexOf("-->", lt + 4);
      if (end === -1) return { line: lineAt(lt), message: "A comment starts with <!-- but never ends with -->." };
      i = end + 3;
      continue;
    }

    // A "<" that isn't starting a tag (like "3 < 5") is just text.
    if (!/[a-zA-Z/!]/.test(next)) {
      i = lt + 1;
      continue;
    }

    // Read up to the ">". Reaching another "<" first means this tag never closed.
    let end = lt + 1;
    while (end < html.length && html[end] !== ">" && html[end] !== "<") end++;
    const line = lineAt(lt);
    if (html[end] !== ">") {
      const shown = html.slice(lt, end).trim().split(/\s/)[0];
      return { line, message: `The tag "${shown}" is missing its closing >.` };
    }
    const tag = html.slice(lt, end + 1);
    i = end + 1;

    // <!DOCTYPE html>
    if (next === "!") continue;

    const match = tag.match(/^<(\/?)\s*([a-zA-Z][a-zA-Z0-9]*)/);
    if (!match) return { line, message: `"${tag}" doesn't look like a tag. Check what comes right after the <.` };
    const [, slash, rawName] = match;
    const name = rawName.toLowerCase();

    if (((tag.match(/"/g) ?? []).length) % 2 !== 0) {
      return { line, message: `A quote (") in the <${name}> tag is never closed.` };
    }
    if (!KNOWN.has(name)) {
      return { line, message: `<${slash}${rawName}> isn't an HTML tag. Check the spelling.` };
    }

    if (slash) {
      if (VOID.has(name)) return { line, message: `<${name}> never gets a closing tag, so remove </${name}>.` };
      const top = open.at(-1);
      if (top?.name === name) {
        open.pop();
        continue;
      }
      const inside = open.findLastIndex((o) => o.name === name);
      if (inside === -1) return { line, message: `</${name}> doesn't have a matching <${name}> before it.` };
      // If the inside tag is never closed anywhere later, that's the real problem.
      if (html.toLowerCase().indexOf(`</${top.name}`, i) === -1) {
        return { line: top.line, message: `<${top.name}> is never closed. Add </${top.name}> after its content.` };
      }
      return {
        line,
        message: `</${name}> closes before the <${top.name}> inside it (from line ${top.line}). Close the inside tag first: </${top.name}></${name}>.`,
      };
    }

    // <style> and <script> hold CSS/JS, not HTML: skip to their closing tag.
    if (name === "style" || name === "script") {
      const close = html.toLowerCase().indexOf(`</${name}`, i);
      if (close === -1) return { line, message: `<${name}> is never closed. Add </${name}> after its content.` };
      i = close;
    }

    if (!VOID.has(name) && !tag.endsWith("/>")) open.push({ name, line });
  }

  const unclosed = open.at(-1);
  if (unclosed) return { line: unclosed.line, message: `<${unclosed.name}> is never closed. Add </${unclosed.name}> after its content.` };
  return null;
}
