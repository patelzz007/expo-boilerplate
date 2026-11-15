import { QueryClientProvider } from "@tanstack/react-query";
import { Slot } from "expo-router";
import { fireEvent, renderRouter, screen, within } from "expo-router/testing-library";
import * as React from "react";

import { AppProviders, createTestRuntime } from "../../../../../test/app-harness";
import AppearanceScreen from "../../../../app/(app)/settings/appearance";
import { PreferencesStoreProvider } from "../../../../features/preferences/facade";
import { SessionStoreProvider } from "../../../../features/session/facade";
import type { ThemePreference } from "../../../../lib/secure-store";
import type { ReadyAppRuntime } from "../../../../runtime/app-runtime";
import { ReadyRuntimeProvider } from "../../../../runtime/runtime-context";

/** The Appearance screen in a route tree, on a runtime whose theme application the test watches. */
async function renderAppearance(runtime: ReadyAppRuntime): Promise<void> {
  function RootLayout(): React.JSX.Element {
    return (
      <ReadyRuntimeProvider runtime={runtime}>
        <QueryClientProvider client={runtime.queryClient}>
          <SessionStoreProvider store={runtime.sessionStore}>
            <PreferencesStoreProvider store={runtime.preferencesStore}>
              <AppProviders>
                <Slot />
              </AppProviders>
            </PreferencesStoreProvider>
          </SessionStoreProvider>
        </QueryClientProvider>
      </ReadyRuntimeProvider>
    );
  }
  await renderRouter(
    { _layout: RootLayout, "settings/appearance": AppearanceScreen },
    { initialUrl: "/settings/appearance" }
  );
}

describe("Appearance (§10.9)", () => {
  it("applies the choice on the tap itself, says so, and keeps it", async () => {
    const applyTheme = jest.fn<void, [ThemePreference]>();
    const runtime = createTestRuntime({ applyTheme });
    await renderAppearance(runtime);

    expect(screen.getByRole("radio", { name: "System" })).toBeChecked();
    await fireEvent.press(screen.getByRole("radio", { name: "Dark" }));

    // Instant (6.7): the dot AND the theme answer the tap itself, with no wait for a frame or a fade.
    expect(screen.getByRole("radio", { name: "Dark" })).toBeChecked();
    expect(applyTheme).toHaveBeenLastCalledWith("dark");
    expect(within(screen.getByTestId("app-toast")).getByText("Theme set to Dark.")).toBeOnTheScreen();
    expect(runtime.preferencesStore.getState().theme).toBe("dark");
  });

  it("does nothing when the chosen theme is tapped again", async () => {
    const applyTheme = jest.fn<void, [ThemePreference]>();
    await renderAppearance(createTestRuntime({ applyTheme }));

    await fireEvent.press(screen.getByRole("radio", { name: "System" }));

    expect(applyTheme).not.toHaveBeenCalled();
    expect(screen.queryByTestId("app-toast")).toBeNull();
  });
});
