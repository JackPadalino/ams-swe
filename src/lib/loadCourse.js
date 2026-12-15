// loadCourse.js: builds the course tree from the files in src/content/units.
//
// Vite reads every content file at build time (import.meta.glob), so adding a
// lesson is just adding a folder (see src/content/README.md).
//
// Exports:
//   loadCourse()          [units], each with its modules (with their lessons and
//                         practice challenges), capstone,
//                         downloads, sandbox and quiz templates
//   courseRenames(units)  { oldId: currentId } for renamed units and lessons
// Variables:
//   unitFiles, moduleFiles, lessonFiles, …  every content file, keyed by path
//                         (each practice/<slug>/solution.html is left out on
//                         purpose: it's only for drawing goal.png, see
//                         scripts/render-practice-goals.mjs)

const unitFiles = import.meta.glob("../content/units/*/unit.json", { eager: true, import: "default" });
const downloadFiles = import.meta.glob("../content/units/*/downloads/*", { eager: true, query: "?raw", import: "default" });
const moduleFiles = import.meta.glob("../content/units/*/*/module.json", { eager: true, import: "default" });
const studyGuides = import.meta.glob("../content/units/*/*/study-guide.md", { eager: true, query: "?raw", import: "default" });
const sandboxFiles = import.meta.glob("../content/units/*/sandbox/sandbox.json", { eager: true, import: "default" });
const sandboxStarters = import.meta.glob("../content/units/*/sandbox/starter/*", { eager: true, query: "?raw", import: "default" });
const sandboxImageUrls = import.meta.glob("../content/units/*/sandbox/images/*.{svg,png,jpg,jpeg,gif,webp}", { eager: true, query: "?url", import: "default" });
const sandboxImageText = import.meta.glob("../content/units/*/sandbox/images/*.svg", { eager: true, query: "?raw", import: "default" });
const quizTemplateFiles = import.meta.glob("../content/units/*/quiz-templates/*/quiz.json", { eager: true, import: "default" });
const quizTemplateStarters = import.meta.glob("../content/units/*/quiz-templates/*/starter/*", { eager: true, query: "?raw", import: "default" });
const lessonFiles = import.meta.glob("../content/units/*/*/*/lesson.json", { eager: true, import: "default" });
const lessonBodies = import.meta.glob("../content/units/*/*/*/lesson.md", { eager: true, query: "?raw", import: "default" });
const lessonImages = import.meta.glob("../content/units/*/*/*/*.{svg,png,jpg,jpeg,gif,webp}", { eager: true, query: "?url", import: "default" });
const lessonSvgText = import.meta.glob("../content/units/*/*/*/*.svg", { eager: true, query: "?raw", import: "default" });
const lessonStarters = import.meta.glob("../content/units/*/*/*/starter/*", { eager: true, query: "?raw", import: "default" });
const lessonChecks = import.meta.glob("../content/units/*/*/*/checks.js", { eager: true, import: "default" });
const practiceFiles = import.meta.glob("../content/units/*/*/practice/*/practice.json", { eager: true, import: "default" });
const practiceBodies = import.meta.glob("../content/units/*/*/practice/*/practice.md", { eager: true, query: "?raw", import: "default" });
const practiceImages = import.meta.glob("../content/units/*/*/practice/*/*.{svg,png,jpg,jpeg,gif,webp}", { eager: true, query: "?url", import: "default" });
const practiceStarters = import.meta.glob("../content/units/*/*/practice/*/starter/*", { eager: true, query: "?raw", import: "default" });
const practiceChecks = import.meta.glob("../content/units/*/*/practice/*/checks.js", { eager: true, import: "default" });

// "../content/units/unit-1/structure/module.json" -> ["unit-1", "structure", "module.json"]
function partsOf(path) {
  return path.replace("../content/units/", "").split("/");
}

// Files in one folder, by file name: { "index.html": "…" }.
function filesIn(globbed, folder) {
  return Object.fromEntries(
    Object.entries(globbed)
      .filter(([path]) => path.startsWith(folder))
      .map(([path, text]) => [path.slice(folder.length), text]),
  );
}

