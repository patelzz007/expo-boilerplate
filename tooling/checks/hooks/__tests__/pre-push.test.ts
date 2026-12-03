import type { SpawnSyncReturns } from "node:child_process";
import type * as FileSystem from "node:fs";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { runCli, spawnResult } from "../../__tests__/cli-harness.ts";
import type * as RunChecksModule from "../../terminal-progress/run-checks.ts";
import type { RunChecksOptions } from "../../terminal-progress/run-checks.ts";

const checks = vi.hoisted((): { runs: RunChecksOptions[]; passed: boolean } => ({ runs: [], passed: true }));
vi.mock("../../terminal-progress/run-checks.ts", async (importOriginal) => ({
  ...(await importOriginal<typeof RunChecksModule>()),
  runChecks: (options: RunChecksOptions): Promise<boolean> => {
    checks.runs.push(options);
    return Promise.resolve(checks.passed);
  },
}));

const spawnSync = vi.hoisted(() => vi.fn<(command: string, args: readonly string[]) => SpawnSyncReturns<string>>());
vi.mock("node:child_process", () => ({ spawnSync }));

const stdin = vi.hoisted((): { refs: string } => ({ refs: "" }));
vi.mock("node:fs", async (importOriginal) => ({
  ...(await importOriginal<typeof FileSystem>()),
  readFileSync: (): string => stdin.refs,
}));

const ZERO = "0".repeat(40);
const SHA = "a".repeat(40);
const load = (): Promise<object> => import("../pre-push.ts");

function pipedStdin(isTTY: boolean): void {
  Object.defineProperty(process.stdin, "isTTY", { configurable: true, value: isTTY });
}

describe("pre-push hook", () => {
  const wasTTY = process.stdin.isTTY;

  beforeEach(() => {
    checks.runs = [];
    spawnSync.mockReset();
    spawnSync.mockReturnValue(spawnResult(0, ""));
  });

  afterEach(() => {
    pipedStdin(wasTTY);
  });

  it("runs CI's lint, typecheck and unit tests, says where the push goes, and blocks a failing push", async () => {
    pipedStdin(false);
    stdin.refs = `refs/heads/feature ${SHA} refs/heads/feature ${ZERO}\n`;
    checks.passed = false;

    const run = await runCli(load, ["upstream"]);

    const [options] = checks.runs;
    expect(options?.action).toBe("push");
    expect(options?.checks.map((check) => [check.label, check.args.at(0)])).toStrictEqual([
      ["Lint", "lint"],
      ["Typecheck", "typecheck"],
      ["Unit tests", "test"],
    ]);
    expect(options?.nextStep).toBe("Pushing to upstream/feature…");
    expect(options?.rerun?.("lint", "oxlint")).toBe("pnpm lint oxlint");
    expect(run.exitCode).toBe(1);
  });

  it("checks everything against origin when run by hand from a terminal, and passes a clean push", async () => {
    pipedStdin(true);
    checks.passed = true;

    const run = await runCli(load);

    expect(checks.runs.at(0)?.nextStep).toBe("Pushing to origin…");
    expect(run.exitCode).toBe(0);
  });

  it("checks nothing when the push only deletes remote branches", async () => {
    pipedStdin(false);
    stdin.refs = `(delete) ${ZERO} refs/heads/old ${SHA}\n`;

    const run = await runCli(load);

    expect(run.stdout).toBe("pre-push: only deleting remote refs — nothing to check.\n");
    expect(checks.runs).toStrictEqual([]);
  });
});
