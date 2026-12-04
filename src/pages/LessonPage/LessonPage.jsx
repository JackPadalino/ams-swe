import { useRef, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCourse } from "../../context/CourseContext";
import { useProgress } from "../../context/ProgressContext";
import { WorkspaceProvider, useWorkspace } from "../../context/WorkspaceContext";
import { lessonsBlocking, pathTo } from "../../lib/lessonStatus";
import { useComments } from "../../hooks/useComments";
import { usePaneSizes } from "../../hooks/usePaneSizes";
import { findSyntaxError } from "../../lib/findSyntaxError";
import { runCheck } from "../../lib/runCheck";
import LockedNotice from "../../components/LockedNotice/LockedNotice";
import Splitter from "../../components/Splitter/Splitter";
import TopBar from "../../components/TopBar/TopBar";
import NotFoundPage from "../NotFoundPage/NotFoundPage";
import LessonPanel from "./LessonPanel";
import UploadLessonView from "./UploadLessonView";
import WorkPanel from "./WorkPanel";
import "./LessonPage.css";

export default function LessonPage() {
  const { unitId, moduleSlug, lessonSlug } = useParams();
  const { isTeacher } = useAuth();
  const { getUnit, getModule, getLesson, movedTo } = useCourse();
  const { lessonProgress } = useProgress();
  const unit = getUnit(unitId);
  const module = getModule(`${unitId}/${moduleSlug}`);
  const lesson = getLesson(`${unitId}/${moduleSlug}/${lessonSlug}`);
  const moved = movedTo(`${unitId}/${moduleSlug}/${lessonSlug}`);
  if (!lesson && moved) return <Navigate to={`/learn/${moved}`} replace />;
  if (!unit || !module || !lesson) return <NotFoundPage />;

  const crumbs = [
    { label: unit.title, to: pathTo(unit) },
    { label: module.title, to: pathTo(module) },
    { label: lesson.type === "project" ? "Capstone" : `Lesson ${module.lessons.indexOf(lesson) + 1}` },
  ];

  // A lesson in a locked module is locked too. The teacher can always open it.
  const blocking = isTeacher ? [] : lessonsBlocking(lesson, unit, lessonProgress);
  if (blocking.length > 0) {
    return (
      <div className={`c-${module.color}`}>
        <TopBar crumbs={crumbs} />
        <LockedNotice title={lesson.title} remaining={blocking} />
      </div>
    );
  }

  if (lesson.type === "upload") {
    return <UploadLessonView key={lesson.id} unit={unit} module={module} lesson={lesson} crumbs={crumbs} />;
  }

  return (
    // key: each lesson has its own files and a fresh panel
    <WorkspaceProvider key={lesson.id} lesson={lesson}>
      <LessonView key={lesson.id} unit={unit} module={module} lesson={lesson} crumbs={crumbs} />
    </WorkspaceProvider>
  );
}

function LessonView({ unit, module, lesson, crumbs }) {
  const { user, isTeacher } = useAuth();
  const comments = useComments(user.uid, lesson.id);
  const { lessonProgress, checkProgress, recordCheckRun, setAnswer } = useProgress();
  const { files } = useWorkspace();
  const previewRef = useRef(null);
  const [checking, setChecking] = useState(false);
  // { line, message } when the HTML has a mistake, found by the last check.
  const [syntaxError, setSyntaxError] = useState(null);
  const [layout, setLayout] = useLessonLayout();
  const [sizes, setSize, resetSize] = usePaneSizes(layout);

  const progress = lessonProgress(lesson.id);
  const isProject = lesson.type === "project";

  // Lessons: check items in order and stop at the first wrong one, so students
  // fix one thing at a time and only ever see one hint.
  // The capstone: check every requirement at once.
  // Either way, broken HTML is caught first: browsers quietly guess their way
  // past it, so the page could look right while the code is wrong.
  async function checkWork() {
    if (checking) return;
    // Debugging lessons skip this: finding the broken HTML is the point.
    const error = lesson.skipSyntaxCheck ? null : findSyntaxError(files["index.html"] ?? "");
    setSyntaxError(error);
    if (error) return;
    setChecking(true);
    const preview = await previewRef.current.render();
    const results = [];
    for (const check of lesson.checks) {
      const passed = runCheck(check, { files, preview, answers: progress.answers });
      results.push(passed);
      if (!passed && !isProject) break;
    }
    recordCheckRun(lesson.id, results, lesson.checks.length);
    setChecking(false);
  }

  return (
    <div className={`lesson-page c-${module.color}`}>
      <TopBar crumbs={crumbs} />
      <div className={`lesson-split layout-${layout}`} style={{ "--lesson-size": `${sizes.lesson}%` }}>
        <LessonPanel
          blockPaste={!isTeacher}
          unit={unit}
          lesson={lesson}
          number={module.lessons.indexOf(lesson) + 1}
          progress={progress}
          checkProgress={lesson.checks.map((_, i) => checkProgress(lesson.id, i))}
          checking={checking}
          syntaxError={syntaxError}
          comments={comments}
          onCheck={checkWork}
          onAnswer={(questionId, text) => setAnswer(lesson.id, questionId, text)}
        />
        <Splitter
          label="Resize the lesson"
          value={sizes.lesson}
          min={20}
          max={65}
          onChange={(v) => setSize("lesson", v)}
          onReset={() => resetSize("lesson")}
        />
        <WorkPanel
          unit={unit}
          lesson={lesson}
          previewRef={previewRef}
          blockPaste={!isTeacher}
          syntaxError={syntaxError}
          layout={layout}
          codeSize={sizes.code}
          onCodeSize={(v) => setSize("code", v)}
          onCodeReset={() => resetSize("code")}
          onToggleLayout={() => setLayout(layout === "side" ? "stacked" : "side")}
        />
      </div>
    </div>
  );
}

// "side": lesson, code and preview in three columns (the default).
// "stacked": code above preview. Remembered in this browser only.
const LAYOUT_KEY = "ams-swe:lesson-layout";
function useLessonLayout() {
  const [layout, setLayout] = useState(() => {
    try {
      return localStorage.getItem(LAYOUT_KEY) === "stacked" ? "stacked" : "side";
    } catch {
      return "side";
    }
  });
  function save(next) {
    setLayout(next);
    try {
      localStorage.setItem(LAYOUT_KEY, next);
    } catch {
      // Private windows can block storage; the layout just won't be remembered.
    }
  }
  return [layout, save];
}
