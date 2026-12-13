// Explorer.jsx: the sandbox's file list, like a code editor's Explorer.
//
// Make (+), rename (double-click, the pencil or F2) and delete files; see the
// sandbox's pictures.
//
// Exports:
//   Explorer (default)  props: title, assets
// Helpers in this file:
//   cleanName, NameInput, ImagesFolder
// Variables:
//   NAME_RULE  what a file name may look like (letters, numbers, dashes; .html or .css)

import { useRef, useState } from "react";
import { useWorkspace } from "../../context/WorkspaceContext";

const NAME_RULE = /^[a-z0-9][a-z0-9_-]*\.(html|css)$/;

// "Page.HTML " -> "page.html"; "about" -> "about.html"; "about.html.html"
// (typing the whole name over the selected part) -> "about.html".
// null if it can't be a file name.
function cleanName(typed) {
  let name = typed.trim().toLowerCase().replace(/\s+/g, "-").replace(/(\.[a-z]+)\1+$/, "$1");
  if (!/\.[a-z]+$/.test(name)) name += ".html";
  return NAME_RULE.test(name) ? name : null;
}

// What a brand-new file starts with: empty, like a real editor.
const newFileText = () => "";

// A file name's extension ("html", "css").
const extOf = (name) => name.split(".").pop();

// A box for typing a file name, like VS Code's: Enter saves (or keeps the
// box open to show what's wrong), Escape cancels, clicking away saves if the
// name is OK and cancels if it isn't.
function NameInput({ initial = "", onDone, onCancel, check }) {
  const [typed, setTyped] = useState(initial);
  const error = typed.trim() ? check(typed) : null;
  const done = useRef(false); // Enter or Escape already finished; ignore the blur that follows

  // Ends editing: saves the name, cancels, or (Enter with a bad name) stays open.
  function finish(keep, fromEnter = false) {
    if (done.current) return;
    if (keep && fromEnter && (error || !typed.trim())) return; // stay open: the error says what to fix
    done.current = true;
    if (!keep || !typed.trim() || error) onCancel();
    else onDone(cleanName(typed));
  }

  return (
    <div className="ide-name-input">
      <input
        autoFocus
        value={typed}
        onChange={(e) => setTyped(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") finish(true, true);
          if (e.key === "Escape") finish(false);
        }}
        onBlur={() => finish(true)}
        onFocus={(e) => e.target.setSelectionRange(0, e.target.value.replace(/\.[a-z]+$/, "").length)}
        spellCheck="false"
        autoCapitalize="off"
        aria-label="File name"
        aria-invalid={Boolean(error)}
      />
      {error && <div className="ide-name-error" role="alert">{error}</div>}
    </div>
  );
}

// The pictures that come with the sandbox, in a read-only "images" folder.
// Clicking one shows it and the path to use in src.
function ImagesFolder({ assets }) {
  const [open, setOpen] = useState(true);
  const [showing, setShowing] = useState(null);
  const paths = Object.keys(assets);
  if (paths.length === 0) return null;

  return (
    <>
      <button type="button" className="ide-subfolder" onClick={() => setOpen(!open)} aria-expanded={open}>
        {open ? "▾" : "▸"} images
      </button>
      {open && (
        <ul className="ide-files">
          {paths.map((path) => (
            <li key={path} className={`ide-file ide-image ${showing === path ? "active" : ""}`}>
              <button type="button" className="ide-file-name" onClick={() => setShowing(showing === path ? null : path)} aria-expanded={showing === path}>
                <span className="ide-file-icon icon-image">▣</span>
                {path.replace("images/", "")}
              </button>
              {showing === path && (
                <div className="ide-image-peek">
                  <img src={assets[path]} alt="" />
                  <code>{path}</code>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

// The sandbox's file list, like an IDE's Explorer: open, make, rename
// (double-click or F2) and delete files. `assets` are pictures that come with
// the sandbox (see ImagesFolder).
export default function Explorer({ title, assets = {} }) {
  const { files, activeFile, setActiveFile, addFile, removeFile, renameFile } = useWorkspace();
  const [creating, setCreating] = useState(false);
  const [renaming, setRenaming] = useState(null);
  const names = Object.keys(files);

  // An error message for a typed name, or null if it's OK. `current` is the file being renamed.
  const checkName = (current) => (typed) => {
    const name = cleanName(typed);
    if (!name) return "Use letters, numbers and dashes, ending in .html or .css.";
    if (name !== current && files[name] !== undefined) return `A file called ${name} already exists.`;
    return null;
  };

  // Deletes a file after asking.
  function remove(name) {
    if (window.confirm(`Delete ${name}? This can't be undone.`)) removeFile(name);
  }

  return (
    <aside className="ide-explorer" aria-label="Explorer">
      <div className="ide-explorer-head">
        <span>Explorer</span>
        <button type="button" className="ide-icon-btn" onClick={() => setCreating(true)} title="New file" aria-label="New file">
          ＋
        </button>
      </div>
      <div className="ide-folder">▾ {title}</div>
      <ImagesFolder assets={assets} />
      <ul className="ide-files">
        {names.map((name) =>
          renaming === name ? (
            <li key={name} className="ide-file editing">
              <span className={`ide-file-icon icon-${extOf(name)}`}>{extOf(name) === "css" ? "#" : "<>"}</span>
              <NameInput
                initial={name}
                check={checkName(name)}
                onDone={(to) => {
                  if (to !== name) renameFile(name, to);
                  setRenaming(null);
                }}
                onCancel={() => setRenaming(null)}
              />
            </li>
          ) : (
            <li key={name} className={`ide-file ${name === activeFile ? "active" : ""}`}>
              <button
                type="button"
                className="ide-file-name"
                onClick={() => setActiveFile(name)}
                onDoubleClick={() => setRenaming(name)}
                onKeyDown={(e) => e.key === "F2" && setRenaming(name)}
                title="Double-click to rename"
              >
                <span className={`ide-file-icon icon-${extOf(name)}`}>{extOf(name) === "css" ? "#" : "<>"}</span>
                {name}
              </button>
              <span className="ide-file-actions">
                <button type="button" className="ide-icon-btn" onClick={() => setRenaming(name)} title={`Rename ${name}`} aria-label={`Rename ${name}`}>
                  ✎
                </button>
                {names.length > 1 && (
                  <button type="button" className="ide-icon-btn" onClick={() => remove(name)} title={`Delete ${name}`} aria-label={`Delete ${name}`}>
                    ✕
                  </button>
                )}
              </span>
            </li>
          ),
        )}
        {creating && (
          <li className="ide-file editing">
            <span className="ide-file-icon">{"<>"}</span>
            <NameInput
              check={checkName(null)}
              onDone={(name) => {
                addFile(name, newFileText(name));
                setCreating(false);
              }}
              onCancel={() => setCreating(false)}
            />
          </li>
        )}
      </ul>
      <p className="ide-explorer-tip">Double-click a file to rename it.</p>
    </aside>
  );
}
