# Course content

Lessons are plain files. The app reads everything in `units/` when it builds,
so adding a lesson means adding a folder. There's nothing here yet.

```
units/
  unit-2-web-apps/            ← a unit (folder name is its id)
    unit.json                 { "title": "Building Web Apps", "order": 2, "description": "…" }
    downloads/                files for the "Work in VS Code" download (templates, README.md)
    quiz-templates/quiz-1/    a ready-made quiz the teacher can start a new quiz from (see "Quizzes" below)
      quiz.json               { "title", "order", "covers": [module slugs], "description", "questions": […] }
      starter/build.html      starting code for the building and debugging challenges
    sandbox/                  the unit's code sandbox (always open, never graded)
      sandbox.json            {} for now (its being there turns the sandbox on)
      starter/                what a student's sandbox starts with (HTML Basics: a bare index.html and an empty style.css)
      images/                 pictures students can use as src="images/tree.svg" (read-only, shown in the Explorer)
    url-params/               ← a module
      module.json             { "title": "URL Parameters", "order": 3, "color": "violet", "description": "…" }
      study-guide.md          the module's study guide / cheat sheet (always open; a tab on the unit's study guide page)
      practice/trading-card/  a practice challenge, at the bottom of the study guide (see "Practice challenges" below)
      greeting-card/          ← a lesson
        lesson.json           { "title": "Greeting card: two parameters", "order": 3, "minutes": 20 }
        lesson.md             the lesson text students read on the left side
        checks.js             the checks behind Check my work (see src/lib/checkHelpers.js)
        starter/index.html    this lesson's practice file (each lesson has its own)
        diagram.svg           images the lesson text shows with ![alt](diagram.svg "caption")
```

`lesson.json` can also have:

- `"type"`: `"reading"`, `"challenge"` or `"project"`. A unit's `"project"` is
  its capstone: put it in the last module so it opens after every lesson. It checks
  every requirement at once, and shows no hints. Instead, each requirement in
  its checks.js can have `review: "module/lesson"`, which links students back
  to the lesson that teaches it.
- `"type": "upload"`: students build in VS Code and upload their project
  folder (pictures included). Uploading is the hand-in: there's no checks.js,
  the lesson counts as done once they upload, and the teacher downloads the
  folder from the student's work page to check it by hand.
- `"afterPrevious": true`: stays locked until the lesson before it in the
  module is passed.
- `"devSkills": true`: a Dev Skills lesson (real developer habits like
  researching, debugging, VS Code). It gets a 🛠️ Dev Skills badge; start its
  title with "Dev Skills: ". Each module ends with one.
- `"skipSyntaxCheck": true`: Check my work skips the up-front "Fix your HTML
  first" check (for debugging lessons, where finding broken HTML is the point).
- `"questions"`: short-answer boxes, e.g. `[{ "id": "secret", "label": "What's the secret word?" }]`.
  Checks read them from `answers`.
- `"previewExtra"`: HTML added to the bottom of the student's page in the
  preview, for this lesson only (e.g. a hidden message to find with DevTools).

In lessons, Check my work checks items in order and stops at the first wrong
one, so students fix one thing at a time. Each item's hint shows from its
second wrong try.

A check can also have `tip({ answers })`, which returns advice (or null).
It shows on the first wrong try instead of "not quite": Dev Skills search
questions use `searchQuestionTip()` from checkHelpers for this. A quote that
starts with 🔎 in lesson.md becomes a highlighted "look it up" box.

Each lesson saves its own files, starting from its `starter/` folder. Images
any page can use go in `public/avatars/` and are written as
`src="avatars/cat.svg"`.

To rename a unit or lesson folder, list its old name so links and saved work
keep working: `"previousIds": ["old-unit"]` in unit.json, or
`"previousSlugs": ["old-lesson"]` in lesson.json. Old links redirect, saved
work shows under the new name, and `npm run migrate:renames` moves it for good
(see the main README).

`order` sets the sort order. Modules open in that order: each one unlocks when
every lesson in the modules before it has passed. `color` picks a module color: `orange`, `blue`,
`violet`, `teal`, `pink` or `yellow`.

## Study guides

