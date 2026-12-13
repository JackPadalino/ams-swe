// ChallengeList.jsx: a lesson's challenge: its questions and tasks, with feedback.
//
// Feedback follows the "productive struggle" rules in ProgressContext: "not
// quite" first, the hint from the second wrong try, then a nudge to ask for help.
//
// Exports:
//   ChallengeList (default)  the list (see the comment above it for props)
// Variables:
//   NOT_QUITE, STILL_STUCK   the feedback box's wording

import { useState } from "react";
import { HELP_PROMPT_AFTER_ATTEMPTS, HINT_AFTER_ATTEMPTS } from "../../context/ProgressContext";
import { isFromApp } from "../../lib/appClipboard";
import "./ChallengeList.css";

// What the hint box says after the first wrong try, before the hint itself.
const NOT_QUITE = "Hmmm… not quite. Try again!";
const STILL_STUCK = "Still stuck? Re-read the lesson, then ask a classmate or your teacher to look at it with you.";

// The one feedback box under an item. Its text is replaced (not added to) as
// the student keeps trying: "not quite" → the hint → the hint plus "ask for help".
// A check with its own tip() (search questions) shows that tip right away.
function FeedbackBox({ check, fails, last, answers }) {
  if (last === "pass") {
    return <p className="challenge-box good">Nice! That's right.</p>;
  }
  if (last !== "fail") return null;

  const tip = check.tip?.({ answers });
  if (tip) return <p key={`${fails}-${tip}`} className="challenge-box bad">{tip}</p>;

  let content = NOT_QUITE;
  if (fails >= HINT_AFTER_ATTEMPTS && check.hint) {
    content = (
      <>
        <strong>Hint:</strong> {check.hint}
        {fails >= HELP_PROMPT_AFTER_ATTEMPTS && <span className="challenge-box-help"> {STILL_STUCK}</span>}
      </>
    );
  }
  // key: replaying the flash tells the student the box changed.
  return <p key={fails} className="challenge-box bad">{content}</p>;
}

// A lesson's challenge: its questions and tasks. A check with a `question` id
// is shown as that question with an answer box; any other check is shown as a
// task. Only items that have been reached by Check my work get a mark.
//
// progress: [{ fails, passed, last }] in check order
// onSubmit: run Check my work (Enter in an answer box does this too)
// blockPaste: stop pasting from outside the app into answer boxes (on for students)
export default function ChallengeList({ checks, questions, progress, onSubmit, answers, onAnswer, blockPaste = false }) {
  const [blockedId, setBlockedId] = useState(null);
  const questionsById = Object.fromEntries(questions.map((q) => [q.id, q]));

  // Blocks pasting text from outside the app into an answer box (students only).
  function guardPaste(event, id, text) {
    if (!blockPaste || isFromApp(text)) return;
    event.preventDefault();
    setBlockedId(id);
  }

  return (
    <ol className="challenge-list">
      {checks.map((check, i) => {
        const { fails, last } = progress[i];
        const question = questionsById[check.question];
        const mark = (
          <span className={`challenge-mark ${last ?? ""}`} aria-label={last === "pass" ? "Correct:" : last === "fail" ? "Not yet:" : undefined}>
            {last === "pass" ? "✓" : last === "fail" ? "✕" : `${i + 1}.`}
          </span>
        );

        return (
          <li key={i} className="challenge-item">
            {question ? (
              <>
                <label className="challenge-text" htmlFor={`answer-${question.id}`}>
                  {mark} {question.label}
                </label>
                <input
                  id={`answer-${question.id}`}
                  className={`challenge-input ${last ?? ""}`}
                  value={answers[question.id] ?? ""}
                  onChange={(e) => onAnswer(question.id, e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && onSubmit()}
                  onPaste={(e) => guardPaste(e, question.id, e.clipboardData.getData("text/plain"))}
                  onDrop={(e) => guardPaste(e, question.id, e.dataTransfer.getData("text/plain"))}
                  onInput={() => setBlockedId(null)}
                  placeholder={question.placeholder ?? "Your answer"}
                  autoComplete="off"
                  spellCheck="false"
                />
                {blockedId === question.id && <p className="challenge-note">You can only paste text copied from inside AMS SWE.</p>}
              </>
            ) : (
              <span className="challenge-text">
                {mark} {check.label}
              </span>
            )}
            <FeedbackBox check={check} fails={fails} last={last} answers={answers} />
          </li>
        );
      })}
    </ol>
  );
}
