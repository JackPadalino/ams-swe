// StuckList.jsx: (teacher) "Stuck students" on the dashboard.
//
// Exports:
//   StuckList (default)  props: stuck from classStats.stuckList

import Button from "../../components/Button/Button";

// Students stuck on a check, most wrong tries first.
export default function StuckList({ stuck }) {
  return (
    <ul className="stuck-list">
      {stuck.map(({ student, lesson, index, label, fails }) => (
        <li key={`${student.uid}-${lesson.id}-${index}`}>
          <span className="stuck-count">{fails}</span>
          <div>
            <strong>{student.displayName}</strong>
            <div className="muted">{lesson.title}: “{label}”</div>
          </div>
          <Button size="small" to={`/teacher/students/${student.uid}?lesson=${encodeURIComponent(lesson.id)}`}>Open</Button>
        </li>
      ))}
    </ul>
  );
}
