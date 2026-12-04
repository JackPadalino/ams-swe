import { createContext, useContext, useRef, useState } from "react";
import { useProgress } from "./ProgressContext";

const WorkspaceContext = createContext(null);

// The student's files for one lesson. Each lesson (and the capstone) has its
// own practice files, starting from the lesson's starter/ folder. They're
// saved with the student's progress in Firestore. Render with key={lesson.id}
// so switching lessons reloads.
export function WorkspaceProvider({ lesson, children }) {
  const { lessonProgress, saveFiles } = useProgress();
  const [files, setFiles] = useState(() => lessonProgress(lesson.id).files ?? { ...lesson.starterFiles });
  const [activeFile, setActiveFile] = useState(() => Object.keys(files)[0] ?? null);
  const filesRef = useRef(files);

  function updateFile(name, text) {
    const next = { ...filesRef.current, [name]: text };
    filesRef.current = next;
    setFiles(next);
    saveFiles(lesson.id, next);
  }

  const value = { files, activeFile, setActiveFile, updateFile };
  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside <WorkspaceProvider>");
  return ctx;
}
