import type { SpawnSyncReturns } from "node:child_process";

import { beforeEach, describe, expect, it, vi } from "vitest";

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

const load = (): Promise<object> => import("../pre-commit.ts");

describe("pre-commit hook", () => {
  beforeEach(() => {
    checks.runs = [];
    spawnSync.mockReset();
    spawnSync.mockReturnValue(spawnResult(0, "a.ts\nb.ts\n"));
  });

  it("formats and lints the staged files with lint-staged, and blocks a failing commit", async () => {
    checks.passed = false;

    const run = await runCli(load);

    const [options] = checks.runs;
    expect(options?.action).toBe("commit");
    expect(options?.checks.at(0)).toMatchObject({
      label: "Format, lint",
      note: "2 staged files",
      args: ["--config", "tooling/checks/lint-staged.config.mjs"],
    });
    expect(options?.checks.at(0)?.command).toMatch(/node_modules\/\.bin\/lint-staged$/u);
    expect(run.exitCode).toBe(1);
  });

  it("lets a clean commit through", async () => {
    checks.passed = true;

    expect((await runCli(load)).exitCode).toBe(0);
  });
});
