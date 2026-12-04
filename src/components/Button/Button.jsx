import { Link } from "react-router-dom";
import "./Button.css";

// A chunky outlined button. Pass `to` to render a router link instead.
// variant: "default" | "primary" | "yellow" | "ghost"; size: "default" | "small"
export default function Button({ variant = "default", size = "default", to, className = "", ...props }) {
  const classes = ["btn", `btn-${variant}`, size === "small" && "btn-small", className].filter(Boolean).join(" ");
  if (to) return <Link to={to} className={classes} {...props} />;
  return <button type="button" className={classes} {...props} />;
}
