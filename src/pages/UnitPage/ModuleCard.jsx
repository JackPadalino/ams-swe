// ModuleCard.jsx: one module on the unit page: title, progress, and Open (or Locked).
//
// Exports:
//   ModuleCard (default)  see the comment above it for props

import { pathTo } from "../../lib/lessonStatus";
import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";
import Pill from "../../components/Pill/Pill";
import ProgressBar from "../../components/ProgressBar/ProgressBar";

// One module on the unit page. statuses: each lesson's "done" | "doing" | "todo".
// lockedLabel: why it's locked (e.g. "🔒 Finish Module 2 first"), or null when open.
export default function ModuleCard({ module, number, statuses, isCurrent, lockedLabel }) {
  const locked = Boolean(lockedLabel);
  const done = statuses.filter((s) => s === "done").length;
  const complete = done === statuses.length && statuses.length > 0;

  return (
    <Card className={`module-card c-${module.color} ${isCurrent ? "current" : ""} ${locked ? "locked" : ""}`}>
      <div className="module-card-icon">{module.icon ?? number}</div>
      <div className="module-card-body">
        <div className="module-card-title">
          {number}. {module.title}
          {complete && <Pill tone="good">✓ Complete</Pill>}
          {isCurrent && <Pill tone="accent">Up next</Pill>}
        </div>
        {module.description && <p className="module-card-desc">{module.description}</p>}
        <div className="module-card-meta">
          <ProgressBar value={done} max={statuses.length} label={`${module.title} progress`} />
          {done} / {statuses.length} lessons
        </div>
      </div>
      {locked ? (
        <Button size="small" disabled>🔒 Locked</Button>
      ) : (
        <Button variant={isCurrent ? "primary" : "default"} size="small" to={pathTo(module)}>
          {complete ? "Review" : "Open"}
        </Button>
      )}
    </Card>
  );
}
