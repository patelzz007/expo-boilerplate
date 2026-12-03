#!/usr/bin/env node
/**
 * The pre-commit hook (.husky/pre-commit): formats and lints the staged files with lint-staged
 * (tooling/checks/lint-staged.config.mjs) on the dashboard, so a commit never looks frozen. Typecheck and the unit
 * tests run on pre-push; everything runs in CI.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";

import { ARTIFACTS_FOLDER } from "../check-plan.ts";
import { describeStaged } from "../terminal-progress/change-summary.ts";
import { runChecks, terminalStream } from "../terminal-progress/run-checks.ts";
import { stagedFilesNote } from "./hooks.ts";

const REPO_ROOT = path.resolve(import.meta.dirname, "../../..");
const git = (args: readonly string[]): string => spawnSync("git", args, { cwd: REPO_ROOT, encoding: "utf8" }).stdout;

const passed = await runChecks({
  title: "Checking your commit",
  changes: describeStaged(git),
  action: "commit",
  checks: [
    {
      id: "lint-staged",
      label: "Format, lint",
      note: stagedFilesNote(git(["diff", "--cached", "--name-only", "--diff-filter=ACMR"])),
      command: path.join(REPO_ROOT, "node_modules/.bin/lint-staged"),
      args: ["--config", "tooling/checks/lint-staged.config.mjs"],
    },
  ],
  cwd: REPO_ROOT,
  stream: terminalStream(),
  logFile: path.join(REPO_ROOT, ARTIFACTS_FOLDER, "pre-commit.log"),
  historyFile: path.join(REPO_ROOT, ARTIFACTS_FOLDER, "pre-commit.history.json"),
});

process.exitCode = passed ? 0 : 1;
