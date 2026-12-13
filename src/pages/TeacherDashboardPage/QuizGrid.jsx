// QuizGrid.jsx: (teacher) the Quizzes tab of "Who's where": students × quizzes, with status and points.
//
// Exports:
//   QuizGrid (default)  props: quizzes, students, attempts, reviews
// Variables:
//   LABELS  what each cell state means (for hover text)

import { Link } from "react-router-dom";
import { quizResultsPath } from "../../lib/lessonStatus";
import { gradedCount, totalOf } from "../../lib/quizStore";

// Where a student is with one quiz, as a grid cell.
//   returned: graded and sent back (shows the score)
//   graded:   has points, not returned yet (shows the score so far)
//   submitted: waiting for you to grade it
//   doing:    started, not submitted
//   todo:     not started
function quizCell(attempt, review) {
  if (!attempt) return { status: "todo", text: "" };
  if (!attempt.submitted) return { status: "doing", text: "…" };
  const points = gradedCount(review?.grades) > 0 ? totalOf(review.grades) : null;
  if (attempt.returned) return { status: "returned", text: points ?? "✓" };
  if (points !== null) return { status: "graded", text: points };
  return { status: "submitted", text: "✓" };
}

// What each cell state means, for its hover text.
const LABELS = { returned: "Graded and returned", graded: "Graded, not returned yet", submitted: "Submitted: needs grading", doing: "Working on it", todo: "Not started" };

// Students × quizzes, the Quizzes tab of "Who's where". Each square opens
// that student's quiz on its grading page.
export default function QuizGrid({ quizzes, students, attempts, reviews }) {
  if (quizzes.length === 0) {
    return <p className="progress-grid-empty muted">No quizzes in this unit yet. Make one with <b>+ New quiz</b> above.</p>;
  }

  return (
    <>
      <div className="progress-grid-scroll c-yellow">
        <table className="progress-grid">
          <thead>
            <tr>
              <th>Student</th>
              {quizzes.map((quiz, i) => (
                <th key={quiz.id} title={`${quiz.title}${quiz.open ? " (open)" : ""}`}>
                  Q{i + 1}{quiz.open && <span className="quiz-grid-open" aria-label="open"> ●</span>}
                </th>
              ))}
              <th>Submitted</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => {
              const submitted = quizzes.filter((q) => attempts[student.uid]?.[q.id]?.submitted).length;
              return (
                <tr key={student.uid}>
                  <td>
                    <Link to={`/teacher/students/${student.uid}`} className="progress-grid-student">
                      {student.displayName}
                      <span>{student.email.split("@")[0]}</span>
                    </Link>
                  </td>
                  {quizzes.map((quiz) => {
                    const cell = quizCell(attempts[student.uid]?.[quiz.id], reviews[student.uid]?.[quiz.id]);
                    return (
                      <td key={quiz.id}>
                        <Link
                          to={`${quizResultsPath(quiz)}?student=${student.uid}`}
                          className={`progress-cell quiz-${cell.status}`}
                          title={`${student.displayName}: ${quiz.title}. ${LABELS[cell.status]}${typeof cell.text === "number" ? ` (${cell.text} / ${quiz.maxPoints ?? "?"})` : ""}`}
                        >
                          {cell.text}
                        </Link>
                      </td>
                    );
                  })}
                  <td className="progress-grid-sum">{submitted} / {quizzes.length}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="progress-grid-legend">
        <span><i className="progress-cell quiz-returned">27</i> Returned · points</span>
        <span><i className="progress-cell quiz-graded">27</i> Graded, not returned</span>
        <span><i className="progress-cell quiz-submitted">✓</i> Needs grading</span>
        <span><i className="progress-cell quiz-doing">…</i> Working</span>
        <span><i className="progress-cell todo" /> Not started</span>
        <span><b className="quiz-grid-open">●</b> Quiz is open</span>
      </div>
    </>
  );
}
