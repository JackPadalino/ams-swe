// "done" once every check in a lesson has passed, "doing" once the student has
// checked or answered anything, otherwise "todo".
export function lessonStatus(progress) {
  if (progress.passed) return "done";
  if (Object.keys(progress.checks).length > 0 || Object.keys(progress.answers).length > 0) return "doing";
  return "todo";
}

// URLs follow the content folders: /learn/unit/module/lesson.
export const pathTo = (item) => `/learn/${item.id}`;

// Modules open in order: each one stays locked until every lesson in the
// modules before it has passed. (So the capstone, in the last module, opens
// after every lesson.) Inside an open module, lessons can be done in any order.
// Returns the lessons still to do (empty when it's open).
export function moduleBlocking(module, unit, lessonProgress) {
  const earlier = unit.modules.slice(0, unit.modules.indexOf(module));
  return earlier.flatMap((m) => m.lessons).filter((l) => !lessonProgress(l.id).passed);
}

// A module's study guide opens once every lesson in it has passed.
// Returns the lessons still to do (empty when it's open).
export function studyGuideBlocking(module, unit, lessonProgress) {
  return [...moduleBlocking(module, unit, lessonProgress), ...module.lessons.filter((l) => !lessonProgress(l.id).passed)];
}

export const studyGuidePath = (module) => `/learn/${module.id}/study-guide`;

// A unit's sandbox is always open.
export const sandboxPath = (unit) => `/learn/${unit.id}/sandbox`;

// A lesson is locked when its module is. A lesson with "afterPrevious": true in
// its lesson.json also waits for the lesson right before it in the module.
export function lessonsBlocking(lesson, unit, lessonProgress) {
  const module = unit.modules.find((m) => m.id === lesson.moduleId);
  if (!module) return [];
  const blocking = moduleBlocking(module, unit, lessonProgress);
  const previous = module.lessons[module.lessons.indexOf(lesson) - 1];
  if (lesson.afterPrevious && previous && !lessonProgress(previous.id).passed) blocking.push(previous);
  return blocking;
}
