// downloads.js: .zip downloads for working in VS Code.
//
// Exports:
//   downloadStarter(unit)              the unit's starter templates and avatars
//   downloadUpload(name, files)        (teacher) exactly what a student uploaded
//   downloadMyWork(unit, lesson, files)  a student's files for a lesson, with the README and avatars
// Variables:
//   avatars   { "avatars/cat.svg": svg text } for every avatar in public/avatars

import { strToU8, zipSync } from "fflate";

// Every avatar in public/avatars, so downloaded projects work offline.
const avatarFiles = import.meta.glob("../../public/avatars/*.svg", { eager: true, query: "?raw", import: "default" });
const avatars = Object.fromEntries(Object.entries(avatarFiles).map(([path, text]) => [`avatars/${path.split("/").pop()}`, text]));

// Makes the browser download a blob as a file.
function saveFile(fileName, blob) {
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), { href: url, download: fileName });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

// "data:image/png;base64,…" -> the picture's bytes; anything else -> the text's bytes.
function bytesOf(value) {
  const match = /^data:[^;,]*;base64,(.*)$/s.exec(value);
  if (!match) return strToU8(value);
  const binary = atob(match[1]);
  return Uint8Array.from(binary, (ch) => ch.charCodeAt(0));
}

// files: { "path/in/zip": text or data URL }. Everything goes inside one folder named `folder`.
function downloadZip(folder, files) {
  const entries = Object.fromEntries(Object.entries(files).map(([path, value]) => [`${folder}/${path}`, bytesOf(value)]));
  saveFile(`${folder}.zip`, new Blob([zipSync(entries)], { type: "application/zip" }));
}

// The folder (and zip) name for a unit's downloads.
const folderName = (unit) => unit.id;

// The unit's starter templates (src/content/units/<unit>/downloads) plus the avatars.
export function downloadStarter(unit) {
  downloadZip(`${folderName(unit)}-starter`, { ...unit.downloads, ...avatars });
}

// For the teacher: exactly what a student uploaded (their index.html and
// pictures), to unzip and open.
export function downloadUpload(name, files) {
  downloadZip(name, files);
}

// The student's own files for a lesson or the capstone, with the README
// and avatars.
export function downloadMyWork(unit, lesson, files) {
  const name = lesson.type === "project" ? "my-project" : lesson.slug;
  downloadZip(`${folderName(unit)}-${name}`, { ...unit.downloads, ...avatars, ...lesson.downloadExtras, ...files });
}
