// jest-expo for the app (rules/11, "The one exception to Vitest"): React Native's transforms and
// native-module mocks are built for Jest. Tests live in `__tests__/` folders beside the code they
// test; the route screens' tests live in src/__tests__/app/ (never inside src/app/: Expo Router
// bundles every file there). test/ holds the shared test helpers.

const { transformIgnorePatterns: expoTransformIgnorePatterns } = require("jest-expo/jest-preset");

/** Packages published as ES modules only, with no CommonJS build to map to: Jest compiles them too. */
const ESM_ONLY_PACKAGES = [
  "nuqs",
  "intl-messageformat",
  "@formatjs",
  "@tanstack/react-table",
  "@tanstack/table-core",
  "@tanstack/react-store",
  "@tanstack/store",
  "pele",
  "marked",
];

/** Mocks start clean in every test, in both projects. */
const MOCK_HYGIENE = { clearMocks: true, restoreMocks: true };

/** @type {import("jest").Config} */
module.exports = {
  // `pnpm test` measures (`jest --coverage`), as the starter kit's apps/mobile does: the summary is what the git hooks'
  // dashboard shows. Tests in `__tests__/` are not source; the scripts count by their logic (scripts/lib), not their
  // command-line entry points. No floor yet: a file no test loads can't be instrumented with the app's Babel config
  // (Jest prints "Failed to collect coverage" for it) and is left out of the totals, so they read high until those
  // files have tests (docs/history → 2026-12-03).
  coverageReporters: ["text-summary"],
  collectCoverageFrom: [
    "src/**/*.{ts,tsx}",
    "config-plugins/*.ts",
    "build-env/*.ts",
    "scripts/lib/**/*.ts",
    "!**/__tests__/**",
    "!**/*.d.ts",
  ],
  projects: [
    {
      displayName: "app",
      preset: "jest-expo",
      // Reanimated and Worklets run their JavaScript build under Jest (their own resolver).
      resolver: "react-native-reanimated/jest/resolver",
      setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
      // jest-expo's list of node_modules packages to compile, plus the ES-module-only ones above.
      transformIgnorePatterns: expoTransformIgnorePatterns.map((pattern) =>
        pattern.replace("/node_modules/(?!(", `/node_modules/(?!(${ESM_ONLY_PACKAGES.join("|")}|`)
      ),
      moduleNameMapper: {
        // Uniwind compiles CSS in Metro; tests render without styles.
        "\\.css$": "<rootDir>/test/style-mock.cjs",
        // Lucide's React Native build is ES modules only; tests load the same release's CommonJS build.
        "^lucide-react-native/icons/(.*)$": "<rootDir>/node_modules/lucide-react-native/dist/cjs/icons/$1.js",
        "^lucide-react-native$": "<rootDir>/node_modules/lucide-react-native/dist/cjs/lucide-react-native.js",
        // The `@/` import alias (tsconfig.json).
        "^@/(.*)$": "<rootDir>/src/$1",
      },
      testMatch: [
        "<rootDir>/src/**/__tests__/**/*.test.{ts,tsx}",
        "<rootDir>/test/__tests__/**/*.test.{ts,tsx}",
        "<rootDir>/config-plugins/__tests__/**/*.test.ts",
        "<rootDir>/build-env/__tests__/**/*.test.ts",
      ],
      ...MOCK_HYGIENE,
    },
    {
      // The Node scripts (scripts/): they run on Node, never in the app, so they are tested on Node. Their
      // dependencies (the showcase's highlighter and its HTML chain) are ES modules, which Jest loads only
      // compiled: every package is compiled to CommonJS here, as the app compiles its own. TypeScript's native
      // API locates its binary through `import.meta`, which compiled code has not: a test that starts it runs the
      // script on Node itself (scripts/lib/__tests__/run-script.ts).
      displayName: "scripts",
      testEnvironment: "node",
      transform: {
        "\\.[cm]?[jt]sx?$": ["babel-jest", { caller: { name: "jest", supportsStaticESM: false } }],
      },
      transformIgnorePatterns: [],
      moduleNameMapper: {
        // The `@/` import alias (tsconfig.json), for an app module a script reads (the showcase's catalog).
        "^@/(.*)$": "<rootDir>/src/$1",
      },
      testMatch: ["<rootDir>/scripts/**/__tests__/**/*.test.ts"],
      ...MOCK_HYGIENE,
    },
  ],
};
