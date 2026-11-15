/// <reference types="node" />

import { readFileSync } from "node:fs";
import path from "node:path";

import { ROUTE_TYPES_PATH, generateRouteTypes } from "../route-types";

describe("the committed route types", () => {
  it("match the screens (run: pnpm run routes:generate)", async () => {
    const appRoot = process.cwd();
    expect(readFileSync(path.join(appRoot, ROUTE_TYPES_PATH), "utf8")).toBe(await generateRouteTypes(appRoot));
  });
});
