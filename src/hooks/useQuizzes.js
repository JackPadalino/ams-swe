// useQuizzes.js: React hooks for quizzes (see lib/quizStore.js for the data).
//
// Exports:
//   useUnitQuizzes(unitId)           a unit's quizzes (no questions), live
//   buildQuiz(meta, questions, unit) a quiz shaped like a lesson, for the code editor
//   useQuiz(quizId)                  one quiz and its questions, live
//   useAttempt(uid, quizId)          one student's answers, live
//   useReview(uid, quizId, enabled)  the teacher's grades on them, live
//   useQuizSaving(uid, quizId)       { save, submit, status } for taking a quiz
//   useClassQuiz(quizId)             (teacher) every student's answers and grades for one quiz
//   useClassQuizProgress(students, quizzes)  (teacher) the same for every quiz in a unit

import { useEffect, useRef, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import { saveAttempt, submitAttempt, watchAttempt, watchQuiz, watchQuizQuestions, watchReview, watchUnitQuizzes } from "../lib/quizStore";

// A unit's quizzes (without questions), kept up to date. null while loading.
export function useUnitQuizzes(unitId) {
  const [quizzes, setQuizzes] = useState(null);
  useEffect(() => {
    if (!unitId) return;
    setQuizzes(null);
    return watchUnitQuizzes(unitId, setQuizzes, () => setQuizzes([]));
  }, [unitId]);
  return quizzes;
}

// A quiz from Firestore, shaped like a lesson so the code editor can use it:
// starter files come from the challenges, pictures from the unit's sandbox.
export function buildQuiz(meta, questions, unit) {
  const list = questions ?? [];
  return {
    ...meta,
    type: "quiz",
    slug: meta.id,
    checks: [],
    questions: list,
    starterFiles: Object.fromEntries(list.filter((q) => q.file).map((q) => [q.file, q.starter ?? ""])),
    assets: unit?.sandbox?.assets ?? {},
    maxPoints: list.reduce((sum, q) => sum + (Number(q.points) || 0), 0),
  };
}

// One quiz, kept up to date: { meta, questions }. meta is undefined while
// loading and null if there's no such quiz. questions is undefined while
// loading and null when the student can't see them (the quiz is closed).
// Pass withQuestions = false to skip loading them.
export function useQuiz(quizId, withQuestions = true) {
  const [meta, setMeta] = useState(undefined);
  const [questions, setQuestions] = useState(undefined);
  useEffect(() => {
    if (!quizId) return;
    setMeta(undefined);
    return watchQuiz(quizId, setMeta, () => setMeta(null));
  }, [quizId]);
  // Listen again when the quiz opens or closes: a student can only read the
  // questions while it's open, and a refused listener doesn't come back.
  const open = meta?.open;
  useEffect(() => {
    setQuestions(undefined);
    if (!quizId || !withQuestions) return;
    return watchQuizQuestions(quizId, setQuestions, () => setQuestions(null));
  }, [quizId, withQuestions, open]);
  return { meta, questions };
}

// One student's quiz, kept up to date: undefined while loading, null if not started.
export function useAttempt(uid, quizId) {
  const [attempt, setAttempt] = useState(undefined);
  useEffect(() => {
    if (!uid || !quizId) return;
    setAttempt(undefined);
    return watchAttempt(uid, quizId, setAttempt, () => setAttempt(null));
  }, [uid, quizId]);
  return attempt;
}

// The teacher's points and comments on one student's quiz. Students can only
// read them once the quiz is returned, so pass `enabled` = returned for them.
export function useReview(uid, quizId, enabled = true) {
  const [review, setReview] = useState(null);
  useEffect(() => {
    setReview(null);
    if (!uid || !quizId || !enabled) return;
    return watchReview(uid, quizId, setReview, () => setReview(null));
  }, [uid, quizId, enabled]);
  return review;
}

// The student's side of taking a quiz: answers and files save a moment after
// they stop typing (or right away before submitting). `preview` (the teacher
// trying it out) saves nothing.
export function useQuizSaving(uid, quizId, { preview = false } = {}) {
  const pending = useRef({});
  const timer = useRef(null);
  const [status, setStatus] = useState("saved"); // "saved" | "saving" | "error"

  // Saves everything waiting to be saved, right now.
  async function flush() {
    clearTimeout(timer.current);
    const fields = pending.current;
    pending.current = {};
    if (preview || Object.keys(fields).length === 0) return;
    try {
      await saveAttempt(uid, quizId, fields);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  // Queues fields to save once the student pauses (800 ms).
  function save(fields) {
    pending.current = { ...pending.current, ...fields };
    if (preview) return;
    setStatus("saving");
    clearTimeout(timer.current);
    timer.current = setTimeout(flush, 800);
  }

  // Hands the quiz in with these final answers and files.
  async function submit(fields) {
    clearTimeout(timer.current);
    pending.current = {};
    await submitAttempt(uid, quizId, fields);
  }

  // Save anything still waiting when the student leaves the page.
  useEffect(() => {
    // Save when the tab is hidden (switching tabs, closing a laptop).
    const onHide = () => document.visibilityState === "hidden" && flush();
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", onHide);
      flush();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid, quizId]);

  return { save, submit, status };
}

// For the teacher: every student, and each one's quiz and review, kept up to
// date. attempts[uid] / reviews[uid] are undefined while loading, null if none.
export function useClassQuiz(quizId) {
  const [students, setStudents] = useState(null);
  const [attempts, setAttempts] = useState({});
  const [reviews, setReviews] = useState({});

  useEffect(
    () =>
      onSnapshot(query(collection(db, "users"), where("role", "==", "student")), (snapshot) => {
        const list = snapshot.docs.map((d) => ({ uid: d.id, ...d.data() }));
        list.sort((a, b) => (a.displayName ?? "").localeCompare(b.displayName ?? ""));
        setStudents(list);
      }),
    [],
  );

  const uids = students?.map((s) => s.uid).join() ?? "";
  useEffect(() => {
    if (!uids || !quizId) return;
    const stops = uids.split(",").flatMap((uid) => [
      watchAttempt(uid, quizId, (a) => setAttempts((prev) => ({ ...prev, [uid]: a })), () => setAttempts((prev) => ({ ...prev, [uid]: null }))),
      watchReview(uid, quizId, (r) => setReviews((prev) => ({ ...prev, [uid]: r })), () => setReviews((prev) => ({ ...prev, [uid]: null }))),
    ]);
    return () => stops.forEach((stop) => stop());
  }, [uids, quizId]);

  return { students: students ?? [], attempts, reviews, loading: students === null };
}

// For the teacher dashboard: every student's quizzes in a unit, and the
// grades on each one, kept up to date.
// Returns { attempts: { uid: { quizId: attempt } }, reviews: { uid: { quizId: review } } }.
export function useClassQuizProgress(students, quizzes) {
  const [attempts, setAttempts] = useState({});
  const [reviews, setReviews] = useState({});
  const uids = students.map((s) => s.uid).join();
  const quizIds = (quizzes ?? []).map((q) => q.id).join();

  useEffect(() => {
    if (!uids || !quizIds) return;
    const stops = uids.split(",").flatMap((uid) =>
      quizIds.split(",").flatMap((quizId) => [
        watchAttempt(uid, quizId, (a) => setAttempts((prev) => ({ ...prev, [uid]: { ...prev[uid], [quizId]: a } })), () => {}),
        watchReview(uid, quizId, (r) => setReviews((prev) => ({ ...prev, [uid]: { ...prev[uid], [quizId]: r } })), () => {}),
      ]),
    );
    return () => stops.forEach((stop) => stop());
  }, [uids, quizIds]);

  return { attempts, reviews };
}
