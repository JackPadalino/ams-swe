// ProjectViewPage.jsx: a student's page full-size in its own tab ("Open in new tab").
//
// Exports:
//   ProjectViewPage (default)  /view/:unit/:module/:lesson, /view/:unit/:module/practice/:challenge,
//                              or /view/:unit/sandbox?file=…

import { useEffect } from "react";
import { Navigate, useParams, useSearchParams } from "react-router-dom";
import { useCourse } from "../../context/CourseContext";
import { useProgress } from "../../context/ProgressContext";
import { buildPage } from "../../lib/buildPage";
import LoadingScreen from "../../components/LoadingScreen/LoadingScreen";
import NotFoundPage from "../NotFoundPage/NotFoundPage";

// /view/<lesson id> shows the student's page for that lesson, full-size, as
// the whole tab: their <title> is on the tab and DevTools/Console talk to
// their page. Includes the lesson's previewExtra (e.g. the hidden message).
// It shows the latest saved files, so refreshing picks up new changes.
// A unit's sandbox works too: /view/<unit id>/sandbox?file=about.html, and
// so do study guide practice challenges: /view/<module id>/practice/<slug>.
export default function ProjectViewPage() {
  const { unitId, moduleSlug, lessonSlug, practiceSlug } = useParams();
  const [params] = useSearchParams();
  const { getUnit, getModule, getLesson, movedTo } = useCourse();
  const isSandbox = !moduleSlug;
  const lesson = isSandbox
    ? getUnit(unitId)?.sandbox
    : practiceSlug
      ? getModule(`${unitId}/${moduleSlug}`)?.practice.find((c) => c.slug === practiceSlug)
      : getLesson(`${unitId}/${moduleSlug}/${lessonSlug}`);
  const { lessonProgress } = useProgress();

  useEffect(() => {
    if (!lesson) return;
    const files = lessonProgress(lesson.id).files ?? lesson.starterFiles;
    // Replace this whole tab with the student's page.
    document.open();
    document.write(buildPage(files, lesson.previewExtra, params.get("file") ?? "index.html", lesson.assets));
    document.close();
    // Runs once: after this the app is no longer on the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const moved = movedTo(`${unitId}/${moduleSlug}/${lessonSlug}`);
  if (!lesson && moved) return <Navigate to={`/view/${moved}`} replace />;
  if (!lesson) return <NotFoundPage />;
  return <LoadingScreen message="Opening your page…" />;
}
