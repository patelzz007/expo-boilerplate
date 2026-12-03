import { describe, expect, it } from "vitest";

import type { GitReader } from "../../terminal-progress/change-summary.ts";
import type { Step } from "../../steps.ts";
import { chooseSteps, describeWorkingTree } from "../ci-local.ts";

const STEPS: readonly Step[] = [
  { id: "lint", label: "Lint", script: "lint" },
  { id: "test", label: "Unit tests", script: "test" },
  { id: "e2e", label: "Browser", script: "test:e2e", e2e: true },
];

function ids(argv: readonly string[]): readonly string[] | string {
  const choice = chooseSteps(STEPS, argv);
  return choice.kind === "steps" ? choice.steps.map((step) => step.id) : choice.message;
}

describe("chooseSteps", () => {
  it("runs everything by default, in the plan's order", () => {
    expect(ids([])).toStrictEqual(["lint", "test", "e2e"]);
  });

  it("leaves the end-to-end steps out, or runs only them", () => {
    expect(ids(["--skip-e2e"])).toStrictEqual(["lint", "test"]);
    expect(ids(["--e2e-only"])).toStrictEqual(["e2e"]);
  });

  it("runs only the steps named, and combines with the e2e flags", () => {
    expect(ids(["--only", "test,lint,"])).toStrictEqual(["lint", "test"]);
    expect(ids(["--only", "lint,e2e", "--skip-e2e"])).toStrictEqual(["lint"]);
  });

  it("refuses what it doesn't understand, naming the problem", () => {
    expect(ids(["--fast"])).toBe("ci:local: unknown argument --fast");
    expect(ids(["--only"])).toBe("ci:local: --only needs a comma-separated list of step ids");
    expect(ids(["--only", "--skip-e2e"])).toBe("ci:local: --only needs a comma-separated list of step ids");
    expect(ids(["--skip-e2e", "--e2e-only"])).toBe("ci:local: --skip-e2e and --e2e-only can't both be given");
    expect(ids(["--only", "lint,deploy"])).toBe("ci:local: no step deploy (steps: lint, test, e2e)");
  });
});

function fakeGit(answers: Readonly<Record<string, string>>): GitReader {
  return (args) => answers[args.join(" ")] ?? "";
}

describe("describeWorkingTree", () => {
  it("names the branch, its commit, the uncommitted lines and the untracked files", () => {
    const summary = describeWorkingTree(
      fakeGit({
        "diff HEAD --numstat": "3\t1\tsrc/a.ts\n2\t0\tsrc/b.ts\n",
        "log --max-count=1 --format=%h%x09%s": "abc1234\tFix the thing\n",
        "ls-files --others --exclude-standard": "new.ts\n",
        "branch --show-current": "main\n",
      })
    );

    expect(summary.headline).toBe("main · at abc1234 · 2 changed files · +5 −1 · 1 untracked");
    expect(summary.commits).toStrictEqual([{ hash: "abc1234", subject: "Fix the thing" }]);
    expect(summary.files.map((file) => file.path)).toStrictEqual(["src/a.ts", "src/b.ts"]);
  });

  it("says so when there is nothing uncommitted, no branch, or git answers nothing", () => {
    expect(describeWorkingTree(fakeGit({ "diff HEAD --numstat": "-\t-\tlogo.png\n" })).headline).toBe(
      "detached HEAD · 1 changed file · +0 −0"
    );
    expect(describeWorkingTree(fakeGit({})).headline).toBe("detached HEAD · no uncommitted changes");
  });
});
