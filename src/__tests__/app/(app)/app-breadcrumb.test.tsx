import { QueryClientProvider } from "@tanstack/react-query";
import { Slot } from "expo-router";
import { fireEvent, renderRouter, screen, within } from "expo-router/testing-library";
import * as React from "react";
import { Text } from "react-native";

import { AppProviders, createTestRuntime } from "../../../../test/app-harness";
import AppTabsLayout from "../../../app/(app)/_layout";
// The whole modules: the router reads `unstable_settings` (the first screen of each stack) from them, as in the app.
import * as HomeLayoutModule from "../../../app/(app)/(home)/_layout";
import * as SettingsLayoutModule from "../../../app/(app)/settings/_layout";
import { SampleInboxProvider } from "../../../contexts/notifications";
import { PreferencesStoreProvider } from "../../../features/preferences/facade";
import { SessionStoreProvider } from "../../../features/session/facade";
import { ReadyRuntimeProvider } from "../../../runtime/runtime-context";

function marker(name: string): () => React.JSX.Element {
  return function Marker(): React.JSX.Element {
    return <Text>{name}</Text>;
  };
}

const runtime = createTestRuntime();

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

const ROUTES = {
  _layout: RootLayout,
  "(app)/_layout": AppTabsLayout,
  "(app)/(home)/_layout": HomeLayoutModule,
  "(app)/(home)/index": marker("home screen"),
  "(app)/settings/_layout": SettingsLayoutModule,
  "(app)/settings/index": marker("settings screen"),
  "(app)/settings/appearance": marker("appearance screen"),
  "(app)/settings/notifications": marker("notifications screen"),
};

describe("the header's breadcrumb (the web's trail, on the phone)", () => {
  it("shows no trail on a tab's first screen, its subtitle instead: one level would only repeat the title", async () => {
    await renderRouter(ROUTES, { initialUrl: "/settings" });
    await screen.findByText("settings screen");
    expect(screen.queryByTestId("app-breadcrumb")).toBeNull();
    expect(screen.getByTestId("app-header-subtitle")).toBeOnTheScreen();
  });

  it("says where a drawer screen sits, in the subtitle's place: its section and the branches above it", async () => {
    await renderRouter(ROUTES, { initialUrl: "/settings/appearance" });
    await screen.findByText("appearance screen");
    const trail = within(await screen.findByTestId("app-breadcrumb"));
    expect(trail.getByText("Preferences")).toBeOnTheScreen();
    expect(trail.getByText("Display")).toBeOnTheScreen();
    expect(trail.getByText("Appearance")).toBeOnTheScreen();
    // A section or a branch is where the screen sits, not a screen to open.
    expect(trail.queryByRole("link")).toBeNull();
    expect(screen.queryByTestId("app-header-subtitle")).toBeNull();
  });

  it("goes back up to a level above the screen", async () => {
    await renderRouter(ROUTES, { initialUrl: "/settings/notifications" });
    await screen.findByText("notifications screen");
    const trail = within(await screen.findByTestId("app-breadcrumb"));

    await fireEvent.press(trail.getByRole("link", { name: "Settings" }));

    expect(await screen.findByText("settings screen")).toBeOnTheScreen();
    expect(screen).toHavePathname("/settings");
  });
});
