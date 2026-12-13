// SandboxPage.jsx: a unit's code sandbox (/learn/:unit/sandbox), styled like a desktop code editor.
//
// Exports:
//   SandboxPage (default)
// Helpers in this file:
//   SandboxIde  the title bar, Explorer, editor, preview and status bar
// Variables:
//   LANGUAGES  the language name shown in the status bar for each file type

import { useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCourse } from "../../context/CourseContext";
import { WorkspaceProvider, useWorkspace } from "../../context/WorkspaceContext";
import { useLessonLayout } from "../../hooks/useLessonLayout";
import { usePaneSizes } from "../../hooks/usePaneSizes";
import { pathTo } from "../../lib/lessonStatus";
import Button from "../../components/Button/Button";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import Splitter from "../../components/Splitter/Splitter";
import NotFoundPage from "../NotFoundPage/NotFoundPage";
import WorkPanel from "../LessonPage/WorkPanel";
import Explorer from "./Explorer";
import "../LessonPage/LessonPage.css";
import "./SandboxPage.css";

// A unit's code sandbox: always open, never checked. It looks like a real
// code editor (dark, with an Explorer and a status bar) instead of the rest
// of the app, to get students used to working in one. Files are saved like
// a lesson's, under "<unit id>/sandbox".
export default function SandboxPage() {
  const { unitId } = useParams();
  const { getUnit } = useCourse();
  const unit = getUnit(unitId);
  if (!unit?.sandbox) return <NotFoundPage />;

  return (
    <WorkspaceProvider key={unit.sandbox.id} lesson={unit.sandbox}>
      <SandboxIde unit={unit} />
    </WorkspaceProvider>
  );
}

const LANGUAGES = { html: "HTML", css: "CSS" };

// The sandbox's editor window. Start over resets the open file after a confirm.
function SandboxIde({ unit }) {
  const { isTeacher } = useAuth();
  const { files, activeFile, resetFile } = useWorkspace();
  const previewRef = useRef(null);
  const [layout, setLayout] = useLessonLayout();
  const [sizes, setSize, resetSize] = usePaneSizes(`ide-${layout}`);
  const [cursor, setCursor] = useState({ line: 1, column: 1 });
  const [confirmingReset, setConfirmingReset] = useState(false);

  return (
    <div className="ide">
      <header className="ide-titlebar">
        <Link to={pathTo(unit)} className="ide-back" title={`Back to ${unit.title}`}>
          <span className="ide-logo">&lt;/&gt;</span> ← {unit.title}
        </Link>
        <span className="ide-title">{activeFile ?? "Sandbox"} — Sandbox</span>
      </header>

      <div className="ide-main" style={{ "--explorer-size": `${sizes.lesson}%` }}>
        <Explorer title="Sandbox" assets={unit.sandbox.assets} />
        <Splitter label="Resize the Explorer" value={sizes.lesson} min={10} max={40} onChange={(v) => setSize("lesson", v)} onReset={() => resetSize("lesson")} />
        <WorkPanel
          unit={unit}
          lesson={unit.sandbox}
          previewRef={previewRef}
          blockPaste={!isTeacher}
          syntaxError={null}
          layout={layout}
          onToggleLayout={() => setLayout(layout === "side" ? "stacked" : "side")}
          codeSize={sizes.code}
          onCodeSize={(v) => setSize("code", v)}
          onCodeReset={() => resetSize("code")}
          onCursor={setCursor}
          actions={
            <Button variant="ghost" size="small" onClick={() => setConfirmingReset(true)} disabled={!activeFile} title={`Put ${activeFile} back how it started`}>
              ⟲ Start over
            </Button>
          }
        />
      </div>

      <footer className="ide-statusbar">
        <span>🧪 Sandbox</span>
        <span>{Object.keys(files).length} {Object.keys(files).length === 1 ? "file" : "files"}</span>
        <span className="ide-statusbar-spacer" />
        <span>Ln {cursor.line}, Col {cursor.column}</span>
        <span>Spaces: 2</span>
        <span>UTF-8</span>
        <span>{LANGUAGES[activeFile?.split(".").pop()] ?? "Plain Text"}</span>
      </footer>

      {confirmingReset && (
        <ConfirmModal
          tone="dark"
          title={`Reset ${activeFile}?`}
          message="Are you sure that you would like to reset this file? This cannot be undone."
          confirmLabel="Reset file"
          onConfirm={() => {
            resetFile(activeFile);
            setConfirmingReset(false);
          }}
          onCancel={() => setConfirmingReset(false)}
        />
      )}
    </div>
  );
}
