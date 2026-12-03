import {
  DEFAULT_METRO_PORT,
  EXPO_GO_APP_ID,
  extraArgsOf,
  maestroArgs,
  maestroEnv,
  metroLinkArgs,
  metroPortOf,
} from "../device-tests";

describe("device tests", () => {
  it("opens Metro on 8082 unless METRO_PORT names another port, and refuses anything that is not a port", () => {
    expect(metroPortOf({})).toBe(DEFAULT_METRO_PORT);
    expect(metroPortOf({ METRO_PORT: "8090" })).toBe(8090);
    expect(() => metroPortOf({ METRO_PORT: "metro" })).toThrow();
    expect(() => metroPortOf({ METRO_PORT: "70000" })).toThrow();
  });

  it("runs every flow in Expo Go with the Metro port, then the caller's own options", () => {
    expect(maestroArgs(8082, ["--include-tags", "smoke"])).toEqual([
      "test",
      ".maestro",
      "-e",
      `APP_ID=${EXPO_GO_APP_ID}`,
      "-e",
      "METRO_PORT=8082",
      "-e",
      "EXPO_GO=true",
      "--include-tags",
      "smoke",
    ]);
  });

  it("keeps the caller's environment and turns Maestro's analytics off", () => {
    expect(maestroEnv({ PATH: "/bin" })).toEqual({
      PATH: "/bin",
      MAESTRO_CLI_NO_ANALYTICS: "1",
      MAESTRO_CLI_ANALYSIS_NOTIFICATION_DISABLED: "true",
    });
  });

  it("links the phone's Metro port to this machine's", () => {
    expect(metroLinkArgs(8082)).toEqual(["reverse", "tcp:8082", "tcp:8082"]);
  });

  it("drops the -- separator pnpm passes through", () => {
    expect(extraArgsOf(["--", "--include-tags", "smoke"])).toEqual(["--include-tags", "smoke"]);
  });
});
