import { strToU8, zipSync } from "fflate";

// Every avatar in public/avatars, so downloaded projects work offline.
const avatarFiles = import.meta.glob("../../public/avatars/*.svg", { eager: true, query: "?raw", import: "default" });
const avatars = Object.fromEntries(Object.entries(avatarFiles).map(([path, text]) => [`avatars/${path.split("/").pop()}`, text]));

function saveFile(fileName, blob) {
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), { href: url, download: fileName });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

// files: { "path/in/zip": text }. Everything goes inside one folder named `folder`.
function downloadZip(folder, files) {
  const entries = Object.fromEntries(Object.entries(files).map(([path, text]) => [`${folder}/${path}`, strToU8(text)]));
  saveFile(`${folder}.zip`, new Blob([zipSync(entries)], { type: "application/zip" }));
}

const folderName = (unit) => unit.id;

// The unit's starter templates (src/content/units/<unit>/downloads) plus the avatars.
export function downloadStarter(unit) {
  downloadZip(`${folderName(unit)}-starter`, { ...unit.downloads, ...avatars });
}

// The student's own files for a lesson or the capstone, with the README,
// cheat sheet and avatars.
export function downloadMyWork(unit, lesson, files) {
  const name = lesson.type === "project" ? "my-project" : lesson.slug;
  downloadZip(`${folderName(unit)}-${name}`, { ...unit.downloads, ...avatars, ...files });
}
