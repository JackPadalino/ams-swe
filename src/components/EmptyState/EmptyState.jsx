// EmptyState.jsx: a friendly placeholder for something with nothing in it yet.
//
// Exports:
//   EmptyState (default)  props: icon, title, children (the explanation)

import "./EmptyState.css";

// Friendly placeholder for a list or panel with nothing in it yet.
export default function EmptyState({ icon, title, children }) {
  return (
    <div className="empty-state">
      {icon && <div className="empty-state-icon">{icon}</div>}
      <h3>{title}</h3>
      {children && <p className="muted">{children}</p>}
    </div>
  );
}
