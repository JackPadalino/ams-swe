// Moves saved student work (and the teacher's comments on it) from old lesson
// ids to current ones after a unit or lesson is renamed.
//
//   node scripts/migrate-renamed-lessons.mjs [--emulator] [--project <id>] [--dry-run]
//
// Renames come from the course files: unit.json "previousIds" and lesson.json
// "previousSlugs". The app already shows old work under the new id, so this
// is the cleanup: after it runs, everything lives under the current id.
// If a student already has work under the new id, that work is kept and only
// the comments are carried over. Running it again is safe.

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const args = process.argv.slice(2);
// Whether a command-line flag (like --dry-run) was given.
const flag = (name) => args.includes(name);
// The value after a command-line option (like --project <id>).
const option = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const dryRun = flag("--dry-run");

// Same rules as courseRenames() in src/lib/loadCourse.js, read from disk.
function renamesFromContent() {
  const root = new URL("../src/content/units/", import.meta.url).pathname;
  // Reads a JSON file.
  const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
  // The folder names inside a folder.
  const dirs = (path) => readdirSync(path, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
  const renames = {};
  for (const unitId of dirs(root)) {
    if (!existsSync(join(root, unitId, "unit.json"))) continue;
    const unitIds = [unitId, ...(readJson(join(root, unitId, "unit.json")).previousIds ?? [])];
    for (const moduleSlug of dirs(join(root, unitId))) {
      if (!existsSync(join(root, unitId, moduleSlug, "module.json"))) continue;
      for (const lessonSlug of dirs(join(root, unitId, moduleSlug))) {
        const lessonFile = join(root, unitId, moduleSlug, lessonSlug, "lesson.json");
        if (!existsSync(lessonFile)) continue;
        const current = `${unitId}/${moduleSlug}/${lessonSlug}`;
        for (const u of unitIds) {
          for (const slug of [lessonSlug, ...(readJson(lessonFile).previousSlugs ?? [])]) {
            const old = `${u}/${moduleSlug}/${slug}`;
            if (old !== current) renames[old] = current;
          }
        }
      }
    }
  }
  return renames;
}

const renames = renamesFromContent();
console.log(`${Object.keys(renames).length} old lesson ids map to current ones.`);

if (flag("--emulator")) {
  process.env.FIRESTORE_EMULATOR_HOST ??= "127.0.0.1:8180";
  process.env.GOOGLE_CLOUD_PROJECT ??= "demo-ams-swe";
  initializeApp({ projectId: "demo-ams-swe" });
} else {
  initializeApp({ credential: applicationDefault(), projectId: option("--project") });
}
const db = getFirestore();
// A lesson id as a Firestore document id (slashes become "~").
const docIdFor = (lessonId) => lessonId.replaceAll("/", "~");

let moved = 0;
let merged = 0;
let comments = 0;
for (const student of (await db.collection("students").listDocuments())) {
  const lessons = await student.collection("lessons").get();
  for (const oldDoc of lessons.docs) {
    const newId = renames[oldDoc.data().lessonId];
    if (!newId) continue;
    const newRef = student.collection("lessons").doc(docIdFor(newId));
    const newExists = (await newRef.get()).exists;
    const oldComments = await oldDoc.ref.collection("comments").get();
    console.log(`  ${student.id}: ${oldDoc.data().lessonId} -> ${newId}${newExists ? " (keeping newer work)" : ""}, ${oldComments.size} comment(s)`);
    if (dryRun) continue;

    const batch = db.batch();
    if (!newExists) batch.set(newRef, { ...oldDoc.data(), lessonId: newId });
    for (const c of oldComments.docs) {
      batch.set(newRef.collection("comments").doc(c.id), c.data());
      batch.delete(c.ref);
    }
    batch.delete(oldDoc.ref);
    await batch.commit();
    newExists ? merged++ : moved++;
    comments += oldComments.size;
  }
}
console.log(dryRun ? "Dry run: nothing changed." : `Done: ${moved} moved, ${merged} merged into newer work, ${comments} comment(s) carried over.`);
