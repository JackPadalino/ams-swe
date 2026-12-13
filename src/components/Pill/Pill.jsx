// Pill.jsx: a small rounded label, like "Done" or "Open".
//
// Exports:
//   Pill (default)  props: tone, className, children

import "./Pill.css";

// Small rounded label. tone: "default" | "good" | "warn" | "bad" | "accent" | "yellow"
export default function Pill({ tone = "default", className = "", ...props }) {
  return <span className={`pill pill-${tone} ${className}`} {...props} />;
}
