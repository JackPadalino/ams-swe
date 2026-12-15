// PracticeChallenges.jsx: a module's practice challenges, at the bottom of its study guide tab.
//
// Each challenge has its own code editor and preview right on the page, a
// picture of the finished page to aim for, and Check my work with hints. No
// example code and no solution: the picture is the only answer students see.
// Practice never counts toward progress or unlocking.
//
// Exports:
//   PracticeChallenges (default)  props: unit, module
// Helpers in this file:
//   PracticeView  one challenge: task, goal picture, editor and Check my work

import { useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useProgress } from "../../context/ProgressContext";
import { WorkspaceProvider, useWorkspace } from "../../context/WorkspaceContext";
import { useLessonLayout } from "../../hooks/useLessonLayout";
import { usePaneSizes } from "../../hooks/usePaneSizes";
import { findSyntaxError } from "../../lib/findSyntaxError";
import { runCheck } from "../../lib/runCheck";
import Button from "../../components/Button/Button";
import ChallengeList from "../../components/ChallengeList/ChallengeList";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import LessonContent from "../../components/LessonContent/LessonContent";
import WorkPanel from "../LessonPage/WorkPanel";
import "../LessonPage/LessonPage.css";
import "./PracticeChallenges.css";

// A module's practice challenges, one tab each. Render with key={module.id}
// so switching modules starts on the first challenge.
export default function PracticeChallenges({ unit, module }) {
  const { lessonProgress } = useProgress();
  const [chosen, setChosen] = useState(0);
  if (module.practice.length === 0) return null;
  const challenge = module.practice[chosen] ?? module.practice[0];

  return (
    <section className="practice" aria-labelledby="practice-title">
      <h2 id="practice-title">🏋️ Practice challenges</h2>
      <p className="practice-intro">
        Try these on your own, without looking back at the lessons first. Build a page that looks like the picture, starting from an
        empty HTML file. Check my work tells you what's still missing. Practice doesn't count toward your progress, so experiment!
      </p>

      <div className="practice-tabs" role="tablist" aria-label="Practice challenges">
        {module.practice.map((c, i) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={c === challenge}
            className={`practice-tab ${c === challenge ? "active" : ""}`}
            onClick={() => setChosen(i)}
          >
            <span className="practice-tab-num">{lessonProgress(c.id).passed ? "✓" : i + 1}</span>
            {c.title}
          </button>
        ))}
      </div>

      {/* key: each challenge has its own files and a fresh panel */}
      <WorkspaceProvider key={challenge.id} lesson={challenge}>
        <PracticeView unit={unit} challenge={challenge} />
      </WorkspaceProvider>
    </section>
  );
}

// One challenge: the task and goal picture on top, the editor and preview in
// the middle, and the checklist with Check my work underneath. Checks run in
// order and stop at the first wrong one, like a lesson's.
function PracticeView({ unit, challenge }) {
  const { isTeacher } = useAuth();
  const { lessonProgress, checkProgress, recordCheckRun, setAnswer } = useProgress();
  const { files, activeFile, resetFile } = useWorkspace();
  const previewRef = useRef(null);
  const [checking, setChecking] = useState(false);
  // { line, message } when the HTML has a mistake, found by the last check.
  const [syntaxError, setSyntaxError] = useState(null);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [layout, setLayout] = useLessonLayout();
  const [sizes, setSize, resetSize] = usePaneSizes(`practice-${layout}`);

  const progress = lessonProgress(challenge.id);
  const checks = challenge.checks.map((_, i) => checkProgress(challenge.id, i));
  const doneCount = checks.filter((c) => c.last === "pass").length;
  const allMetNow = challenge.checks.length > 0 && doneCount === challenge.checks.length;
  const goal = challenge.images["goal.png"];

  // Check my work: broken HTML first (unless finding it is the challenge),
  // then each check in order, stopping at the first wrong one.
  async function checkWork() {
    if (checking) return;
    const error = challenge.skipSyntaxCheck ? null : findSyntaxError(files["index.html"] ?? "");
    setSyntaxError(error);
    if (error) return;
    setChecking(true);
    const preview = await previewRef.current.render();
    const results = [];
    for (const check of challenge.checks) {
      const passed = runCheck(check, { files, preview, answers: progress.answers });
      results.push(passed);
      if (!passed) break;
    }
    recordCheckRun(challenge.id, results, challenge.checks.length);
    setChecking(false);
  }

  return (
    <div className="practice-challenge">
      <div className="practice-task">
        <div className="practice-task-text">
          <div className="eyebrow">
            Challenge · ~{challenge.minutes ?? 15} min{progress.passed && " · ✓ Done"}
          </div>
          <LessonContent markdown={challenge.body} images={challenge.images} />
        </div>
        {goal && (
          <figure className="practice-goal">
            <a href={goal} target="_blank" rel="noreferrer" title="Open the picture bigger">
              <img src={goal} alt={`What your page should look like when "${challenge.title}" is done`} />
            </a>
            <figcaption>🎯 Your goal. Make your preview look like this. (Click to see it bigger.)</figcaption>
          </figure>
        )}
      </div>

      <div className={`practice-editor ${layout}`}>
        <WorkPanel
          unit={unit}
          lesson={challenge}
          previewRef={previewRef}
          blockPaste={!isTeacher}
          syntaxError={syntaxError}
          layout={layout}
          onToggleLayout={() => setLayout(layout === "side" ? "stacked" : "side")}
          codeSize={sizes.code}
          onCodeSize={(v) => setSize("code", v)}
          onCodeReset={() => resetSize("code")}
          actions={
            <Button variant="ghost" size="small" onClick={() => setConfirmingReset(true)} disabled={!activeFile} title={`Put ${activeFile} back how it started`}>
              ⟲ Start over
            </Button>
          }
        />
      </div>

      <div className="lesson-challenge practice-checks">
        <h3>✅ What Check my work looks for</h3>
        {syntaxError && (
          <div className="syntax-error" role="alert">
            <strong>Fix your HTML first.</strong> Line {syntaxError.line}: {syntaxError.message}
          </div>
        )}
        <ChallengeList
          checks={challenge.checks}
          questions={challenge.questions}
          progress={checks}
          onSubmit={checkWork}
          answers={progress.answers}
          onAnswer={(questionId, text) => setAnswer(challenge.id, questionId, text)}
          blockPaste={!isTeacher}
        />
        {allMetNow && <div className="lesson-result win" role="status">🎉 Challenge complete! Compare your page with the picture one more time.</div>}
        <div className="practice-check-bar">
          <span className="lesson-attempts">{doneCount}/{challenge.checks.length}</span>
          <Button variant="primary" className="lesson-check-btn" onClick={checkWork} disabled={checking}>
            {checking ? "Checking…" : "▶ Check my work"}
          </Button>
        </div>
      </div>

      {confirmingReset && (
        <ConfirmModal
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
