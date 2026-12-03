// `pnpm test:e2e` (cli.ts): the Maestro flows (.maestro/) against a RELEASE build of the app on an Android emulator,
// the way the starter kit's mobile nightly runs them. It uses an emulator already running, or boots one headless (and
// shuts it down after); a phone on USB is never used, so a phone in someone's hand is left alone. The build is an
// internal test build: EXPO_PUBLIC_SHOW_DEMO_ACCOUNT=true puts the demo login the flows sign in with into it.
// Everything that touches a device or a process goes through `E2eHost`, so the order of things is unit-tested.
import { z } from "zod";

import { formatDuration } from "../shared/format-duration.ts";

/** One line of `adb devices`. */
export interface AdbDevice {
  readonly serial: string;
  /** `device` once it is up; `offline`, `unauthorized` or `booting` before. */
  readonly state: string;
}

/** What the run needs from the machine. */
export interface E2eHost {
  /** Runs a command with its output shown; returns its exit code. */
  readonly run: (
    command: string,
    args: readonly string[],
    options?: { readonly cwd?: string; readonly env?: NodeJS.ProcessEnv }
  ) => number;
  /** Runs a command and gives what it printed (empty when it fails). */
  readonly read: (command: string, args: readonly string[]) => string;
  /** Starts an emulator in the background, headless. */
  readonly startEmulator: (avd: string) => void;
  readonly sleep: (ms: number) => Promise<void>;
  readonly now: () => number;
  readonly log: (text: string) => void;
}

export interface MobileE2eOptions {
  /** Reuse the last release APK instead of building one. */
  readonly skipBuild: boolean;
  /** Maestro's own options (`--include-tags smoke`, `--format junit --output …`). */
  readonly maestro: readonly string[];
  /** The emulator to boot when none is running; the first one listed when undefined. */
  readonly avd: string | undefined;
  readonly repoRoot: string;
  readonly env: NodeJS.ProcessEnv;
}

/** Where Gradle writes the release APK. */
export const RELEASE_APK = "android/app/build/outputs/apk/release/app-release.apk";
/** The test build's own switches (.env.example → EXPO_PUBLIC_SHOW_DEMO_ACCOUNT: internal test builds only). */
export const TEST_BUILD_ENV = { EXPO_PUBLIC_SHOW_DEMO_ACCOUNT: "true" };
/** A cold emulator boot takes a minute or two; past this something is wrong. */
export const BOOT_TIMEOUT_MS = 300_000;
export const BOOT_POLL_MS = 2000;
/**
 * The task that bundles the app's JavaScript into the APK. Run again every time: Gradle doesn't know the bundle depends on
 * EXPO_PUBLIC_* variables, and would keep a bundle built without the demo login.
 */
const BUNDLE_TASK = "createBundleReleaseJsAndAssets";
const EMULATOR_PREFIX = "emulator-";
const FAILED = 1;

/** Maestro without its anonymous analytics or upsell notices, as `pnpm e2e:device` runs it (scripts/lib/device-tests.ts). */
export const MAESTRO_SETTINGS = { MAESTRO_CLI_NO_ANALYTICS: "1", MAESTRO_CLI_ANALYSIS_NOTIFICATION_DISABLED: "true" };

/** `expo config --json --type public`: the resolved app config, of which only the Android package matters here. */
const ExpoConfigSchema = z.object({ android: z.object({ package: z.string().min(1) }) });

/** The installed app's id, from Expo's resolved config (app.config.ts → MOBILE_BUNDLE_ID, .env applied); undefined when unreadable. */
export function appIdOf(expoConfigJson: string): string | undefined {
  try {
    const parsed = ExpoConfigSchema.safeParse(JSON.parse(expoConfigJson));
    return parsed.success ? parsed.data.android.package : undefined;
  } catch {
    return undefined;
  }
}

/** Expo's resolved config, read the way a build reads it. */
export const EXPO_CONFIG_ARGS = ["exec", "expo", "config", "--json", "--type", "public"];

/** The emulator binary: under the SDK the environment names (ANDROID_HOME, or the older ANDROID_SDK_ROOT), else on PATH. */
export function emulatorBinary(env: NodeJS.ProcessEnv): string {
  const sdk = env.ANDROID_HOME ?? env.ANDROID_SDK_ROOT;
  return sdk === undefined ? "emulator" : `${sdk}/emulator/emulator`;
}

/** The devices `adb devices` lists, its heading left out. */
export function parseAdbDevices(output: string): readonly AdbDevice[] {
  return output.split("\n").flatMap((line) => {
    const [serial, state] = line.trim().split(/\s+/u);
    return serial === undefined || state === undefined || line.startsWith("List of devices") ? [] : [{ serial, state }];
  });
}

