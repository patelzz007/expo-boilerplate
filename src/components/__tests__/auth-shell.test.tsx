import { render, screen, within } from "@testing-library/react-native";
import * as React from "react";
import { StatusBar, Text } from "react-native";

import { AppProviders } from "../../../test/app-harness";
import { AuthShell } from "../auth-shell";

describe("AuthShell", () => {
  it("shows the brand and the screen it frames", async () => {
    await render(
      <AppProviders>
        <AuthShell brandName="Acme" tagline="Sign in to pick up where you left off.">
          <Text>Welcome back</Text>
        </AuthShell>
      </AppProviders>
    );

    expect(screen.getByRole("header", { name: "Acme" })).toBeOnTheScreen();
    expect(screen.getByText("Welcome back")).toBeOnTheScreen();
  });

  it("prints which build is running under the tagline, and drops it while compact", async () => {
    const lines = ["Development build · Version 1.0.0"];
    const view = await render(
      <AppProviders>
        <AuthShell brandName="Acme" tagline="Sign in to pick up where you left off." buildLines={lines} testID="shell">
          <Text>Welcome back</Text>
        </AuthShell>
      </AppProviders>
    );

    expect(within(screen.getByTestId("shell-build")).getByText("Development build · Version 1.0.0")).toBeOnTheScreen();

    await view.rerender(
      <AppProviders>
        <AuthShell
          brandName="Acme"
          tagline="Sign in to pick up where you left off."
          buildLines={lines}
          compact
          testID="shell">
          <Text>Welcome back</Text>
        </AuthShell>
      </AppProviders>
    );
    expect(screen.queryByTestId("shell-build")).toBeNull();
  });

  it("asks for light status-bar icons, since the panel behind them is dark in every theme", async () => {
    const pushStatusBarStyle = jest.spyOn(StatusBar, "pushStackEntry");

    await render(
      <AppProviders>
        <AuthShell brandName="Acme" tagline="Sign in to pick up where you left off.">
          <Text>Welcome back</Text>
        </AuthShell>
      </AppProviders>
    );

    expect(pushStatusBarStyle).toHaveBeenCalledWith(expect.objectContaining({ barStyle: "light-content" }));
  });
});
