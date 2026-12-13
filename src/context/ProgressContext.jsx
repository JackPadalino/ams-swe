// ProgressContext.jsx: the signed-in student's lesson progress, answers and files.
//
// Loaded from Firestore once at sign-in; after that this page's copy is the one
// that counts, and every change is saved as it happens (typing waits for a
// pause). See lib/progressStore.js for where it's stored.
//
// Exports:
//   ProgressProvider  wraps the app (main.jsx)
//   useProgress()     { loaded, lessonProgress(id), checkProgress(id, i), recordCheckRun,
//                       setAnswer, saveFiles, saveUpload, flushPending }
//   HINT_AFTER_ATTEMPTS, HELP_PROMPT_AFTER_ATTEMPTS  when hints and "ask for help" show
//   EMPTY_LESSON, EMPTY_CHECK                        defaults for work not started yet

import { createContext, useContext, useEffect, useReducer, useRef } from "react";
import { useAuth } from "./AuthContext";
import { loadLessons, saveLesson } from "../lib/progressStore";

// Students should struggle productively before getting help. Per question:
// the first wrong try only says "not quite", the hint shows from this wrong try on…
export const HINT_AFTER_ATTEMPTS = 2;
// …and from this wrong try on we suggest asking a classmate or the teacher.
// The teacher dashboard also calls a student "stuck" here.
export const HELP_PROMPT_AFTER_ATTEMPTS = 3;

const ProgressContext = createContext(null);

// What a lesson's (or one check's) progress looks like before the student starts it.
const EMPTY_LESSON = { passed: false, answers: {}, checks: {}, files: null, notSaved: [] };
const EMPTY_CHECK = { fails: 0, passed: false, last: null, first: null };

// uid: whose progress this is (null until loaded)
// lessons: { [lessonId]: {
//   passed,                                   every check has passed at least once
//   answers: { [questionId]: text },
//   checks: { [checkIndex]: {
//     fails,                                  wrong tries so far
//     passed,                                 has passed at least once
//     last: "pass" | "fail" | null,           result of the latest check (null = not reached)
//     first: "pass" | "fail" | null,          result the first time it was checked
//   } },
//   files: { [fileName]: text } | null,       the student's files (null = still the starter)
//   notSaved: [{ path, why }],                upload lessons: pictures in their folder that weren't saved
//   uploadedAt: Date,                         upload lessons: when the folder was last uploaded
// } }
function progressReducer(state, action) {
  const prev = { ...EMPTY_LESSON, ...state.lessons[action.lessonId] };
  // The state with one lesson's progress replaced.
  const withLesson = (lesson) => ({ ...state, lessons: { ...state.lessons, [action.lessonId]: lesson } });
  switch (action.type) {
    case "load":
      return { uid: action.uid, lessons: action.lessons };
    // One click of Check my work. results: true/false for each check that was
    // run, in order. In lessons that stops at the first wrong one; checks after
    // it weren't reached, so their marks are cleared.
    case "checkRun": {
      const checks = {};
      for (let i = 0; i < action.checkCount; i++) {
        const check = { ...EMPTY_CHECK, ...prev.checks[i] };
        if (i < action.results.length) {
          const passed = action.results[i];
          const result = passed ? "pass" : "fail";
          checks[i] = { fails: check.fails + (passed ? 0 : 1), passed: check.passed || passed, last: result, first: check.first ?? result };
        } else {
          checks[i] = { ...check, last: null };
        }
      }
      const allPassed = action.results.length === action.checkCount && action.results.every(Boolean);
      return withLesson({ ...prev, checks, passed: prev.passed || allPassed });
    }
    case "answer":
      return withLesson({ ...prev, answers: { ...prev.answers, [action.questionId]: action.text } });
    case "files":
      return withLesson({ ...prev, files: action.files });
    // Upload lessons aren't checked: handing in the folder finishes the lesson.
    case "upload":
      return withLesson({ ...prev, files: action.files, notSaved: action.notSaved, uploadedAt: new Date(), passed: true });
    default:
      throw new Error(`Unknown progress action: ${action.type}`);
  }
}

