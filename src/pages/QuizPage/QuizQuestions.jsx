// QuizQuestions.jsx: a quiz's questions, with answer boxes and (once returned) the teacher's feedback.
//
// Exports:
//   QuizQuestions (default)  see the comment above it for props
//   isAnswered(...)          whether a question has an answer yet
// Helpers in this file:
//   Choice, Feedback
// Variables:
//   TYPE_LABELS  how each question type is named

import { useState } from "react";
import { isFromApp } from "../../lib/appClipboard";
import Button from "../../components/Button/Button";
import LessonContent from "../../components/LessonContent/LessonContent";
import "./QuizQuestions.css";

// How each question type is named above it.
const TYPE_LABELS = { mcq: "Multiple choice", long: "Written answer", build: "Building challenge", debug: "Debugging challenge" };

// Choices that are code (like "<hr>") show in the code font.
const Choice = ({ text }) => (text.trim().startsWith("<") ? <code>{text}</code> : <span>{text}</span>);

// Whether a question has an answer yet (for "8 of 14 answered").
export function isAnswered(question, answers, files, starterFiles) {
  if (question.type === "build") return files[question.file] !== undefined && files[question.file] !== starterFiles[question.file];
  const answer = answers[question.id];
  if (question.type === "mcq") return answer !== undefined && answer !== null;
  if (question.type === "debug") return files[question.file] !== starterFiles[question.file] || Boolean(answer?.trim());
  return Boolean(answer?.trim());
}

// The teacher's points and comment under a question, once the quiz is returned.
function Feedback({ question, grade }) {
  if (!grade || (grade.points === undefined && !grade.comment)) return null;
  return (
    <div className="quiz-feedback">
      {grade.points !== undefined && grade.points !== null && (
        <strong>{grade.points} / {question.points} {question.points === 1 ? "point" : "points"}</strong>
      )}
      {grade.comment && <p>💬 {grade.comment}</p>}
    </div>
  );
}

// Every question in a quiz, in order. Students answer multiple choice and
// written questions here; the building and debugging challenges are written
// in the code editor (openFile switches to their file).
// locked: show the answers without letting them change. grades: shown under each question once returned.
export default function QuizQuestions({ quiz, answers, onAnswer, locked, blockPaste, openFile, grades }) {
  const [pasteBlocked, setPasteBlocked] = useState(null);

  // Blocks pasting text from outside the app (students only).
  function guardPaste(e, id) {
    if (!blockPaste || isFromApp(e.clipboardData.getData("text/plain"))) return;
    e.preventDefault();
    setPasteBlocked(id);
  }

  // A written-answer box for a question (read-only once locked).
  const textBox = (q, placeholder) => (
    <>
      <textarea
        className="quiz-textarea"
        value={answers[q.id] ?? ""}
        onChange={(e) => onAnswer(q.id, e.target.value)}
        onPaste={(e) => guardPaste(e, q.id)}
        readOnly={locked}
        rows={5}
        placeholder={locked ? "" : placeholder}
        aria-label={`Answer to question ${quiz.questions.indexOf(q) + 1}`}
        spellCheck="true"
      />
      {pasteBlocked === q.id && <p className="quiz-paste-note">Only text copied inside AMS SWE can be pasted. Type your answer in your own words.</p>}
    </>
  );

  return (
    <ol className="quiz-questions">
      {quiz.questions.map((q, i) => (
        <li key={q.id} className={`quiz-question quiz-${q.type}`} id={`question-${q.id}`}>
          <div className="quiz-question-head">
            <span className="quiz-question-num">{i + 1}</span>
            <span className="quiz-question-type">{TYPE_LABELS[q.type]}</span>
            <span className="quiz-question-points">{q.points} {q.points === 1 ? "pt" : "pts"}</span>
          </div>

          {q.type === "mcq" ? <p className="quiz-prompt">{q.prompt}</p> : <LessonContent markdown={q.prompt} />}

          {q.type === "mcq" && (
            <div className="quiz-choices" role="radiogroup" aria-label={q.prompt}>
              {q.choices.map((choice, c) => (
                <label key={c} className={`quiz-choice ${answers[q.id] === c ? "chosen" : ""}`}>
                  <input type="radio" name={q.id} checked={answers[q.id] === c} onChange={() => onAnswer(q.id, c)} disabled={locked} />
                  <span className="quiz-choice-letter">{"ABCDEFGH"[c]}</span>
                  <Choice text={choice} />
                </label>
              ))}
            </div>
          )}

          {q.type === "long" && textBox(q, "Write your answer here…")}

          {(q.type === "build" || q.type === "debug") && (
            <Button size="small" onClick={() => openFile(q.file)}>Open {q.file} →</Button>
          )}
          {q.type === "debug" && textBox(q, "Bug 1: … I fixed it by …")}

          <Feedback question={q} grade={grades?.[q.id]} />
        </li>
      ))}
    </ol>
  );
}
