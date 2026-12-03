import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { runCli } from "../../__tests__/cli-harness.ts";
import { SUITES } from "../../check-plan.ts";
import type * as RunSuitesModule from "../run-suites.ts";
import type { RunSuitesOptions } from "../run-suites.ts";

const suites = vi.hoisted((): { runs: RunSuitesOptions[]; code: number } => ({ runs: [], code: 0 }));
vi.mock("../run-suites.ts", async (importOriginal) => ({
  ...(await importOriginal<typeof RunSuitesModule>()),
  runSuites: (options: RunSuitesOptions): Promise<number> => {
    suites.runs.push(options);
    options.write("written\n");
    return Promise.resolve(suites.code);
  },
}));

const load = (): Promise<object> => import("../cli.ts");

function stdoutIsTTY(isTTY: boolean): void {
  Object.defineProperty(process.stdout, "isTTY", { configurable: true, value: isTTY });
}

describe("run-suites cli", () => {
  const wasTTY = process.stdout.isTTY;

  beforeEach(() => {
    suites.runs = [];
  });

  afterEach(() => {
    stdoutIsTTY(wasTTY);
  });

  it("runs the task's suites from the repository root, and exits with their result", async () => {
    stdoutIsTTY(false);
    suites.code = 1;

    const run = await runCli(load, ["typecheck"]);

    const [options] = suites.runs;
    expect(options?.task).toBe("typecheck");
    expect(options?.suites.map((suite) => suite.name)).toStrictEqual(["app", "tooling"]);
    expect(options?.env.FORCE_COLOR).toBe(process.env.FORCE_COLOR);
    expect(run.stdout).toBe("written\n");
    expect(run.exitCode).toBe(1);
  });

  it("runs one suite when named, keeping the colours for a person watching", async () => {
    stdoutIsTTY(true);
    suites.code = 0;

    const run = await runCli(load, ["typecheck", "tooling"]);

    expect(suites.runs.at(0)?.suites.map((suite) => suite.name)).toStrictEqual(["tooling"]);
    expect(suites.runs.at(0)?.env.FORCE_COLOR).toBe("1");
    expect(run.exitCode).toBe(0);
  });

  it("explains itself for a task or a suite it doesn't know", async () => {
    const unknownTask = await runCli(load, ["deploy"]);
    const noTask = await runCli(load);

    const known = Object.entries(SUITES).map(
      ([name, list]) => `${name} (${list.map((suite) => suite.name).join(", ")})`
    );
    expect(unknownTask.stderr).toBe(`usage: run-suites <task> [suite]: ${known.join("; ")}\n`);
    expect(known.at(0)).toMatch(/^lint \(format, oxlint/u);
    expect(unknownTask.exitCode).toBe(2);
    expect(noTask.exitCode).toBe(2);
    expect(suites.runs).toStrictEqual([]);
  });
});
