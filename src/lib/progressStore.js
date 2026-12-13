// progressStore.js: reads and writes students' lesson work and the teacher's comments in Firestore.
//
// Exports: loadLessons, watchLessons, saveLesson, deleteLesson,
// watchComments, addComment, updateComment, deleteComment.
// Variables:
//   renames   old lesson ids -> current ones, so work saved before a rename still shows

// Where student work lives in Firestore (see firestore.rules):
//
//   students/{uid}/lessons/{docId}            one student's work on one lesson
//     { lessonId, passed, answers, checks, files, updatedAt }
//   students/{uid}/lessons/{docId}/comments   the teacher's comments on it
//     { authorId, authorName, text, createdAt, editedAt? }
//
// Lesson ids have slashes ("html-basics/structure/lists"), which Firestore
// doesn't allow in a document id, so the doc id swaps them for "~".
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "./firebase";
import { courseRenames, loadCourse } from "./loadCourse";

// Old lesson ids -> current ones, so work saved before a rename still shows.
// scripts/migrate-renamed-lessons.mjs moves it (and its comments) for good.
const renames = courseRenames(loadCourse());

// A lesson id as a Firestore document id (slashes become "~").
const docIdFor = (lessonId) => lessonId.replaceAll("/", "~");
// A student's lessons collection.
const lessonsOf = (uid) => collection(db, "students", uid, "lessons");
// One student's work on one lesson.
const lessonDoc = (uid, lessonId) => doc(db, "students", uid, "lessons", docIdFor(lessonId));
// The teacher's comments on that work.
const commentsOf = (uid, lessonId) => collection(lessonDoc(uid, lessonId), "comments");

// Turns a snapshot of lesson docs into { lessonId: data }, moving work
// saved under an old (renamed) id to the current one.
function byLessonId(snapshot) {
  const lessons = {};
  // Docs already under a current id go last, so they win over leftovers under an old id.
  const docs = [...snapshot.docs].sort((a, b) => Number(!renames[a.data().lessonId]) - Number(!renames[b.data().lessonId]));
  for (const d of docs) {
    const id = renames[d.data().lessonId] ?? d.data().lessonId;
    lessons[id] = { ...d.data(), lessonId: id };
  }
  return lessons;
}

// All of one student's lessons, once: { [lessonId]: data }.
export async function loadLessons(uid) {
  return byLessonId(await getDocs(lessonsOf(uid)));
}

// All of one student's lessons, kept up to date. Returns an unsubscribe function.
export function watchLessons(uid, onChange, onError) {
  return onSnapshot(lessonsOf(uid), (snapshot) => onChange(byLessonId(snapshot)), onError);
}

// Saves some fields of a student's lesson. Each field saved replaces what was
// there (the app always saves whole fields), so a deleted file or a smaller
// re-upload doesn't leave old files behind. Fields not saved are left alone.
export function saveLesson(uid, lessonId, fields) {
  const data = { ...fields, lessonId, updatedAt: serverTimestamp() };
  return setDoc(lessonDoc(uid, lessonId), data, { mergeFields: Object.keys(data) });
}

// The teacher's "Reset lesson": the student starts it over from the starter file.
export function deleteLesson(uid, lessonId) {
  return deleteDoc(lessonDoc(uid, lessonId));
}

// The teacher's comments on one lesson, oldest first, kept up to date.
export function watchComments(uid, lessonId, onChange, onError) {
  return onSnapshot(
    query(commentsOf(uid, lessonId), orderBy("createdAt")),
    (snapshot) => onChange(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  );
}

// Adds a comment from the teacher.
export function addComment(uid, lessonId, { authorId, authorName, text }) {
  return addDoc(commentsOf(uid, lessonId), { authorId, authorName, text, createdAt: serverTimestamp() });
}

// The teacher can change or remove their own comments (see firestore.rules).
export function updateComment(uid, lessonId, commentId, text) {
  return updateDoc(doc(commentsOf(uid, lessonId), commentId), { text, editedAt: serverTimestamp() });
}

// Deletes one of the teacher's comments.
export function deleteComment(uid, lessonId, commentId) {
  return deleteDoc(doc(commentsOf(uid, lessonId), commentId));
}