A module's `study-guide.md` becomes its study guide, for reviewing before
quizzes. Each unit has one study guide page, `/learn/unit/study-guide`, with a
tab for every module that has a guide (`?module=slug` opens one). It's
always open, and linked from the unit page and each module page. Study
materials (cheat sheets, review questions) live only in study guides, and the
capstone module doesn't have one. Write a guide like a lesson (Markdown,
tables, code), and put practice questions in `<details>` so students try
before they peek:

```html
<details>
<summary>1. What does HTML stand for?</summary>

HyperText Markup Language.
</details>
```

Leave a blank line after `</summary>` so the answer is read as Markdown.
Printing the page shows every answer.

## Practice challenges

Each module's study guide ends with its practice challenges, each with its
own code editor, preview and Check my work, right on the page. They work like
lessons (starter files, a checks.js, hints from the second wrong try), but
never count toward progress or unlocking. Work saves under the id
`unit/module/practice/slug`.

Practice shows **no example code and no solution**. Students get a picture
of the finished page instead, so there's nothing to copy:

```
practice/trading-card/
  practice.json     { "title": "Freddy's trading card", "order": 2, "minutes": 20 }
                    (can also have "questions" and "skipSyntaxCheck", like lesson.json)
  practice.md       "Build a page that looks like the picture", then a short list of
                    what the page needs, in plain words (what it should do, not what
                    to type). Students read the words off the picture, so only give
                    what a picture can't show: picture paths, link addresses, the tab title.
  starter/index.html  always the same bare file: <!DOCTYPE html> and empty <html>,
                    <head> and <body> (a copy of the sandbox's), so students build it all
  checks.js         like a lesson's: labels say what the page does ("Freddy's picture
                    is a circle"), and hints point the way without giving the code
  solution.html     one finished answer. The app never loads it: it's only for
                    drawing goal.png, so it never reaches students' browsers.
  goal.png          the picture students aim for, drawn from solution.html
```

After adding or changing a `solution.html`, draw its picture again with
`npm run practice:goals` (it uses Google Chrome, without opening a window;
`npm run practice:goals -- trading-card` draws just one), and commit the new
`goal.png`. Check that the solution passes every check before you commit.

## Sandboxes

A unit with a `sandbox/` folder gets one code sandbox at `/learn/unit/sandbox`,
linked from the unit page and every module page. It's always open, even while
modules are locked, and nothing in it is checked or graded.

It's styled like a desktop code editor (dark, with an Explorer, tabs and a
status bar) so students get used to working in one. In the Explorer they can
make `.html` and `.css` files (＋), rename them (double-click, ✎ or F2) and
delete them. **Start over** (next to Stack and Download) puts the open file
back how it started, after a confirm. Pictures in `sandbox/images/` show in a read-only
**images** folder in the Explorer (click one to see it and its path), work
as `src="images/…"` in the preview, and come along in downloads.
Each student's sandbox files are saved like a lesson's, under the id
`unit/sandbox`, and don't count toward progress.

## Quizzes

Quizzes live in Firestore, not in these files, so the teacher can make and
edit them in the app: **+ New quiz** on the unit page or the dashboard (blank,
or from one of the unit's `quiz-templates/`), then **Edit** to change the
title, the modules it covers, and its questions (add, remove, reorder, change
prompts, points, choices, file names and starting code). Nothing changes for
students until **Save changes**.

A template's `quiz.json` has questions that are one of:

- `{ "id", "type": "mcq", "prompt", "choices": [...], "points" }`: multiple choice
- `{ "id", "type": "long", "prompt", "points" }`: a written answer
- `{ "id", "type": "build", "prompt", "file": "build.html", "points" }`: build a page in that file
- `{ "id", "type": "debug", "prompt", "file": "debug.html", "points" }`: fix that file, and explain the fixes in a box

Prompts (except multiple choice) are Markdown. A challenge's starting code is
its file in the template's `starter/` folder (in Firestore it's the
question's `starter`).

Nothing is checked automatically, and there's no answer key in the app. The
teacher opens and closes each quiz; students can't see its questions until
it's open. There's no submit button: answers save as students work, and the
teacher grades whatever is there. Closing a quiz sends students back to the
unit page with a notice; they pick up where they left off if it reopens. On
the quiz's grading page the teacher gives points and a comment for each
question, then **Return to student** shows them to the student and locks
their answers. **Reset quiz** lets a student start over. Firestore rules enforce
all of this (see firestore.rules).
