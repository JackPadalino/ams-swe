// UploadLessonView.jsx: an upload lesson (Dev Skills: Setting Up VS Code).
//
// The student uploads the folder they made in VS Code; uploading is the
// hand-in, and the teacher checks it by hand.
//
// Exports:
//   UploadLessonView (default)  props: unit, module, lesson, crumbs

import { useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useProgress } from "../../context/ProgressContext";
import { useComments } from "../../hooks/useComments";
import { usePaneSizes } from "../../hooks/usePaneSizes";
import { filesToSave } from "../../lib/readFolder";
import Splitter from "../../components/Splitter/Splitter";
import TopBar from "../../components/TopBar/TopBar";
import LessonPanel from "./LessonPanel";
import UploadPanel from "./UploadPanel";

// A lesson where students build in VS Code and upload their folder. Uploading
// is the hand-in: it isn't checked here. The teacher downloads the folder
// from the student's work page and checks it by hand.
export default function UploadLessonView({ unit, module, lesson, crumbs }) {
  const { user, isTeacher } = useAuth();
  const comments = useComments(user.uid, lesson.id);
  const { lessonProgress, saveUpload } = useProgress();
  const progress = lessonProgress(lesson.id);
  const previewRef = useRef(null);
  const [sizes, setSize, resetSize] = usePaneSizes("upload");
  // What's on screen: the latest upload this visit (pictures and all), or what was saved before.
  const [files, setFiles] = useState(progress.files);

  // Saves the upload and marks the lesson done. Remembers any pictures that
  // didn't make it, so the teacher knows why they're missing.
  function upload(newFiles, skipped) {
    setFiles(newFiles);
    const { files: saved, left } = filesToSave(newFiles);
    const notSaved = [...skipped, ...left.map((path) => ({ path, why: "your pictures add up to too much" }))];
    saveUpload(lesson.id, saved, notSaved);
  }

  return (
    <div className={`lesson-page c-${module.color}`}>
      <TopBar crumbs={crumbs} />
      <div className="lesson-split" style={{ "--lesson-size": `${sizes.lesson}%` }}>
        <LessonPanel
          blockPaste={!isTeacher}
          unit={unit}
          lesson={lesson}
          number={module.lessons.indexOf(lesson) + 1}
          progress={progress}
          checkProgress={[]}
          checking={false}
          comments={comments}
          onCheck={() => {}}
          onAnswer={() => {}}
        />
        <Splitter
          label="Resize the lesson"
          value={sizes.lesson}
          min={20}
          max={65}
          onChange={(v) => setSize("lesson", v)}
          onReset={() => resetSize("lesson")}
        />
        <UploadPanel files={files} previewRef={previewRef} onUpload={upload} notSaved={progress.notSaved} />
      </div>
    </div>
  );
}
