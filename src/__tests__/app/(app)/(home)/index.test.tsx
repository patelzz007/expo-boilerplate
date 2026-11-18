import { screen } from "expo-router/testing-library";
import * as React from "react";

import { createTestRuntime, renderInApp } from "../../../../../test/app-harness";
import HomeScreen from "../../../../app/(app)/(home)/index";
import { sessionActions } from "../../../../features/session/actions";
import { UrlStateProvider } from "../../../../lib/url-state/url-state-provider";

/** Home as the root layout gives it: under the app's URL state (its team list's page lives in the URL). */
function HomeUnderUrlState(): React.JSX.Element {
  return (
    <UrlStateProvider>
      <HomeScreen />
    </UrlStateProvider>
  );
}

describe("Home (§10.7)", () => {
  beforeEach(() => {
    // The team members' demo API stays pending: this test is about who is signed in.
    jest
      .spyOn(globalThis, "fetch")
      .mockImplementation((): Promise<Response> => new Promise<Response>((): void => undefined));
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("greets who is signed in by name for the time of day, above their email", async () => {
    const runtime = createTestRuntime();
    runtime.sessionStore.dispatch(
      sessionActions.signedIn({ fullName: "Ada Lovelace", email: "ada@example.com", capabilities: [] })
    );
    await renderInApp(runtime, { "(home)/index": HomeUnderUrlState }, "/");

    // Which part of the day depends on the clock: features/home/__tests__/greeting.test.ts pins each one.
    expect(screen.getByText(/^Good (morning|afternoon|evening|night), Ada Lovelace$/)).toBeOnTheScreen();
    expect(screen.getByText("ada@example.com")).toBeOnTheScreen();
    expect(screen.queryByText("Ada Lovelace")).toBeNull();
  });
});
