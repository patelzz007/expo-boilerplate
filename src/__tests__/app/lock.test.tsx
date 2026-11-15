import { fireEvent, screen, waitFor } from "expo-router/testing-library";
import * as LocalAuthentication from "expo-local-authentication";

import { createTestRuntime, markerScreen, renderInApp } from "../../../test/app-harness";
import LockScreen from "../../app/lock";
import { sessionActions } from "../../features/session/actions";
import type { ReadyAppRuntime } from "../../runtime/app-runtime";

jest.mock("expo-local-authentication", () => ({ authenticateAsync: jest.fn() }));

const authenticate = jest.mocked(LocalAuthentication.authenticateAsync);

const USER = { fullName: "Ada Lovelace", email: "ada@example.com", capabilities: [] };

describe("Lock screen (§10.12, §11)", () => {
  async function renderLock(): Promise<ReadyAppRuntime> {
    const runtime = createTestRuntime();
    runtime.sessionStore.dispatch(sessionActions.signedIn(USER));
    runtime.sessionStore.dispatch(sessionActions.locked());
    await renderInApp(runtime, { lock: LockScreen, home: markerScreen("home") }, "/lock");
    return runtime;
  }

  it("asks once on open and unlocks back into the same session", async () => {
    authenticate.mockResolvedValue({ success: true });
    const runtime = await renderLock();

    await waitFor(() => {
      expect(runtime.sessionStore.getState()).toEqual({ status: "signedIn", user: USER });
    });
    expect(authenticate).toHaveBeenCalledTimes(1);
    expect(authenticate).toHaveBeenCalledWith({ promptMessage: "Unlock to continue", disableDeviceFallback: false });
  });

  it("offers only Try again and Sign out after a failed check", async () => {
    authenticate
      .mockResolvedValueOnce({ success: false, error: "authentication_failed" })
      .mockResolvedValueOnce({ success: true });
    const runtime = await renderLock();

    expect(await screen.findByText("The check didn't pass. Try again, or sign out.")).toBeOnTheScreen();
    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Try again" })).toBeOnTheScreen();
    expect(screen.getByRole("button", { name: "Sign out" })).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole("button", { name: "Try again" }));
    await waitFor(() => {
      expect(runtime.sessionStore.getState().status).toBe("signedIn");
    });
  });

  it("shows no message when the prompt was dismissed", async () => {
    authenticate.mockResolvedValue({ success: false, error: "user_cancel" });
    await renderLock();

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Try again" })).toBeEnabled();
    });
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("explains a device that cannot check its owner", async () => {
    authenticate.mockResolvedValue({ success: false, error: "passcode_not_set" });
    await renderLock();
    expect(await screen.findByText(/This device can't check its owner right now/)).toBeOnTheScreen();
  });

  it("treats a failing check call as a failed check", async () => {
    authenticate.mockRejectedValue(new Error("native error"));
    await renderLock();
    expect(await screen.findByText("The check didn't pass. Try again, or sign out.")).toBeOnTheScreen();
  });

  it("signs out from the lock", async () => {
    authenticate.mockResolvedValue({ success: false, error: "user_cancel" });
    const runtime = await renderLock();

    await fireEvent.press(await screen.findByRole("button", { name: "Sign out" }));

    expect(runtime.sessionStore.getState()).toEqual({ status: "signedOut", reason: "signedOut" });
  });
});
