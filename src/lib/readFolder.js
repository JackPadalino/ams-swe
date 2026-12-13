// readFolder.js: reads a VS Code project folder a student uploads.
//
// Exports:
//   readFolder(fileList)  { files, skipped, error } from an <input webkitdirectory>
//   filesToSave(files)    which files fit in Firestore's 1 MB limit, and which pictures don't
// Variables:
//   MAX_IMAGE_BYTES     pictures bigger than this are skipped
//   SAVED_IMAGE_BUDGET  how much room saved pictures share

// Reads a folder a student picked (from <input type="file" webkitdirectory>)
// into { "index.html": text, "images/me.png": "data:image/png;base64,…" }.
// Paths are relative to the folder they picked, the same paths their HTML uses.

const TEXT = /\.(html?|css|js)$/i;
const IMAGE = /\.(png|jpe?g|gif|svg|webp)$/i;
const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // bigger pictures are skipped
// Firestore documents max out at 1 MB, so saved pictures share this budget.
const SAVED_IMAGE_BUDGET = 700 * 1024;

// Reads a File as text or as a data URL (how: "text" | "dataURL").
const readAs = (file, how) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    how === "text" ? reader.readAsText(file) : reader.readAsDataURL(file);
  });

// Returns { files, skipped: [{ path, why }], error }.
export async function readFolder(fileList) {
  const files = {};
  const skipped = [];
  for (const file of fileList) {
    // "my-page/images/me.png" -> "images/me.png"
    const path = (file.webkitRelativePath || file.name).split("/").slice(1).join("/") || file.name;
    if (path.split("/").some((part) => part.startsWith(".") || part === "node_modules")) continue;
    if (TEXT.test(path)) files[path] = await readAs(file, "text");
    else if (IMAGE.test(path) && file.size <= MAX_IMAGE_BYTES) files[path] = await readAs(file, "dataUrl");
    else if (IMAGE.test(path)) skipped.push({ path, why: "over 2 MB" });
  }
  if (!files["index.html"]) {
    const nested = Object.keys(files).find((p) => p.endsWith("/index.html"));
    const error = nested
      ? `index.html is inside the "${nested.split("/")[0]}" folder. Choose that folder instead.`
      : "There's no index.html in that folder. Choose the folder that has your index.html in it.";
    return { files: {}, skipped, error };
  }
  return { files, skipped, error: null };
}

// The files to save with the student's progress: all text files, plus
// pictures until they'd make the save too big. Returns { files, left: [paths] }.
export function filesToSave(files) {
  const saved = {};
  const left = [];
  let used = 0;
  for (const [path, value] of Object.entries(files)) {
    if (!value.startsWith("data:")) saved[path] = value;
  }
  for (const [path, value] of Object.entries(files)) {
    if (!value.startsWith("data:")) continue;
    if (used + value.length <= SAVED_IMAGE_BUDGET) {
      saved[path] = value;
      used += value.length;
    } else {
      left.push(path);
    }
  }
  return { files: saved, left };
}
