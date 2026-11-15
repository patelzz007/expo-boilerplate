import { QueryClientProvider } from "@tanstack/react-query";
import { Slot } from "expo-router";
import { act, fireEvent, renderRouter, screen } from "expo-router/testing-library";
import * as React from "react";
import { Text } from "react-native";

import { PAGE_CHANGE_MS } from "@/ui/lib/motion";
import { AppProviders, createTestRuntime } from "../../../../test/app-harness";
import AppTabsLayout from "../../../app/(app)/_layout";
import * as HomeLayoutModule from "../../../app/(app)/(home)/_layout";
import * as ProfileLayoutModule from "../../../app/(app)/profile/_layout";
import * as SettingsLayoutModule from "../../../app/(app)/settings/_layout";
import { SampleInboxProvider } from "../../../contexts/notifications";
import { PreferencesStoreProvider } from "../../../features/preferences/facade";
import { SessionStoreProvider } from "../../../features/session/facade";
import { ReadyRuntimeProvider } from "../../../runtime/runtime-context";

/** Past the switch away: the tab left behind is frozen by then (features/navigation/freeze-hidden-tab). */
const FROZEN_MS = PAGE_CHANGE_MS * 4;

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

/** The app's routes; Home, Profile and Settings are stacks (Settings, then Appearance or Notifications). */
const ROUTES = {
  _layout: RootLayout,
  "(app)/_layout": AppTabsLayout,
  "(app)/(home)/_layout": HomeLayoutModule,
  "(app)/(home)/index": marker("home screen"),
  "(app)/analytics": marker("analytics screen"),
  "(app)/search": marker("search screen"),
  "(app)/profile/_layout": ProfileLayoutModule,
  "(app)/profile/index": marker("profile screen"),
  "(app)/settings/_layout": SettingsLayoutModule,
  "(app)/settings/index": marker("settings screen"),
  "(app)/settings/appearance": marker("appearance screen"),
  "(app)/settings/notifications": marker("notifications screen"),
};

async function renderOnAppearance(): Promise<void> {
  await renderRouter(ROUTES, { initialUrl: "/settings/appearance" });
  expect(await screen.findByText("appearance screen")).toBeOnTheScreen();
}

async function settle(): Promise<void> {
  await act(async (): Promise<void> => {
    await jest.advanceTimersByTimeAsync(FROZEN_MS);
  });
}

describe("a tab's own stack", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("is back at its first screen when the tab is shown again, even after it was frozen out of sight", async () => {
    await renderOnAppearance();
    await fireEvent.press(screen.getByTestId("tab-(home)"));
    await settle();
    await fireEvent.press(screen.getByTestId("tab-settings"));
    await settle();
    expect(screen.getByText("settings screen")).toBeOnTheScreen();
    expect(screen.queryByText("appearance screen")).toBeNull();
  });

  it("goes back to its first screen when its tab is pressed again", async () => {
    await renderOnAppearance();
    await fireEvent.press(screen.getByTestId("tab-settings"));
    await settle();
    expect(screen.getByText("settings screen")).toBeOnTheScreen();
  });

  it("goes back to Settings when its tab is pressed on the notifications the header bell opened from another tab", async () => {
    await renderRouter(ROUTES, { initialUrl: "/" });
    await fireEvent.press(await screen.findByTestId("app-header-notifications"));
    await settle();
    expect(screen.getByText("notifications screen")).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId("tab-settings"));
    await settle();
    expect(screen.getByText("settings screen")).toBeOnTheScreen();
  });

  it("resets the stack left on a deeper screen and leaves single-screen tabs alone, with no unhandled POP_TO_TOP", async () => {
    const errors = jest.spyOn(console, "error");
    await renderOnAppearance();
    await fireEvent.press(screen.getByTestId("tab-analytics"));
    await settle();
    await fireEvent.press(screen.getByTestId("tab-search"));
    await settle();
    expect(screen.getByText("search screen")).toBeOnTheScreen();
    const logged = errors.mock.calls.flat().join("\n");
    errors.mockRestore();
    expect(logged).not.toContain("POP_TO_TOP");
  });
});
