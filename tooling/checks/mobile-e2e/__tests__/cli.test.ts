import type { ChildProcess, SpawnSyncReturns } from "node:child_process";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { runCli, spawnResult, type CliRun } from "../../__tests__/cli-harness.ts";
import type * as MobileE2eModule from "../mobile-e2e.ts";
import type { E2eHost, MobileE2eOptions } from "../mobile-e2e.ts";

const e2e = vi.hoisted((): { calls: { host: E2eHost; options: MobileE2eOptions }[]; code: number } => ({
  calls: [],
  code: 0,
}));
vi.mock("../mobile-e2e.ts", async (importOriginal) => ({
  ...(await importOriginal<typeof MobileE2eModule>()),
  runMobileE2e: (host: E2eHost, options: MobileE2eOptions): Promise<number> => {
    e2e.calls.push({ host, options });
    return Promise.resolve(e2e.code);
  },
}));

const unref = vi.hoisted(() => vi.fn());
const spawn = vi.hoisted(() => vi.fn<(command: string, args: readonly string[]) => Pick<ChildProcess, "unref">>());
const spawnSync = vi.hoisted(() =>
  vi.fn<(command: string, args: readonly string[], options: object) => SpawnSyncReturns<string>>()
);
vi.mock("node:child_process", () => ({ spawn, spawnSync }));

const load = (): Promise<object> => import("../cli.ts");

async function hostOf(
  argv: readonly string[] = []
): Promise<{ readonly host: E2eHost; readonly options: MobileE2eOptions; readonly exitCode: CliRun["exitCode"] }> {
  const run = await runCli(load, argv);
  const call = e2e.calls.at(-1);
  if (call === undefined) {
    throw new Error("runMobileE2e was not called");
  }
  return { ...call, exitCode: run.exitCode };
}

describe("test:e2e cli", () => {
  beforeEach(() => {
    e2e.calls = [];
    spawnSync.mockReset();
    spawn.mockReset();
    spawn.mockReturnValue({ unref });
  });

  it("hands its arguments over and exits with the run's result", async () => {
    e2e.code = 3;

    const { options, exitCode } = await hostOf(["--", "--skip-build", "--include-tags", "smoke"]);

    expect(options).toMatchObject({ skipBuild: true, maestro: ["--include-tags", "smoke"] });
    expect(options.repoRoot).toMatch(/expo-boilerplate$/u);
    expect(exitCode).toBe(3);
  });

  it("runs commands with their output shown, reads others, and finds the emulator binary", async () => {
    e2e.code = 0;
    const { host } = await hostOf();
    spawnSync
      .mockReturnValueOnce(spawnResult(7))
      .mockReturnValueOnce(spawnResult(null))
      .mockReturnValueOnce(spawnResult(0, "List of devices"));

    expect(host.run("adb", ["devices"], { cwd: "/tmp", env: { A: "1" } })).toBe(7);
    expect(host.run("emulator", ["-list-avds"])).toBe(1);
    expect(host.read("adb", ["devices"])).toBe("List of devices");
    expect(spawnSync.mock.calls.at(0)).toStrictEqual([
      "adb",
      ["devices"],
      { cwd: "/tmp", env: { A: "1" }, stdio: "inherit" },
    ]);
    expect(spawnSync.mock.calls.at(1)?.at(0)).toMatch(/emulator$/u);
  });

  it("boots an emulator in the background, waits, tells the time and logs", async () => {
    const { host } = await hostOf();
    const write = vi.spyOn(process.stdout, "write").mockReturnValue(true);

    host.startEmulator("Pixel_9_Pro_XL");
    await host.sleep(1);
    host.log("hello");

    expect(spawn.mock.calls.at(0)?.at(1)).toStrictEqual([
      "-avd",
      "Pixel_9_Pro_XL",
      "-no-window",
      "-no-audio",
      "-no-boot-anim",
      "-no-snapshot-save",
    ]);
    expect(unref).toHaveBeenCalled();
    expect(host.now()).toBeGreaterThan(0);
    expect(write).toHaveBeenCalledWith("test:e2e: hello\n");
    write.mockRestore();
  });
});
