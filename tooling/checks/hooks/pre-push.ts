#!/usr/bin/env node
/**
 * The pre-push hook (.husky/pre-push): runs CI's lint, typecheck and unit-test steps (check-plan.ts → PRE_PUSH_STEP_IDS,
 * the very commands CI and `pnpm ci:local` run) on the dashboard, and blocks the push when any of them fails. The rest
 * of CI (the build, the end-to-end suites) runs in `pnpm ci:local` and on GitHub.
 */
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

import { ARTIFACTS_FOLDER, CI_STEPS, PRE_PUSH_STEP_IDS } from "../check-plan.ts";
import { SUITE_RERUN } from "../run-suites/run-suites.ts";
import { liveChecks, stepsWithIds } from "../steps.ts";
import { describePush, parsePushRefs, pushDestination } from "../terminal-progress/change-summary.ts";
import { runChecks, terminalStream } from "../terminal-progress/run-checks.ts";
import { pushesNothingNew } from "./hooks.ts";

const REPO_ROOT = path.resolve(import.meta.dirname, "../../..");
const STDIN_FD = 0;
/** git names the remote as the hook's first argument; run by hand there is none. */
const REMOTE_ARGUMENT = 2;
const DEFAULT_REMOTE = "origin";

// git always pipes the refs in; run by hand from a terminal, check everything.
const refsText = process.stdin.isTTY ? undefined : readFileSync(STDIN_FD, "utf8");
const git = (args: readonly string[]): string => spawnSync("git", args, { cwd: REPO_ROOT, encoding: "utf8" }).stdout;

if (refsText !== undefined && pushesNothingNew(refsText)) {
  process.stdout.write("pre-push: only deleting remote refs — nothing to check.\n");
} else {
  const refs = parsePushRefs(refsText ?? "");
  const remote = process.argv.at(REMOTE_ARGUMENT) ?? DEFAULT_REMOTE;
  const passed = await runChecks({
    title: "Checking your push",
    changes: describePush(refs, remote, git),
    action: "push",
    checks: liveChecks(stepsWithIds(CI_STEPS, PRE_PUSH_STEP_IDS)),
    cwd: REPO_ROOT,
    stream: terminalStream(),
    logFile: path.join(REPO_ROOT, ARTIFACTS_FOLDER, "pre-push.log"),
    historyFile: path.join(REPO_ROOT, ARTIFACTS_FOLDER, "pre-push.history.json"),
    nextStep: `Pushing to ${pushDestination(refs, remote)}…`,
    rerun: SUITE_RERUN,
  });
  process.exitCode = passed ? 0 : 1;
}
