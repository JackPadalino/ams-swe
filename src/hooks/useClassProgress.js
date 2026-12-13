// useClassProgress.js: (teacher) every student and all of their lesson work, live.
//
// Exports:
//   useClassProgress()  { students, work, loading, error }

import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "../lib/firebase";
import { watchLessons } from "../lib/progressStore";

// For the teacher: every student, and each one's lesson work, kept up to date.
// Returns { students: [{ uid, displayName, email }], work: { [uid]: { [lessonId]: data } }, loading, error }.
export function useClassProgress() {
  const [students, setStudents] = useState(null);
  const [work, setWork] = useState({});
  const [error, setError] = useState(null);

  useEffect(
    () =>
      onSnapshot(
        query(collection(db, "users"), where("role", "==", "student")),
        (snapshot) => {
          const list = snapshot.docs.map((d) => ({ uid: d.id, ...d.data() }));
          list.sort((a, b) => (a.displayName ?? "").localeCompare(b.displayName ?? ""));
          setStudents(list);
        },
        setError,
      ),
    [],
  );

  const uids = students?.map((s) => s.uid).join() ?? "";
  useEffect(() => {
    if (!uids) return;
    const unsubscribes = uids.split(",").map((uid) =>
      watchLessons(uid, (lessons) => setWork((prev) => ({ ...prev, [uid]: lessons })), setError),
    );
    return () => unsubscribes.forEach((stop) => stop());
  }, [uids]);

  return { students: students ?? [], work, loading: students === null, error };
}
