#!/usr/bin/env node
/**
 * `pnpm lint`, `pnpm typecheck`, `pnpm test`: runs the task's suites (check-plan.ts) the way turbo would, so the
 * hooks' dashboard can follow them. `pnpm test app` runs one suite.
 *
 *   node tooling/checks/run-suites/cli.ts <task> [suite]
 */
import path from "node:path";

import { SUITES } from "../check-plan.ts";
import { runSuites, selectSuites } from "./run-suites.ts";

const REPO_ROOT = path.resolve(import.meta.dirname, "../../..");
const USAGE_EXIT_CODE = 2;
const [task = "", only] = process.argv.slice(2);
const suites = selectSuites(SUITES, task, only);

if (suites === undefined) {
  const known = Object.entries(SUITES).map(([name, list]) => `${name} (${list.map((suite) => suite.name).join(", ")})`);
  process.stderr.write(`usage: run-suites <task> [suite]: ${known.join("; ")}\n`);
  process.exitCode = USAGE_EXIT_CODE;
} else {
  process.exitCode = await runSuites({
    task,
    suites,
    cwd: REPO_ROOT,
    // A person watching keeps the runners' colours; the dashboard strips them before reading a line.
    env: process.stdout.isTTY ? { ...process.env, FORCE_COLOR: "1" } : process.env,
    write: (text) => {
      process.stdout.write(text);
    },
  });
}
