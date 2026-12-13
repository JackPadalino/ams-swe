// StudentWorkPage.jsx: (teacher) one student's work (/teacher/students/:uid?lesson=…).
//
// A list of the unit's lessons on the left; the chosen lesson's work, with
// comments and Reset lesson, on the right.
//
// Exports:
//   StudentWorkPage (default)

import { Link, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCourse } from "../../context/CourseContext";
import { useClassProgress } from "../../hooks/useClassProgress";
import { useComments } from "../../hooks/useComments";
import { cellFor, shareDone } from "../../lib/classStats";
import { pathTo } from "../../lib/lessonStatus";
import { addComment, deleteComment, deleteLesson, updateComment } from "../../lib/progressStore";
import LoadingScreen from "../../components/LoadingScreen/LoadingScreen";
import ProgressBar from "../../components/ProgressBar/ProgressBar";
import TopBar from "../../components/TopBar/TopBar";
import NotFoundPage from "../NotFoundPage/NotFoundPage";
import LessonWork from "./LessonWork";
import "./StudentWorkPage.css";

// One student's work, for the teacher: pick a lesson to see their code,
// preview, checks and answers, and leave comments below it.
export default function StudentWorkPage() {
  const { uid } = useParams();
  const [params, setParams] = useSearchParams();
  const { user, profile } = useAuth();
  const { units, getLesson } = useCourse();
  const { students, work, loading } = useClassProgress();
  const student = students.find((s) => s.uid === uid);
  const studentWork = work[uid] ?? {};
  const allLessons = units.flatMap((u) => u.lessons);

  // Open the lesson in the address, or else the one they worked on most recently.
  const latest = Object.values(studentWork).sort((a, b) => (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0))[0];
  const lesson = getLesson(params.get("lesson") ?? "") ?? getLesson(latest?.lessonId ?? "") ?? allLessons[0];
  const comments = useComments(uid, lesson?.id);

  if (loading) return <LoadingScreen message="Loading student work…" />;
  if (!student || !lesson) return <NotFoundPage />;

  const unit = units.find((u) => u.id === lesson.unitId);

  // Deletes the student's work on this lesson after asking, so they start over.
  async function reset() {
    const ok = window.confirm(
      `Reset "${lesson.title}" for ${student.displayName}? Their code, answers and checks for this lesson are deleted and they start over from the starter file. This can't be undone.`,
    );
    if (ok) await deleteLesson(uid, lesson.id);
  }

  return (
    <>
      <TopBar crumbs={[{ label: "Class progress", to: "/teacher" }, { label: student.displayName }]} />
      <main className="page student-work">
        <header className="student-work-header">
          <div>
            <div className="eyebrow">{student.email.split("@")[0]}</div>
            <h1>{student.displayName}</h1>
          </div>
          <div className="student-work-summary">
            <span className="muted">{unit.title}</span>
            <ProgressBar value={shareDone(studentWork, unit.lessons)} max={1} label="Unit progress" />
            <strong>{unit.lessons.filter((l) => studentWork[l.id]?.passed).length} of {unit.lessons.length} lessons</strong>
          </div>
        </header>

        <div className="student-work-layout">
          <nav className="student-work-lessons" aria-label="Lessons">
            {unit.modules.map((m, mi) => (
              <div key={m.id} className={`c-${m.color}`}>
                <div className="eyebrow">{mi + 1}. {m.title}</div>
                {m.lessons.map((l) => {
                  const cell = cellFor(studentWork[l.id], l);
                  return (
                    <button
                      key={l.id}
                      type="button"
                      className={`student-work-lesson ${l.id === lesson.id ? "active" : ""}`}
                      onClick={() => setParams({ lesson: l.id })}
                    >
                      <span className={`progress-dot ${cell.status}`} />
                      {l.title}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          <LessonWork
            key={lesson.id}
            lesson={lesson}
            data={studentWork[lesson.id]}
            comments={comments}
            onComment={(text) => addComment(uid, lesson.id, { authorId: user.uid, authorName: profile.displayName, text })}
            onEditComment={(id, text) => updateComment(uid, lesson.id, id, text)}
            onDeleteComment={(id) => deleteComment(uid, lesson.id, id)}
            myUid={user.uid}
            onReset={reset}
            lessonLink={<Link to={pathTo(lesson)}>open the lesson</Link>}
            downloadName={`${student.email.split("@")[0]}-${lesson.slug}`}
          />
        </div>
      </main>
    </>
  );
}
