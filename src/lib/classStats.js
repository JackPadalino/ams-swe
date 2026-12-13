// classStats.js: turns students' saved lesson work into what the teacher dashboard shows.
// `work` is { [uid]: { [lessonId]: data } } from useClassProgress.
//
// Exports:
//   checkOf(data, index)             one check's progress, with defaults filled in
//   stuckChecks(data, lesson)        checks a student is stuck on
//   cellFor(data, lesson)            one square in the progress grid
//   stuckList(students, work, lessons)      every stuck check in the class
//   hardestChecks(students, work, lessons)  checks the class keeps failing
//   shareDone(data, lessons)         share of lessons a student has passed

import { EMPTY_CHECK, HELP_PROMPT_AFTER_ATTEMPTS } from "../context/ProgressContext";

// One check's progress for a student ({ fails, passed, last, first }), with defaults when they haven't reached it.
export const checkOf = (data, index) => ({ ...EMPTY_CHECK, ...data?.checks?.[index] });

// Checks a student is stuck on: wrong HELP_PROMPT_AFTER_ATTEMPTS+ times and not passed yet.
export function stuckChecks(data, lesson) {
  if (!data || data.passed) return [];
  return lesson.checks
    .map((check, index) => ({ check, index, ...checkOf(data, index) }))
    .filter((c) => !c.passed && c.fails >= HELP_PROMPT_AFTER_ATTEMPTS);
}

// One square in the progress grid.
//   done:  passed   stuck: stuck on a check   doing: started   todo: not started
export function cellFor(data, lesson) {
  if (data?.passed) return { status: "done" };
  const stuck = stuckChecks(data, lesson);
  if (stuck.length > 0) return { status: "stuck", fails: Math.max(...stuck.map((s) => s.fails)) };
  const started = data && (Object.keys(data.checks ?? {}).length > 0 || Object.keys(data.answers ?? {}).length > 0 || data.files);
  if (started) return { status: "doing", done: lesson.checks.filter((_, i) => checkOf(data, i).last === "pass").length };
  return { status: "todo" };
}

// Every stuck check in the class, most wrong tries first.
export function stuckList(students, work, lessons) {
  const list = [];
  for (const student of students) {
    for (const lesson of lessons) {
      for (const s of stuckChecks(work[student.uid]?.[lesson.id], lesson)) {
        list.push({ student, lesson, index: s.index, label: s.check.label, fails: s.fails });
      }
    }
  }
  return list.sort((a, b) => b.fails - a.fails);
}

// Checks the class keeps failing: the share of students who got each one
// wrong the first time it was checked. Only counts checks at least
// `minStudents` students have reached.
export function hardestChecks(students, work, lessons, { minStudents = 2, limit = 5 } = {}) {
  const rows = [];
  for (const lesson of lessons) {
    lesson.checks.forEach((check, index) => {
      const firsts = students.map((s) => checkOf(work[s.uid]?.[lesson.id], index).first).filter(Boolean);
      const failed = firsts.filter((f) => f === "fail").length;
      if (firsts.length >= minStudents && failed > 0) {
        rows.push({ lesson, index, label: check.label, reached: firsts.length, failed, rate: failed / firsts.length });
      }
    });
  }
  return rows.sort((a, b) => b.rate - a.rate || b.reached - a.reached).slice(0, limit);
}

// Share of the given lessons a student has passed (0 to 1).
export function shareDone(data, lessons) {
  if (lessons.length === 0) return 0;
  return lessons.filter((l) => data?.[l.id]?.passed).length / lessons.length;
}
