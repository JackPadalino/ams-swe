// useComments.js: the teacher's comments on one student's lesson, live.
//
// Exports:
//   useComments(uid, lessonId)  [comments], oldest first

import { useEffect, useState } from "react";
import { watchComments } from "../lib/progressStore";

// The teacher's comments on one student's lesson, kept up to date.
export function useComments(uid, lessonId) {
  const [comments, setComments] = useState([]);
  useEffect(() => {
    if (!uid || !lessonId) return;
    setComments([]);
    return watchComments(uid, lessonId, setComments, () => setComments([]));
  }, [uid, lessonId]);
  return comments;
}
