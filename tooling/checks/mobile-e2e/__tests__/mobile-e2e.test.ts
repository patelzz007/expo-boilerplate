import { describe, expect, it } from "vitest";

import {
  appIdOf,
  BOOT_POLL_MS,
  BOOT_TIMEOUT_MS,
  chooseAvd,
  emulatorBinary,
  maestroArgs,
  parseAdbDevices,
  parseE2eArgs,
  RELEASE_APK,
  runMobileE2e,
  runningEmulator,
  type E2eHost,
  type MobileE2eOptions,
} from "../mobile-e2e.ts";

const CONFIG = JSON.stringify({ name: "hello-world", android: { package: "com.bishen.helloworld" } });
const ROOT = "/repo";
const OPTIONS: MobileE2eOptions = {
  skipBuild: false,
  maestro: ["--include-tags", "smoke"],
  avd: undefined,
  repoRoot: ROOT,
  env: { PATH: "/bin" },
};

interface FakeMachine {
  /** What each read answers, by command line: in turn, the last answer from then on. */
  readonly reads?: Readonly<Record<string, readonly string[]>>;
  /** The exit code of each run, by command; 0 otherwise. */
  readonly codes?: Readonly<Record<string, number>>;
}

interface Recorded {
  readonly host: E2eHost;
  readonly runs: string[];
  readonly envs: NodeJS.ProcessEnv[];
  readonly logs: string[];
  readonly booted: string[];
}

function fakeHost({ reads = {}, codes = {} }: FakeMachine): Recorded {
  const runs: string[] = [];
  const envs: NodeJS.ProcessEnv[] = [];
  const logs: string[] = [];
  const booted: string[] = [];
  const asked = new Map<string, number>();
  let clock = 0;
  const host: E2eHost = {
    run: (command, args, options) => {
      runs.push([command, ...args].join(" "));
      envs.push(options?.env ?? {});
      return codes[command] ?? 0;
    },
    read: (command, args) => {
      const key = [command, ...args].join(" ");
      const answers = reads[key] ?? [];
      const turn = asked.get(key) ?? 0;
      asked.set(key, turn + 1);
      return answers.at(Math.min(turn, answers.length - 1)) ?? "";
    },
    startEmulator: (avd) => {
      booted.push(avd);
    },
    sleep: (ms) => {
      clock += ms;
      return Promise.resolve();
    },
    now: () => clock,
    log: (text) => {
      logs.push(text);
    },
  };
  return { host, runs, envs, logs, booted };
}

const EXPO_CONFIG = "pnpm exec expo config --json --type public";
const RUNNING = "List of devices attached\nemulator-5554\tdevice\n";

describe("reading the machine", () => {
  it("lists adb's devices, its heading and blank lines left out", () => {
    expect(parseAdbDevices("List of devices attached\nR58N\tdevice\nemulator-5556\toffline\n\n")).toStrictEqual([
      { serial: "R58N", state: "device" },
      { serial: "emulator-5556", state: "offline" },
    ]);
  });

  it("uses an emulator that is up, never a phone", () => {
    expect(runningEmulator(parseAdbDevices("R58N\tdevice\nemulator-5556\toffline\nemulator-5554\tdevice"))).toBe(
      "emulator-5554"
    );
    expect(runningEmulator(parseAdbDevices("R58N\tdevice"))).toBeUndefined();
  });

  it("boots the emulator asked for when it exists, else the first one listed", () => {
    const list = "INFO    | Storing crashdata in: /tmp\nMedium_Phone_API_36.1\nPixel_9_Pro_XL\n";

    expect(chooseAvd(list, "Pixel_9_Pro_XL")).toBe("Pixel_9_Pro_XL");
    expect(chooseAvd(list, "Nexus")).toBe("Medium_Phone_API_36.1");
    expect(chooseAvd(list, undefined)).toBe("Medium_Phone_API_36.1");
    expect(chooseAvd("", undefined)).toBeUndefined();
  });

  it("reads the app's id from Expo's config, and nothing from what isn't one", () => {
    expect(appIdOf(CONFIG)).toBe("com.bishen.helloworld");
    expect(appIdOf("{}")).toBeUndefined();
    expect(appIdOf("not json")).toBeUndefined();
  });

  it("finds the emulator under the SDK, or on PATH", () => {
    expect(emulatorBinary({ ANDROID_HOME: "/sdk" })).toBe("/sdk/emulator/emulator");
    expect(emulatorBinary({ ANDROID_SDK_ROOT: "/old" })).toBe("/old/emulator/emulator");
    expect(emulatorBinary({})).toBe("emulator");
  });
});

