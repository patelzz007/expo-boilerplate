import { QueryClientProvider } from "@tanstack/react-query";
import { Slot } from "expo-router";
import { fireEvent, renderRouter, screen, within } from "expo-router/testing-library";
import * as React from "react";

import { PERMISSION, type CapabilitySlug } from "@/shared";
import { AppProviders, createTestRuntime, markerScreen, TEST_BUILD_IDENTITY } from "../../../../test/app-harness";
import { formatBuildMoment } from "../../../lib/build-identity";
import AppTabsLayout from "../../../app/(app)/_layout";
import * as HomeLayoutModule from "../../../app/(app)/(home)/_layout";
import * as SettingsLayoutModule from "../../../app/(app)/settings/_layout";
import { SampleInboxProvider } from "../../../contexts/notifications";
import { preferencesActions } from "../../../features/preferences/actions";
import { PreferencesStoreProvider } from "../../../features/preferences/facade";
import { sessionActions } from "../../../features/session/actions";
import { SessionStoreProvider } from "../../../features/session/facade";
import type { ReadyAppRuntime } from "../../../runtime/app-runtime";
import { ReadyRuntimeProvider } from "../../../runtime/runtime-context";

async function renderSignedIn(runtime: ReadyAppRuntime, capabilities: readonly CapabilitySlug[] = []): Promise<void> {
  runtime.sessionStore.dispatch(
    sessionActions.signedIn({ fullName: "Ada Lovelace", email: "ada@example.com", capabilities })
  );
  function RootLayout(): React.JSX.Element {
    return (
      <ReadyRuntimeProvider runtime={runtime}>
        <QueryClientProvider client={runtime.queryClient}>
          <SessionStoreProvider store={runtime.sessionStore}>
            <PreferencesStoreProvider store={runtime.preferencesStore}>
              <AppProviders>
                <SampleInboxProvider>
                  <Slot />
                </SampleInboxProvider>
              </AppProviders>
            </PreferencesStoreProvider>
          </SessionStoreProvider>
        </QueryClientProvider>
      </ReadyRuntimeProvider>
    );
  }
  await renderRouter(
    {
      _layout: RootLayout,
      "(app)/_layout": AppTabsLayout,
      "(app)/(home)/_layout": HomeLayoutModule,
      "(app)/(home)/index": markerScreen("home screen"),
      "(app)/settings/_layout": SettingsLayoutModule,
      "(app)/settings/index": markerScreen("settings screen"),
      "(app)/settings/app-lock": markerScreen("app-lock screen"),
      "(app)/settings/security": markerScreen("security screen"),
      "(app)/settings/devices": markerScreen("devices screen"),
      "(app)/settings/qr-scanner": markerScreen("qr-scanner screen"),
    },
    { initialUrl: "/" }
  );
}

async function openDrawer(): Promise<ReturnType<typeof within>> {
  await fireEvent.press(await screen.findByRole("button", { name: "Open menu" }));
  return within(screen.getByTestId("app-drawer-panel"));
}

describe("app drawer — the build line", () => {
  it("names the build type and version at its foot", async () => {
    await renderSignedIn(createTestRuntime());
    const drawer = await openDrawer();

    expect(
      within(drawer.getByTestId("app-drawer-build")).getByText("Development build · Version 1.0.0")
    ).toBeOnTheScreen();
  });

  it("adds when the code was built, once the build knows", async () => {
    const builtAt = new Date("2026-11-05T10:12:00Z");
    await renderSignedIn(
      createTestRuntime({ build: { ...TEST_BUILD_IDENTITY, kind: "local", runningUpdateCreatedAt: builtAt } })
    );
    const drawer = await openDrawer();

    const build = within(drawer.getByTestId("app-drawer-build"));
    expect(build.getByText("Local release build · Version 1.0.0")).toBeOnTheScreen();
    expect(build.getByText(`Built ${formatBuildMoment(builtAt, "en")}`)).toBeOnTheScreen();
  });
});

