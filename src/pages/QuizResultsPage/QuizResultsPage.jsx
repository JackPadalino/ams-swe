// QuizResultsPage.jsx: (teacher) grading a quiz (/teacher/quizzes/:unit/:quizId).
//
// A list of students with their status and score; pick one to grade with
// GradeQuiz. Also opens and closes the quiz. ?student=<uid> picks who's open.
//
// Exports:
//   QuizResultsPage (default)

import { useParams, useSearchParams } from "react-router-dom";
import { useCourse } from "../../context/CourseContext";
import { buildQuiz, useClassQuiz, useQuiz } from "../../hooks/useQuizzes";
import { quizEditPath, quizPath } from "../../lib/lessonStatus";
import { gradedCount, setQuizOpen, totalOf } from "../../lib/quizStore";
import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";
import EmptyState from "../../components/EmptyState/EmptyState";
import LoadingScreen from "../../components/LoadingScreen/LoadingScreen";
import Pill from "../../components/Pill/Pill";
import TopBar from "../../components/TopBar/TopBar";
import NotFoundPage from "../NotFoundPage/NotFoundPage";
import GradeQuiz from "./GradeQuiz";
import "../../pages/QuizPage/QuizQuestions.css";
import "./QuizResultsPage.css";

// A student's status as a pill: Returned, Graded (not returned yet), Started or Not started.
function statusPill(attempt, grades) {
  if (attempt?.returned) return <Pill tone="yellow">Returned</Pill>;
  if (attempt && gradedCount(grades) > 0) return <Pill tone="good">Graded</Pill>;
  if (attempt) return <Pill tone="accent">Started</Pill>;
  return <Pill>Not started</Pill>;
}

// For the teacher: one quiz's answers from the whole class, to grade one
// student at a time. ?student=<uid> picks who's open.
export default function QuizResultsPage() {
  const { unitId, quizId } = useParams();
  const [params, setParams] = useSearchParams();
  const { getUnit } = useCourse();
  const unit = getUnit(unitId);
  const { meta, questions } = useQuiz(quizId);
  const { students, attempts, reviews, loading } = useClassQuiz(quizId);
  if (!unit || meta === null) return <NotFoundPage />;
  if (loading || meta === undefined || questions === undefined) return <LoadingScreen message="Loading answers…" />;

  const quiz = buildQuiz(meta, questions, unit);
  const open = quiz.open === true;
  const started = students.filter((s) => attempts[s.uid]).length;
  const student = students.find((s) => s.uid === params.get("student")) ?? students.find((s) => attempts[s.uid]) ?? students[0];

  return (
    <>
      <TopBar crumbs={[{ label: "Class progress", to: "/teacher" }, { label: quiz.title }]} />
      <main className="page quiz-results">
        <header className="quiz-results-head">
          <div>
            <div className="eyebrow">Grading · {unit.title}</div>
            <h1>{quiz.title}</h1>
            <div className="muted">{started} of {students.length} started · {quiz.maxPoints} points</div>
          </div>
          <div className="quiz-results-actions">
            <Pill tone={open ? "good" : "default"}>{open ? "Open to students" : "🔒 Closed"}</Pill>
            <Button variant={open ? "default" : "primary"} onClick={() => setQuizOpen(quiz.id, !open)}>{open ? "Close quiz" : "Open quiz"}</Button>
            <Button to={quizEditPath(quiz)}>Edit questions</Button>
            <Button variant="ghost" to={quizPath(quiz)}>Preview</Button>
          </div>
        </header>

        {students.length === 0 ? (
          <Card><EmptyState icon="👥" title="No students yet" /></Card>
        ) : (
          <div className="quiz-results-layout">
            <Card as="nav" className="quiz-results-students" aria-label="Students">
              {students.map((s) => {
                const grades = reviews[s.uid]?.grades;
                return (
                  <button
                    key={s.uid}
                    type="button"
                    className={`quiz-results-student ${s.uid === student?.uid ? "active" : ""}`}
                    onClick={() => setParams({ student: s.uid }, { replace: true })}
                  >
                    <span className="quiz-results-name">{s.displayName}</span>
                    {statusPill(attempts[s.uid], grades)}
                    {gradedCount(grades) > 0 && <span className="quiz-results-score">{totalOf(grades)} / {quiz.maxPoints}</span>}
                  </button>
                );
              })}
            </Card>

            {student && attempts[student.uid] !== undefined && reviews[student.uid] !== undefined ? (
              // key: fresh grade boxes for each student
              <GradeQuiz key={student.uid} quiz={quiz} student={student} attempt={attempts[student.uid]} review={reviews[student.uid]} />
            ) : (
              <LoadingScreen message="Loading answers…" />
            )}
          </div>
        )}
      </main>
    </>
  );
}
