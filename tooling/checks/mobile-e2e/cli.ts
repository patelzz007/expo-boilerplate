#!/usr/bin/env node
/**
 * `pnpm test:e2e [-- --skip-build] [-- <maestro options>]`: the Maestro flows against a release build on an Android
 * emulator (mobile-e2e.ts). Needs the Android SDK (adb, emulator), Java 17 and Maestro; uses a running emulator or
 * boots one (ANDROID_AVD names which). `--skip-build` reuses the last release APK.
 */
import { spawn, spawnSync } from "node:child_process";
import path from "node:path";

import { emulatorBinary, parseE2eArgs, runMobileE2e, type E2eHost } from "./mobile-e2e.ts";

const REPO_ROOT = path.resolve(import.meta.dirname, "../../..");
const EMULATOR = emulatorBinary(process.env);
/** The host's commands, the emulator's from the SDK when it isn't on PATH. */
const binary = (command: string): string => (command === "emulator" ? EMULATOR : command);

const host: E2eHost = {
  run: (command, args, options = {}) =>
    spawnSync(binary(command), args, {
      cwd: options.cwd ?? REPO_ROOT,
      env: options.env ?? process.env,
      stdio: "inherit",
    }).status ?? 1,
  read: (command, args) => spawnSync(binary(command), args, { cwd: REPO_ROOT, encoding: "utf8" }).stdout,
  startEmulator: (avd) => {
    spawn(EMULATOR, ["-avd", avd, "-no-window", "-no-audio", "-no-boot-anim", "-no-snapshot-save"], {
      detached: true,
      stdio: "ignore",
    }).unref();
  },
  sleep: (ms) =>
    new Promise((resolve) => {
      setTimeout(resolve, ms);
    }),
  now: () => Date.now(),
  log: (text) => {
    process.stdout.write(`test:e2e: ${text}\n`);
  },
};

const { skipBuild, maestro } = parseE2eArgs(process.argv.slice(2));
process.exitCode = await runMobileE2e(host, {
  skipBuild,
  maestro,
  avd: process.env.ANDROID_AVD,
  repoRoot: REPO_ROOT,
  env: process.env,
});
