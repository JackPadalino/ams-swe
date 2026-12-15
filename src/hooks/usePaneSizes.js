// usePaneSizes.js: how big each pane is, set by dragging the splitters.
//
// Exports:
//   usePaneSizes(layout)  [sizes, setSize(name, value), resetSize(name)]
// Variables:
//   KEY       where sizes are remembered in localStorage
//   DEFAULTS  starting sizes for each layout (lessons, uploads, the sandbox IDE, quizzes, practice)

import { useState } from "react";

// How much room each pane gets in a lesson, as percentages. Each layout keeps
// its own sizes, remembered in this browser only.
//   lesson  the lesson text's share of the page width
//   code    the code editor's share (next to or above the preview)
const KEY = "ams-swe:pane-sizes";
const DEFAULTS = {
  side: { lesson: 30, code: 50 },
  stacked: { lesson: 42, code: 50 },
  upload: { lesson: 42, code: 50 },
  // The sandbox: "lesson" is its Explorer.
  "ide-side": { lesson: 16, code: 55 },
  "ide-stacked": { lesson: 16, code: 50 },
  // Quizzes: "lesson" is the questions, which need more room than a lesson.
  "quiz-side": { lesson: 42, code: 50 },
  "quiz-stacked": { lesson: 45, code: 50 },
  // Practice challenges in the study guides: just the code and preview.
  "practice-side": { lesson: 0, code: 50 },
  "practice-stacked": { lesson: 0, code: 50 },
};

// Every saved size, or {} if there aren't any (or storage is blocked).
function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? {};
  } catch {
    return {};
  }
}

// Returns [sizes, setSize(name, value), resetSize(name)] for one layout.
export function usePaneSizes(layout) {
  const [saved, setSaved] = useState(load);
  const sizes = { ...DEFAULTS[layout], ...saved[layout] };

  // Sets one size for this layout and remembers it.
  function update(name, value) {
    setSaved((all) => {
      const next = { ...all, [layout]: { ...all[layout], [name]: value } };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // Private windows can block storage; the sizes just won't be remembered.
      }
      return next;
    });
  }

  return [sizes, update, (name) => update(name, DEFAULTS[layout][name])];
}
