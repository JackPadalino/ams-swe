// StudentHomePage.jsx: the course home (/learn): every unit with its progress.
//
// Exports:
//   StudentHomePage (default)

import { useAuth } from "../../context/AuthContext";
import { useCourse } from "../../context/CourseContext";
import { useProgress } from "../../context/ProgressContext";
import { Link } from "react-router-dom";
import { pathTo } from "../../lib/lessonStatus";
import Card from "../../components/Card/Card";
import EmptyState from "../../components/EmptyState/EmptyState";
import ProgressBar from "../../components/ProgressBar/ProgressBar";
import TopBar from "../../components/TopBar/TopBar";
import "./StudentHomePage.css";

// Lists the units, each with its modules and how much is done.
export default function StudentHomePage() {
  const { profile } = useAuth();
  const { units } = useCourse();
  const { lessonProgress } = useProgress();
  const firstName = profile?.displayName?.split(" ")[0];

  return (
    <>
      <TopBar />
      <main className="page">
        <header className="student-home-header">
          <div className="eyebrow" style={{ color: "var(--pink)" }}>Your course</div>
          <h1>{firstName ? `Hi, ${firstName}!` : "Welcome!"}</h1>
        </header>

        {units.length === 0 ? (
          <Card>
            <EmptyState icon="{ }" title="No units yet">
              Your teacher hasn't added any lessons. Check back soon!
            </EmptyState>
          </Card>
        ) : (
          <div className="student-home-units">
            {units.map((unit) => {
              const { lessons } = unit;
              const passed = lessons.filter((l) => lessonProgress(l.id).passed).length;
              return (
                <Card as={Link} to={pathTo(unit)} key={unit.id} className="unit-card">
                  <div className="eyebrow" style={{ color: "var(--pink)" }}>Unit {unit.order}</div>
                  <h2>{unit.title}</h2>
                  {unit.description && <p className="muted">{unit.description}</p>}
                  <div className="unit-card-modules">
                    {unit.modules.map((m) => (
                      <span key={m.id} className={`unit-card-module c-${m.color}`}>{m.title}</span>
                    ))}
                  </div>
                  <div className="unit-card-progress">
                    <ProgressBar value={passed} max={lessons.length} label={`${unit.title} progress`} />
                    <span>{passed} / {lessons.length} lessons</span>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
