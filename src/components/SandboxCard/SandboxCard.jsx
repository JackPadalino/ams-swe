// SandboxCard.jsx: the card linking to a unit's code sandbox (unit and module pages).
//
// Exports:
//   SandboxCard (default)  props: unit

import { sandboxPath } from "../../lib/lessonStatus";
import Button from "../Button/Button";
import Card from "../Card/Card";
import "./SandboxCard.css";

// The unit's code sandbox: always open, from the unit page and every module.
export default function SandboxCard({ unit }) {
  return (
    <Card className="sandbox-card">
      <div className="sandbox-card-icon">🧪</div>
      <div>
        <h2>Code sandbox</h2>
        <p className="muted">
          A code editor like the ones developers use. Try out code any time and make your own files. Nothing in the sandbox is checked or graded.
        </p>
      </div>
      <Button variant="primary" to={sandboxPath(unit)}>Open the sandbox</Button>
    </Card>
  );
}
