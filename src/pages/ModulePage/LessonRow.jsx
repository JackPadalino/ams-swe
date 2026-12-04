import { Link } from "react-router-dom";
import { pathTo } from "../../lib/lessonStatus";
import Pill from "../../components/Pill/Pill";

const TYPE_LABELS = { reading: "Reading + questions", challenge: "Challenge", project: "Project" };
const STATUS_PILLS = {
  done: <Pill tone="good">Done</Pill>,
  doing: <Pill tone="accent">In progress</Pill>,
  todo: <Pill>Not started</Pill>,
};

export default function LessonRow({ lesson, number, status, isCurrent }) {
  return (
    <Link to={pathTo(lesson)} className={`lesson-row ${isCurrent ? "current" : ""} ${lesson.type === "project" ? "project" : ""} ${lesson.devSkills ? "dev-skills" : ""}`}>
      <span className={`lesson-row-num ${status}`}>{status === "done" ? "✓" : lesson.type === "project" ? "★" : number}</span>
      <div className="lesson-row-body">
        <div className="lesson-row-title">{lesson.title}</div>
        <div className="lesson-row-sub">
          {lesson.devSkills ? "🛠️ Dev Skills" : TYPE_LABELS[lesson.type] ?? "Lesson"}
          {lesson.minutes && <> · {lesson.minutes} min</>}
          {lesson.checks.length > 0 && <> · {lesson.checks.length} {lesson.type === "project" ? "requirements" : "checks"}</>}
        </div>
      </div>
      {STATUS_PILLS[status]}
    </Link>
  );
}