// A unit's sandbox (its sandbox/ folder): a place to try code any time,
// starting from the files in sandbox/starter. It reuses the lesson editor and
// saves the same way, under the id "<unit id>/sandbox". Nothing is checked.
// Pictures in sandbox/images can be used as src="images/tree.svg"; they
// aren't the student's files, so they can't be changed or deleted.
function sandboxFor(unitId) {
  const folder = `../content/units/${unitId}/sandbox/`;
  const info = sandboxFiles[`${folder}sandbox.json`];
  if (!info) return null;
  return {
    ...info,
    id: `${unitId}/sandbox`,
    slug: "sandbox",
    unitId,
    type: "sandbox",
    questions: [],
    checks: [],
    starterFiles: filesIn(sandboxStarters, `${folder}starter/`),
    // { "images/tree.svg": url } for the preview.
    assets: Object.fromEntries(Object.entries(filesIn(sandboxImageUrls, `${folder}images/`)).map(([name, url]) => [`images/${name}`, url])),
    // { "images/tree.svg": svg text } so downloads include the pictures.
    downloadExtras: Object.fromEntries(Object.entries(filesIn(sandboxImageText, `${folder}images/`)).map(([name, text]) => [`images/${name}`, text])),
  };
}

// A module's practice challenges (practice/<slug>/ folders), shown at the
// bottom of its study guide with their own code editor. They work like
// lessons (starter files, checks.js, hints) but never count toward progress,
// and show a picture of the finished page (goal.png) instead of example code.
// Each saves under the id "<module id>/practice/<slug>".
function practiceFor(unitId, moduleSlug) {
  const folder = `../content/units/${unitId}/${moduleSlug}/practice/`;
  return Object.entries(practiceFiles)
    .filter(([path]) => path.startsWith(folder))
    .map(([path, data]) => {
      const slug = path.slice(folder.length).split("/")[0];
      const own = `${folder}${slug}/`;
      return {
        questions: [],
        ...data,
        id: `${unitId}/${moduleSlug}/practice/${slug}`,
        slug,
        unitId,
        type: "practice",
        body: practiceBodies[`${own}practice.md`] ?? "",
        images: filesIn(practiceImages, own),
        starterFiles: filesIn(practiceStarters, `${own}starter/`),
        checks: practiceChecks[`${own}checks.js`] ?? [],
      };
    })
    .sort(byOrder);
}

// Ready-made quizzes the teacher can start a new quiz from
// (quiz-templates/<slug>/quiz.json, with starter/ files for the building and
// debugging challenges). Quizzes themselves live in Firestore, so the teacher
// can make and edit them in the app (see src/lib/quizStore.js).
function quizTemplatesFor(unitId) {
  const folder = `../content/units/${unitId}/quiz-templates/`;
  return Object.entries(quizTemplateFiles)
    .filter(([path]) => path.startsWith(folder))
    .map(([path, data]) => {
      const slug = path.slice(folder.length).split("/")[0];
      const starters = filesIn(quizTemplateStarters, `${folder}${slug}/starter/`);
      return {
        slug,
        title: data.title,
        description: data.description ?? "",
        covers: data.covers ?? [],
        order: data.order ?? 0,
        // Each challenge carries its own starter code.
        questions: data.questions.map((q) => (q.file ? { ...q, starter: starters[q.file] ?? "" } : q)),
      };
    })
    .sort((a, b) => a.order - b.order);
}

// Sorts by each item's "order", then by id.
const byOrder = (a, b) => (a.order ?? 0) - (b.order ?? 0) || a.id.localeCompare(b.id);

