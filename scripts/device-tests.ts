// ============================================
// scripts/device-tests.ts — `pnpm e2e:device [-- <maestro test options>]` (enhancement 3.7)
// ============================================
// Runs the Maestro flows (.maestro/) against the boilerplate in Expo Go on a connected phone or emulator.
// Start Metro first (`pnpm start --port 8082`, or the port in METRO_PORT); this links the phone to it over
// USB, then runs the flows. Needs Maestro (`brew install mobile-dev-inc/tap/maestro`) and Expo Go.

/// <reference types="node" />

import { spawnSync } from "node:child_process";

import { extraArgsOf, maestroArgs, maestroEnv, metroLinkArgs, metroPortOf } from "./lib/device-tests";

const port = metroPortOf(process.env);
const link = spawnSync("adb", metroLinkArgs(port), { stdio: "inherit" });
if (link.status !== 0) {
  process.stderr.write(
    `Couldn't link the phone to Metro on port ${String(port)} over USB (adb reverse): is it connected?\n`
  );
  process.exit(link.status ?? 1);
}
const run = spawnSync("maestro", maestroArgs(port, extraArgsOf(process.argv.slice(2))), {
  stdio: "inherit",
  env: maestroEnv(process.env),
});
process.exit(run.status ?? 1);
