// ProgressGrid.jsx: (teacher) "Who's where" on the dashboard: students × lessons, or × quizzes.
//
// Exports:
//   ProgressGrid (default)  see the comment above it for props
//   QUIZZES_TAB             the tab id for the Quizzes tab

import { Link } from "react-router-dom";
import { cellFor } from "../../lib/classStats";
import Card from "../../components/Card/Card";
import QuizGrid from "./QuizGrid";

export const QUIZZES_TAB = "quizzes";

// Students × lessons for one module. Each square opens that student's work on that lesson.
// The last tab (module === QUIZZES_TAB) shows the unit's quizzes instead.
// quizProgress: { quizzes, attempts, reviews } for that tab.
export default function ProgressGrid({ unit, module, onModule, students, work, quizProgress }) {
  // A student's work on one lesson.
  const studentPath = (student, lesson) => `/teacher/students/${student.uid}?lesson=${encodeURIComponent(lesson.id)}`;

  return (
    <Card className="progress-grid-card">
      <div className="progress-grid-head">
        <h2>Who's where</h2>
        <div className="progress-grid-tabs">
          {unit.modules.map((m, i) => (
            <button key={m.id} type="button" className={`c-${m.color} ${m.id === module.id ? "active" : ""}`} onClick={() => onModule(m.id)}>
              {i + 1}. {m.title}
            </button>
          ))}
          {quizProgress && (
            <button type="button" className={`c-yellow ${module === QUIZZES_TAB ? "active" : ""}`} onClick={() => onModule(QUIZZES_TAB)}>
              ✎ Quizzes
            </button>
          )}
        </div>
      </div>
      {module === QUIZZES_TAB ? (
        <QuizGrid students={students} {...quizProgress} />
      ) : (
          <>
          <div className={`progress-grid-scroll c-${module.color}`}>
            <table className="progress-grid">
              <thead>
                <tr>
                  <th>Student</th>
                  {module.lessons.map((lesson, i) => (
                    <th key={lesson.id} title={lesson.title}>{lesson.type === "project" ? "★" : i + 1}</th>
                  ))}
                  <th>Module</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => {
                  const done = module.lessons.filter((l) => work[student.uid]?.[l.id]?.passed).length;
                  return (
                    <tr key={student.uid}>
                      <td>
                        <Link to={`/teacher/students/${student.uid}`} className="progress-grid-student">
                          {student.displayName}
                          <span>{student.email.split("@")[0]}</span>
                        </Link>
                      </td>
                      {module.lessons.map((lesson) => {
                        const cell = cellFor(work[student.uid]?.[lesson.id], lesson);
                        const text = { done: "✓", stuck: cell.fails, doing: cell.done, todo: "" }[cell.status];
                        return (
                          <td key={lesson.id}>
                            <Link to={studentPath(student, lesson)} className={`progress-cell ${cell.status}`} title={`${student.displayName}: ${lesson.title}`}>
                              {text}
                            </Link>
                          </td>
                        );
                      })}
                      <td className="progress-grid-sum">{done} / {module.lessons.length}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="progress-grid-legend">
            <span><i className="progress-cell done">✓</i> Finished</span>
            <span><i className="progress-cell doing">2</i> Working · items done</span>
            <span><i className="progress-cell stuck">4</i> Stuck · wrong tries</span>
            <span><i className="progress-cell todo" /> Not started</span>
          </div>
        </>
      )}
    </Card>
  );
}
