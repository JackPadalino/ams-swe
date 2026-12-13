// CourseContext.jsx: the course content (units, modules, lessons) for every page.
//
// Exports:
//   CourseProvider  loads the course once (see lib/loadCourse.js)
//   useCourse()     { units, getUnit(id), getModule(id), getLesson(id), movedTo(oldId) }

import { createContext, useContext, useMemo } from "react";
import { courseRenames, loadCourse } from "../lib/loadCourse";

const CourseContext = createContext(null);

// The course content: units → modules → lessons, read from src/content.
// It's the same for everyone, so it's loaded once and never changes.
export function CourseProvider({ children }) {
  const value = useMemo(() => {
    const units = loadCourse();
    const modules = units.flatMap((u) => u.modules);
    const lessons = modules.flatMap((m) => m.lessons);
    // Makes a lookup by id for a list (null if not found).
    const find = (list) => (id) => list.find((item) => item.id === id) ?? null;
    const renames = courseRenames(units);
    return {
      units,
      // The current id for a renamed unit, module or lesson, or null.
      movedTo: (oldId) => renames[oldId] ?? null,
      getUnit: find(units),
      getModule: find(modules),
      getLesson: find(lessons),
    };
  }, []);

  return <CourseContext.Provider value={value}>{children}</CourseContext.Provider>;
}

// The course content. Use inside <CourseProvider>.
export function useCourse() {
  const ctx = useContext(CourseContext);
  if (!ctx) throw new Error("useCourse must be used inside <CourseProvider>");
  return ctx;
}
