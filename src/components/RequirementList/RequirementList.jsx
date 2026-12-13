// RequirementList.jsx: the capstone's requirements, each marked done or not.
//
// Exports:
//   RequirementList (default)  props: checks, progress, reviewLesson

import { Link } from "react-router-dom";
import "./RequirementList.css";

// A project's requirements. Check my project checks all of them at once.
// There are no hints: a requirement that isn't met links back to the lesson
// that teaches it, for students who want a refresher.
//
// progress: [{ last: "pass" | "fail" | null }] in requirement order
// reviewLesson(check): the lesson a requirement's `review` points at, or null
export default function RequirementList({ checks, progress, reviewLesson }) {
  return (
    <ol className="requirement-list">
      {checks.map((check, i) => {
        const { last } = progress[i];
        const review = last === "fail" ? reviewLesson(check) : null;
        return (
          <li key={i} className={`requirement ${last ?? ""}`}>
            <span className="requirement-mark" aria-label={last === "pass" ? "Done:" : last === "fail" ? "Not yet:" : undefined}>
              {last === "pass" ? "✓" : last === "fail" ? "✕" : "○"}
            </span>
            <div>
              {check.label}
              {review && (
                <div className="requirement-review">
                  Need a refresher? Review <Link to={`/learn/${review.id}`}>{review.title} →</Link>
                </div>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