describe("app drawer — App lock (§11)", () => {
  it("shows the lock is off and opens the App lock screen", async () => {
    await renderSignedIn(createTestRuntime());
    const drawer = await openDrawer();

    await fireEvent.press(drawer.getByRole("button", { name: "App lock, Off" }));

    expect(await screen.findByText("app-lock screen")).toBeOnTheScreen();
  });

  it("shows the lock is on", async () => {
    const runtime = createTestRuntime();
    runtime.preferencesStore.dispatch(preferencesActions.appLockTurnedOn());
    await renderSignedIn(runtime);
    const drawer = await openDrawer();

    expect(drawer.getByRole("button", { name: "App lock, On" })).toBeOnTheScreen();
  });
});

describe("command palette (ADR 079)", () => {
  it("opens from the header's search button with the drawer's places, and goes to the one chosen", async () => {
    await renderSignedIn(createTestRuntime());

    await fireEvent.press(await screen.findByRole("button", { name: "Search" }));
    expect(await screen.findByRole("header", { name: "Go to" })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "App lock, Lock the app when you leave it" }));
    expect(await screen.findByText("app-lock screen")).toBeOnTheScreen();
  });

  it("narrows the places to what is typed", async () => {
    await renderSignedIn(createTestRuntime());
    await fireEvent.press(await screen.findByRole("button", { name: "Search" }));

    await fireEvent.changeText(screen.getByLabelText("Search the app"), "app lock");
    expect(screen.getByRole("button", { name: "App lock, Lock the app when you leave it" })).toBeOnTheScreen();
    expect(screen.queryByRole("header", { name: "Go to" })).toBeNull();
  });
});

describe("app drawer — nested entries, gated by the demo role (ADR 038)", () => {
  it("starts a branch folded, folds it open into a lined submenu, and opens the screen under it", async () => {
    await renderSignedIn(createTestRuntime(), [PERMISSION.SESSION.LIST]);
    const drawer = await openDrawer();

    expect(drawer.getByRole("button", { name: "Sign-in & security" })).toBeCollapsed();
    expect(drawer.queryByRole("button", { name: "Signed-in devices" })).toBeNull();

    await fireEvent.press(drawer.getByRole("button", { name: "Sign-in & security" }));
    expect(drawer.getByRole("button", { name: "Sign-in & security" })).toBeExpanded();
    expect(drawer.getByTestId("app-drawer-sign-in-and-security-rows")).toBeOnTheScreen();

    await fireEvent.press(drawer.getByRole("button", { name: "Signed-in devices" }));
    expect(await screen.findByText("devices screen")).toBeOnTheScreen();
  });

  it("folds a branch shut again", async () => {
    await renderSignedIn(createTestRuntime());
    const drawer = await openDrawer();

    await fireEvent.press(drawer.getByRole("button", { name: "Sign-in & security" }));
    await fireEvent.press(drawer.getByRole("button", { name: "Sign-in & security" }));

    expect(drawer.getByRole("button", { name: "Sign-in & security" })).toBeCollapsed();
    expect(drawer.queryByRole("button", { name: "Security" })).toBeNull();
  });

  it("hides what the role may not see: no devices, no documents for a session holding nothing", async () => {
    await renderSignedIn(createTestRuntime());
    const drawer = await openDrawer();
    await fireEvent.press(drawer.getByRole("button", { name: "Sign-in & security" }));

    expect(drawer.getByRole("button", { name: "Security" })).toBeOnTheScreen();
    expect(drawer.queryByRole("button", { name: "Signed-in devices" })).toBeNull();
    expect(drawer.queryByRole("header", { name: "Documents" })).toBeNull();
  });

  it("shows the QR scanner to a role that may redeem, and opens it", async () => {
    await renderSignedIn(createTestRuntime(), [PERMISSION.REDEMPTION.CREATE]);
    const drawer = await openDrawer();

    expect(drawer.getByRole("header", { name: "Documents" })).toBeOnTheScreen();
    expect(drawer.queryByRole("button", { name: "PDF viewer" })).toBeNull();
    await fireEvent.press(drawer.getByRole("button", { name: "QR scanner" }));
    expect(await screen.findByText("qr-scanner screen")).toBeOnTheScreen();
  });
});
