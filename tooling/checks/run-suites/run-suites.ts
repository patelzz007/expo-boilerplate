// Runs one task's suites (check-plan.ts) one after another and prints their output the way turbo prints a monorepo's:
// the packages in scope, each line as `<suite>:<task>: <line>`, and the ones that failed. The hooks' dashboard
// (terminal-progress/) reads that output, so a single-package repository shows each suite as a package, with its own
// test files, time and coverage, exactly as the starter kit's monorepo does. Every suite runs, even after one fails,
// so one run shows every problem; the exit code is the only result.
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";

import type { RerunCommand } from "../terminal-progress/render.ts";

/** One command a task runs, shown as a package. */
export interface Suite {
  readonly name: string;
  readonly command: string;
  readonly args: readonly string[];
}

export interface RunSuitesOptions {
  readonly task: string;
  readonly suites: readonly Suite[];
  readonly cwd: string;
  readonly env: NodeJS.ProcessEnv;
  readonly write: (text: string) => void;
}

/** A suite that never reports an exit code (killed by a signal) failed. */
const NO_EXIT_CODE = 1;
const FAILED_EXIT_CODE = 1;

/** What turbo prints before it starts: which packages, and how many. */
export function scopeLines(task: string, suites: readonly Suite[]): readonly string[] {
  const count = suites.length;
  return [
    `   • Packages in scope: ${suites.map((suite) => suite.name).join(", ")}`,
    `   • Running ${task} in ${String(count)} package${count === 1 ? "" : "s"}`,
  ];
}

/** One line of a suite's output, named the way turbo names a package's. */
export function taskLine(suite: string, task: string, line: string): string {
  return `${suite}:${task}: ${line}`;
}

/** turbo's closing list of what failed (`Failed:    app#test, tooling#test`). */
export function failedLine(task: string, failed: readonly string[]): string {
  return ` Failed:    ${failed.map((name) => `${name}#${task}`).join(", ")}`;
}

/** Runs one suite again: the task's package script with the suite's name (`pnpm test app`). */
export const SUITE_RERUN: RerunCommand = (task, workspace) => `pnpm ${task} ${workspace}`;

/**
 * The suites to run: all of the task's, or the one named. Undefined for a task the plan doesn't have, or a name none of
 * its suites has.
 */
export function selectSuites(
  plan: Readonly<Record<string, readonly Suite[]>>,
  task: string,
  only: string | undefined
): readonly Suite[] | undefined {
  const suites = Object.hasOwn(plan, task) ? plan[task] : undefined;
  if (suites === undefined || only === undefined) {
    return suites;
  }
  const chosen = suites.filter((suite) => suite.name === only);
  return chosen.length === 0 ? undefined : chosen;
}

/** Runs one suite, its lines named as its own; resolves to its exit code. */
function runSuite(suite: Suite, { task, cwd, env, write }: RunSuitesOptions): Promise<number> {
  // Through `sh` (argv passed verbatim): package-manager shims can be scripts execve() rejects (ENOEXEC). Not detached:
  // a cancel signals the whole process group, which this way includes the suite.
  const child = spawn("sh", ["-c", 'exec "$0" "$@"', suite.command, ...suite.args], {
    cwd,
    env,
    stdio: ["ignore", "pipe", "pipe"],
  });
  const onLine = (line: string): void => {
    write(`${taskLine(suite.name, task, line)}\n`);
  };
  createInterface({ input: child.stdout }).on("line", onLine);
  createInterface({ input: child.stderr }).on("line", onLine);
  return new Promise<number>((resolve) => {
    child.on("close", (code) => {
      resolve(code ?? NO_EXIT_CODE);
    });
  });
}

/** Runs every suite in order; resolves to 0 when they all pass. */
export async function runSuites(options: RunSuitesOptions): Promise<number> {
  const { task, suites, write } = options;
  scopeLines(task, suites).forEach((line) => {
    write(`${line}\n`);
  });
  const failed: string[] = [];
  for (const suite of suites) {
    const code = await runSuite(suite, options);
    if (code !== 0) {
      failed.push(suite.name);
    }
  }
  if (failed.length === 0) {
    return 0;
  }
  write(`${failedLine(task, failed)}\n`);
  return FAILED_EXIT_CODE;
}
