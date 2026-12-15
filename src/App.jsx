// App.jsx: the app shell and every route (URL -> page).
//
// Shows the loading screen, then the sign-in page, then the right page for
// the URL. Teacher pages are wrapped in <RequireRole role="teacher">.
//
// Exports:
//   App (default)  the routes
// Helpers in this file:
//   PageFooter         the Retro theme's footer, except on full-screen editors
//   ScrollToTop        new pages start at the top
//   OldStudyGuideLink  redirects old per-module study guide links

import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import { useProgress } from "./context/ProgressContext";
import LoadingScreen from "./components/LoadingScreen/LoadingScreen";
import RequireRole from "./components/RequireRole/RequireRole";
import { GeoFilters, GeoFooter } from "./components/NinetiesExtras/NinetiesExtras";
import LessonPage from "./pages/LessonPage/LessonPage";
import LoginPage from "./pages/LoginPage/LoginPage";
import ModulePage from "./pages/ModulePage/ModulePage";
import NotFoundPage from "./pages/NotFoundPage/NotFoundPage";
import ProjectViewPage from "./pages/ProjectViewPage/ProjectViewPage";
import QuizPage from "./pages/QuizPage/QuizPage";
import QuizEditorPage from "./pages/QuizEditorPage/QuizEditorPage";
import QuizResultsPage from "./pages/QuizResultsPage/QuizResultsPage";
import StudentHomePage from "./pages/StudentHomePage/StudentHomePage";
import StudentWorkPage from "./pages/StudentWorkPage/StudentWorkPage";
import SandboxPage from "./pages/SandboxPage/SandboxPage";
import StudyGuidePage from "./pages/StudyGuidePage/StudyGuidePage";
import TeacherDashboardPage from "./pages/TeacherDashboardPage/TeacherDashboardPage";
import UnitPage from "./pages/UnitPage/UnitPage";

// Waits for sign-in and progress to load, then shows the page for the URL.
export default function App() {
  const { user, profile, loading, isTeacher } = useAuth();
  const { loaded: progressLoaded } = useProgress();

  if (loading) return <LoadingScreen />;
  if (!user || !profile) return <LoginPage />;
  if (!progressLoaded) return <LoadingScreen message="Loading your work…" />;

  return (
    <>
      <ScrollToTop />
      <Routes>
        <Route path="/" element={<Navigate to={isTeacher ? "/teacher" : "/learn"} replace />} />
        {/* The teacher can open the course too, to try lessons as a student would. */}
        <Route path="/learn" element={<StudentHomePage />} />
        <Route path="/learn/:unitId" element={<UnitPage />} />
        <Route path="/learn/:unitId/sandbox" element={<SandboxPage />} />
        <Route path="/learn/:unitId/study-guide" element={<StudyGuidePage />} />
        <Route path="/learn/:unitId/quiz/:quizId" element={<QuizPage />} />
        <Route path="/learn/:unitId/:moduleSlug" element={<ModulePage />} />
        {/* Old links to one module's guide open its tab. */}
        <Route path="/learn/:unitId/:moduleSlug/study-guide" element={<OldStudyGuideLink />} />
        <Route path="/learn/:unitId/:moduleSlug/:lessonSlug" element={<LessonPage />} />
        <Route path="/view/:unitId/sandbox" element={<ProjectViewPage />} />
        <Route path="/view/:unitId/:moduleSlug/:lessonSlug" element={<ProjectViewPage />} />
        <Route path="/view/:unitId/:moduleSlug/practice/:practiceSlug" element={<ProjectViewPage />} />
        <Route path="/teacher" element={<RequireRole role="teacher"><TeacherDashboardPage /></RequireRole>} />
        <Route path="/teacher/students/:uid" element={<RequireRole role="teacher"><StudentWorkPage /></RequireRole>} />
        <Route path="/teacher/quizzes/:unitId/:quizId" element={<RequireRole role="teacher"><QuizResultsPage /></RequireRole>} />
        <Route path="/teacher/quizzes/:unitId/:quizId/edit" element={<RequireRole role="teacher"><QuizEditorPage /></RequireRole>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <PageFooter />
      <GeoFilters />
    </>
  );
}

// The 90s theme's footer, on every page except the full-screen editors
// (lessons, quizzes and the sandbox), where it would push the editor around.
function PageFooter() {
  const { pathname } = useLocation();
  const fullScreen = /^\/learn\/[^/]+\/(sandbox|quiz\/[^/]+|(?!study-guide)[^/]+\/(?!study-guide)[^/]+)$/.test(pathname);
  return fullScreen ? null : <GeoFooter />;
}

// A new page starts at the top, not wherever the last page was scrolled to.
// (Changing only the ?query, like a study guide tab, keeps the spot.)
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// Old per-module study guide links open that module's tab on the unit's study guide page.
function OldStudyGuideLink() {
  const { unitId, moduleSlug } = useParams();
  return <Navigate to={`/learn/${unitId}/study-guide?module=${moduleSlug}`} replace />;
}
