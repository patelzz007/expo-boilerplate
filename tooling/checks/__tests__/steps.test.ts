import { describe, expect, it } from "vitest";

import { liveChecks, stepsWithIds, type Step } from "../steps.ts";

const STEPS: readonly Step[] = [
  { id: "lint", label: "Lint", script: "lint", task: "lint" },
  { id: "build", label: "Build", script: "build", note: "next build" },
  { id: "e2e", label: "Browser", script: "test:e2e", e2e: true },
];

describe("stepsWithIds", () => {
  it("keeps the plan's order, whatever order the ids come in", () => {
    expect(stepsWithIds(STEPS, ["e2e", "lint"]).map((step) => step.id)).toStrictEqual(["lint", "e2e"]);
  });
});

describe("liveChecks", () => {
  it("runs each step's package script through pnpm, with its task or note", () => {
    expect(liveChecks(STEPS)).toStrictEqual([
      { id: "lint", label: "Lint", command: "pnpm", args: ["lint"], task: "lint" },
      { id: "build", label: "Build", command: "pnpm", args: ["build"], note: "next build" },
      { id: "e2e", label: "Browser", command: "pnpm", args: ["test:e2e"] },
    ]);
  });
});
