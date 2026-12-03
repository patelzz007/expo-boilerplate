#!/usr/bin/env node
/**
 * `pnpm ci:local`: runs every step of CI (check-plan.ts → CI_STEPS, the steps .github/workflows/ci.yml runs) on this
 * machine, on the same dashboard as the git hooks, and exits non-zero when any fails. Every step runs, even after one
 * fails, so one run shows every problem.
 *
 *   pnpm ci:local                 everything
 *   pnpm ci:local --skip-e2e      everything except the end-to-end steps
 *   pnpm ci:local --e2e-only      only the end-to-end steps
 *   pnpm ci:local --only lint,test
 */
import { spawnSync } from "node:child_process";
import path from "node:path";

import { ARTIFACTS_FOLDER, CI_STEPS } from "../check-plan.ts";
import { SUITE_RERUN } from "../run-suites/run-suites.ts";
import { liveChecks } from "../steps.ts";
import { runChecks, terminalStream } from "../terminal-progress/run-checks.ts";
import { chooseSteps, CI_LOCAL_USAGE, describeWorkingTree } from "./ci-local.ts";

const REPO_ROOT = path.resolve(import.meta.dirname, "../../..");
const USAGE_EXIT_CODE = 2;
const git = (args: readonly string[]): string => spawnSync("git", args, { cwd: REPO_ROOT, encoding: "utf8" }).stdout;

const choice = chooseSteps(CI_STEPS, process.argv.slice(2));

if (choice.kind === "error") {
  process.stderr.write(`${choice.message}\n${CI_LOCAL_USAGE}\n`);
  process.exitCode = USAGE_EXIT_CODE;
} else {
  const passed = await runChecks({
    title: "Running CI locally",
    changes: describeWorkingTree(git),
    action: "run",
    checks: liveChecks(choice.steps),
    cwd: REPO_ROOT,
    stream: terminalStream(),
    logFile: path.join(REPO_ROOT, ARTIFACTS_FOLDER, "ci-local.log"),
    historyFile: path.join(REPO_ROOT, ARTIFACTS_FOLDER, "ci-local.history.json"),
    rerun: SUITE_RERUN,
  });
  process.exitCode = passed ? 0 : 1;
}
