// LockedNotice.jsx: shown instead of a locked module or lesson.
//
// Exports:
//   LockedNotice (default)  props: title, remaining (lessons to finish first), message

import { Link } from "react-router-dom";
import { pathTo } from "../../lib/lessonStatus";
import Card from "../Card/Card";
import EmptyState from "../EmptyState/EmptyState";
import "./LockedNotice.css";

// Shown instead of a module (or a lesson in it) that isn't open yet, with
// links to the lessons that unlock it. `message` replaces the explanation.
export default function LockedNotice({ title, remaining, message = "Modules open one at a time. Finish the lessons below to unlock it." }) {
  return (
    <main className="page">
      <Card className="locked-notice">
        <EmptyState icon="🔒" title={`${title} is locked`}>
          {message}
        </EmptyState>
        <div className="locked-notice-list">
          <h3>Still to do ({remaining.length})</h3>
          <ul>
            {remaining.map((l) => (
              <li key={l.id}><Link to={pathTo(l)}>{l.title}</Link></li>
            ))}
          </ul>
        </div>
      </Card>
    </main>
  );
}
