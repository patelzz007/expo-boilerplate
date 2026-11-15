// ============================================
// scripts/generate-route-types.ts — `pnpm run routes:generate` / `pnpm run routes:check`
// ============================================
// Writes the app's route types, or (--check) fails when they are out of date with the screens. Expo writes them
// only while its dev server starts, so they are committed: typecheck and CI have them without one.

/// <reference types="node" />
// Runs on Node, never in the app bundle.

import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

import { ROUTE_TYPES_PATH, generateRouteTypes } from "./lib/route-types";

async function main(): Promise<void> {
  const appRoot = process.cwd();
  const committed = path.join(appRoot, ROUTE_TYPES_PATH);
  const expected = await generateRouteTypes(appRoot);
  if (!process.argv.includes("--check")) {
    writeFileSync(committed, expected);
    return;
  }
  if (readFileSync(committed, "utf8") !== expected) {
    process.stderr.write(`${ROUTE_TYPES_PATH} is out of date with the screens. Run: pnpm run routes:generate\n`);
    process.exitCode = 1;
  }
}

void main();
