// useLessonLayout.js: side-by-side or stacked panes in lessons, the sandbox and quizzes.
//
// Exports:
//   useLessonLayout()  [layout, setLayout], where layout is "side" | "stacked"
// Variables:
//   LAYOUT_KEY  where the choice is remembered in localStorage

import { useState } from "react";

// Lessons and sandboxes: "side" puts the lesson, code and preview in three
// columns (the default).
// "stacked": code above preview. Remembered in this browser only.
const LAYOUT_KEY = "ams-swe:lesson-layout";
// [layout, setLayout], starting from this browser's last choice.
export function useLessonLayout() {
  const [layout, setLayout] = useState(() => {
    try {
      return localStorage.getItem(LAYOUT_KEY) === "stacked" ? "stacked" : "side";
    } catch {
      return "side";
    }
  });
  // Switches the layout and remembers it.
  function save(next) {
    setLayout(next);
    try {
      localStorage.setItem(LAYOUT_KEY, next);
    } catch {
      // Private windows can block storage; the layout just won't be remembered.
    }
  }
  return [layout, save];
}
