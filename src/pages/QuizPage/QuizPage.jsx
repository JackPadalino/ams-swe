// QuizPage.jsx: taking a quiz (/learn/:unit/quiz/:quizId).
//
// Questions on the left, the building and debugging challenges in the code
// editor on the right. Students submit once; the teacher grades it. Closed
// quizzes show a closed notice. The teacher sees a preview that saves nothing.
//
// Exports:
//   QuizPage (default)
// Helpers in this file:
//   QuizView    saving, above the code editor's workspace
//   QuizLayout  the page itself, and Submit quiz

import { useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCourse } from "../../context/CourseContext";
import { WorkspaceProvider, useWorkspace } from "../../context/WorkspaceContext";
import { useLessonLayout } from "../../hooks/useLessonLayout";
import { usePaneSizes } from "../../hooks/usePaneSizes";
import { buildQuiz, useAttempt, useQuiz, useQuizSaving, useReview } from "../../hooks/useQuizzes";
import { pathTo } from "../../lib/lessonStatus";
import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import EmptyState from "../../components/EmptyState/EmptyState";
import LoadingScreen from "../../components/LoadingScreen/LoadingScreen";
import Splitter from "../../components/Splitter/Splitter";
import TopBar from "../../components/TopBar/TopBar";
import NotFoundPage from "../NotFoundPage/NotFoundPage";
import WorkPanel from "../LessonPage/WorkPanel";
import QuizQuestions, { isAnswered } from "./QuizQuestions";
import "../LessonPage/LessonPage.css";
import "./QuizPage.css";

// A Firestore timestamp as "Dec 13, 3:12 PM".
function when(timestamp) {
  const date = timestamp?.toDate?.();
  return date ? date.toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "just now";
}

// A quiz: questions on the left, the building and debugging challenges in the
// code editor on the right. Nothing is checked: the student submits once and
// the teacher grades it, then returns it with points and comments.
// Students can only take it while the teacher has it open. The teacher can
// open it any time to try it out; nothing they do is saved.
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
  if (!isTeacher && !open && !attempt?.submitted) {
    return (
      <>
        <TopBar crumbs={crumbs} />
        <main className="page">
          <Card className="quiz-closed">
            <EmptyState icon="🔒" title={`${meta.title} is closed`}>
              {attempt ? "Your teacher closed this quiz. Your answers so far were saved." : "Your teacher will open this quiz when it's time to take it."}
            </EmptyState>
            <Button to={pathTo(unit)}>← Back to {unit.title}</Button>
          </Card>
        </main>
      </>
    );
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
  const locked = attempt?.submitted === true || (!open && !isTeacher);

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

// The quiz page: questions on the left, the code editor on the right, and Submit quiz.
function QuizLayout({ unit, quiz, crumbs, attempt, locked, saving }) {
  const { user, isTeacher } = useAuth();
  const { files, setActiveFile } = useWorkspace();
  const previewRef = useRef(null);
  const [layout, setLayout] = useLessonLayout();
  const [sizes, setSize, resetSize] = usePaneSizes(`quiz-${layout}`);
  const [answers, setAnswers] = useState(attempt?.answers ?? {});
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { save, submit, status } = saving;
  const review = useReview(user.uid, quiz.id, !isTeacher && attempt?.returned === true);

  const submitted = attempt?.submitted === true;
  const answered = quiz.questions.filter((q) => isAnswered(q, answers, files, quiz.starterFiles)).length;

  // Saves an answer to a question (unless the quiz is locked).
  function answer(id, value) {
    if (locked) return;
    const next = { ...answers, [id]: value };
    setAnswers(next);
    save({ answers: next });
  }

  // Submits the quiz with the current answers and files.
  async function handIn() {
    setSubmitting(true);
    try {
      await submit({ answers, files });
      setConfirming(false);
    } finally {
      setSubmitting(false);
    }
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
            {submitted && !attempt.returned && (
              <p className="quiz-banner done">✓ Submitted {when(attempt.submittedAt)}. Your teacher will grade it and send it back.</p>
            )}
            {submitted && attempt.returned && (
              <p className="quiz-banner graded">
                🎉 Your teacher graded your quiz{totalPoints !== null && <>: <strong>{totalPoints} / {quiz.maxPoints}</strong></>}. Their comments are under each question.
              </p>
            )}
            {!submitted && locked && <p className="quiz-banner closed">🔒 Your teacher closed this quiz. Your answers so far were saved.</p>}
            {!locked && (
              <p className="quiz-intro">
                Answer every question, then click <b>Submit quiz</b>. Nothing is checked as you go, and you can only submit once. Your answers save as you work.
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
            {!locked && !isTeacher && (
              <Button variant="primary" className="lesson-check-btn" onClick={() => setConfirming(true)}>Submit quiz</Button>
            )}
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

      {confirming && (
        <ConfirmModal
          title={`Submit ${quiz.title}?`}
          message={`You've answered ${answered} of ${quiz.questions.length} questions. Once you submit, you can't change your answers.`}
          confirmLabel={submitting ? "Submitting…" : "Submit quiz"}
          onConfirm={handIn}
          onCancel={() => setConfirming(false)}
        />
      )}
    </div>
  );
}

