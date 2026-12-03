// What this repository checks, and where. One list for the suites each task runs (run-suites/), the steps CI runs
// (.github/workflows/ci.yml, and the emulator step in .github/workflows/mobile-nightly.yml; guarded by
// __tests__/check-plan.test.ts), `pnpm ci:local` and the pre-push hook, so none of them can drift from the others.
import type { Suite } from "./run-suites/run-suites.ts";
import type { Step } from "./steps.ts";

/** The globs `pnpm format` formats (package.json): the code, not the docs. */
const CODE_GLOB = "**/*.{ts,tsx,mts,cts,js,jsx,mjs,cjs}";

/** The suites of each task its package script runs (`pnpm lint` → run-suites lint). */
export const SUITES: Readonly<Record<string, readonly Suite[]>> = {
  lint: [
    { name: "format", command: "oxfmt", args: ["--check", CODE_GLOB] },
    { name: "oxlint", command: "oxlint", args: [] },
    // The generated files are what their generators make today.
    { name: "routes", command: "tsx", args: ["scripts/generate-route-types.ts", "--check"] },
    { name: "showcase", command: "tsx", args: ["scripts/generate-showcase.ts", "--check"] },
    // Every Expo-managed module at the version this SDK expects, from Expo's own list (no network: offline).
    { name: "expo-deps", command: "env", args: ["EXPO_OFFLINE=1", "expo", "install", "--check"] },
  ],
  typecheck: [
    { name: "app", command: "tsrs", args: ["--noEmit"] },
    // Node tooling, on its own compiler options (tooling/checks/tsconfig.json).
    { name: "tooling", command: "tsrs", args: ["--noEmit", "--project", "tooling/checks/tsconfig.json"] },
  ],
  test: [
    // jest-expo for the app and its scripts (jest.config.js), with coverage.
    { name: "app", command: "jest", args: ["--coverage"] },
    // The hooks' and ci:local's tooling, on Node.
    { name: "tooling", command: "vitest", args: ["run", "--config", "tooling/checks/vitest.config.ts", "--coverage"] },
  ],
};

/** Every step of CI, in order. */
export const CI_STEPS: readonly Step[] = [
  { id: "lint", label: "Lint", script: "lint", task: "lint" },
  { id: "typecheck", label: "Typecheck", script: "typecheck", task: "typecheck" },
  { id: "test", label: "Unit tests", script: "test", task: "test" },
  { id: "e2e", label: "Device (e2e)", script: "test:e2e", note: "release APK, Android emulator, Maestro", e2e: true },
];

/** What a push must pass before anything leaves the machine; CI runs the rest. */
export const PRE_PUSH_STEP_IDS: readonly string[] = ["lint", "typecheck", "test"];

/** Where the hooks and ci:local keep their logs and timings (gitignored). */
export const ARTIFACTS_FOLDER = ".artifacts/ci";
