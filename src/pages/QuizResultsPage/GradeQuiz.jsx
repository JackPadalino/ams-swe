// GradeQuiz.jsx: (teacher) one student's quiz, with points and a comment for each question.
//
// Exports:
//   GradeQuiz (default)  props: quiz, student, attempt, review
// Helpers in this file:
//   StudentAnswer  what the student answered for one question

import { useEffect, useMemo, useRef, useState } from "react";
import { buildPage } from "../../lib/buildPage";
import { gradedCount, resetAttempt, saveGrades, setReturned, totalOf } from "../../lib/quizStore";
import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";
import CodeEditor from "../../components/CodeEditor/CodeEditor";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import LessonContent from "../../components/LessonContent/LessonContent";
import Preview from "../../components/Preview/Preview";

// A Firestore timestamp as "Dec 13, 3:12 PM" (null if not set).
function when(timestamp) {
  const date = timestamp?.toDate?.();
  return date ? date.toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : null;
}


// What the student answered for one question.
function StudentAnswer({ quiz, question, attempt }) {
  const answer = attempt?.answers?.[question.id];
  const files = attempt?.files ?? quiz.starterFiles;
  const html = useMemo(
    () => (question.file ? buildPage(files, "", question.file, quiz.assets) : ""),
    [files, question.file, quiz.assets],
  );

  if (question.type === "mcq") {
    return (
      <ol className="grade-choices">
        {question.choices.map((choice, c) => (
          <li key={c} className={answer === c ? "chosen" : ""}>
            <span className="grade-choice-letter">{"ABCDEFGH"[c]}</span>
            {choice.trim().startsWith("<") ? <code>{choice}</code> : choice}
            {answer === c && <strong className="grade-chosen-label"> ← their answer</strong>}
          </li>
        ))}
        {(answer === undefined || answer === null) && <li className="grade-none">No answer</li>}
      </ol>
    );
  }

  return (
    <>
      {question.file && (
        <div className="grade-code">
          <CodeEditor docKey={`${question.file}:${attempt?.updatedAt?.toMillis?.() ?? "start"}`} value={files[question.file] ?? ""} readOnly />
          <Preview html={html} title={question.file} />
        </div>
      )}
      {(question.type === "long" || question.type === "debug") && (
        <div className="grade-text">{answer?.trim() ? answer : <span className="grade-none">No answer</span>}</div>
      )}
    </>
  );
}

// One student's quiz, question by question, with a points box and a comment
// for each. Grades save as you type. The student only sees them after
// "Return to student".
export default function GradeQuiz({ quiz, student, attempt, review }) {
  const [grades, setGrades] = useState(review?.grades ?? {});
  const [saved, setSaved] = useState(true);
  const [confirmingReset, setConfirmingReset] = useState(false);
  const timer = useRef(null);
  const latest = useRef(grades);

  // Save anything still waiting when switching students or leaving.
  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
        saveGrades(student.uid, quiz.id, latest.current);
      }
    },
    [student.uid, quiz.id],
  );

  // After a reset (the student's quiz and the grades are both gone), clear the boxes.
  useEffect(() => {
    if (attempt === null && review === null && Object.keys(latest.current).length > 0) {
      clearTimeout(timer.current);
      timer.current = null;
      latest.current = {};
      setGrades({});
    }
  }, [attempt, review]);

  // Changes a question's points or comment, and saves after a short pause.
  function grade(questionId, field, value) {
    const next = { ...latest.current, [questionId]: { ...latest.current[questionId], [field]: value } };
    latest.current = next;
    setGrades(next);
    setSaved(false);
    clearTimeout(timer.current);
    timer.current = setTimeout(async () => {
      timer.current = null;
      await saveGrades(student.uid, quiz.id, latest.current);
      setSaved(true);
    }, 600);
  }

  const total = totalOf(grades);
  const graded = gradedCount(grades);

  return (
    <section className="grade-quiz">
      <Card className="grade-quiz-head">
        <div>
          <h2>{student.displayName}</h2>
          <div className="muted">
            {attempt?.submitted ? `Submitted ${when(attempt.submittedAt) ?? ""}` : attempt ? "Still working on it (not submitted)" : "Hasn't started"}
            {attempt?.returned && <> · <strong>Returned to student</strong></>}
          </div>
        </div>
        <div className="grade-quiz-total">
          <strong>{total} / {quiz.maxPoints}</strong>
          <span className="muted">{graded} of {quiz.questions.length} graded · {saved ? "Saved" : "Saving…"}</span>
        </div>
        <div className="grade-quiz-actions">
          {attempt && (
            <Button
              variant={attempt.returned ? "default" : "primary"}
              onClick={() => setReturned(student.uid, quiz.id, !attempt.returned)}
              title={attempt.returned ? "Hide your points and comments from the student again" : "Let the student see your points and comments"}
            >
              {attempt.returned ? "Take back" : "Return to student"}
            </Button>
          )}
          {attempt && <Button variant="ghost" onClick={() => setConfirmingReset(true)}>Reset quiz</Button>}
        </div>
      </Card>

      {quiz.questions.map((q, i) => (
        <Card key={q.id} className="grade-question">
          <div className="grade-question-head">
            <span className="quiz-question-num">{i + 1}</span>
            {q.type === "mcq" ? <strong>{q.prompt}</strong> : <span className="muted">{{ long: "Written answer", build: "Building challenge", debug: "Debugging challenge" }[q.type]}</span>}
          </div>
          {q.type !== "mcq" && (
            <details className="grade-prompt">
              <summary>Show the question</summary>
              <LessonContent markdown={q.prompt} />
            </details>
          )}
          <StudentAnswer quiz={quiz} question={q} attempt={attempt} />
          <div className="grade-inputs">
            <label className="grade-points">
              <input
                type="number"
                min="0"
                max={q.points}
                step="0.5"
                value={grades[q.id]?.points ?? ""}
                onChange={(e) => grade(q.id, "points", e.target.value === "" ? null : Math.min(q.points, Math.max(0, Number(e.target.value))))}
                aria-label={`Points for question ${i + 1}`}
                disabled={!attempt}
              />
              <span>/ {q.points}</span>
            </label>
            <textarea
              value={grades[q.id]?.comment ?? ""}
              onChange={(e) => grade(q.id, "comment", e.target.value)}
              placeholder={attempt ? "Comment for the student (optional)" : "Nothing to grade yet"}
              rows={2}
              aria-label={`Comment on question ${i + 1}`}
              disabled={!attempt}
            />
          </div>
        </Card>
      ))}

      {confirmingReset && (
        <ConfirmModal
          title={`Reset ${student.displayName}'s quiz?`}
          message="Their answers, your points and your comments are deleted, and they can take the quiz again while it's open. This can't be undone."
          confirmLabel="Reset quiz"
          onConfirm={async () => {
            clearTimeout(timer.current);
            timer.current = null;
            await resetAttempt(student.uid, quiz.id);
            setConfirmingReset(false);
          }}
          onCancel={() => setConfirmingReset(false)}
        />
      )}
    </section>
  );
}
