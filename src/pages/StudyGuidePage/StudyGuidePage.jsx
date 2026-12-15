// StudyGuidePage.jsx: a unit's study guides (/learn/:unit/study-guide), one tab per module,
// each ending with that module's practice challenges (PracticeChallenges).
//
// Exports:
//   StudyGuidePage (default)
// Helpers in this file:
//   usePrintWithAnswers  opens every answer while printing

import { useEffect, useRef } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useCourse } from "../../context/CourseContext";
import { pathTo } from "../../lib/lessonStatus";
import Button from "../../components/Button/Button";
import Card from "../../components/Card/Card";
import LessonContent from "../../components/LessonContent/LessonContent";
import TopBar from "../../components/TopBar/TopBar";
import NotFoundPage from "../NotFoundPage/NotFoundPage";
import PracticeChallenges from "./PracticeChallenges";
import "./StudyGuidePage.css";

// A unit's study guides, one tab per module (each module's study-guide.md),
// for reviewing before quizzes, with the module's practice challenges and
// their code editor at the bottom. Always open. ?module=<slug> picks the tab, so
// links can open a module's guide and the browser's Back button works.
export default function StudyGuidePage() {
  const { unitId } = useParams();
  const [params, setParams] = useSearchParams();
  const { getUnit } = useCourse();
  const tabRefs = useRef({});
  usePrintWithAnswers();
  const unit = getUnit(unitId);
  const modules = unit?.modules.filter((m) => m.studyGuide) ?? [];
  if (!unit || modules.length === 0) return <NotFoundPage />;

  const module = modules.find((m) => m.slug === params.get("module")) ?? modules[0];
  // A module's number in the unit (1, 2, …).
  const number = (m) => unit.modules.indexOf(m) + 1;
  // Opens a module's tab (kept in the URL).
  const choose = (m) => setParams({ module: m.slug }, { replace: true });

  // Left and right arrow keys move between tabs, like most tab bars.
  function onKeyDown(e) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = modules[(modules.indexOf(module) + step + modules.length) % modules.length];
    choose(next);
    tabRefs.current[next.id]?.focus();
  }

  return (
    <div className={`study-guide-page c-${module.color}`}>
      <TopBar crumbs={[{ label: unit.title, to: pathTo(unit) }, { label: "Study guides" }]} />
      <main className="page study-guide">
        <header className="study-guide-head">
          <div className="study-guide-icon">📝</div>
          <div>
            <div className="eyebrow">Study guides · {unit.title}</div>
            <h1>{unit.title} study guide</h1>
          </div>
          <div className="study-guide-actions">
            <Button onClick={() => window.print()} title="Print this module's guide">🖨 Print</Button>
            <Button to={pathTo(unit)}>Back to the unit</Button>
          </div>
        </header>

        <div className="study-guide-tabs" role="tablist" aria-label="Modules" onKeyDown={onKeyDown}>
          {modules.map((m) => (
            <button
              key={m.id}
              ref={(el) => (tabRefs.current[m.id] = el)}
              type="button"
              role="tab"
              id={`tab-${m.slug}`}
              aria-selected={m === module}
              aria-controls="study-guide-panel"
              tabIndex={m === module ? 0 : -1}
              className={`study-guide-tab c-${m.color} ${m === module ? "active" : ""}`}
              onClick={() => choose(m)}
            >
              <span className="study-guide-tab-num">{number(m)}</span>
              {m.title}
            </button>
          ))}
        </div>

        <Card className="study-guide-body" id="study-guide-panel" role="tabpanel" aria-labelledby={`tab-${module.slug}`}>
          <div className="eyebrow study-guide-module">Module {number(module)}</div>
          <h2 className="study-guide-module-title">{module.title}</h2>
          {/* key: a fresh page per tab, so answers opened on one tab don't stay open on the next */}
          <LessonContent key={module.id} markdown={module.studyGuide} />
          {/* key: switching modules starts on that module's first challenge */}
          <PracticeChallenges key={`practice-${module.id}`} unit={unit} module={module} />
        </Card>
      </main>
    </div>
  );
}

// Browsers print closed <details> closed, so open every answer while printing
// (from the Print button or the browser's own Print), then close them again.
function usePrintWithAnswers() {
  useEffect(() => {
    let opened = [];
    // Before printing: open every closed answer, remembering which.
    const before = () => {
      opened = [...document.querySelectorAll(".study-guide-body details:not([open])")];
      opened.forEach((d) => (d.open = true));
    };
    // After printing: close them again.
    const after = () => opened.forEach((d) => (d.open = false));
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
}