describe("arguments", () => {
  it("keeps --skip-build for itself and hands the rest to Maestro, pnpm's -- dropped", () => {
    expect(parseE2eArgs(["--", "--skip-build", "--format", "junit"])).toStrictEqual({
      skipBuild: true,
      maestro: ["--format", "junit"],
    });
    expect(parseE2eArgs([])).toStrictEqual({ skipBuild: false, maestro: [] });
  });

  it("runs every flow on the emulator, in the installed app rather than Expo Go", () => {
    expect(maestroArgs("emulator-5554", "com.example", ["--include-tags", "smoke"])).toStrictEqual([
      "--device",
      "emulator-5554",
      "test",
      ".maestro",
      "-e",
      "APP_ID=com.example",
      "-e",
      "EXPO_GO=false",
      "--include-tags",
      "smoke",
    ]);
  });
});

describe("runMobileE2e", () => {
  it("builds the test APK, installs it and runs the flows on the running emulator, which it leaves running", async () => {
    const machine = fakeHost({ reads: { [EXPO_CONFIG]: [CONFIG], "adb devices": [RUNNING] } });

    expect(await runMobileE2e(machine.host, OPTIONS)).toBe(0);
    expect(machine.runs).toStrictEqual([
      "pnpm exec expo prebuild --platform android --no-install",
      "./gradlew createBundleReleaseJsAndAssets --rerun assembleRelease",
      `adb -s emulator-5554 install -r ${ROOT}/${RELEASE_APK}`,
      "maestro --device emulator-5554 test .maestro -e APP_ID=com.bishen.helloworld -e EXPO_GO=false --include-tags smoke",
    ]);
    expect(machine.envs.at(1)).toStrictEqual({ PATH: "/bin", EXPO_PUBLIC_SHOW_DEMO_ACCOUNT: "true" });
    expect(machine.envs.at(3)).toStrictEqual({
      PATH: "/bin",
      MAESTRO_CLI_NO_ANALYTICS: "1",
      MAESTRO_CLI_ANALYSIS_NOTIFICATION_DISABLED: "true",
    });
    expect(machine.logs).toStrictEqual(["Using the running emulator emulator-5554."]);
  });

  it("reuses the last APK when told to, and stops at the first step that fails", async () => {
    const skipping = fakeHost({ reads: { [EXPO_CONFIG]: [CONFIG], "adb devices": [RUNNING] }, codes: { adb: 4 } });

    expect(await runMobileE2e(skipping.host, { ...OPTIONS, skipBuild: true })).toBe(4);
    expect(skipping.runs).toStrictEqual([`adb -s emulator-5554 install -r ${ROOT}/${RELEASE_APK}`]);
  });

  it("boots an emulator when none is running, waits for it, and shuts it down after, even when a step fails", async () => {
    const machine = fakeHost({
      reads: {
        [EXPO_CONFIG]: [CONFIG],
        "adb devices": [RUNNING.replace("device\n", "offline\n"), RUNNING, RUNNING],
        "emulator -list-avds": ["Pixel_9_Pro_XL\n"],
        "adb -s emulator-5554 shell getprop sys.boot_completed": ["", "1\n"],
      },
      codes: { "./gradlew": 1 },
    });

    expect(await runMobileE2e(machine.host, OPTIONS)).toBe(1);
    expect(machine.booted).toStrictEqual(["Pixel_9_Pro_XL"]);
    expect(machine.runs.at(-1)).toBe("adb -s emulator-5554 emu kill");
    expect(machine.logs).toStrictEqual([
      "Booting the Pixel_9_Pro_XL emulator (headless)…",
      "Shutting down the emulator emulator-5554.",
    ]);
  });

  it("gives up on an emulator that never finishes booting", async () => {
    const machine = fakeHost({ reads: { [EXPO_CONFIG]: [CONFIG], "emulator -list-avds": ["Pixel_9_Pro_XL\n"] } });

    expect(await runMobileE2e(machine.host, OPTIONS)).toBe(1);
    expect(machine.runs).toStrictEqual([]);
    expect(machine.logs.at(-1)).toBe("The Pixel_9_Pro_XL emulator didn't finish booting within 5m 00s.");
    expect(BOOT_POLL_MS).toBeLessThan(BOOT_TIMEOUT_MS);
  });

  it("says what is missing: an emulator to boot, or the app's id", async () => {
    const noAvd = fakeHost({ reads: { [EXPO_CONFIG]: [CONFIG] } });
    const noConfig = fakeHost({});

    expect(await runMobileE2e(noAvd.host, OPTIONS)).toBe(1);
    expect(noAvd.logs.at(0)).toContain("No Android emulator to boot");
    expect(await runMobileE2e(noConfig.host, OPTIONS)).toBe(1);
    expect(noConfig.logs.at(0)).toContain("Couldn't read the app's Android package");
  });
});
