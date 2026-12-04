import { useEffect, useRef, useState } from "react";
import { useWorkspace } from "../../context/WorkspaceContext";
import { buildPage } from "../../lib/buildPage";
import { downloadMyWork } from "../../lib/downloads";
import Button from "../../components/Button/Button";
import CodeEditor from "../../components/CodeEditor/CodeEditor";
import FileTabs from "../../components/FileTabs/FileTabs";
import Preview from "../../components/Preview/Preview";
import Splitter from "../../components/Splitter/Splitter";

// Right side of a lesson: the student's files and a live preview, side by
// side or stacked (layout: "side" | "stacked"), with a bar between them to
// resize. codeSize: the editor's share of the room, 0–100.
export default function WorkPanel({ unit, lesson, previewRef, blockPaste, syntaxError, layout, onToggleLayout, codeSize, onCodeSize, onCodeReset }) {
  const { files, activeFile, setActiveFile, updateFile } = useWorkspace();
  const [notice, setNotice] = useState("");
  const noticeTimer = useRef(null);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  function showNotice(text) {
    setNotice(text);
    clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(""), 3000);
  }

  return (
    <section className={`work-panel ${layout}`} style={{ "--code-size": `${codeSize}fr`, "--preview-size": `${Math.round((100 - codeSize) * 10) / 10}fr` }}>
      <FileTabs files={Object.keys(files)} active={activeFile} onSelect={setActiveFile} status={notice || "● Saved"}>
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
        docKey={activeFile}
        value={files[activeFile]}
        onChange={(text) => updateFile(activeFile, text)}
        blockPaste={blockPaste}
        error={syntaxError}
        onPasteBlocked={() => showNotice("Only text copied inside AMS SWE can be pasted")}
      />
      <Splitter
        direction={layout === "side" ? "columns" : "rows"}
        label="Resize the code and preview"
        value={codeSize}
        onChange={onCodeSize}
        onReset={onCodeReset}
      />
      <Preview ref={previewRef} html={buildPage(files, lesson.previewExtra)} openUrl={`/view/${lesson.id}`} />
    </section>
  );
}
