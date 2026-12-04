import Button from "../../components/Button/Button";
import ChallengeList from "../../components/ChallengeList/ChallengeList";
import CommentList from "../../components/CommentList/CommentList";
import LessonContent from "../../components/LessonContent/LessonContent";
import Pill from "../../components/Pill/Pill";
import RequirementList from "../../components/RequirementList/RequirementList";
import { useCourse } from "../../context/CourseContext";

// Shown instead of checking the challenge when the HTML itself has a mistake.
function SyntaxErrorBox({ error }) {
  return (
    <div className="syntax-error" role="alert">
      <strong>Fix your HTML first.</strong> Line {error.line}: {error.message}
    </div>
  );
}

const TYPE_LABELS = { reading: "Reading + questions", challenge: "Challenge", project: "Project", upload: "VS Code" };

// Left side of a lesson: the reading, then either the challenge (lessons) or
// the requirements list (the capstone), and the check button.
export default function LessonPanel({ blockPaste, unit, lesson, number, progress, checkProgress, checking, canCheck = true, syntaxError, comments, onCheck, onAnswer, nextPath, nextLabel }) {
  const { getLesson } = useCourse();
  const isCapstone = lesson.type === "project";
  // The capstone and upload lessons check every requirement at once, with no hints.
  const isProject = isCapstone || lesson.type === "upload";
  const doneCount = checkProgress.filter((c) => c.last === "pass").length;
  // The banner follows the latest check; the Passed badge remembers that it passed once.
  const allMetNow = lesson.checks.length > 0 && doneCount === lesson.checks.length;
  const uploaded = lesson.type === "upload" && progress.passed;

  return (
    <section className="lesson-panel">
      <header className="lesson-panel-head">
        <div className="eyebrow">
          {isCapstone ? "Capstone" : `Lesson ${number}`} · {lesson.devSkills ? "🛠️ Dev Skills" : TYPE_LABELS[lesson.type] ?? "Lesson"}
          {lesson.minutes && <> · ~{lesson.minutes} min</>}
        </div>
        <h1>{lesson.title}</h1>
        {progress.passed && <Pill tone="good">{lesson.type === "upload" ? "✓ Uploaded" : "✓ Passed"}</Pill>}
      </header>

      <div className="lesson-panel-body">
        <LessonContent markdown={lesson.body} images={lesson.images} />

        {isProject && lesson.checks.length > 0 && (
          <div className="lesson-challenge">
            <h2>★ Requirements</h2>
            {syntaxError && <SyntaxErrorBox error={syntaxError} />}
            <RequirementList
              checks={lesson.checks}
              progress={checkProgress}
              reviewLesson={(check) => (check.review ? getLesson(`${unit.id}/${check.review}`) : null)}
            />
          </div>
        )}

        {!isProject && lesson.checks.length > 0 && (
          <div className="lesson-challenge">
            <h2>🎯 Challenge</h2>
            {syntaxError && <SyntaxErrorBox error={syntaxError} />}
            <ChallengeList
              checks={lesson.checks}
              questions={lesson.questions}
              progress={checkProgress}
              onSubmit={onCheck}
              answers={progress.answers}
              onAnswer={onAnswer}
              blockPaste={blockPaste}
            />
          </div>
        )}

        {comments.length > 0 && (
          <div className="lesson-comments">
            <h2>💬 From your teacher</h2>
            <CommentList comments={comments} />
          </div>
        )}
      </div>

      {uploaded && (
        <div className="lesson-result win" role="status">📁 Uploaded! Your teacher will check it. You can upload a new version any time.</div>
      )}

      {allMetNow && (
        <div className="lesson-result win" role="status">
          {isProject ? "🎉 Every requirement is met! Your teacher will take a look." : "🎉 You finished this lesson! Nice work."}
        </div>
      )}

      <footer className="lesson-panel-foot">
        <span className="lesson-attempts">
          {lesson.checks.length > 0 ? `${doneCount} of ${lesson.checks.length} ${isProject ? "requirements met" : "done"}` : ""}
        </span>
        <span className="spacer" />
        <Button to={nextPath}>{nextLabel}</Button>
        {lesson.checks.length > 0 && (
          <Button variant="primary" className="lesson-check-btn" onClick={onCheck} disabled={checking || !canCheck}>
            {checking ? "Checking…" : lesson.type === "upload" ? "▶ Check my upload" : isProject ? "▶ Check my project" : "▶ Check my work"}
          </Button>
        )}
      </footer>
    </section>
  );
}
