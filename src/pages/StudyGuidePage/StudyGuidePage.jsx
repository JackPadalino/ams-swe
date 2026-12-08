import { useEffect } from "react";
import { useParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCourse } from "../../context/CourseContext";
import { useProgress } from "../../context/ProgressContext";
import { pathTo, studyGuideBlocking } from "../../lib/lessonStatus";
import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";
import LessonContent from "../../components/LessonContent/LessonContent";
import LockedNotice from "../../components/LockedNotice/LockedNotice";
import TopBar from "../../components/TopBar/TopBar";
import NotFoundPage from "../NotFoundPage/NotFoundPage";
import "./StudyGuidePage.css";

// A module's study guide (study-guide.md in its folder), for reviewing before
// quizzes. It opens once every lesson in the module has passed. The teacher
// can always open it.
export default function StudyGuidePage() {
  const { unitId, moduleSlug } = useParams();
  const { getUnit, getModule } = useCourse();
  const { lessonProgress } = useProgress();
  const { isTeacher } = useAuth();
  usePrintWithAnswers();
  const unit = getUnit(unitId);
  const module = getModule(`${unitId}/${moduleSlug}`);
  if (!unit || !module?.studyGuide) return <NotFoundPage />;

  const number = unit.modules.indexOf(module) + 1;
  const crumbs = [{ label: unit.title, to: pathTo(unit) }, { label: module.title, to: pathTo(module) }, { label: "Study guide" }];

  const blocking = isTeacher ? [] : studyGuideBlocking(module, unit, lessonProgress);
  if (blocking.length > 0) {
    return (
      <div className={`c-${module.color}`}>
        <TopBar crumbs={crumbs} />
        <LockedNotice
          title={`The ${module.title} study guide`}
          remaining={blocking}
          message="Study guides open when you finish every lesson in the module. Finish the lessons below to unlock it."
        />
      </div>
    );
  }

  return (
    <div className={`study-guide-page c-${module.color}`}>
      <TopBar crumbs={crumbs} />
      <main className="page study-guide">
        <header className="study-guide-head">
          <div className="study-guide-icon">📝</div>
          <div>
            <div className="eyebrow">Study guide · Module {number} · {unit.title}</div>
            <h1>{module.title}</h1>
          </div>
          <div className="study-guide-actions">
            <Button onClick={() => window.print()}>🖨 Print</Button>
            <Button to={pathTo(module)}>Back to the module</Button>
          </div>
        </header>
        <Card className="study-guide-body">
          <LessonContent markdown={module.studyGuide} />
        </Card>
      </main>
    </div>
  );
}

// Browsers print closed <details> closed, so open every answer while printing
// (from the Print button or the browser's own Print), then close them again.
function usePrintWithAnswers() {
  useEffect(() => {
    let opened = [];
    const before = () => {
      opened = [...document.querySelectorAll(".study-guide-body details:not([open])")];
      opened.forEach((d) => (d.open = true));
    };
    const after = () => opened.forEach((d) => (d.open = false));
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
}
