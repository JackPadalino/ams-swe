// QuizEditorPage.jsx: (teacher) edit a quiz: title, modules covered, and its questions.
//
// Add, remove, reorder and edit questions; nothing changes for students until
// Save changes. Saving is blocked until problems (blank questions, duplicate
// file names…) are fixed.
//
// Exports:
//   QuizEditorPage (default)  /teacher/quizzes/:unit/:quizId/edit
// Helpers in this file:
//   freeFile, blankQuestion, validateQuiz  see their comments
//   QuizEditor  the editor itself
// Variables:
//   FILE_RULE  what a challenge's file name may look like

import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useCourse } from "../../context/CourseContext";
import { useQuiz } from "../../hooks/useQuizzes";
import { quizPath, quizResultsPath } from "../../lib/lessonStatus";
import { deleteQuiz, saveQuiz } from "../../lib/quizStore";
import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";
import ConfirmModal from "../../components/ConfirmModal/ConfirmModal";
import LoadingScreen from "../../components/LoadingScreen/LoadingScreen";
import Pill from "../../components/Pill/Pill";
import TopBar from "../../components/TopBar/TopBar";
import NotFoundPage from "../NotFoundPage/NotFoundPage";
import QuestionEditor, { TYPE_LABELS } from "./QuestionEditor";
import "../QuizPage/QuizQuestions.css";
import "./QuizEditorPage.css";

// A short random id for a new question.
const newId = () => `q-${Math.random().toString(36).slice(2, 8)}`;
const FILE_RULE = /^[a-z0-9][a-z0-9_-]*\.html$/;

// A file name no other challenge uses: build.html, then build-2.html…
function freeFile(questions, base) {
  const used = new Set(questions.map((q) => q.file).filter(Boolean));
  if (!used.has(`${base}.html`)) return `${base}.html`;
  let n = 2;
  while (used.has(`${base}-${n}.html`)) n++;
  return `${base}-${n}.html`;
}

// A new, empty question of a type, with sensible points and starter code.
function blankQuestion(type, questions) {
  const base = { id: newId(), type, prompt: "", points: type === "mcq" ? 1 : type === "long" ? 3 : 5 };
  if (type === "mcq") return { ...base, choices: ["", "", "", ""] };
  if (type === "build") return { ...base, file: freeFile(questions, "build"), starter: "<!DOCTYPE html>\n<html>\n  <head>\n  </head>\n  <body>\n  </body>\n</html>\n" };
  if (type === "debug") return { ...base, file: freeFile(questions, "debug"), starter: "" };
  return base;
}

// What's wrong with the quiz: { quiz: [messages], [questionId]: [messages] }.
function validateQuiz(draft) {
  const problems = {};
  // Records a problem for the quiz ("quiz") or for one question (its id).
  const add = (key, message) => (problems[key] = [...(problems[key] ?? []), message]);
  if (!draft.title.trim()) add("quiz", "Give the quiz a title.");
  const files = {};
  for (const q of draft.questions) {
    if (!q.prompt?.trim()) add(q.id, "Write the question.");
    if (q.points === "" || !(Number(q.points) >= 0)) add(q.id, "Give it a number of points (0 or more).");
    if (q.type === "mcq" && q.choices.filter((c) => c.trim()).length < 2) add(q.id, "Give it at least 2 choices.");
    if (q.type === "mcq" && q.choices.some((c) => !c.trim())) add(q.id, "Fill in or remove the empty choices.");
    if (q.file !== undefined) {
      if (!FILE_RULE.test(q.file)) add(q.id, "The file name needs letters, numbers or dashes, ending in .html (like build.html).");
      else if (files[q.file]) add(q.id, `Another challenge already uses ${q.file}.`);
      files[q.file] = true;
    }
  }
  return problems;
}

