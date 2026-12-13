// QuestionEditor.jsx: one question in the quiz editor (prompt, points, choices, file, starting code).
//
// Exports:
//   QuestionEditor (default)  see the comment above it for props
//   TYPE_LABELS               how each question type is named
// Variables:
//   MIN_CHOICES, MAX_CHOICES  how many choices a multiple choice question can have

import Button from "../../components/Button/Button";
import CodeEditor from "../../components/CodeEditor/CodeEditor";

export const TYPE_LABELS = { mcq: "Multiple choice", long: "Written answer", build: "Building challenge", debug: "Debugging challenge" };
// How many choices a multiple choice question can have.
const MIN_CHOICES = 2;
const MAX_CHOICES = 6;

// One question in the quiz editor. onChange(question) replaces it.
// problems: what's wrong with it (shown under it), from validateQuiz.
export default function QuestionEditor({ question: q, number, total, onChange, onMove, onRemove, problems = [] }) {
  // Changes some of the question's fields.
  const set = (fields) => onChange({ ...q, ...fields });
  // Changes the text of one choice.
  const setChoice = (i, text) => set({ choices: q.choices.map((c, j) => (j === i ? text : c)) });

  return (
    <div className={`qe-question ${problems.length ? "has-problems" : ""}`} id={`qe-${q.id}`}>
      <div className="qe-question-head">
        <span className="quiz-question-num">{number}</span>
        <strong>{TYPE_LABELS[q.type]}</strong>
        <label className="qe-points">
          <input type="number" min="0" step="0.5" value={q.points ?? ""} onChange={(e) => set({ points: e.target.value === "" ? "" : Number(e.target.value) })} aria-label={`Points for question ${number}`} />
          {q.points === 1 ? "point" : "points"}
        </label>
        <span className="qe-question-tools">
          <Button size="small" variant="ghost" onClick={() => onMove(-1)} disabled={number === 1} title="Move up" aria-label={`Move question ${number} up`}>↑</Button>
          <Button size="small" variant="ghost" onClick={() => onMove(1)} disabled={number === total} title="Move down" aria-label={`Move question ${number} down`}>↓</Button>
          <Button size="small" variant="ghost" onClick={onRemove} title="Remove this question" aria-label={`Remove question ${number}`}>✕ Remove</Button>
        </span>
      </div>

      <label className="qe-label">
        {q.type === "mcq" ? "Question" : "Question (you can use Markdown: **bold**, `code`, lists)"}
        <textarea value={q.prompt ?? ""} onChange={(e) => set({ prompt: e.target.value })} rows={q.type === "mcq" ? 2 : 5} />
      </label>

      {q.type === "mcq" && (
        <div className="qe-choices">
          <span className="qe-label-text">Choices</span>
          {q.choices.map((choice, i) => (
            <div key={i} className="qe-choice">
              <span className="quiz-choice-letter">{"ABCDEFGH"[i]}</span>
              <input value={choice} onChange={(e) => setChoice(i, e.target.value)} aria-label={`Choice ${"ABCDEFGH"[i]}`} />
              <Button
                size="small"
                variant="ghost"
                onClick={() => set({ choices: q.choices.filter((_, j) => j !== i) })}
                disabled={q.choices.length <= MIN_CHOICES}
                aria-label={`Remove choice ${"ABCDEFGH"[i]}`}
              >
                ✕
              </Button>
            </div>
          ))}
          {q.choices.length < MAX_CHOICES && (
            <Button size="small" onClick={() => set({ choices: [...q.choices, ""] })}>+ Add a choice</Button>
          )}
        </div>
      )}

      {(q.type === "build" || q.type === "debug") && (
        <>
          <label className="qe-label qe-file">
            File students work in
            <input value={q.file ?? ""} onChange={(e) => set({ file: e.target.value.trim().toLowerCase() })} spellCheck="false" />
          </label>
          <div className="qe-label-text">
            {q.type === "debug" ? "Starting code, with the bugs in it" : "Starting code"}
          </div>
          <div className="qe-starter">
            <CodeEditor docKey={q.id} value={q.starter ?? ""} onChange={(text) => set({ starter: text })} />
          </div>
          {q.type === "debug" && <p className="muted qe-note">Students also get a box to explain the bugs they fixed.</p>}
        </>
      )}

      {problems.length > 0 && (
        <ul className="qe-problems" role="alert">
          {problems.map((p) => <li key={p}>{p}</li>)}
        </ul>
      )}
    </div>
  );
}
