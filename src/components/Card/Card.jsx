import "./Card.css";

// White panel with an ink outline and a hard shadow.
export default function Card({ as: Tag = "div", className = "", ...props }) {
  return <Tag className={`card ${className}`} {...props} />;
}
