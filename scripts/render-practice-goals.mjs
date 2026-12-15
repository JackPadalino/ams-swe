// Draws each practice challenge's goal picture (goal.png) from its
// solution.html, using Google Chrome without opening a window.
//
//   npm run practice:goals            every challenge
//   npm run practice:goals -- trading-card   only challenges whose folder name contains this
//
// Students see only the picture: solution.html is never loaded by the app
// (see src/lib/loadCourse.js), so the answer's code never reaches the browser.
// Run this again after changing a solution.html, and commit the new goal.png.
//
// Variables:
//   CHROME  where Google Chrome is (set CHROME=… to use another copy)
//   WIDTH   how wide the page is drawn, in CSS pixels (drawn at 2x for sharp text)

import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(import.meta.dirname, "..");
const UNITS = join(ROOT, "src/content/units");
const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const WIDTH = 520;

// Every practice challenge folder: units/<unit>/<module>/practice/<slug>.
function challengeFolders() {
  const folders = [];
  for (const unit of readdirSync(UNITS)) {
    if (!statSync(join(UNITS, unit)).isDirectory()) continue;
    for (const module of readdirSync(join(UNITS, unit))) {
      const practice = join(UNITS, unit, module, "practice");
      try {
        for (const slug of readdirSync(practice)) folders.push(join(practice, slug));
      } catch {
        // No practice folder in this module.
      }
    }
  }
  return folders;
}

// Runs Chrome headless with these arguments and returns what it prints.
function chrome(args) {
  return execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", ...args], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  });
}

// The solution page, ready to open from a temporary file: "avatars/cat.svg"
// loads from public/, like the app's preview, and (with `measure`) a script
// writes the page's height into it for --dump-dom to read.
function pageToDraw(html, measure) {
  const base = `<base href="${pathToFileURL(join(ROOT, "public"))}/">`;
  const script = measure
    ? // The bottom of the content (not the window, which is always taller), plus <body>'s margin.
      `<script>addEventListener("load", () => document.body.setAttribute("data-goal-height", Math.ceil(document.body.getBoundingClientRect().bottom + parseFloat(getComputedStyle(document.body).marginBottom))));</script>`
    : "";
  return html.replace(/<head[^>]*>/i, (tag) => tag + base) + script;
}

// Draws one challenge's goal.png from its solution.html.
function draw(folder, scratch) {
  const solution = readFileSync(join(folder, "solution.html"), "utf8");
  const file = join(scratch, "page.html");

  // First, how tall the page is…
  writeFileSync(file, pageToDraw(solution, true));
  const dom = chrome(["--virtual-time-budget=2000", `--window-size=${WIDTH},800`, "--dump-dom", pathToFileURL(file).href]);
  const height = Math.max(160, Number(dom.match(/data-goal-height="(\d+)"/)?.[1] ?? 600));

  // …then a picture of exactly that much.
  writeFileSync(file, pageToDraw(solution, false));
  const out = join(folder, "goal.png");
  chrome(["--virtual-time-budget=2000", "--force-device-scale-factor=2", `--window-size=${WIDTH},${height}`, `--screenshot=${out}`, pathToFileURL(file).href]);
  return { out, height };
}

const only = process.argv[2];
const scratch = mkdtempSync(join(tmpdir(), "practice-goals-"));
try {
  for (const folder of challengeFolders()) {
    if (only && !folder.includes(only)) continue;
    try {
      statSync(join(folder, "solution.html"));
    } catch {
      console.warn(`skipped (no solution.html): ${folder}`);
      continue;
    }
    const { out, height } = draw(folder, scratch);
    console.log(`drew ${out.replace(`${ROOT}/`, "")} (${WIDTH}×${height})`);
  }
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
