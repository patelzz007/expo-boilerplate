import { sessionActions } from "../actions";
import { sessionReducer } from "../reducer";
import { selectSessionRoute, selectSessionUser, selectSignedOutReason } from "../selectors";
import { INITIAL_SESSION_STATE, type SessionState } from "../state";

const USER = { fullName: "Ada Lovelace", email: "ada@example.com", capabilities: [] };
const SIGNED_IN: SessionState = { status: "signedIn", user: USER };
const LOCKED: SessionState = { status: "locked", user: USER };

describe("sessionReducer", () => {
  it("signs in from signed out, but not past the lock", () => {
    expect(sessionReducer(INITIAL_SESSION_STATE, sessionActions.signedIn(USER))).toEqual(SIGNED_IN);
    expect(
      sessionReducer(LOCKED, sessionActions.signedIn({ fullName: "Other", email: "o@example.com", capabilities: [] }))
    ).toBe(LOCKED);
  });

  it("locks only a signed-in session, and unlocks back into it", () => {
    expect(sessionReducer(SIGNED_IN, sessionActions.locked())).toEqual(LOCKED);
    expect(sessionReducer(INITIAL_SESSION_STATE, sessionActions.locked())).toBe(INITIAL_SESSION_STATE);
    expect(sessionReducer(LOCKED, sessionActions.unlocked())).toEqual(SIGNED_IN);
    expect(sessionReducer(SIGNED_IN, sessionActions.unlocked())).toBe(SIGNED_IN);
  });

  it("signs out from signed in or locked, with the reason", () => {
    expect(sessionReducer(SIGNED_IN, sessionActions.signedOut("signedOut"))).toEqual({
      status: "signedOut",
      reason: "signedOut",
    });
    expect(sessionReducer(LOCKED, sessionActions.signedOut("appLockReset"))).toEqual({
      status: "signedOut",
      reason: "appLockReset",
    });
    expect(sessionReducer(INITIAL_SESSION_STATE, sessionActions.signedOut("signedOut"))).toBe(INITIAL_SESSION_STATE);
  });
});

describe("session selectors", () => {
  it("routes each state to exactly one group", () => {
    expect(selectSessionRoute(INITIAL_SESSION_STATE)).toBe("auth");
    expect(selectSessionRoute(LOCKED)).toBe("lock");
    expect(selectSessionRoute(SIGNED_IN)).toBe("app");
  });

  it("shows nobody while locked, and the reason only while signed out", () => {
    expect(selectSessionUser(SIGNED_IN)).toEqual(USER);
    expect(selectSessionUser(LOCKED)).toBeNull();
    expect(selectSignedOutReason(INITIAL_SESSION_STATE)).toBe("none");
    expect(selectSignedOutReason(LOCKED)).toBeNull();
  });
});
