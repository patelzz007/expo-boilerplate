import { describe, expect, it } from "vitest";

import { applyLine, finishCheck, startCheck, waitingCheck } from "../../terminal-progress/progress.ts";
import { failedLine, runSuites, scopeLines, selectSuites, SUITE_RERUN, taskLine, type Suite } from "../run-suites.ts";

const node = (name: string, script: string): Suite => ({ name, command: process.execPath, args: ["-e", script] });

async function run(suites: readonly Suite[]): Promise<{ readonly code: number; readonly lines: readonly string[] }> {
  let text = "";
  const code = await runSuites({
    task: "test",
    suites,
    cwd: process.cwd(),
    env: process.env,
    write: (chunk) => {
      text += chunk;
    },
  });
  return { code, lines: text.split("\n").filter((line) => line.length > 0) };
}

describe("the lines turbo would print", () => {
  it("names the packages in scope and how many run", () => {
    expect(scopeLines("test", [node("app", ""), node("tooling", "")])).toStrictEqual([
      "   • Packages in scope: app, tooling",
      "   • Running test in 2 packages",
    ]);
    expect(scopeLines("lint", [node("app", "")]).at(1)).toBe("   • Running lint in 1 package");
  });

  it("names each line and each failure by suite and task", () => {
    expect(taskLine("app", "test", " ✓ a.test.ts (1 test) 2ms")).toBe("app:test:  ✓ a.test.ts (1 test) 2ms");
    expect(failedLine("test", ["app", "tooling"])).toBe(" Failed:    app#test, tooling#test");
  });

  it("reruns one suite through its package script", () => {
    expect(SUITE_RERUN("test", "tooling")).toBe("pnpm test tooling");
  });
});

describe("selectSuites", () => {
  const plan = { test: [node("app", ""), node("tooling", "")] };

  it("gives every suite of the task, or the one named", () => {
    expect(selectSuites(plan, "test", undefined)?.map((suite) => suite.name)).toStrictEqual(["app", "tooling"]);
    expect(selectSuites(plan, "test", "tooling")?.map((suite) => suite.name)).toStrictEqual(["tooling"]);
  });

  it("gives nothing for a task or a suite the plan doesn't have, an inherited name included", () => {
    expect(selectSuites(plan, "deploy", undefined)).toBeUndefined();
    expect(selectSuites(plan, "toString", undefined)).toBeUndefined();
    expect(selectSuites(plan, "test", "docs")).toBeUndefined();
  });
});

describe("runSuites", () => {
  it("runs each suite in turn, every line of stdout and stderr named as the suite's", async () => {
    const { code, lines } = await run([
      node("app", "console.log('one'); console.error('two')"),
      node("tooling", "console.log('three')"),
    ]);

    expect(code).toBe(0);
    expect(lines.slice(0, 2)).toStrictEqual([
      "   • Packages in scope: app, tooling",
      "   • Running test in 2 packages",
    ]);
    expect(lines.slice(2).toSorted()).toStrictEqual(["app:test: one", "app:test: two", "tooling:test: three"]);
    expect(lines.at(-1)).toBe("tooling:test: three");
  });

  it("runs the rest after a failure, names every suite that failed, and fails", async () => {
    const { code, lines } = await run([
      node("app", "process.exit(3)"),
      node("tooling", "console.log('ran')"),
      node("docs", "process.kill(process.pid, 'SIGKILL')"),
    ]);

    expect(code).toBe(1);
    expect(lines).toContain("tooling:test: ran");
    expect(lines.at(-1)).toBe(" Failed:    app#test, docs#test");
  });

  it("prints what the dashboard reads as packages, files, failures and coverage", async () => {
    const { lines } = await run([
      node("app", "console.log(' ✓  app  src/a.test.ts (2 tests) 5ms'); console.log('Lines        : 100% ( 4/4 )')"),
      node("tooling", "process.exit(1)"),
    ]);
    const check = finishCheck(
      lines.reduce(
        (current, line) => applyLine(current, line, 1),
        startCheck(waitingCheck("test", "Unit tests", "test"), 0)
      ),
      false,
      2
    );

    expect(check.packagesTotal).toBe(2);
    expect(check.testFiles).toBe(1);
    expect(check.packages.get("app")?.coverage).toStrictEqual({ lines: { covered: 4, total: 4 } });
    expect(check.packages.get("tooling")?.failed).toBe(true);
  });
});
