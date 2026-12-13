// WorkPanel.jsx: file tabs, the code editor and the live preview (lessons, the sandbox and quizzes).
//
// Exports:
//   WorkPanel (default)  see the comment above it for props

import { useEffect, useRef, useState } from "react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { buildPage, pageToShow } from "../../lib/buildPage";
import { downloadMyWork } from "../../lib/downloads";
import Button from "../../components/Button/Button";
import CodeEditor from "../../components/CodeEditor/CodeEditor";
import FileTabs from "../../components/FileTabs/FileTabs";
import Preview from "../../components/Preview/Preview";
import Splitter from "../../components/Splitter/Splitter";

// Right side of a lesson: the student's files and a live preview, side by
// side or stacked (layout: "side" | "stacked"), with a bar between them to
// resize. codeSize: the editor's share of the room, 0–100. The preview shows
// the HTML file that's open (lessons only have index.html; the sandbox can
// have more).
// onCursor: passed to the editor (the sandbox's status bar uses it).
// actions: extra buttons for the tab bar, before Stack and Download.
// readOnly: show the code without letting it change (a submitted quiz).
// status: replaces "● Saved" in the tab bar. noOpenInNewTab: hide that button.
export default function WorkPanel({ unit, lesson, previewRef, blockPaste, syntaxError, layout, onToggleLayout, codeSize, onCodeSize, onCodeReset, onCursor, actions, readOnly = false, status = "● Saved", noOpenInNewTab = false }) {
  const { files, activeFile, setActiveFile, updateFile, version } = useWorkspace();
  const [notice, setNotice] = useState("");
  const noticeTimer = useRef(null);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);
  const page = pageToShow(files, activeFile);
  const openUrl = `/view/${lesson.id}${page === "index.html" ? "" : `?file=${encodeURIComponent(page)}`}`;

  // Shows a short message in the tab bar for 3 seconds (like "paste blocked").
  function showNotice(text) {
    setNotice(text);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(""), 3000);
  }

  return (
    <section className={`work-panel ${layout}`} style={{ "--code-size": `${codeSize}fr`, "--preview-size": `${Math.round((100 - codeSize) * 10) / 10}fr` }}>
      <FileTabs files={Object.keys(files)} active={activeFile} onSelect={setActiveFile} status={notice || status}>
        {actions}
        <Button
          variant="ghost"
          size="small"
          className="layout-toggle"
          onClick={onToggleLayout}
          title={layout === "side" ? "Put the preview under the code" : "Put the preview next to the code"}
        >
          {layout === "side" ? "⬓ Stack" : "◫ Side by side"}
        </Button>
        <Button variant="ghost" size="small" onClick={() => downloadMyWork(unit, lesson, files)} title="Download to open in VS Code">
          ⬇ Download
        </Button>
      </FileTabs>
      <CodeEditor
        docKey={`${version}:${activeFile}`}
        value={files[activeFile]}
        onChange={(text) => updateFile(activeFile, text)}
        blockPaste={blockPaste}
        error={syntaxError}
        onPasteBlocked={() => showNotice("Only text copied inside AMS SWE can be pasted")}
        onCursor={onCursor}
        readOnly={readOnly}
      />
      <Splitter
        direction={layout === "side" ? "columns" : "rows"}
        label="Resize the code and preview"
        value={codeSize}
        onChange={onCodeSize}
        onReset={onCodeReset}
      />
      <Preview ref={previewRef} html={buildPage(files, lesson.previewExtra, page, lesson.assets)} title={page} openUrl={noOpenInNewTab ? null : openUrl} />
    </section>
  );
}
