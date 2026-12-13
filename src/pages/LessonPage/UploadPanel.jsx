// UploadPanel.jsx: the right side of an upload lesson: choose a folder, see its files, preview the page.
//
// Exports:
//   UploadPanel (default)  see the comment above it for props
// Helpers in this file:
//   PictureAlert  explains pictures that were too big to save, and how to fix them

import { useRef, useState } from "react";
import { buildPage } from "../../lib/buildPage";
import { readFolder } from "../../lib/readFolder";
import Button from "../../components/Button/Button";
import Preview from "../../components/Preview/Preview";

// Pictures are saved as data: URLs; everything else is text.
const isPicture = (value) => value.startsWith("data:");

// Shown when pictures in the folder were too big to upload, with how to fix it.
function PictureAlert({ notSaved }) {
  const one = notSaved.length === 1;
  return (
    <div className="upload-message warn picture-alert" role="alert">
      <strong>⚠️ {one ? "1 picture couldn't" : `${notSaved.length} pictures couldn't`} be uploaded</strong>
      <ul className="picture-alert-list">
        {notSaved.map((n) => <li key={n.path}><code>{n.path}</code>: {n.why}</li>)}
      </ul>
      <p>Your page was handed in, but your teacher won't get {one ? "this picture" : "these pictures"}. To fix it:</p>
      <ol>
        <li>
          <strong>Make the picture smaller.</strong> On a Mac, open it in <b>Preview</b>, choose <b>Tools → Adjust Size…</b>, set the
          width to <b>800</b> or less, and save. On Windows, open it in <b>Photos</b>, choose <b>… → Resize image</b>, pick a smaller
          size, and save.
        </li>
        <li><strong>Use .jpg for photos.</strong> A photo saved as .jpg is usually much smaller than the same photo as .png.</li>
        <li><strong>Use fewer big pictures</strong> if you have a lot of them.</li>
      </ol>
      <p>Keep the same file name so your HTML still finds it, save it in your project folder, then click <b>Upload a new version</b>.</p>
    </div>
  );
}

// Right side of an upload lesson: choose the project folder made in VS Code,
// see what's in it, and preview the page with the student's own pictures.
// onUpload(files, skipped): skipped lists pictures too big to read at all.
// notSaved: [{ path, why }] pictures from the last upload that weren't saved.
export default function UploadPanel({ files, previewRef, onUpload, notSaved }) {
  const inputRef = useRef(null);
  const [error, setError] = useState(null);
  const [reading, setReading] = useState(false);
  // Only list what actually reached the teacher.
  const left = new Set(notSaved.map((n) => n.path));
  const paths = files
    ? Object.keys(files).filter((path) => !left.has(path)).sort((a, b) => (a === "index.html" ? -1 : b === "index.html" ? 1 : a.localeCompare(b)))
    : [];

  // Reads the folder the student picked and hands it to onUpload.
  async function choose(e) {
    if (e.target.files.length === 0) return;
    setReading(true);
    const result = await readFolder(e.target.files);
    setReading(false);
    e.target.value = ""; // so choosing the same folder again still works
    setError(result.error);
    if (!result.error) onUpload(result.files, result.skipped);
  }

  return (
    <section className="upload-panel">
      <div className="upload-bar">
        <input ref={inputRef} type="file" webkitdirectory="" directory="" multiple hidden onChange={choose} />
        <Button variant="primary" onClick={() => inputRef.current.click()} disabled={reading}>
          {reading ? "Reading your folder…" : files ? "📁 Upload a new version" : "📁 Choose your project folder"}
        </Button>
        <span className="upload-hint">Pick the folder from VS Code with your index.html in it.</span>
      </div>

      {error && <p className="upload-message bad" role="alert">{error}</p>}

      {files ? (
        <>
          <div className="upload-files">
            <strong>Uploaded:</strong>
            {paths.map((path) => (
              <span key={path} className="upload-file">{isPicture(files[path]) ? "🖼" : "📄"} {path}</span>
            ))}
          </div>
          {notSaved.length > 0 && <PictureAlert notSaved={notSaved} />}
          <Preview ref={previewRef} html={buildPage(files)} title="index.html (from VS Code)" />
        </>
      ) : (
        <div className="upload-empty">
          <div className="upload-empty-icon">📁</div>
          <h3>Nothing uploaded yet</h3>
          <p className="muted">Build your page in VS Code, then choose its folder above. Your index.html and any pictures in the folder come along.</p>
        </div>
      )}
    </section>
  );
}
