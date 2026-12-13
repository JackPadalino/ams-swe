// DownloadCard.jsx: "Work in VS Code" downloads on the capstone module page.
//
// Exports:
//   DownloadCard (default)  props: unit (render inside a WorkspaceProvider for the capstone)

import { useWorkspace } from "../../context/WorkspaceContext";
import { downloadMyWork, downloadStarter } from "../../lib/downloads";
import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";

// "Work in VS Code" on the capstone module: download the starter templates, or your capstone project
// so far. Render inside a WorkspaceProvider for the unit's capstone.
export default function DownloadCard({ unit }) {
  const { files } = useWorkspace();

  return (
    <Card className="download-card">
      <div className="download-card-icon">⬇</div>
      <div className="download-card-body">
        <h2>Work in VS Code</h2>
        <p className="muted">
          Take this project to VS Code or any editor. Each download is a .zip with a README explaining how to open it and the avatar pictures.
        </p>
      </div>
      <div className="download-card-actions">
        <Button variant="yellow" onClick={() => downloadMyWork(unit, unit.capstone, files)}>My project so far</Button>
        <Button onClick={() => downloadStarter(unit)}>Starter template</Button>
      </div>
    </Card>
  );
}
