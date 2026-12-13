// Creates the teacher and student accounts from a roster file.
//
//   node scripts/create-accounts.mjs <roster.json> [--emulator] [--project <id>] [--dry-run] [--update-passwords]
//
// The roster uses ticketapp's format, so ticketapp's roster.config.json works as is:
//   { "lead": { "email": "...", "displayName": "...", "password": "..." },
//     "defaultStudentPassword": "...",
//     "students": [{ "email": "...", "displayName": "...", "password": "(optional)" }, ...] }
//
// Usernames and passwords match ticketapp: students sign in with the part of
// their email before the @, and passwords come from the roster the same way
// ticketapp's set-role-passwords.js does it (the teacher gets lead.password;
// each student gets their own password, or defaultStudentPassword).
// --password / --teacher-password override the roster for students / the teacher.
// Each account gets users/{uid} with { email, displayName, role: "teacher" | "student" }.
//
// --emulator  uses the local emulators (start them with `npm run emulators`).
// Otherwise it uses the real project; see README.md for the service-account setup.
// Running it again is safe: existing accounts are skipped (their name and role are updated).
// --update-passwords  also resets existing accounts' passwords (do this after
//   changing passwords in the roster, as you would for ticketapp).

import { readFileSync } from "node:fs";
import { applicationDefault, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { FieldValue, getFirestore } from "firebase-admin/firestore";

const args = process.argv.slice(2);
// Whether a command-line flag (like --dry-run) was given.
const flag = (name) => args.includes(name);
// The value after a command-line option (like --project <id>).
const option = (name) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};
const rosterPath = args.find((a, i) => !a.startsWith("--") && !args[i - 1]?.match(/^--(password|teacher-password|project)$/));
const studentPassword = option("--password");
const teacherPassword = option("--teacher-password");
const emulator = flag("--emulator");
const dryRun = flag("--dry-run");
const updatePasswords = flag("--update-passwords");

if (!rosterPath) {
  console.error("Usage: node scripts/create-accounts.mjs <roster.json> [--emulator] [--project <id>] [--dry-run] [--update-passwords] [--password <student password>] [--teacher-password <teacher password>]");
  process.exit(1);
}

const roster = JSON.parse(readFileSync(rosterPath, "utf8"));
const people = [
  ...(roster.lead ? [{ ...roster.lead, role: "teacher", password: teacherPassword ?? roster.lead.password }] : []),
  ...(roster.students ?? []).map((s) => ({ ...s, role: "student", password: studentPassword ?? (s.password || roster.defaultStudentPassword) })),
];
const problems = people.filter((p) => !/^[^@\s]+@[^@\s]+$/.test(p.email ?? "") || !p.displayName);
if (problems.length > 0) {
  console.error(`Every person needs an email and a displayName. Check: ${problems.map((p) => p.email || p.displayName || "(blank)").join(", ")}`);
  process.exit(1);
}
// Never print passwords: only say whose is missing or too short.
const badPasswords = people.filter((p) => !p.password || p.password.length < 6);
if (badPasswords.length > 0) {
  console.error(`These accounts have no password, or one shorter than 6 characters (a Firebase rule): ${badPasswords.map((p) => p.email).join(", ")}`);
  process.exit(1);
}
const emails = people.map((p) => p.email.toLowerCase());
const duplicates = emails.filter((e, i) => emails.indexOf(e) !== i);
if (duplicates.length > 0) {
  console.error(`These emails appear more than once: ${[...new Set(duplicates)].join(", ")}`);
  process.exit(1);
}

console.log(`${people.length} accounts: ${people.filter((p) => p.role === "teacher").length} teacher, ${people.filter((p) => p.role === "student").length} students`);
if (dryRun) {
  for (const p of people) console.log(`  ${p.role.padEnd(7)} ${p.email.split("@")[0].padEnd(20)} ${p.displayName}`);
  process.exit(0);
}

if (emulator) {
  process.env.FIREBASE_AUTH_EMULATOR_HOST ??= "127.0.0.1:9199";
  process.env.FIRESTORE_EMULATOR_HOST ??= "127.0.0.1:8180";
  process.env.GOOGLE_CLOUD_PROJECT ??= "demo-ams-swe"; // skips a cloud lookup the emulators don't need
  initializeApp({ projectId: "demo-ams-swe" });
} else {
  initializeApp({ credential: applicationDefault(), projectId: option("--project") });
}
const auth = getAuth();
const db = getFirestore();

let created = 0;
let existing = 0;
for (const person of people) {
  const email = person.email.toLowerCase();
  const { password } = person;
  let user;
  try {
    user = await auth.getUserByEmail(email);
    existing++;
    await auth.updateUser(user.uid, { displayName: person.displayName, ...(updatePasswords ? { password } : {}) });
  } catch (error) {
    if (error.code !== "auth/user-not-found") throw error;
    user = await auth.createUser({ email, password, displayName: person.displayName });
    created++;
  }
  await db.doc(`users/${user.uid}`).set(
    { email, displayName: person.displayName, role: person.role, updatedAt: FieldValue.serverTimestamp() },
    { merge: true },
  );
  console.log(`  ${person.role.padEnd(7)} ${email.split("@")[0]}`);
}
console.log(`Done: ${created} created, ${existing} already existed${updatePasswords ? " (passwords updated)" : ""}.`);
