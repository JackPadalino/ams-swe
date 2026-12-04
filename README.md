# AMS SWE

A Codecademy-style course for the AMS software engineering class. The course
is split into **units → modules → lessons**. Each lesson is split screen: the
lesson text on one side, the student's files and a live preview on the other,
and a **Check my work** button that grades the challenge.

Built with React + Vite, React Router, and Context for state. It has its own
Firebase project, **`ams-swe`** (owned by pada0867@gmail.com), separate from
ticketapp and from the database tool. Students sign in with the part of their
school email before the @ (the same usernames as ticketapp) and a password set
by `scripts/create-accounts.mjs`.

The Databases module sends students to the database tool at
https://ams-swe-db.web.app. It's a separate app with its own Firebase project.

Design mockups are in `mockups/` (open `mockups/index.html`).

**Unit 1: HTML Basics** teaches HTML basics, inline styles and
browser DevTools. Each lesson has its own practice file. After the last lesson,
students build a MySpace-style personal page as their capstone project.

A few rules students will notice:

- **No pasting from outside.** Students can copy and paste text from inside
  the app (lessons, hints, their own code), but not from other sites. The
  teacher account can paste anything.
- **No autocomplete or auto-closing tags.** Students type every tag.
- **Help comes after real effort.** Check my work stops at the first wrong
  item. Its hint only shows from the 2nd wrong try, and "ask a classmate or
  your teacher" from the 3rd (`HINT_AFTER_ATTEMPTS`, `HELP_PROMPT_AFTER_ATTEMPTS`).
- **Modules open in order.** Each module unlocks when every lesson in the one
  before it is passed (the teacher can open anything).
- **The capstone has no hints.** It's the last module, so it opens after every
  lesson. It checks all its requirements at once and links unmet ones back to
  their lesson.
- **Work in VS Code.** The unit page and lesson editor can download a .zip of
  the student's project (or the starter template) with a README on opening it
  in VS Code.

## Running it locally

```bash
npm install
```

**Against fake local data (recommended while building).** You need Java 21+
for the Firebase emulators. In one terminal:

```bash
npm run emulators
```

In another, add the test accounts and start the app:

```bash
npm run seed:emulators
```

```bash
npm run dev:emulators
```

Sign in as `teacher` or `asmith2029` with password `test123`. Emulator data
is wiped when the emulators stop. AMS SWE's emulators use ports 9199 (auth),
8180 (Firestore) and 4100 (emulator UI), so they can run alongside AMS
Python's.

**Against the real project.** `.env` holds the `ams-swe` web config (copy
`.env.example` if it's missing; the values are in Firebase Console > Project
settings > Your apps). Then run `npm run dev`.

## Accounts

Accounts come from ticketapp's roster, so students use the **same username and
password** as in ticketapp: the part of their email before the @, and the
password from the roster (the teacher gets `lead.password`; each student gets
their own `password` or `defaultStudentPassword`, as in ticketapp's
`set-role-passwords.js`). Check the roster first:

```bash
npm run accounts -- ../../ticketapp/scripts/roster.config.json --dry-run
```

To create them for real you need a service-account key: Firebase Console >
Project settings > Service accounts > Generate new private key, saved as
`service-account.json` here (it's ignored by git, never share it). Then:

```bash
GOOGLE_APPLICATION_CREDENTIALS=service-account.json npm run accounts -- ../../ticketapp/scripts/roster.config.json --project ams-swe
```

Running it again skips existing accounts. If you change passwords in the
roster, run it with `--update-passwords` (and ticketapp's
`npm run reset:role-passwords`) so both apps stay the same. `--emulator` tries
it on the local emulators.

## Project layout

| Path | What it does |
| --- | --- |
| `src/main.jsx` | Wraps the app in the router and the context providers |
| `src/App.jsx` | Routes: login, `/learn/...` (the course), `/teacher` (teacher) |
| `src/pages/` | One folder per page, with its own `.jsx` and `.css` |
| `src/components/` | Reusable pieces (Button, Card, Pill, ProgressBar, TopBar…), one folder each |
| `src/context/AuthContext.jsx` | Who's signed in and whether they're the teacher |
| `src/context/CourseContext.jsx` | Units, modules and lessons read from `src/content` |
| `src/context/ProgressContext.jsx` | Check attempts and answers per lesson, and when to suggest asking for help |
| `src/context/WorkspaceContext.jsx` | The student's files for one lesson (each lesson has its own) |
| `src/lib/progressStore.js` | Reading and saving student work and comments in Firestore |
| `src/hooks/` | `useClassProgress` (every student's work, for the teacher) and `useComments` |
| `src/lib/classStats.js` | Turns student work into the dashboard's grid, stuck list and hardest checks |
| `src/content/` | The course itself, as files. See `src/content/README.md` |
| `src/lib/checkHelpers.js` | Helpers for writing lesson checks, with the check format explained |
| `src/lib/appClipboard.js` | Tracks text copied inside the app, so only that can be pasted |
| `src/lib/downloads.js` | Builds the VS Code .zip downloads |
| `public/avatars/` | Profile pictures students can use (`src="avatars/cat.svg"`) |
| `src/lib/firebase.js` | Firebase setup, including the switch to the emulators |
| `src/styles/theme.css` | Colors, fonts and module colors |
| `scripts/seed-emulators.mjs` | Adds test accounts to the local emulators |

## Where student work is saved

Everything a student does is saved in Firestore, so it follows them to any
computer: `students/{uid}/lessons/{lessonId}` holds each lesson's checks
(wrong tries, first-try result), answers and files. Answers and code save a
moment after the student stops typing. The teacher's comments live under each
lesson in `comments`.

The teacher dashboard (`/teacher`) reads every student's work live: a
students × lessons grid per module, who's stuck (3+ wrong tries on an item),
and the checks most students miss on their first try. Clicking a student
opens their code, preview, checks and answers, with comments below and a
Reset lesson button. For the VS Code lesson, where students upload their
project folder instead of using the editor, it has a **Download their folder**
button: a zip of exactly what they uploaded, to open and check yourself.

## Renaming a unit or lesson

Rename the folder and add its old name to `unit.json` (`"previousIds"`) or
`lesson.json` (`"previousSlugs"`). Old links redirect and saved work still
shows. Then move the saved work (and comments) to the new name for good:

```bash
GOOGLE_APPLICATION_CREDENTIALS=service-account.json npm run migrate:renames -- --project ams-swe --dry-run
```

Drop `--dry-run` to do it. Running it again is safe.

## Firestore rules

`firestore.rules` decides who can read and write what: students read and write
only their own lesson work, accounts can't be changed from the app, and the
teacher can read everyone's work, comment on it, and reset a lesson. The
emulators use the same file.

## Deploying

The live site is https://ams-swe.web.app, and it always comes from `main`.

```bash
npm run deploy
```

That builds the app and publishes it. It stops first if you're not on `main`
or have uncommitted changes. To publish work from the `test` branch, merge it
into `main` first:

```bash
git switch main && git merge test && git push && npm run deploy
```

If you changed `firestore.rules`, publish those too (they don't go up with the
site):

```bash
npm run deploy:rules
```

Both scripts name the project and the Firebase account (pada0867@gmail.com)
on purpose: the Firebase CLI on this Mac is also signed in to the school
account, which owns AMS Python and ticketapp. On a new computer, run
`npm install` and `npx firebase login` (as pada0867@gmail.com) once.
