import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";
import { z } from "zod";

import { CI_STEPS, PRE_PUSH_STEP_IDS, SUITES } from "../check-plan.ts";

const REPO_ROOT = path.resolve(import.meta.dirname, "../../..");
const workflow = (name: string): string => readFileSync(path.join(REPO_ROOT, ".github/workflows", name), "utf8");
const PackageJsonSchema = z.object({ scripts: z.record(z.string(), z.string()) });
const { scripts } = PackageJsonSchema.parse(JSON.parse(readFileSync(path.join(REPO_ROOT, "package.json"), "utf8")));
/** A workflow step that runs a package script: `run: pnpm <script>`. */
const SCRIPT_STEP = /^\s*run: pnpm (?<script>[\w:-]+)\s*$/gmu;

describe("the check plan", () => {
  it("is what CI runs on every push: every quick step, and nothing else", () => {
    const workflowScripts = [...workflow("ci.yml").matchAll(SCRIPT_STEP)].flatMap((match) => [
      match.groups?.script ?? "",
    ]);

    expect(workflowScripts.toSorted()).toStrictEqual(
      CI_STEPS.filter((step) => step.e2e !== true)
        .map((step) => step.script)
        .toSorted()
    );
  });

  it("runs its device steps in the nightly, the same command as on a laptop", () => {
    const nightly = workflow("mobile-nightly.yml");

    for (const step of CI_STEPS.filter((item) => item.e2e === true)) {
      expect(nightly).toContain(`pnpm ${step.script} --`);
    }
  });

  it("runs package scripts that exist, the suite steps through the suite runner", () => {
    for (const step of CI_STEPS) {
      expect(scripts[step.script], step.script).toBeDefined();
    }
    for (const step of CI_STEPS.filter((item) => item.task !== undefined)) {
      expect(scripts[step.script]).toBe(`node tooling/checks/run-suites/cli.ts ${String(step.task)}`);
      expect(Object.keys(SUITES)).toContain(step.task);
    }
  });

  it("pushes only what passed CI's quick steps, and ci:local runs the plan", () => {
    expect(PRE_PUSH_STEP_IDS.every((id) => CI_STEPS.some((step) => step.id === id && step.e2e !== true))).toBe(true);
    expect(scripts["ci:local"]).toBe("node tooling/checks/ci-local/cli.ts");
  });
});
