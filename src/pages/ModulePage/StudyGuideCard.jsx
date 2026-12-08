import { useAuth } from "../../context/AuthContext";
import { useProgress } from "../../context/ProgressContext";
import { studyGuideBlocking, studyGuidePath } from "../../lib/lessonStatus";
import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";

// The module's study guide: locked until every lesson in the module passes.
export default function StudyGuideCard({ module, unit }) {
  const { lessonProgress } = useProgress();
  const { isTeacher } = useAuth();
  const left = studyGuideBlocking(module, unit, lessonProgress).length;
  const open = isTeacher || left === 0;
  const done = module.lessons.length - left;

  return (
    <Card className={`study-guide-card ${open ? "" : "locked"}`}>
      <div className="study-guide-card-icon">{open ? "📝" : "🔒"}</div>
      <div>
        <h2>Study guide</h2>
        <p className="muted">
          {open
            ? "Everything from this module on one page: key words, a cheat sheet, and practice questions for your quiz."
            : `Opens when you finish every lesson in this module. You've done ${done} of ${module.lessons.length}.`}
        </p>
      </div>
      {open && <Button variant="yellow" to={studyGuidePath(module)}>Open the study guide</Button>}
    </Card>
  );
}
