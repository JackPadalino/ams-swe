import "./Pill.css";

// Small rounded label. tone: "default" | "good" | "warn" | "bad" | "accent" | "yellow"
export default function Pill({ tone = "default", className = "", ...props }) {
  return <span className={`pill pill-${tone} ${className}`} {...props} />;
}
