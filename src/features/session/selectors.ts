import type { SessionState, SessionUser, SignedOutReason } from "./state";

/** The route groups the session allows (before onboarding is considered); `lock` is the app lock (§11). */
export type SessionRoute = "auth" | "lock" | "app";

export function selectSessionRoute(state: SessionState): SessionRoute {
  switch (state.status) {
    case "signedIn":
      return "app";
    case "locked":
      return "lock";
    case "signedOut":
      return "auth";
  }
}

/** Who is signed in — `null` while signed out or locked (a locked app shows nobody's data). */
export function selectSessionUser(state: SessionState): SessionUser | null {
  return state.status === "signedIn" ? state.user : null;
}

/** Why the device is signed out, for the sign-in screen's notice; `null` while signed in. */
export function selectSignedOutReason(state: SessionState): SignedOutReason | null {
  return state.status === "signedOut" ? state.reason : null;
}
