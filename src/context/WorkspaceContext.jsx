import { createContext, useContext, useRef, useState } from "react";
import { useProgress } from "./ProgressContext";

const WorkspaceContext = createContext(null);

// The student's files for one lesson. Each lesson (and the capstone) has its
// own practice files, starting from the lesson's starter/ folder. They're
// saved with the student's progress in Firestore. Render with key={lesson.id}
// so switching lessons reloads.
// A quiz saves its files elsewhere: pass its saved `initialFiles` and
// `onSaveFiles(files)` instead.
export function WorkspaceProvider({ lesson, children, initialFiles, onSaveFiles }) {
  const { lessonProgress, saveFiles } = useProgress();
  const [files, setFiles] = useState(() => initialFiles ?? lessonProgress(lesson.id).files ?? { ...lesson.starterFiles });
  const [activeFile, setActiveFile] = useState(() => Object.keys(files)[0] ?? null);
  const filesRef = useRef(files);
  // Goes up when files are added, removed or reset, so the editor reloads a
  // file even when its name stays the same (like index.html after Start over).
  const [version, setVersion] = useState(0);

  function save(next) {
    filesRef.current = next;
    setFiles(next);
    if (onSaveFiles) onSaveFiles(next);
    else saveFiles(lesson.id, next);
  }

  function updateFile(name, text) {
    save({ ...filesRef.current, [name]: text });
  }

  // For the sandbox: make a new file and open it.
  function addFile(name, text = "") {
    save({ ...filesRef.current, [name]: text });
    setActiveFile(name);
    setVersion((v) => v + 1);
  }

  function removeFile(name) {
    const { [name]: _removed, ...rest } = filesRef.current;
    save(rest);
    if (activeFile === name) setActiveFile(Object.keys(rest)[0] ?? null);
    setVersion((v) => v + 1);
  }

  // Renames a file, keeping its place in the list and its text.
  function renameFile(from, to) {
    const next = Object.fromEntries(Object.entries(filesRef.current).map(([name, text]) => [name === from ? to : name, text]));
    save(next);
    if (activeFile === from) setActiveFile(to);
    setVersion((v) => v + 1);
  }

  // Puts one file back how it started: its starter text, or empty if the
  // student made it.
  function resetFile(name) {
    save({ ...filesRef.current, [name]: lesson.starterFiles[name] ?? "" });
    setVersion((v) => v + 1);
  }

  const value = { files, activeFile, setActiveFile, updateFile, addFile, removeFile, renameFile, resetFile, version };
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside <WorkspaceProvider>");
  return ctx;
}
