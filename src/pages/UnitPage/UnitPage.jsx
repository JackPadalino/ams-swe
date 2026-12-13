// UnitPage.jsx: a unit (/learn/:unit): its modules, quizzes, study guides and sandbox.
//
// Exports:
//   UnitPage (default)

import { Navigate, useParams } from "react-router-dom";
import { useCourse } from "../../context/CourseContext";
import { useProgress } from "../../context/ProgressContext";
import { lessonStatus, moduleBlocking, pathTo } from "../../lib/lessonStatus";
import { useAuth } from "../../context/AuthContext";
import QuizList from "../../components/QuizList/QuizList";
import Button from "../../components/Button/Button";
import PageNotice from "../../components/PageNotice/PageNotice";
import ProgressBar from "../../components/ProgressBar/ProgressBar";
import SandboxCard from "../../components/SandboxCard/SandboxCard";
import StudyGuideCard from "../../components/StudyGuideCard/StudyGuideCard";
import TopBar from "../../components/TopBar/TopBar";
import NotFoundPage from "../NotFoundPage/NotFoundPage";
import ModuleCard from "./ModuleCard";
import "./UnitPage.css";

// Shows the unit's progress, a Continue button, and its modules (locked ones marked).
export default function UnitPage() {
  const { unitId } = useParams();
  const { getUnit, movedTo } = useCourse();
  const { lessonProgress } = useProgress();
  const { isTeacher } = useAuth();
  const unit = getUnit(unitId);
  if (!unit && movedTo(unitId)) return <Navigate to={`/learn/${movedTo(unitId)}`} replace />;
  if (!unit) return <NotFoundPage />;

  const passed = unit.lessons.filter((l) => lessonProgress(l.id).passed).length;
  const next = unit.lessons.find((l) => !lessonProgress(l.id).passed);

  return (
    <>
      <TopBar crumbs={[{ label: "Course", to: "/learn" }, { label: unit.title }]} />
      <main className="page">
        <PageNotice />
        <section className="unit-hero">
          <div>
            <div className="eyebrow" style={{ color: "var(--pink)" }}>Unit {unit.order}</div>
            <h1>{unit.title}</h1>
            {unit.description && <p className="muted">{unit.description}</p>}
          </div>
          <div className="unit-hero-progress">
            <div className="unit-hero-row">
              <span className="muted">Unit progress</span>
              <strong>{passed} of {unit.lessons.length} lessons</strong>
            </div>
            <ProgressBar value={passed} max={unit.lessons.length} label="Unit progress" />
            {next ? (
              <Button variant="primary" to={pathTo(next)} className="unit-hero-continue">
                {passed === 0 ? "Start" : next.type === "project" ? "Start your capstone" : "Continue"}
                {next.type === "project" ? " →" : `: ${next.title} →`}
              </Button>
            ) : (
              <p className="unit-hero-done">🎉 You finished this unit!</p>
            )}
          </div>
        </section>

        <section className="unit-modules">
          {unit.modules.map((module, i) => {
            const statuses = module.lessons.map((l) => lessonStatus(lessonProgress(l.id)));
            const locked = !isTeacher && moduleBlocking(module, unit, lessonProgress).length > 0;
            return (
              <ModuleCard
                key={module.id}
                module={module}
                number={i + 1}
                statuses={statuses}
                isCurrent={next?.moduleId === module.id}
                lockedLabel={locked ? `🔒 Finish Module ${i} first` : null}
              />
            );
          })}
        </section>

        <QuizList unit={unit} />
        {unit.modules.some((m) => m.studyGuide) && <StudyGuideCard unit={unit} />}
        {unit.sandbox && <SandboxCard unit={unit} />}
      </main>
    </>
  );
}
