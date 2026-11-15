import { screen } from "expo-router/testing-library";
import * as React from "react";

import { PERMISSION, type CapabilitySlug } from "@/shared";
import { createTestRuntime, renderInApp } from "../../../../../test/app-harness";
import SettingsScreen from "../../../../app/(app)/settings/index";
import { SessionCapabilitiesProvider } from "../../../../features/authorization/facade";
import { sessionActions } from "../../../../features/session/actions";

/** Settings as the app shell gives it: under the session's capabilities. */
function SettingsUnderSession(): React.JSX.Element {
  return (
    <SessionCapabilitiesProvider>
      <SettingsScreen />
    </SessionCapabilitiesProvider>
  );
}

async function renderSettingsFor(capabilities: readonly CapabilitySlug[]): Promise<void> {
  const runtime = createTestRuntime();
  runtime.sessionStore.dispatch(
    sessionActions.signedIn({ fullName: "Ada Lovelace", email: "ada@example.com", capabilities })
  );
  await renderInApp(runtime, { "settings/index": SettingsUnderSession }, "/settings");
}

describe("Settings (§10.9) — rows gated as the drawer gates them", () => {
  it("names the build type under About", async () => {
    await renderSettingsFor([]);
    expect(screen.getByLabelText("Build type: Development build")).toBeOnTheScreen();
  });

  it("shows a role holding everything its devices, documents and gallery", async () => {
    await renderSettingsFor([
      PERMISSION.SESSION.LIST,
      PERMISSION.REPORT.READ,
      PERMISSION.REDEMPTION.CREATE,
      PERMISSION.DEVTOOLS.READ,
    ]);

    expect(screen.getByRole("button", { name: "Signed-in devices" })).toBeOnTheScreen();
    expect(screen.getByText("PDF viewer")).toBeOnTheScreen();
    expect(screen.getByText("QR scanner")).toBeOnTheScreen();
    expect(screen.getByText("Components")).toBeOnTheScreen();
  });

  it("hides the rows a role may not see, and a group left empty", async () => {
    await renderSettingsFor([PERMISSION.REDEMPTION.CREATE]);

    expect(screen.getByText("Security")).toBeOnTheScreen();
    expect(screen.queryByRole("button", { name: "Signed-in devices" })).toBeNull();
    expect(screen.queryByText("PDF viewer")).toBeNull();
    expect(screen.getByText("QR scanner")).toBeOnTheScreen();
    expect(screen.queryByText("Components")).toBeNull();
  });

  it("drops the Documents group for a role that may open neither document screen", async () => {
    await renderSettingsFor([]);

    expect(screen.queryByRole("header", { name: "Documents" })).toBeNull();
  });
});
