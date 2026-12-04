// Turns the student's files into one HTML document for the preview.
//   - A <base> tag makes paths like "/avatars/cat.svg" load from this app.
//   - `extraHtml` (from a lesson's "previewExtra") is added at the end of
//     <body>, e.g. a hidden message to find with DevTools.
export function buildPage(files, extraHtml = "") {
  let html = files["index.html"] ?? "";
  const base = `<base href="${window.location.origin}/">`;
  html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (tag) => tag + base) : base + html;
  if (extraHtml) {
    html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, extraHtml + "</body>") : html + extraHtml;
  }
  return html;
}
