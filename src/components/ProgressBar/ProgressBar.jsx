// ProgressBar.jsx: a thin bar showing how much is done.
//
// Exports:
//   ProgressBar (default)  props: value, max, label (for screen readers)

import "./ProgressBar.css";

// Outlined progress bar. Fills with the module color when inside a .c-* element.
export default function ProgressBar({ value, max = 1, label }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div className="progress-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}
