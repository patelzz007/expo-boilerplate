// Runs one of the app's Node scripts as `pnpm run` does (tsx, from the app's root) and hands back what it
// printed: for a test of a script that cannot run under Jest (TypeScript's native API, see jest.config.js).

/// <reference types="node" />

import { spawnSync } from "node:child_process";

/** What the script printed, and how it exited. */
export interface ScriptRun {
  readonly status: number | null;
  readonly stdout: string;
  readonly stderr: string;
}

/** `script` (relative to the app's root) run on Node through tsx, with `args`. */
export function runScript(script: string, args: readonly string[] = []): ScriptRun {
  const run = spawnSync(process.execPath, [require.resolve("tsx/cli"), script, ...args], {
    cwd: process.cwd(),
    encoding: "utf8",
  });
  return { status: run.status, stdout: run.stdout, stderr: run.stderr };
}
