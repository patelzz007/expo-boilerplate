import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { APP_TABS } from "../../src/features/navigation/app-tabs";

// The Maestro flows (.maestro/) tap tabs by their test id (`tab-<name>`, app-tab-bar.tsx). Nothing else runs them on
// every change, so a renamed tab used to break a flow silently: Home became the `(home)` group while sign-in.yaml still
// tapped `tab-index` (found 2026-12-03, the first `pnpm test:e2e` run). Each id a flow names must match a real tab.

const FLOWS_DIR = path.resolve(__dirname, "../../.maestro");
/** `id: "tab-settings"` or `id: 'tab-\(home\)'`: a flow's tab id, a regular expression as Maestro reads it. */
const TAB_ID = /^\s*id:\s*["'](?<pattern>tab-[^"']+)["']\s*$/gmu;

function flowTabIds(): readonly { readonly flow: string; readonly pattern: string }[] {
  return readdirSync(FLOWS_DIR)
    .filter((name: string): boolean => name.endsWith(".yaml"))
    .flatMap((flow: string) =>
      [...readFileSync(path.join(FLOWS_DIR, flow), "utf8").matchAll(TAB_ID)].flatMap((match: RegExpExecArray) => [
        { flow, pattern: match.groups?.pattern ?? "" },
      ])
    );
}

describe("the Maestro flows' tab ids", () => {
  it("are found in the flows", () => {
    expect(flowTabIds().map((item) => `${item.flow} ${item.pattern}`)).toEqual([
      "scan.yaml tab-settings",
      "settings.yaml tab-settings",
      "sign-in.yaml tab-\\(home\\)",
    ]);
  });

  it("each match exactly one of the app's tabs", () => {
    const testIds = APP_TABS.map((tab): string => `tab-${tab.name}`);

    for (const { flow, pattern } of flowTabIds()) {
      const whole = new RegExp(`^(?:${pattern})$`, "u");
      expect({ flow, pattern, matches: testIds.filter((id: string): boolean => whole.test(id)).length }).toEqual({
        flow,
        pattern,
        matches: 1,
      });
    }
  });
});
