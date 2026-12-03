import type { SpawnSyncReturns } from "node:child_process";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { runCli, spawnResult } from "../../__tests__/cli-harness.ts";
import { CI_STEPS } from "../../check-plan.ts";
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

const load = (): Promise<object> => import("../cli.ts");

describe("ci:local cli", () => {
  beforeEach(() => {
    checks.runs = [];
    spawnSync.mockReset();
    spawnSync.mockReturnValue(spawnResult(0, "main\n"));
  });

  it("runs every step of CI on the dashboard, and passes when they all do", async () => {
    checks.passed = true;

    const run = await runCli(load);

    const [options] = checks.runs;
    expect(options?.checks.map((check) => check.id)).toStrictEqual(CI_STEPS.map((step) => step.id));
    expect(options?.title).toBe("Running CI locally");
    expect(options?.changes.headline).toContain("main");
    expect(options?.rerun?.("test", "app")).toBe("pnpm test app");
    expect(run.exitCode).toBe(0);
  });

  it("runs only what it is asked to, and fails when a step does", async () => {
    checks.passed = false;

    const run = await runCli(load, ["--skip-e2e", "--only", "lint,e2e"]);

    expect(checks.runs.at(0)?.checks.map((check) => check.id)).toStrictEqual(["lint"]);
    expect(run.exitCode).toBe(1);
  });

  it("explains how to call it, and runs nothing, for arguments it doesn't understand", async () => {
    const run = await runCli(load, ["--fast"]);

    expect(run.stderr).toContain("ci:local: unknown argument --fast\nusage: pnpm ci:local");
    expect(run.exitCode).toBe(2);
    expect(checks.runs).toStrictEqual([]);
  });
});
