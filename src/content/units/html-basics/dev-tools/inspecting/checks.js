// checks.js for "Inspecting a page" (Browser DevTools).
//
// Exports (default): the checks behind Check my work, run in order, stopping at the first one that fails.
// Each check is { label, hint, test } (or { question, … } for a question);
// see src/lib/checkHelpers.js for the format and helpers.

import { normalize, numberNear } from "@/lib/checkHelpers";

export default [
  {
    question: "secret",
    label: "You found the secret word",
    hint: "In the Elements panel, open <body> and look near the bottom for a paragraph you can't see on the page.",
    test: ({ answers }) => normalize(answers.secret) === "pixelpop",
  },
  {
    question: "imgWidth",
    label: "You found the picture's width",
    hint: "Right-click the picture → Inspect, open the Computed tab, and find width. Just the number is fine.",
    test: ({ preview, answers }) => {
      const img = preview.querySelector("img");
      if (!img) return false;
      const computed = parseFloat(preview.defaultView.getComputedStyle(img).width);
      const onScreen = img.getBoundingClientRect().width;
      return numberNear(answers.imgWidth, computed, 1.5) || numberNear(answers.imgWidth, onScreen, 1.5);
    },
  },
];
