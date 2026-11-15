import { fireEvent, screen, waitFor, within } from "expo-router/testing-library";
import * as LocalAuthentication from "expo-local-authentication";

import { createTestRuntime, markerScreen, renderInApp } from "../../../../../test/app-harness";
import { memorySecureStore } from "../../../../../test/secure-store-memory";
import AppLockScreen, {
  APP_LOCK_FAILED_MESSAGE,
  APP_LOCK_UNAVAILABLE_MESSAGE,
} from "../../../../app/(app)/settings/app-lock";
import SettingsScreen from "../../../../app/(app)/settings/index";
import { preferencesActions } from "../../../../features/preferences/actions";
import { sessionActions } from "../../../../features/session/actions";
import type { ReadyAppRuntime } from "../../../../runtime/app-runtime";

jest.mock("expo-local-authentication", () => ({
  SecurityLevel: { NONE: 0, SECRET: 1, BIOMETRIC_WEAK: 2, BIOMETRIC_STRONG: 3 },
  getEnrolledLevelAsync: jest.fn(() => Promise.resolve(3)),
  supportedAuthenticationTypesAsync: jest.fn(() => Promise.resolve([2])),
  authenticateAsync: jest.fn(),
}));

const authenticate = jest.mocked(LocalAuthentication.authenticateAsync);

function signedInRuntime(): ReadyAppRuntime {
  const runtime = createTestRuntime();
  runtime.sessionStore.dispatch(
    sessionActions.signedIn({ fullName: "Ada Lovelace", email: "ada@example.com", capabilities: [] })
  );
  return runtime;
}

async function renderAppLock(runtime: ReadyAppRuntime = signedInRuntime()): Promise<ReadyAppRuntime> {
  await renderInApp(runtime, { "settings/app-lock": AppLockScreen }, "/settings/app-lock");
  return runtime;
}

describe("App lock settings (§11)", () => {
  it("turns on after one successful check, then offers the timeout", async () => {
    authenticate.mockResolvedValue({ success: true });
    const runtime = await renderAppLock();

    expect(screen.getByText("The app lock is off.")).toBeOnTheScreen();
    expect(screen.queryByRole("radio")).toBeNull();
    await fireEvent.press(screen.getByRole("button", { name: "Turn on app lock" }));

    expect(await screen.findByText("The app lock is on.")).toBeOnTheScreen();
    expect(within(screen.getByTestId("app-toast")).getByText("App lock turned on.")).toBeOnTheScreen();
    expect(authenticate).toHaveBeenCalledTimes(1);
    expect(memorySecureStore.peek("prefs.appLock.enrolledBiometrics")).toBe(JSON.stringify("3:2"));
    expect(screen.getByRole("radio", { name: "After 1 minute" })).toBeChecked();

    await fireEvent.press(screen.getByRole("radio", { name: "Immediately" }));
    expect(runtime.preferencesStore.getState().appLock).toEqual({ enabled: true, timeoutMs: 0 });
    expect(within(screen.getByTestId("app-toast")).getByText("The app will lock immediately.")).toBeOnTheScreen();
  });

  it("turns off after one successful check", async () => {
    authenticate.mockResolvedValue({ success: true });
    const runtime = signedInRuntime();
    runtime.preferencesStore.dispatch(preferencesActions.appLockTurnedOn());
    await renderAppLock(runtime);

    await fireEvent.press(screen.getByRole("button", { name: "Turn off app lock" }));

    expect(await screen.findByText("The app lock is off.")).toBeOnTheScreen();
    expect(runtime.preferencesStore.getState().appLock.enabled).toBe(false);
    expect(within(screen.getByTestId("app-toast")).getByText("App lock turned off.")).toBeOnTheScreen();
  });

  it("changes nothing when the check fails, and says why", async () => {
    authenticate.mockResolvedValue({ success: false, error: "authentication_failed" });
    await renderAppLock();

    await fireEvent.press(screen.getByRole("button", { name: "Turn on app lock" }));

    expect(within(await screen.findByTestId("app-toast")).getByText(APP_LOCK_FAILED_MESSAGE)).toBeOnTheScreen();
    expect(screen.getByTestId("app-toast")).toHaveProp("accessibilityRole", "alert");
    expect(screen.getByText("The app lock is off.")).toBeOnTheScreen();
  });

  it("says nothing when the prompt was dismissed", async () => {
    authenticate.mockResolvedValue({ success: false, error: "user_cancel" });
    await renderAppLock();

    await fireEvent.press(screen.getByRole("button", { name: "Turn on app lock" }));

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Turn on app lock" })).not.toBeBusy();
    });
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.queryByTestId("app-toast")).toBeNull();
  });

  it("explains a device without a passcode", async () => {
    jest
      .mocked(LocalAuthentication.getEnrolledLevelAsync)
      .mockResolvedValueOnce(LocalAuthentication.SecurityLevel.NONE);
    await renderAppLock();

    await fireEvent.press(screen.getByRole("button", { name: "Turn on app lock" }));

    expect(await screen.findByText(APP_LOCK_UNAVAILABLE_MESSAGE)).toBeOnTheScreen();
    expect(authenticate).not.toHaveBeenCalled();
  });

  it("reports a failing native call as a failed check", async () => {
    authenticate.mockRejectedValue(new Error("native"));
    await renderAppLock();

    await fireEvent.press(screen.getByRole("button", { name: "Turn on app lock" }));

    expect(await screen.findByText(APP_LOCK_FAILED_MESSAGE)).toBeOnTheScreen();
  });
});

describe("Settings → App lock row", () => {
  it("shows whether the lock is on and opens the App lock screen", async () => {
    const runtime = signedInRuntime();
    const app = await renderInApp(
      runtime,
      { "settings/index": SettingsScreen, "settings/app-lock": markerScreen("app-lock screen") },
      "/settings"
    );

    expect(within(screen.getByRole("button", { name: /App lock/ })).getByText("Off")).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole("button", { name: /App lock/ }));

    expect(await screen.findByText("app-lock screen")).toBeOnTheScreen();
    expect(app.pathname()).toBe("/settings/app-lock");
  });
});
