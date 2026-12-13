// StudyGuideCard.jsx: the card linking to the study guides (unit and module pages).
//
// Exports:
//   StudyGuideCard (default)  props: unit, module (opens that module's tab)

import { studyGuidePath } from "../../lib/lessonStatus";
import Button from "../Button/Button";
import Card from "../Card/Card";
import "./StudyGuideCard.css";

// A link to the unit's study guides, always open. On a module page, pass the
// module to open its tab.
export default function StudyGuideCard({ unit, module }) {
  return (
    <Card className="study-guide-card">
      <div className="study-guide-card-icon">📝</div>
      <div>
        <h2>{module ? "Study guide" : "Study guides"}</h2>
        <p className="muted">
          {module
            ? "Everything from this module on one page: key words, a cheat sheet, and practice questions for your quiz."
            : "A study guide for every module, with key words, a cheat sheet, and practice questions for your quizzes."}
        </p>
      </div>
      <Button variant="yellow" to={studyGuidePath(unit, module)}>{module ? "Open the study guide" : "Open the study guides"}</Button>
    </Card>
  );
}
