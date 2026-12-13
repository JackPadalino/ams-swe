// StatTile.jsx: a big number with a label (teacher dashboard).
//
// Exports:
//   StatTile (default)  props: value, label, color

import Card from "../Card/Card";
import "./StatTile.css";

// Big number with a label underneath. color: "default" | "red" | "violet" | "yellow" | "pink"
export default function StatTile({ value, label, color = "default" }) {
  return (
    <Card className={`stat-tile stat-${color}`}>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
    </Card>
  );
}
