// FileTabs.jsx: the tabs above the code editor, one per file, plus a status and buttons.
//
// Exports:
//   FileTabs (default)  props: files, active, onSelect(name), status, children (buttons)

import "./FileTabs.css";

// Tabs across the top of the editor, one per file. `status` and any
// children (extra buttons) show on the right.
export default function FileTabs({ files, active, onSelect, status, children }) {
  return (
    <div className="file-tabs">
      {files.map((name) => {
        const ext = name.split(".").pop();
        return (
          <button key={name} type="button" className={`file-tab ${name === active ? "active" : ""}`} onClick={() => onSelect(name)}>
            <span className={`file-ext ext-${ext}`}>{ext.toUpperCase()}</span>
            {name}
          </button>
        );
      })}
      <span className="file-tabs-spacer" />
      {status && <span className="file-tabs-status">{status}</span>}
      {children && <span className="file-tabs-actions">{children}</span>}
    </div>
  );
}
