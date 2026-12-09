// Turns the student's files into one HTML document for the preview.
//   - Pictures and CSS files from the student's own folder (an upload) are
//     put right into the page, so src="images/me.png" shows their picture.
//   - A <base> tag makes other paths, like "avatars/cat.svg", load from this app.
//   - `extraHtml` (from a lesson's "previewExtra") is added at the end of
//     <body>, e.g. a hidden message to find with DevTools.
//   - `entry` is the HTML file to show (the sandbox can have several).
export function buildPage(files, extraHtml = "", entry = "index.html") {
  let html = files[entry] ?? "";
  const fileAt = (path) => files[path.replace(/^\.\//, "")];

  // <link rel="stylesheet" href="style.css"> -> <style>…</style>
  html = html.replace(/<link\b[^>]*href="([^"]+\.css)"[^>]*>/gi, (tag, path) => {
    const css = fileAt(path);
    return typeof css === "string" && !css.startsWith("data:") ? `<style>${css}</style>` : tag;
  });
  // src="images/me.png" -> src="data:image/png;base64,…"
  html = html.replace(/\bsrc="([^"]+)"/gi, (attr, path) => {
    const file = fileAt(path);
    return typeof file === "string" && file.startsWith("data:") ? `src="${file}"` : attr;
  });

  const base = `<base href="${window.location.origin}/">`;
  html = /<head[^>]*>/i.test(html) ? html.replace(/<head[^>]*>/i, (tag) => tag + base) : base + html;
  if (extraHtml) {
    html = /<\/body>/i.test(html) ? html.replace(/<\/body>/i, extraHtml + "</body>") : html + extraHtml;
  }
  return html;
}

// Which HTML file the preview shows: the one open in the editor, or else
// index.html (or the first HTML file) when a CSS file is open.
export function pageToShow(files, activeFile) {
  if (activeFile?.endsWith(".html") && files[activeFile] !== undefined) return activeFile;
  if (files["index.html"] !== undefined) return "index.html";
  return Object.keys(files).find((name) => name.endsWith(".html")) ?? "index.html";
}
