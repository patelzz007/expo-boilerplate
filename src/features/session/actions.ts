import type { SessionUser, SignedOutReason } from "./state";

/** Everything that can happen to the session. */
export type SessionAction =
  | { readonly type: "[ Session ] Signed In"; readonly user: SessionUser }
  | { readonly type: "[ Session ] Signed Out"; readonly reason: SignedOutReason }
  | { readonly type: "[ Session ] Locked" }
  | { readonly type: "[ Session ] Unlocked" };

export const sessionActions = {
  signedIn: (user: SessionUser): SessionAction => ({ type: "[ Session ] Signed In", user }),
  signedOut: (reason: SignedOutReason): SessionAction => ({ type: "[ Session ] Signed Out", reason }),
  locked: (): SessionAction => ({ type: "[ Session ] Locked" }),
  unlocked: (): SessionAction => ({ type: "[ Session ] Unlocked" }),
};
