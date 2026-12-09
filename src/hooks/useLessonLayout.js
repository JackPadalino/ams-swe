import { useState } from "react";

// Lessons and sandboxes: "side" puts the lesson, code and preview in three
// columns (the default).
// "stacked": code above preview. Remembered in this browser only.
const LAYOUT_KEY = "ams-swe:lesson-layout";
export function useLessonLayout() {
  const [layout, setLayout] = useState(() => {
    try {
      return localStorage.getItem(LAYOUT_KEY) === "stacked" ? "stacked" : "side";
    } catch {
      return "side";
    }
  });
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
