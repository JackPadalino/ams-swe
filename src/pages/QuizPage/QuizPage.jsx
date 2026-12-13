// QuizPage.jsx: taking a quiz (/learn/:unit/quiz/:quizId).
//
// Questions on the left, the building and debugging challenges in the code
// editor on the right. There's no submit button: answers save as students
// work, and the teacher grades whatever is there. If the quiz is closed,
// students are sent back to the unit page with a notice, and pick up where
// they left off when it reopens. The teacher sees a preview that saves nothing.
//
// Exports:
//   QuizPage (default)
// Helpers in this file:
//   QuizView    saving, above the code editor's workspace
//   QuizLayout  the page itself

import { useRef, useState } from "react";
import { Navigate, useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCourse } from "../../context/CourseContext";
import { WorkspaceProvider, useWorkspace } from "../../context/WorkspaceContext";
import { useLessonLayout } from "../../hooks/useLessonLayout";
import { usePaneSizes } from "../../hooks/usePaneSizes";
import { buildQuiz, useAttempt, useQuiz, useQuizSaving, useReview } from "../../hooks/useQuizzes";
import { pathTo } from "../../lib/lessonStatus";
import Button from "../../components/Button/Button";
import LoadingScreen from "../../components/LoadingScreen/LoadingScreen";
import Splitter from "../../components/Splitter/Splitter";
import TopBar from "../../components/TopBar/TopBar";
import NotFoundPage from "../NotFoundPage/NotFoundPage";
import WorkPanel from "../LessonPage/WorkPanel";
import QuizQuestions, { isAnswered } from "./QuizQuestions";
import "../LessonPage/LessonPage.css";
import "./QuizPage.css";

// A quiz: questions on the left, the building and debugging challenges in the
// code editor on the right. Nothing is checked: answers save as the student
// works, and the teacher grades them, then returns them with points and comments.
// Students can only take it while the teacher has it open (or read their
// feedback once it's returned). The teacher can open it any time to try it
// out; nothing they do is saved.
export default function QuizPage() {
  const { unitId, quizId } = useParams();
  const { user, isTeacher } = useAuth();
  const { getUnit } = useCourse();
  const unit = getUnit(unitId);
  const { meta, questions } = useQuiz(quizId);
  const attempt = useAttempt(isTeacher ? null : user.uid, quizId);
  if (!unit || meta === null || (meta && meta.unitId !== unit.id)) return <NotFoundPage />;
  if (meta === undefined || (!isTeacher && attempt === undefined)) return <LoadingScreen message="Loading your quiz…" />;

  const crumbs = [{ label: unit.title, to: pathTo(unit) }, { label: meta.title }];
  const open = meta.open === true;
  // Closed (including closing while the student has it open): back to the
  // unit page, with a notice. Their answers stay saved for when it reopens.
  if (!isTeacher && !open && !attempt?.returned) {
    const notice = attempt
      ? `Your teacher closed ${meta.title}. Your answers were saved, and you can pick up where you left off when it opens again.`
      : `${meta.title} isn't open yet. Your teacher will open it when it's time to take it.`;
    return <Navigate to={pathTo(unit)} replace state={{ notice }} />;
  }

  if (questions === undefined) return <LoadingScreen message="Loading your quiz…" />;
  const quiz = buildQuiz(meta, questions, unit);

  // key: load the saved answers once, when the page opens
  return <QuizView key={quiz.id} unit={unit} quiz={quiz} crumbs={crumbs} attempt={attempt} open={open} />;
}

// Saving lives here, above the code editor's workspace, so the challenge
// files save along with the answers.
function QuizView({ unit, quiz, crumbs, attempt, open }) {
  const { user, isTeacher } = useAuth();
  const saving = useQuizSaving(user.uid, quiz.id, { preview: isTeacher });
  // Locked once the teacher returns it: the student reads their feedback.
  const locked = attempt?.returned === true || (!open && !isTeacher);

  return (
    <WorkspaceProvider
      lesson={quiz}
      initialFiles={attempt?.files ?? { ...quiz.starterFiles }}
      onSaveFiles={(files) => !locked && saving.save({ files })}
    >
      <QuizLayout unit={unit} quiz={quiz} crumbs={crumbs} attempt={attempt} locked={locked} saving={saving} />
    </WorkspaceProvider>
  );
}

