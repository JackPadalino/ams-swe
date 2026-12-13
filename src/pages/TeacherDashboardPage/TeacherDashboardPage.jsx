// TeacherDashboardPage.jsx: (teacher) the class dashboard (/teacher).
//
// Quizzes, class stats, "Who's where" (with a Quizzes tab), stuck students and
// the checks the class keeps failing, all updating live. ?tab=… keeps the
// open tab of "Who's where".
//
// Exports:
//   TeacherDashboardPage (default)

import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useCourse } from "../../context/CourseContext";
import { HELP_PROMPT_AFTER_ATTEMPTS } from "../../context/ProgressContext";
import { useClassProgress } from "../../hooks/useClassProgress";
import { useClassQuizProgress, useUnitQuizzes } from "../../hooks/useQuizzes";
import QuizList from "../../components/QuizList/QuizList";
import { hardestChecks, shareDone, stuckList } from "../../lib/classStats";
import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";
import EmptyState from "../../components/EmptyState/EmptyState";
import LoadingScreen from "../../components/LoadingScreen/LoadingScreen";
import StatTile from "../../components/StatTile/StatTile";
import TopBar from "../../components/TopBar/TopBar";
import HardestChecks from "./HardestChecks";
import ProgressGrid, { QUIZZES_TAB } from "./ProgressGrid";
import StuckList from "./StuckList";
import "./TeacherDashboardPage.css";

// Loads the class's work and quizzes and shows the dashboard for the chosen unit.
export default function TeacherDashboardPage() {
  const { units } = useCourse();
  const { students, work, loading, error } = useClassProgress();
  const [unitId, setUnitId] = useState(units[0]?.id);
  const unit = units.find((u) => u.id === unitId) ?? units[0];
  // The open tab of "Who's where" is in the address (?tab=…), so coming
  // back from a student's work lands on the same tab.
  const [params, setParams] = useSearchParams();
  const moduleId = params.get("tab");
  // Opens a tab of "Who's where" (kept in the URL).
  const setModuleId = (id) => setParams(id ? { tab: id } : {}, { replace: true });
  const quizzes = useUnitQuizzes(unit?.id);
  const { attempts: quizAttempts, reviews: quizReviews } = useClassQuizProgress(students, quizzes);

  if (loading && !error) return <LoadingScreen message="Loading your class…" />;

  const lessons = unit?.lessons ?? [];
  const module = moduleId === QUIZZES_TAB ? QUIZZES_TAB : unit?.modules.find((m) => m.id === moduleId) ?? unit?.modules[0];
  const stuck = stuckList(students, work, lessons);
  const hardest = hardestChecks(students, work, lessons);
  const average = students.length ? students.reduce((sum, s) => sum + shareDone(work[s.uid], lessons), 0) / students.length : 0;
  const lessonsDone = students.reduce((sum, s) => sum + lessons.filter((l) => work[s.uid]?.[l.id]?.passed).length, 0);

  return (
    <>
      <TopBar crumbs={[{ label: "Class progress" }]} />
      <main className="page teacher-dashboard">
        <header className="teacher-dashboard-header">
          <div className="eyebrow">Teacher · updates live</div>
          <h1>Class progress</h1>
          {units.length > 1 && (
            <select value={unit.id} onChange={(e) => { setUnitId(e.target.value); setModuleId(null); }} aria-label="Unit">
              {units.map((u) => <option key={u.id} value={u.id}>{u.title}</option>)}
            </select>
          )}
          <Button to="/learn" variant="yellow">Try the course as a student →</Button>
        </header>

        {error && <p className="teacher-dashboard-error">Couldn't load your class: {error.message}</p>}

        {unit && <QuizList unit={unit} />}

        <section className="teacher-dashboard-stats">
          <StatTile value={new Set(stuck.map((s) => s.student.uid)).size} label="Students stuck" color="red" />
          <StatTile value={`${Math.round(average * 100)}%`} label={`Class average in ${unit?.title ?? "this unit"}`} color="yellow" />
          <StatTile value={lessonsDone} label="Lessons finished by the class" color="violet" />
          <StatTile value={students.length} label="Students" />
        </section>

        {students.length === 0 ? (
          <Card>
            <EmptyState icon="👥" title="No students yet">
              Create accounts with scripts/create-accounts.mjs (see the README) and they'll show up here.
            </EmptyState>
          </Card>
        ) : (
          <div className="teacher-dashboard-layout">
            <ProgressGrid
              unit={unit}
              module={module}
              onModule={setModuleId}
              students={students}
              work={work}
              quizProgress={{ quizzes: quizzes ?? [], attempts: quizAttempts, reviews: quizReviews }}
            />

            <div className="teacher-dashboard-side">
              <Card className="teacher-panel">
                <h2>🚨 Stuck students</h2>
                {stuck.length === 0 ? (
                  <EmptyState title="Nobody's stuck">
                    Students show up here after {HELP_PROMPT_AFTER_ATTEMPTS} wrong tries on the same item.
                  </EmptyState>
                ) : (
                  <StuckList stuck={stuck} />
                )}
              </Card>
              <Card className="teacher-panel">
                <h2>📉 Checks the class keeps failing</h2>
                {hardest.length === 0 ? (
                  <EmptyState title="Nothing yet">
                    Once at least 2 students reach the same check, the ones most of them miss on the first try show up here.
                  </EmptyState>
                ) : (
                  <HardestChecks rows={hardest} />
                )}
              </Card>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
