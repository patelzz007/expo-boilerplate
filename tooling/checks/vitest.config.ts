import { defineConfig } from "vitest/config";

// The hooks' and ci:local's tooling (tooling/checks): Node scripts, tested on Node with Vitest, as in the starter kit's
// packages/tooling and the dashboard repository. The app keeps Jest (jest.config.js). Held to every line, branch and
// function; every source file counts, tested or not, and test support (__tests__/) is not source.
export default defineConfig({
  test: {
    name: "tooling",
    root: import.meta.dirname,
    environment: "node",
    include: ["**/__tests__/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text-summary"],
      include: ["**/*.ts"],
      exclude: ["**/__tests__/**", "vitest.config.ts"],
      thresholds: { lines: 100, statements: 100, functions: 100, branches: 100 },
    },
  },
});
