import { assertNever } from "@/shared";

import type { SessionAction } from "./actions";
import type { SessionState } from "./state";

/**
 * The root guard's transitions, pure. A transition the diagram does not have leaves the state
 * unchanged: only a signed-out app signs in, only a signed-in app locks, and only a locked app unlocks.
 */
export function sessionReducer(state: SessionState, action: SessionAction): SessionState {
  switch (action.type) {
    case "[ Session ] Signed In":
      return state.status === "locked" ? state : { status: "signedIn", user: action.user };
    case "[ Session ] Signed Out":
      return state.status === "signedOut" ? state : { status: "signedOut", reason: action.reason };
    case "[ Session ] Locked":
      return state.status === "signedIn" ? { status: "locked", user: state.user } : state;
    case "[ Session ] Unlocked":
      return state.status === "locked" ? { status: "signedIn", user: state.user } : state;
    default:
      return assertNever(action, "session action");
  }
}
