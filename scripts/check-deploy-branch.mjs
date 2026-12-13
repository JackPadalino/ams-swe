// Runs before `npm run deploy`. The live site should only ever come from
// committed work on main, so this stops the deploy otherwise.
import { execSync } from "node:child_process";

// Runs a git command and returns its output.
const git = (cmd) => execSync(`git ${cmd}`, { encoding: "utf8" }).trim();

const branch = git("rev-parse --abbrev-ref HEAD");
if (branch !== "main") {
  console.error(`\nYou're on the "${branch}" branch. The live site deploys from main:\n\n  git switch main\n  git merge ${branch}\n  npm run deploy\n`);
  process.exit(1);
}
if (git("status --porcelain") !== "") {
  console.error("\nYou have changes that aren't committed. Commit them (or undo them) first, so the live site matches what's in git.\n");
  process.exit(1);
}