// For the teacher: change a quiz's title, the modules it covers, and its
// questions (add, remove, reorder, edit). Nothing changes for students until
// "Save changes".
export default function QuizEditorPage() {
  const { unitId, quizId } = useParams();
  const { getUnit } = useCourse();
  const unit = getUnit(unitId);
  const { meta, questions } = useQuiz(quizId);
  if (!unit || meta === null) return <NotFoundPage />;
  if (meta === undefined || questions === undefined) return <LoadingScreen message="Loading the quiz…" />;
  // key: start editing from what's saved; reload the page to see someone else's changes
  return <QuizEditor key={quizId} unit={unit} meta={meta} savedQuestions={questions ?? []} />;
}

// The editor: a draft of the quiz that's only saved on Save changes.
function QuizEditor({ unit, meta, savedQuestions }) {
  const navigate = useNavigate();
  const [draft, setDraft] = useState(() => ({
    title: meta.title ?? "",
    description: meta.description ?? "",
    covers: meta.covers ?? [],
    questions: savedQuestions,
  }));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problems, setProblems] = useState({});
  const [savedAt, setSavedAt] = useState(null);
  const [confirm, setConfirm] = useState(null); // { kind: "remove", index } | { kind: "delete" } | { kind: "leave", to }
  const quiz = { ...meta, unitId: unit.id };

  // Warn before closing the tab with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    // Makes the browser ask before closing the tab.
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Changes part of the draft and marks it unsaved.
  function change(fields) {
    setDraft((d) => ({ ...d, ...fields }));
    setDirty(true);
  }
  // Changes the list of questions (fn gets the current list).
  const setQuestions = (fn) => change({ questions: fn(draft.questions) });

  // Moves a question up (-1) or down (+1).
  function move(index, step) {
    setQuestions((qs) => {
      const next = [...qs];
      [next[index], next[index + step]] = [next[index + step], next[index]];
      return next;
    });
  }

  // Adds a blank question at the end and scrolls to it.
  function addQuestion(type) {
    const q = blankQuestion(type, draft.questions);
    setQuestions((qs) => [...qs, q]);
    setTimeout(() => document.getElementById(`qe-${q.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  }

  // Checks the draft for problems, then saves it.
  async function save() {
    const found = validateQuiz(draft);
    setProblems(found);
    if (Object.keys(found).length > 0) {
      const first = draft.questions.find((q) => found[q.id]);
      if (first) document.getElementById(`qe-${first.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    setSaving(true);
    try {
      const questions = draft.questions.map((q) => ({ ...q, points: Number(q.points), prompt: q.prompt.trim(), ...(q.choices && { choices: q.choices.map((c) => c.trim()) }) }));
      await saveQuiz(meta.id, { title: draft.title.trim(), description: draft.description.trim(), covers: draft.covers, questions });
      setDirty(false);
      setSavedAt(new Date());
    } finally {
      setSaving(false);
    }
  }

  // Goes to another page, asking first if there are unsaved changes.
  function leave(to) {
    if (dirty) setConfirm({ kind: "leave", to });
    else navigate(to);
  }

  const totalPoints = draft.questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);
  const problemCount = Object.values(problems).flat().length;

  return (
    <>
      <TopBar crumbs={[{ label: "Class progress", to: "/teacher" }, { label: meta.title, to: quizResultsPath(quiz) }, { label: "Edit" }]} />
      <main className="page quiz-editor">
        <header className="quiz-editor-head">
          <div>
            <div className="eyebrow">Editing a quiz · {unit.title}</div>
            <h1>{draft.title || "Untitled quiz"}</h1>
            <div className="muted">{draft.questions.length} questions · {totalPoints} points</div>
          </div>
          <div className="quiz-editor-actions">
            <Pill tone={meta.open ? "good" : "default"}>{meta.open ? "Open to students" : "🔒 Closed"}</Pill>
            <Button variant="ghost" onClick={() => leave(quizPath(quiz))}>Preview</Button>
            <Button variant="ghost" onClick={() => leave(quizResultsPath(quiz))}>Grading</Button>
          </div>
        </header>

        {meta.open && (
          <p className="quiz-editor-warning">⚠️ This quiz is open. Students see your changes as soon as you save, and removing a question also removes students' answers to it from grading.</p>
        )}

        <Card className="quiz-editor-details">
          <label className="qe-label">
            Title
            <input value={draft.title} onChange={(e) => change({ title: e.target.value })} />
          </label>
          {problems.quiz && <ul className="qe-problems">{problems.quiz.map((p) => <li key={p}>{p}</li>)}</ul>}
          <label className="qe-label">
            Description (optional)
            <textarea value={draft.description} onChange={(e) => change({ description: e.target.value })} rows={2} />
          </label>
          <fieldset className="qe-covers">
            <legend>Modules it covers</legend>
            {unit.modules.map((m, i) => (
              <label key={m.id}>
                <input
                  type="checkbox"
                  checked={draft.covers.includes(m.slug)}
                  onChange={(e) => change({ covers: e.target.checked ? [...draft.covers, m.slug] : draft.covers.filter((s) => s !== m.slug) })}
                />
                {i + 1}. {m.title}
              </label>
            ))}
          </fieldset>
        </Card>

        <div className="quiz-editor-questions">
          {draft.questions.length === 0 && <Card className="quiz-editor-empty">No questions yet. Add one below.</Card>}
          {draft.questions.map((q, i) => (
            <QuestionEditor
              key={q.id}
              question={q}
              number={i + 1}
              total={draft.questions.length}
              problems={problems[q.id]}
              onChange={(next) => setQuestions((qs) => qs.map((x) => (x.id === q.id ? next : x)))}
              onMove={(step) => move(i, step)}
              onRemove={() => setConfirm({ kind: "remove", index: i })}
            />
          ))}
        </div>

        <Card className="quiz-editor-add">
          <strong>Add a question:</strong>
          {Object.entries(TYPE_LABELS).map(([type, label]) => (
            <Button key={type} size="small" onClick={() => addQuestion(type)}>+ {label}</Button>
          ))}
        </Card>

        <div className="quiz-editor-bar">
          <span className="quiz-editor-status">
            {problemCount > 0 ? `⚠️ Fix ${problemCount} ${problemCount === 1 ? "problem" : "problems"} before saving` : dirty ? "● Unsaved changes" : savedAt ? `✓ Saved at ${savedAt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : "No changes yet"}
          </span>
          <Button variant="ghost" onClick={() => setConfirm({ kind: "delete" })}>Delete quiz</Button>
          <Button variant="primary" onClick={save} disabled={!dirty || saving}>{saving ? "Saving…" : "Save changes"}</Button>
        </div>
      </main>

      {confirm?.kind === "remove" && (
        <ConfirmModal
          title={`Remove question ${confirm.index + 1}?`}
          message="It's removed from the quiz when you save."
          confirmLabel="Remove"
          onConfirm={() => {
            setQuestions((qs) => qs.filter((_, j) => j !== confirm.index));
            setConfirm(null);
          }}
          onCancel={() => setConfirm(null)}
        />
      )}
      {confirm?.kind === "delete" && (
        <ConfirmModal
          title={`Delete ${meta.title}?`}
          message="The quiz and its questions are deleted, and students can't see it anymore. This can't be undone."
          confirmLabel="Delete quiz"
          onConfirm={async () => {
            await deleteQuiz(meta.id);
            navigate("/teacher");
          }}
          onCancel={() => setConfirm(null)}
        />
      )}
      {confirm?.kind === "leave" && (
        <ConfirmModal
          title="Leave without saving?"
          message="Your changes to this quiz will be lost."
          confirmLabel="Leave"
          onConfirm={() => navigate(confirm.to)}
          onCancel={() => setConfirm(null)}
        />
      )}
    </>
  );
}