// The signed-in student's lesson progress and files, saved in Firestore so
// they follow the student to any computer and the teacher can see them.
// It's loaded once at sign-in; after that this page's copy is the one that
// counts, and every change is saved as it happens.
export function ProgressProvider({ children }) {
  const { user } = useAuth();
  const uid = user?.uid;
  const [state, dispatch] = useReducer(progressReducer, { uid: null, lessons: {} });
  const stateRef = useRef(state);
  stateRef.current = state;
  // Saves waiting for a pause in typing: { "lessonId|field": { timer, run } }.
  const pending = useRef({});

  useEffect(() => {
    if (!uid) {
      dispatch({ type: "load", uid: null, lessons: {} });
      return;
    }
    let cancelled = false;
    loadLessons(uid)
      .then((lessons) => !cancelled && dispatch({ type: "load", uid, lessons }))
      .catch(() => !cancelled && dispatch({ type: "load", uid, lessons: {} }));
    return () => {
      cancelled = true;
    };
  }, [uid]);

  // Sends every save that's waiting for a pause, right now.
  function flushPending() {
    for (const [key, { timer, run }] of Object.entries(pending.current)) {
      clearTimeout(timer);
      delete pending.current[key];
      run();
    }
  }

  // Save anything still waiting when the student leaves the page or switches tabs.
  useEffect(() => {
    // Save when the tab is hidden (switching tabs, closing a laptop).
    const onHide = () => document.visibilityState === "hidden" && flushPending();
    window.addEventListener("pagehide", flushPending);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("pagehide", flushPending);
      document.removeEventListener("visibilitychange", onHide);
      flushPending();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);

  // Applies a change here, then saves the fields it touched: right away, or
  // (for typing) once the student pauses for `delay` ms.
  function apply(action, fieldsToSave, delay = 0) {
    const next = progressReducer(stateRef.current, action);
    stateRef.current = next;
    dispatch(action);
    // Saves the touched fields of this lesson to Firestore.
    const run = () => {
      const lesson = stateRef.current.lessons[action.lessonId];
      const fields = Object.fromEntries(fieldsToSave.map((f) => [f, lesson[f]]));
      saveLesson(uid, action.lessonId, fields).catch((error) => console.error("Couldn't save progress", error));
    };
    const key = `${action.lessonId}|${fieldsToSave.join()}`;
    clearTimeout(pending.current[key]?.timer);
    delete pending.current[key];
    if (delay === 0) {
      flushPending(); // so a check never saves before the typing it checked
      run();
    } else {
      pending.current[key] = { run, timer: setTimeout(() => { delete pending.current[key]; run(); }, delay) };
    }
  }

  // One lesson's progress, with defaults when it hasn't been started.
  const lessonProgress = (lessonId) => ({ ...EMPTY_LESSON, ...state.lessons[lessonId] });

  const value = {
    loaded: state.uid === (uid ?? null),
    lessonProgress,
    checkProgress: (lessonId, index) => ({ ...EMPTY_CHECK, ...lessonProgress(lessonId).checks[index] }),
    recordCheckRun: (lessonId, results, checkCount) => apply({ type: "checkRun", lessonId, results, checkCount }, ["checks", "passed"]),
    setAnswer: (lessonId, questionId, text) => apply({ type: "answer", lessonId, questionId, text }, ["answers"], 800),
    saveFiles: (lessonId, files) => apply({ type: "files", lessonId, files }, ["files"], 800),
    saveUpload: (lessonId, files, notSaved) => apply({ type: "upload", lessonId, files, notSaved }, ["files", "notSaved", "uploadedAt", "passed"]),
    flushPending,
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

// The signed-in student's progress. Use inside <ProgressProvider>.
export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress must be used inside <ProgressProvider>");
  return ctx;
}

export { EMPTY_CHECK, EMPTY_LESSON };
