// Adds a test teacher and a test student to the local Firebase emulators
// (never the real project). Start the emulators first with `npm run emulators`.
//
//   node scripts/seed-emulators.mjs
//
// Sign in as "teacher" or "asmith2029" with password test123.

// The emulators' fake project, their addresses, and the test password.
const PROJECT = "demo-ams-swe";
const AUTH = "http://127.0.0.1:9199/identitytoolkit.googleapis.com/v1";
const FIRESTORE = `http://127.0.0.1:8180/v1/projects/${PROJECT}/databases/(default)/documents`;
const PASSWORD = "test123";

const accounts = [
  { username: "teacher", displayName: "Test Teacher", role: "teacher" },
  { username: "asmith2029", displayName: "Ava Smith", role: "student" },
];

// POSTs JSON to an emulator and returns the reply.
async function post(url, body) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return { ok: res.ok, data: await res.json() };
}

// Creates the account, or signs in if it already exists, and returns its uid.
async function ensureUser(email) {
  const signUp = await post(`${AUTH}/accounts:signUp?key=demo-key`, { email, password: PASSWORD, returnSecureToken: true });
  if (signUp.ok) return signUp.data.localId;
  const signIn = await post(`${AUTH}/accounts:signInWithPassword?key=demo-key`, { email, password: PASSWORD, returnSecureToken: true });
  if (!signIn.ok) throw new Error(`Couldn't create or sign in ${email}: ${JSON.stringify(signIn.data.error)}`);
  return signIn.data.localId;
}

for (const { username, displayName, role } of accounts) {
  const email = `${username}@amsbronx.org`;
  const uid = await ensureUser(email);
  // "Bearer owner" lets the emulator skip security rules.
  const res = await fetch(`${FIRESTORE}/users/${uid}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", Authorization: "Bearer owner" },
    body: JSON.stringify({
      fields: { email: { stringValue: email }, displayName: { stringValue: displayName }, role: { stringValue: role } },
    }),
  });
  if (!res.ok) throw new Error(`Couldn't write users/${uid}: ${await res.text()}`);
  console.log(`${role.padEnd(7)} ${username} / ${PASSWORD}`);
}
