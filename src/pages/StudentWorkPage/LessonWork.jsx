import { useMemo } from "react";
import { HELP_PROMPT_AFTER_ATTEMPTS } from "../../context/ProgressContext";
import { buildPage } from "../../lib/buildPage";
import { cellFor, checkOf } from "../../lib/classStats";
import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";
import CodeEditor from "../../components/CodeEditor/CodeEditor";
import CommentList from "../../components/CommentList/CommentList";
import Pill from "../../components/Pill/Pill";
import Preview from "../../components/Preview/Preview";

const STATUS = {
  done: <Pill tone="good">✓ Finished</Pill>,
  stuck: <Pill tone="bad">Stuck</Pill>,
  doing: <Pill tone="accent">Working on it</Pill>,
  todo: <Pill>Not started</Pill>,
};

// One student's work on one lesson: checks, answers, code, preview, comments.
export default function LessonWork({ lesson, data, comments, onComment, onReset, lessonLink }) {
  const files = data?.files ?? lesson.starterFiles;
  const html = useMemo(() => buildPage(files, lesson.previewExtra), [files, lesson.previewExtra]);
  const questions = Object.fromEntries(lesson.questions.map((q) => [q.id, q]));
  const status = cellFor(data, lesson).status;

  return (
    <section className="lesson-work">
      <Card className="lesson-work-card">
        <div className="lesson-work-head">
          <div>
            <h2>{lesson.title}</h2>
            <div className="lesson-work-pills">{STATUS[status]}</div>
          </div>
          {data && <Button size="small" onClick={onReset}>Reset lesson</Button>}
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
          <span className="muted">{data?.files ? "Saved as they type" : "Still the starter file"} · to try it yourself, {lessonLink}</span>
        </div>
        <div className="lesson-work-panes">
          <CodeEditor docKey={`${lesson.id}:${data?.updatedAt?.toMillis?.() ?? "start"}`} value={files["index.html"] ?? ""} readOnly />
          <Preview html={html} title={`${lesson.slug}.html`} />
        </div>
      </Card>

      <Card className="lesson-work-comments">
        <h3>💬 Comments</h3>
        <p className="muted">The student sees these below the challenge in this lesson.</p>
        <CommentList comments={comments} onAdd={onComment} />
      </Card>
    </section>
  );
}
