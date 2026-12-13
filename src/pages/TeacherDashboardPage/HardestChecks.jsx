// HardestChecks.jsx: (teacher) "Checks the class keeps failing" on the dashboard.
//
// Exports:
//   HardestChecks (default)  props: rows from classStats.hardestChecks

import ProgressBar from "../../components/ProgressBar/ProgressBar";

// The checks most students got wrong on their first try.
export default function HardestChecks({ rows }) {
  return (
    <>
      <ul className="hardest-list">
        {rows.map(({ lesson, index, label, reached, failed, rate }) => (
          <li key={`${lesson.id}-${index}`}>
            <div className="hardest-top">
              <span><strong>{lesson.title}:</strong> {label}</span>
              <strong>{Math.round(rate * 100)}%</strong>
            </div>
            <ProgressBar value={failed} max={reached} label={`${failed} of ${reached} missed it first try`} />
            <div className="muted hardest-count">{failed} of {reached} students missed it on their first try</div>
          </li>
        ))}
      </ul>
      <p className="muted hardest-note">Good material for a quick mini-lesson.</p>
    </>
  );
}
