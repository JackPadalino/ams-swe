// quizStore.js: reads and writes quizzes, students' answers and the teacher's grades in Firestore.
//
// Exports:
//   Quizzes:   watchUnitQuizzes, watchQuiz, watchQuizQuestions, createQuiz, saveQuiz, deleteQuiz, setQuizOpen
//   Answers:   watchAttempt, saveAttempt, submitAttempt, resetAttempt
//   Grading:   watchReview, saveGrades, setReturned, totalOf, gradedCount

// Where quizzes live in Firestore (see firestore.rules):
//
//   quizzes/{quizId}                             { unitId, title, order, covers, description, open, questionCount, maxPoints }
//     Anyone signed in can see this, so students know a quiz exists.
//   quizzes/{quizId}/content/questions           { questions: [...] }
//     Students can only read the questions while the quiz is open (or once they've started it).
//   students/{uid}/quizzes/{docId}               one student's quiz
//     { quizId, answers: { questionId: choice index or text }, files, submitted, submittedAt, returned }
//   students/{uid}/quizzes/{docId}/review/teacher
//     { grades: { questionId: { points, comment } } } (the student sees it once it's returned)
//
// A question: { id, type: "mcq" | "long" | "build" | "debug", prompt, points,
//   choices (mcq), file and starter (build, debug: the file students work in and its starting code) }.
import { collection, deleteDoc, doc, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from "firebase/firestore";
import { db } from "./firebase";

// Ids as Firestore document ids (slashes become "~"), and where each document lives.
const docIdFor = (quizId) => quizId.replaceAll("/", "~");
// A quiz's details.
const quizDoc = (quizId) => doc(db, "quizzes", quizId);
// A quiz's questions (kept apart so students can't read them until it opens).
const contentDoc = (quizId) => doc(db, "quizzes", quizId, "content", "questions");
// One student's answers to a quiz.
const attemptDoc = (uid, quizId) => doc(db, "students", uid, "quizzes", docIdFor(quizId));
// The teacher's grades on those answers.
const reviewDoc = (uid, quizId) => doc(attemptDoc(uid, quizId), "review", "teacher");

// Total points of a list of questions.
const pointsOf = (questions) => questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);

// A unit's quizzes (without their questions), in order.
export function watchUnitQuizzes(unitId, onChange, onError) {
  return onSnapshot(
    query(collection(db, "quizzes"), where("unitId", "==", unitId)),
    (snapshot) => onChange(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })).sort((a, b) => (a.order ?? 0) - (b.order ?? 0))),
    onError,
  );
}

// One quiz, without its questions (null if it doesn't exist).
export function watchQuiz(quizId, onChange, onError) {
  return onSnapshot(quizDoc(quizId), (d) => onChange(d.exists() ? { id: d.id, ...d.data() } : null), onError);
}

// A quiz's questions: [...] (null if there aren't any, or the student can't see them yet).
export function watchQuizQuestions(quizId, onChange, onError) {
  return onSnapshot(contentDoc(quizId), (d) => onChange(d.exists() ? d.data().questions ?? [] : null), onError);
}

// A new, closed quiz. Returns its id.
export async function createQuiz(unitId, { title, order, covers = [], description = "", questions = [] }) {
  const ref = doc(collection(db, "quizzes"));
  const batch = writeBatch(db);
  batch.set(ref, {
    unitId, title, order, covers, description, open: false,
    questionCount: questions.length, maxPoints: pointsOf(questions),
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  });
  batch.set(contentDoc(ref.id), { questions });
  await batch.commit();
  return ref.id;
}

// Saves the teacher's edits: the quiz's details and all of its questions.
export function saveQuiz(quizId, { title, covers, description, questions }) {
  const batch = writeBatch(db);
  batch.update(quizDoc(quizId), {
    title, covers, description,
    questionCount: questions.length, maxPoints: pointsOf(questions), updatedAt: serverTimestamp(),
  });
  batch.set(contentDoc(quizId), { questions });
  return batch.commit();
}

// Deletes a quiz and its questions. Students' answers to it are left alone.
export function deleteQuiz(quizId) {
  const batch = writeBatch(db);
  batch.delete(contentDoc(quizId));
  batch.delete(quizDoc(quizId));
  return batch.commit();
}

// Opens or closes a quiz to students.
export function setQuizOpen(quizId, open) {
  return updateDoc(quizDoc(quizId), { open, updatedAt: serverTimestamp() });
}

// One student's quiz (null if they haven't started it).
export function watchAttempt(uid, quizId, onChange, onError) {
  return onSnapshot(attemptDoc(uid, quizId), (d) => onChange(d.exists() ? d.data() : null), onError);
}

// Saves some of the student's answers. Each field saved replaces what was there.
export function saveAttempt(uid, quizId, fields) {
  const data = { ...fields, quizId, updatedAt: serverTimestamp() };
  return setDoc(attemptDoc(uid, quizId), data, { mergeFields: Object.keys(data) });
}

// Hands the quiz in: saves the last answers and marks it submitted (then it locks).
export function submitAttempt(uid, quizId, fields) {
  return saveAttempt(uid, quizId, { ...fields, submitted: true, submittedAt: serverTimestamp() });
}

// The teacher's points and comments (null if there aren't any yet).
export function watchReview(uid, quizId, onChange, onError) {
  return onSnapshot(reviewDoc(uid, quizId), (d) => onChange(d.exists() ? d.data() : null), onError);
}

// Saves the teacher's points and comments for one student's quiz.
export function saveGrades(uid, quizId, grades) {
  return setDoc(reviewDoc(uid, quizId), { grades, updatedAt: serverTimestamp() }, { mergeFields: ["grades", "updatedAt"] });
}

// Shows (or hides again) the teacher's points and comments to the student.
export function setReturned(uid, quizId, returned) {
  return updateDoc(attemptDoc(uid, quizId), { returned, returnedAt: returned ? serverTimestamp() : null });
}

// The student starts the quiz over: their answers and the teacher's grades are deleted.
export async function resetAttempt(uid, quizId) {
  await deleteDoc(reviewDoc(uid, quizId));
  await deleteDoc(attemptDoc(uid, quizId));
}

// A student's total points so far, and how many questions have points.
export const totalOf = (grades) => Object.values(grades ?? {}).reduce((sum, g) => sum + (Number(g?.points) || 0), 0);
// How many questions have points.
export const gradedCount = (grades) => Object.values(grades ?? {}).filter((g) => g?.points !== undefined && g?.points !== null && g?.points !== "").length;
