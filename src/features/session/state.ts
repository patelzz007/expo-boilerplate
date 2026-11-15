import { z } from "zod";

import type { CapabilitySlug } from "@/shared";

/** Who is signed in: the demo session holds only what the screens show (no tokens, no API). */
export interface SessionUser {
  readonly fullName: string;
  readonly email: string;
  /**
   * What this person may see (`<Can>`, the drawer's gated entries): the demo stand-in for the starter
   * kit's `GET /auth/permissions`. A demo login carries its role's list; anyone else holds none.
   */
  readonly capabilities: readonly CapabilitySlug[];
}

/**
 * Why the device is signed out — the sign-in screen can explain it:
 * - `none`: never signed in on this run (the session is in memory only);
 * - `signedOut`: the user signed out;
 * - `appLockReset`: the device's biometrics changed while the app lock was on — §11.2.
 */
export const SignedOutReasonSchema = z.enum(["none", "signedOut", "appLockReset"]);

export type SignedOutReason = z.output<typeof SignedOutReasonSchema>;

/**
 * The session state machine of the root guard: signed out, signed in, or signed in behind the app
 * lock (§11). A locked session keeps who is signed in, so unlocking returns to the same session — the
 * demo has no token to read back, unlike the starter kit's lock.
 */
export type SessionState =
  | { readonly status: "signedOut"; readonly reason: SignedOutReason }
  | { readonly status: "locked"; readonly user: SessionUser }
  | { readonly status: "signedIn"; readonly user: SessionUser };

/** A session that may see nothing gated: someone who is not a demo login (a new sign-up, a typed email). */
export const NO_CAPABILITIES: readonly CapabilitySlug[] = [];

export const INITIAL_SESSION_STATE: SessionState = { status: "signedOut", reason: "none" };
