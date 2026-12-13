// QuizList.jsx: a unit's quizzes, on the unit page and the teacher dashboard.
//
// Students see each quiz's status and a button to take or review it. The
// teacher can make (+ New quiz), open, close, edit, preview and grade them.
//
// Exports:
//   QuizList (default)  props: unit
// Helpers in this file:
//   studentStatus  a student's status pill and button label for one quiz
//   QuizRow        one quiz in the list
//   NewQuizButton  the teacher's + New quiz menu

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useAttempt, useUnitQuizzes } from "../../hooks/useQuizzes";
import { quizEditPath, quizPath, quizResultsPath } from "../../lib/lessonStatus";
import { createQuiz, setQuizOpen } from "../../lib/quizStore";
import Button from "../Button/Button";
import Card from "../Card/Card";
import Pill from "../Pill/Pill";
import "./QuizList.css";

// Where a student is with a quiz, as a pill and a button label.
function studentStatus(open, attempt) {
  if (attempt?.returned) return { pill: <Pill tone="yellow">✓ Graded</Pill>, action: "See your feedback" };
  if (attempt?.submitted) return { pill: <Pill tone="good">✓ Submitted</Pill>, action: "See your answers" };
  if (!open) return { pill: <Pill>🔒 Closed</Pill>, action: null };
  if (attempt) return { pill: <Pill tone="accent">In progress</Pill>, action: "Keep going" };
  return { pill: <Pill tone="accent">Open now</Pill>, action: "Start the quiz" };
}

// One quiz: its title, status, and the buttons for a student or the teacher.
function QuizRow({ unit, quiz }) {
  const { user, isTeacher } = useAuth();
  const open = quiz.open === true;
  const attempt = useAttempt(isTeacher ? null : user.uid, quiz.id);
  const covers = quiz.covers?.map((slug) => unit.modules.findIndex((m) => m.slug === slug) + 1).filter(Boolean) ?? [];
  const { pill, action } = isTeacher ? { pill: <Pill tone={open ? "good" : "default"}>{open ? "Open" : "🔒 Closed"}</Pill> } : studentStatus(open, attempt);

  return (
    <div className="quiz-row">
      <div className="quiz-row-icon">✎</div>
      <div className="quiz-row-body">
        <div className="quiz-row-title">{quiz.title} {pill}</div>
        <div className="muted quiz-row-meta">
          {covers.length > 0 && <>Modules {covers.join(" & ")} · </>}
          {quiz.questionCount ?? 0} {quiz.questionCount === 1 ? "question" : "questions"} · {quiz.maxPoints ?? 0} points
        </div>
      </div>
      <div className="quiz-row-actions">
        {isTeacher ? (
          <>
            <Button size="small" variant={open ? "default" : "primary"} onClick={() => setQuizOpen(quiz.id, !open)}>
              {open ? "Close quiz" : "Open quiz"}
            </Button>
            <Button size="small" to={quizResultsPath(quiz)}>Grade</Button>
            <Button size="small" to={quizEditPath(quiz)}>Edit</Button>
            <Button size="small" variant="ghost" to={quizPath(quiz)}>Preview</Button>
          </>
        ) : (
          action && <Button size="small" variant={attempt?.submitted ? "default" : "primary"} to={quizPath(quiz)}>{action}</Button>
        )}
      </div>
    </div>
  );
}

// For the teacher: make a new quiz, blank or from one of the unit's
// templates (quiz-templates/ in its content folder), then edit it.
function NewQuizButton({ unit, quizzes }) {
  const navigate = useNavigate();
  const [choosing, setChoosing] = useState(false);
  const [making, setMaking] = useState(false);

  // Makes a new quiz (blank, or from a template) and opens it in the editor.
  async function make(template) {
    setMaking(true);
    try {
      const order = Math.max(0, ...quizzes.map((q) => q.order ?? 0)) + 1;
      const id = await createQuiz(unit.id, {
        title: template?.title ?? `Quiz ${quizzes.length + 1}`,
        order,
        covers: template?.covers ?? [],
        description: template?.description ?? "",
        questions: template?.questions ?? [],
      });
      navigate(quizEditPath({ id, unitId: unit.id }));
    } finally {
      setMaking(false);
    }
  }

  if (!choosing) {
    return <Button size="small" variant="primary" onClick={() => setChoosing(true)}>+ New quiz</Button>;
  }
  return (
    <div className="quiz-new-menu" role="group" aria-label="New quiz">
      <Button size="small" variant="primary" onClick={() => make(null)} disabled={making}>Blank quiz</Button>
      {unit.quizTemplates.map((t) => (
        <Button key={t.slug} size="small" onClick={() => make(t)} disabled={making} title={t.description}>
          From template: {t.title}
        </Button>
      ))}
      <Button size="small" variant="ghost" onClick={() => setChoosing(false)}>Cancel</Button>
    </div>
  );
}

// A unit's quizzes. Students see whether each one is open and how they're
// doing; the teacher makes, edits, opens and closes them here and goes to
// grade them.
export default function QuizList({ unit }) {
  const { isTeacher } = useAuth();
  const quizzes = useUnitQuizzes(unit.id);
  if (quizzes === null || (quizzes.length === 0 && !isTeacher)) return null;
  return (
    <Card className="quiz-list">
      <div className="quiz-list-head">
        <h2>✎ Quizzes</h2>
        {isTeacher && <NewQuizButton unit={unit} quizzes={quizzes} />}
      </div>
      {quizzes.length === 0 && <p className="muted quiz-list-empty">No quizzes in {unit.title} yet. Make one with <b>+ New quiz</b>.</p>}
      {quizzes.map((quiz) => (
        <QuizRow key={quiz.id} unit={unit} quiz={quiz} />
      ))}
    </Card>
  );
}