/** The first emulator that is up; a phone on USB never counts. */
export function runningEmulator(devices: readonly AdbDevice[]): string | undefined {
  return devices.find((device) => device.serial.startsWith(EMULATOR_PREFIX) && device.state === "device")?.serial;
}

/** The emulator to boot: the one asked for when it exists, else the first `emulator -list-avds` names. */
export function chooseAvd(listOutput: string, preferred: string | undefined): string | undefined {
  const avds = listOutput
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("INFO"));
  return preferred !== undefined && avds.includes(preferred) ? preferred : avds.at(0);
}

/** `maestro`'s arguments: the emulator, every flow, the installed app (not Expo Go), then the caller's own options. */
export function maestroArgs(serial: string, appId: string, extra: readonly string[]): readonly string[] {
  return ["--device", serial, "test", ".maestro", "-e", `APP_ID=${appId}`, "-e", "EXPO_GO=false", ...extra];
}

/** `--skip-build` is this tool's; everything else (pnpm's `--` dropped) goes to Maestro. */
export function parseE2eArgs(argv: readonly string[]): {
  readonly skipBuild: boolean;
  readonly maestro: readonly string[];
} {
  return {
    skipBuild: argv.includes("--skip-build"),
    maestro: argv.filter((argument) => argument !== "--skip-build" && argument !== "--"),
  };
}

/** Waits for an emulator to be up and finished booting; its serial, or undefined when the time runs out. */
async function waitForBoot(host: E2eHost): Promise<string | undefined> {
  const deadline = host.now() + BOOT_TIMEOUT_MS;
  while (host.now() < deadline) {
    const serial = runningEmulator(parseAdbDevices(host.read("adb", ["devices"])));
    if (
      serial !== undefined &&
      host.read("adb", ["-s", serial, "shell", "getprop", "sys.boot_completed"]).trim() === "1"
    ) {
      return serial;
    }
    await host.sleep(BOOT_POLL_MS);
  }
  return undefined;
}

/** The emulator to test on, and whether this run booted it (and so shuts it down). */
async function emulatorFor(
  host: E2eHost,
  avd: string | undefined
): Promise<{ readonly serial: string; readonly booted: boolean } | undefined> {
  const running = runningEmulator(parseAdbDevices(host.read("adb", ["devices"])));
  if (running !== undefined) {
    host.log(`Using the running emulator ${running}.`);
    return { serial: running, booted: false };
  }
  const chosen = chooseAvd(host.read("emulator", ["-list-avds"]), avd);
  if (chosen === undefined) {
    host.log(
      "No Android emulator to boot: create one in Android Studio (Device Manager), or start one, then run this again."
    );
    return undefined;
  }
  host.log(`Booting the ${chosen} emulator (headless)…`);
  host.startEmulator(chosen);
  const serial = await waitForBoot(host);
  if (serial === undefined) {
    host.log(`The ${chosen} emulator didn't finish booting within ${formatDuration(BOOT_TIMEOUT_MS)}.`);
  }
  return serial === undefined ? undefined : { serial, booted: true };
}

/** Each step in turn; the first that fails stops the run. */
function runSteps(steps: readonly (() => number)[]): number {
  for (const step of steps) {
    const code = step();
    if (code !== 0) {
      return code;
    }
  }
  return 0;
}

/** Builds (unless told not to), installs and runs the flows; 0 when every flow passes. */
export async function runMobileE2e(host: E2eHost, options: MobileE2eOptions): Promise<number> {
  const { skipBuild, maestro, avd, repoRoot, env } = options;
  const appId = appIdOf(host.read("pnpm", EXPO_CONFIG_ARGS));
  if (appId === undefined) {
    host.log("Couldn't read the app's Android package from `expo config`: run `pnpm exec expo config` to see why.");
    return FAILED;
  }
  const emulator = await emulatorFor(host, avd);
  if (emulator === undefined) {
    return FAILED;
  }
  const { serial, booted } = emulator;
  const buildEnv = { ...env, ...TEST_BUILD_ENV };
  try {
    return runSteps([
      ...(skipBuild
        ? []
        : [
            () =>
              host.run("pnpm", ["exec", "expo", "prebuild", "--platform", "android", "--no-install"], {
                cwd: repoRoot,
                env: buildEnv,
              }),
            () =>
              host.run("./gradlew", [BUNDLE_TASK, "--rerun", "assembleRelease"], {
                cwd: `${repoRoot}/android`,
                env: buildEnv,
              }),
          ]),
      () => host.run("adb", ["-s", serial, "install", "-r", `${repoRoot}/${RELEASE_APK}`]),
      () =>
        host.run("maestro", maestroArgs(serial, appId, maestro), {
          cwd: repoRoot,
          env: { ...env, ...MAESTRO_SETTINGS },
        }),
    ]);
  } finally {
    if (booted) {
      host.log(`Shutting down the emulator ${serial}.`);
      host.run("adb", ["-s", serial, "emu", "kill"]);
    }
  }
}