// Units and lessons can be renamed: unit.json lists "previousIds" and
// lesson.json lists "previousSlugs". Returns { oldId: currentId } for every
// old unit, module and lesson id, so old links and saved work still find them.
export function courseRenames(units) {
  const renames = {};
  for (const unit of units) {
    const unitIds = [unit.id, ...(unit.previousIds ?? [])];
    for (const oldUnit of unit.previousIds ?? []) renames[oldUnit] = unit.id;
    for (const module of unit.modules) {
      for (const u of unitIds) if (u !== unit.id) renames[`${u}/${module.slug}`] = module.id;
      for (const lesson of module.lessons) {
        for (const u of unitIds) {
          for (const slug of [lesson.slug, ...(lesson.previousSlugs ?? [])]) {
            const oldId = `${u}/${module.slug}/${slug}`;
            if (oldId !== lesson.id) renames[oldId] = lesson.id;
          }
        }
      }
    }
  }
  return renames;
}

// Reads every content file into [units], each with its modules, lessons,
// capstone, downloads, sandbox and quiz templates, sorted by "order".
export function loadCourse() {
  const units = Object.entries(unitFiles).map(([path, data]) => {
    const [unitId] = partsOf(path);
    return { ...data, id: unitId, downloads: {}, modules: [], lessons: [], capstone: null, sandbox: sandboxFor(unitId) };
  });
  const unitsById = Object.fromEntries(units.map((u) => [u.id, u]));

  for (const [path, text] of Object.entries(downloadFiles)) {
    const [unitId, , fileName] = partsOf(path);
    if (unitsById[unitId]) unitsById[unitId].downloads[fileName] = text;
  }

  const modulesById = {};
  for (const [path, data] of Object.entries(moduleFiles)) {
    const [unitId, moduleSlug] = partsOf(path);
    const unit = unitsById[unitId];
    if (!unit) continue;
    // study-guide.md: the module's study guide, which opens once its lessons are done.
    const studyGuide = studyGuides[path.replace("module.json", "study-guide.md")] ?? null;
    const module = { ...data, id: `${unitId}/${moduleSlug}`, slug: moduleSlug, unitId, lessons: [], studyGuide, practice: practiceFor(unitId, moduleSlug) };
    unit.modules.push(module);
    modulesById[module.id] = module;
  }

  for (const [path, data] of Object.entries(lessonFiles)) {
    const [unitId, moduleSlug, lessonSlug] = partsOf(path);
    const module = modulesById[`${unitId}/${moduleSlug}`];
    if (!module) continue;
    const folder = path.replace("lesson.json", "");
    // Images in the lesson's folder, so lesson.md can show ![alt](diagram.svg).
    const images = Object.fromEntries(
      Object.entries(lessonImages)
        .filter(([imagePath]) => imagePath.startsWith(folder))
        .map(([imagePath, url]) => [imagePath.slice(folder.length), url]),
    );
    // The lesson's own practice files: everything in its starter/ folder.
    const starterFiles = Object.fromEntries(
      Object.entries(lessonStarters)
        .filter(([filePath]) => filePath.startsWith(`${folder}starter/`))
        .map(([filePath, text]) => [filePath.slice(`${folder}starter/`.length), text]),
    );
    module.lessons.push({
      questions: [],
      ...data,
      id: `${unitId}/${moduleSlug}/${lessonSlug}`,
      slug: lessonSlug,
      unitId,
      moduleId: module.id,
      body: lessonBodies[`${folder}lesson.md`] ?? "",
      images,
      // The SVG pictures' code, so the 90s theme can show square-cornered copies.
      imageText: filesIn(lessonSvgText, folder),
      starterFiles,
      checks: lessonChecks[`${folder}checks.js`] ?? [],
    });
  }

  units.sort(byOrder);
  for (const unit of units) {
    unit.modules.sort(byOrder);
    for (const module of unit.modules) module.lessons.sort(byOrder);
    // Every lesson in the unit, in the order students take them.
    unit.lessons = unit.modules.flatMap((m) => m.lessons);
    // The capstone project (type "project") opens once every other lesson is passed.
    unit.capstone = unit.lessons.find((l) => l.type === "project") ?? null;
    unit.quizTemplates = quizTemplatesFor(unit.id);
  }
  return units;
}
