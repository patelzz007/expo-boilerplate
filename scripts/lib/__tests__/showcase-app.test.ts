/// <reference types="node" />

import { catalogGaps } from "../showcase";
import { NOT_SHOWN, SHOWCASE_COMPONENTS, showcaseLayoutAt } from "../showcase-app";
import { runScript } from "./run-script";

/** Rendering, colouring and formatting every module, and starting the TypeScript server for the API, takes a while. */
const GENERATOR_TIMEOUT_MS = 120_000;

describe("this app's showcase", () => {
  it("catalogs every kit component, and only modules the kit has", () => {
    expect(catalogGaps(showcaseLayoutAt(process.cwd()), SHOWCASE_COMPONENTS, NOT_SHOWN)).toStrictEqual([]);
  });

  it(
    "has its generated modules up to date (run: pnpm run showcase:generate)",
    () => {
      // `showcase:check` on Node itself: the API extraction starts TypeScript's native server (see jest.config.js).
      expect(runScript("scripts/generate-showcase.ts", ["--check"])).toStrictEqual({
        status: 0,
        stdout: "",
        stderr: "",
      });
    },
    GENERATOR_TIMEOUT_MS
  );
});
