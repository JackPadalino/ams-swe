// runCheck.js: runs one lesson check against a student's work.
//
// Exports:
//   runCheck(check, { files, preview, answers })  true or false

// Runs one of a lesson's checks against the student's work. Returns true or false.
export function runCheck(check, { files, preview, answers }) {
  const html = files["index.html"] ?? "";
  const doc = new DOMParser().parseFromString(html, "text/html");
  try {
    return Boolean(check.test({ doc, html, preview, answers }));
  } catch {
    // A check that throws (e.g. the element it looks at is missing) fails.
    return false;
  }
}
