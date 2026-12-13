// ModulePage.jsx: a module (/learn/:unit/:module): its lessons, goals and cards.
//
// Shows the lesson list, the sandbox and study guide cards, and on the capstone
// module the VS Code downloads. Locked modules show a locked notice.
//
// Exports:
//   ModulePage (default)

import { Navigate, useParams } from "react-router-dom";
import { useCourse } from "../../context/CourseContext";
import { useProgress } from "../../context/ProgressContext";
import { lessonStatus, moduleBlocking, pathTo } from "../../lib/lessonStatus";
import { useAuth } from "../../context/AuthContext";
import { WorkspaceProvider } from "../../context/WorkspaceContext";
import Card from "../../components/Card/Card";
import LockedNotice from "../../components/LockedNotice/LockedNotice";
import SandboxCard from "../../components/SandboxCard/SandboxCard";
import StudyGuideCard from "../../components/StudyGuideCard/StudyGuideCard";
import TopBar from "../../components/TopBar/TopBar";
import NotFoundPage from "../NotFoundPage/NotFoundPage";
import DownloadCard from "./DownloadCard";
import LessonRow from "./LessonRow";
import "./ModulePage.css";

// Finds the module for the URL and shows it, or a locked notice, a redirect or 404.
export default function ModulePage() {
  const { unitId, moduleSlug } = useParams();
  const { getUnit, getModule, movedTo } = useCourse();
  const { lessonProgress } = useProgress();
  const { isTeacher } = useAuth();
  const unit = getUnit(unitId);
  const module = getModule(`${unitId}/${moduleSlug}`);
  const moved = movedTo(`${unitId}/${moduleSlug}`);
  if (!module && moved) return <Navigate to={`/learn/${moved}`} replace />;
  if (!unit || !module) return <NotFoundPage />;

  const number = unit.modules.indexOf(module) + 1;
  const current = module.lessons.find((l) => !lessonProgress(l.id).passed);
  const crumbs = [{ label: unit.title, to: pathTo(unit) }, { label: module.title }];
  const hasCapstone = unit.capstone?.moduleId === module.id;

  // Modules open in order. The teacher can always open them.
  const blocking = isTeacher ? [] : moduleBlocking(module, unit, lessonProgress);
  if (blocking.length > 0) {
    return (
      <div className={`c-${module.color}`}>
        <TopBar crumbs={crumbs} />
        <LockedNotice title={module.title} remaining={blocking} />
      </div>
    );
  }

  return (
    <div className={`c-${module.color}`}>
      <TopBar crumbs={crumbs} />
      <main className="page">
        <section className="module-head">
          <div className="module-head-icon">{module.icon ?? number}</div>
          <div>
            <div className="eyebrow">Module {number} · {unit.title}</div>
            <h1>{module.title}</h1>
            {module.description && <p className="muted">{module.description}</p>}
          </div>
        </section>

        <div className="module-layout">
          <Card className="module-lessons">
            {module.lessons.map((lesson, i) => (
              <LessonRow
                key={lesson.id}
                lesson={lesson}
                number={i + 1}
                status={lessonStatus(lessonProgress(lesson.id))}
                isCurrent={lesson === current}
              />
            ))}
          </Card>

          {module.goals?.length > 0 && (
            <Card as="aside" className="module-goals">
              <h3>You'll be able to…</h3>
              <ul>{module.goals.map((goal) => <li key={goal}>{goal}</li>)}</ul>
            </Card>
          )}
        </div>

        {unit.sandbox && <SandboxCard unit={unit} />}

        {module.studyGuide && <StudyGuideCard unit={unit} module={module} />}

        {hasCapstone && Object.keys(unit.downloads).length > 0 && (
          <WorkspaceProvider key={unit.capstone.id} lesson={unit.capstone}>
            <DownloadCard unit={unit} />
          </WorkspaceProvider>
        )}
      </main>
    </div>
  );
}
