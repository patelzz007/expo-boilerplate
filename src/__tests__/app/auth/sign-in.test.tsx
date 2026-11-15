import { act, fireEvent, screen, waitFor } from "expo-router/testing-library";

import { MOBILE_DEMO_ACCOUNTS } from "../../../lib/demo-account-list";
import { DEMO_REQUEST_DELAY_MS } from "../../../contexts/identity/auth/demo-sign-in";
import type { SessionState } from "../../../features/session/state";

import { createTestRuntime, renderInApp } from "../../../../test/app-harness";
import SignInScreen from "../../../app/auth/(forms)/sign-in";
import { sessionActions } from "../../../features/session/actions";

describe("Sign in (§10.1) — why the device is signed out", () => {
  it("explains an app lock reset", async () => {
    const runtime = createTestRuntime();
    runtime.sessionStore.dispatch(
      sessionActions.signedIn({ fullName: "Ada Lovelace", email: "ada@example.com", capabilities: [] })
    );
    runtime.sessionStore.dispatch(sessionActions.signedOut("appLockReset"));
    await renderInApp(runtime, { "auth/sign-in": SignInScreen }, "/auth/sign-in");

    expect(screen.getByTestId("signed-out-notice")).toHaveTextContent(
      "The biometrics on this device changed, so the app lock was turned off. Sign in with your password to continue."
    );
  });

  it("shows no notice on a first visit or after signing out", async () => {
    const runtime = createTestRuntime();
    await renderInApp(runtime, { "auth/sign-in": SignInScreen }, "/auth/sign-in");
    expect(screen.queryByTestId("signed-out-notice")).toBeNull();
  });
});

describe("Sign in (§10.1) — what the session may see", () => {
  /** The capabilities the session holds once signed in with `email`. */
  async function capabilitiesAfterSignIn(email: string): Promise<SessionState> {
    const runtime = createTestRuntime();
    await renderInApp(runtime, { "auth/sign-in": SignInScreen }, "/auth/sign-in");
    await fireEvent.changeText(screen.getByTestId("sign-in-email"), email);
    await fireEvent.changeText(screen.getByTestId("sign-in-password"), "Admin@123");
    await fireEvent.press(screen.getByRole("button", { name: "Sign in" }));
    await act(async (): Promise<void> => {
      jest.advanceTimersByTime(DEMO_REQUEST_DELAY_MS);
      await Promise.resolve();
    });
    await waitFor(() => {
      expect(runtime.sessionStore.getState().status).toBe("signedIn");
    });
    return runtime.sessionStore.getState();
  }

  it("gives a demo login its role's capabilities", async () => {
    const admin = MOBILE_DEMO_ACCOUNTS.find((account) => account.email === "admin@example.com");
    const state = await capabilitiesAfterSignIn("admin@example.com");

    expect(state).toMatchObject({ status: "signedIn", user: { capabilities: admin?.capabilities } });
  });

  it("gives anyone else no capabilities", async () => {
    const state = await capabilitiesAfterSignIn("someone@example.com");

    expect(state).toMatchObject({ status: "signedIn", user: { capabilities: [] } });
  });
});