// The quiz page: questions on the left, the code editor on the right.
function QuizLayout({ unit, quiz, crumbs, attempt, locked, saving }) {
  const { user, isTeacher } = useAuth();
  const { files, setActiveFile } = useWorkspace();
  const previewRef = useRef(null);
  const [layout, setLayout] = useLessonLayout();
  const [sizes, setSize, resetSize] = usePaneSizes(`quiz-${layout}`);
  const [answers, setAnswers] = useState(attempt?.answers ?? {});
  const { save, status } = saving;
  const returned = attempt?.returned === true;
  const review = useReview(user.uid, quiz.id, !isTeacher && returned);
  const answered = quiz.questions.filter((q) => isAnswered(q, answers, files, quiz.starterFiles)).length;

  // Saves an answer to a question (unless the quiz is locked).
  function answer(id, value) {
    if (locked) return;
    const next = { ...answers, [id]: value };
    setAnswers(next);
    save({ answers: next });
  }

  const totalPoints = review?.grades ? Object.values(review.grades).reduce((sum, g) => sum + (Number(g.points) || 0), 0) : null;
  const statusText = isTeacher ? "Preview: not saved" : locked ? "🔒 Locked" : { saved: "● Saved", saving: "Saving…", error: "⚠ Couldn't save" }[status];

  return (
    <div className="lesson-page quiz-page c-yellow">
      <TopBar crumbs={crumbs} />
      <div className={`lesson-split layout-${layout}`} style={{ "--lesson-size": `${sizes.lesson}%` }}>
        <section className="lesson-panel quiz-panel">
          <header className="lesson-panel-head">
            <div className="eyebrow">Quiz · {unit.title} · {quiz.maxPoints} points</div>
            <h1>{quiz.title}</h1>
          </header>

          <div className="lesson-panel-body">
            {isTeacher && <p className="quiz-banner preview">👀 Teacher preview. Try it out: nothing you do here is saved.</p>}
            {returned && (
              <p className="quiz-banner graded">
                🎉 Your teacher graded your quiz{totalPoints !== null && <>: <strong>{totalPoints} / {quiz.maxPoints}</strong></>}. Their comments are under each question.
              </p>
            )}
            {!locked && (
              <p className="quiz-intro">
                Answer every question. Your answers save as you work, and there's nothing to submit: your teacher sees them as they are. Nothing is checked as you go.
                If the quiz closes, you can pick up where you left off when it opens again.
              </p>
            )}

            <QuizQuestions
              quiz={quiz}
              answers={answers}
              onAnswer={answer}
              locked={locked}
              blockPaste={!isTeacher}
              openFile={setActiveFile}
              grades={attempt?.returned ? review?.grades : null}
            />
          </div>

          <footer className="lesson-panel-foot">
            <span className="lesson-attempts">{answered}/{quiz.questions.length} answered</span>
            <span className="spacer" />
            <Button to={pathTo(unit)}>← Unit</Button>
          </footer>
        </section>

        <Splitter label="Resize the questions" value={sizes.lesson} min={20} max={65} onChange={(v) => setSize("lesson", v)} onReset={() => resetSize("lesson")} />
        <WorkPanel
          unit={unit}
          lesson={quiz}
          previewRef={previewRef}
          blockPaste={!isTeacher}
          syntaxError={null}
          layout={layout}
          onToggleLayout={() => setLayout(layout === "side" ? "stacked" : "side")}
          codeSize={sizes.code}
          onCodeSize={(v) => setSize("code", v)}
          onCodeReset={() => resetSize("code")}
          readOnly={locked}
          status={statusText}
          noOpenInNewTab
        />
      </div>
    </div>
  );
}

