// LessonWork.jsx: (teacher) one student's work on one lesson: checks, answers, code, preview, comments.
//
// Exports:
//   LessonWork (default)  see the comment above it for props
// Variables:
//   STATUS  the status pill for each state

import { useMemo } from "react";
import { HELP_PROMPT_AFTER_ATTEMPTS } from "../../context/ProgressContext";
import { buildPage } from "../../lib/buildPage";
import { downloadUpload } from "../../lib/downloads";
import { cellFor, checkOf } from "../../lib/classStats";
import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";
import CodeEditor from "../../components/CodeEditor/CodeEditor";
import CommentList from "../../components/CommentList/CommentList";
import Pill from "../../components/Pill/Pill";
import Preview from "../../components/Preview/Preview";

// The status pill shown for each state of a lesson.
const STATUS = {
  uploaded: <Pill tone="good">✓ Uploaded</Pill>,
  done: <Pill tone="good">✓ Finished</Pill>,
  stuck: <Pill tone="bad">Stuck</Pill>,
  doing: <Pill tone="accent">Working on it</Pill>,
  todo: <Pill>Not started</Pill>,
};

// A timestamp as "Dec 4, 3:12 PM" (null if not set).
function when(timestamp) {
  const date = timestamp?.toDate?.() ?? (timestamp instanceof Date ? timestamp : null);
  return date ? date.toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : null;
}

// One student's work on one lesson: checks, answers, code, preview, comments.
// Upload lessons aren't checked automatically: download the folder to check it.
// downloadName: the zip's name for an upload, e.g. "asmith2029-vs-code".
export default function LessonWork({ lesson, data, comments, onComment, onEditComment, onDeleteComment, myUid, onReset, lessonLink, downloadName }) {
  const files = data?.files ?? lesson.starterFiles;
  const html = useMemo(() => buildPage(files, lesson.previewExtra), [files, lesson.previewExtra]);
  const questions = Object.fromEntries(lesson.questions.map((q) => [q.id, q]));
  const isUpload = lesson.type === "upload";
  const status = isUpload && data?.passed ? "uploaded" : cellFor(data, lesson).status;
  const otherFiles = Object.keys(files).filter((path) => path !== "index.html");

  return (
    <section className="lesson-work">
      <Card className="lesson-work-card">
        <div className="lesson-work-head">
          <div>
            <h2>{lesson.title}</h2>
            <div className="lesson-work-pills">
              {STATUS[status]}
              {isUpload && when(data?.uploadedAt) && <span className="muted lesson-work-when">Uploaded {when(data.uploadedAt)}</span>}
            </div>
          </div>
          <div className="lesson-work-actions">
            {isUpload && data?.files && (
              <Button size="small" variant="primary" onClick={() => downloadUpload(downloadName, data.files)}>⬇ Download their folder</Button>
            )}
            {data && <Button size="small" onClick={onReset}>Reset lesson</Button>}
          </div>
        </div>

        {lesson.checks.length > 0 && (
          <ol className="lesson-work-checks">
            {lesson.checks.map((check, i) => {
              const c = checkOf(data, i);
              const question = questions[check.question];
              return (
                <li key={i} className={c.last ?? ""}>
                  <span className="lesson-work-mark">{c.last === "pass" ? "✓" : c.last === "fail" ? "✕" : "○"}</span>
                  <div>
                    {question ? question.label : check.label}
                    {question && <div className="lesson-work-answer">Answer: {data?.answers?.[question.id] ? `“${data.answers[question.id]}”` : <em>none yet</em>}</div>}
                  </div>
                  {c.fails > 0 && (
                    <span className={`lesson-work-fails ${c.fails >= HELP_PROMPT_AFTER_ATTEMPTS && !c.passed ? "stuck" : ""}`}>
                      {c.fails} wrong {c.fails === 1 ? "try" : "tries"}
                    </span>
                  )}
                </li>
              );
            })}
          </ol>
        )}
      </Card>

      <Card className="lesson-work-code">
        <div className="lesson-work-code-head">
          <strong>index.html</strong>
          <span className="muted">
            {isUpload ? (data?.files ? "Uploaded from VS Code" : "Nothing uploaded yet") : data?.files ? "Saved as they type" : "Still the starter file"}
            {" · "}to try it yourself, {lessonLink}
          </span>
          {otherFiles.length > 0 && <span className="lesson-work-files">Also in their folder: {otherFiles.join(", ")}</span>}
        </div>
        <div className="lesson-work-panes">
          <CodeEditor docKey={`${lesson.id}:${data?.updatedAt?.toMillis?.() ?? "start"}`} value={files["index.html"] ?? ""} readOnly />
          <Preview html={html} title={`${lesson.slug}.html`} />
        </div>
      </Card>

      <Card className="lesson-work-comments">
        <h3>💬 Comments</h3>
        <p className="muted">The student sees these below the challenge in this lesson.</p>
        <CommentList comments={comments} onAdd={onComment} onEdit={onEditComment} onDelete={onDeleteComment} myUid={myUid} />
      </Card>
    </section>
  );
}
