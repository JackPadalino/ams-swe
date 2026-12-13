// Card.jsx: an outlined box that groups content.
//
// Exports:
//   Card (default)  props: as (the element or component to render, default <div>), className

import "./Card.css";

// White panel with an ink outline and a hard shadow.
export default function Card({ as: Tag = "div", className = "", ...props }) {
  return <Tag className={`card ${className}`} {...props} />;
}
