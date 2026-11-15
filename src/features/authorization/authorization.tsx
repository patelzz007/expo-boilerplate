// Showing and hiding by capability on the phone: the starter kit's `useAuthorization()` / `<Can>`, over
// the same checker (@/shared `createAuthorizationChecker`). This app has no API: the session's
// capabilities are its demo role's (lib/demo-account-list.ts), standing in for `GET /auth/permissions`.
// Signed out, every check is denied (fail closed). Purely UX: an API would check every request again.

import * as React from "react";

import {
  createAuthorizationChecker,
  meetsRequirement,
  type AuthorizationChecker,
  type CanRequirement,
  type CapabilitySlug,
} from "@/shared";

import { useSessionUser } from "../session/facade";

interface SessionAuthorization {
  /** The capabilities held (the drawer filters its menu by them). */
  readonly capabilities: readonly CapabilitySlug[];
  readonly checker: AuthorizationChecker;
}

const NO_CAPABILITIES: readonly CapabilitySlug[] = [];

const DENY_ALL: SessionAuthorization = {
  capabilities: NO_CAPABILITIES,
  checker: createAuthorizationChecker(NO_CAPABILITIES),
};

const AuthorizationContext = React.createContext<SessionAuthorization>(DENY_ALL);

export interface CapabilitiesProviderProps {
  readonly capabilities: readonly CapabilitySlug[];
  readonly children: React.ReactNode;
}

/** Provides a capability set to `useAuthorization()`, `useCapabilities()` and `<Can>` below it. */
export function CapabilitiesProvider({ capabilities, children }: CapabilitiesProviderProps): React.JSX.Element {
  const value = React.useMemo(
    (): SessionAuthorization => ({ capabilities, checker: createAuthorizationChecker(capabilities) }),
    [capabilities]
  );
  return <AuthorizationContext.Provider value={value}>{children}</AuthorizationContext.Provider>;
}

export interface SessionCapabilitiesProviderProps {
  readonly children: React.ReactNode;
}

/** The signed-in session's capabilities (its demo role's), none while signed out or locked. */
export function SessionCapabilitiesProvider({ children }: SessionCapabilitiesProviderProps): React.JSX.Element {
  const user = useSessionUser();
  return <CapabilitiesProvider capabilities={user?.capabilities ?? NO_CAPABILITIES}>{children}</CapabilitiesProvider>;
}

/** Local, synchronous checks (never calls the API); deny-all outside a provider. */
export function useAuthorization(): AuthorizationChecker {
  return React.useContext(AuthorizationContext).checker;
}

/** The capabilities held, for filtering a whole menu at once. */
export function useCapabilities(): readonly CapabilitySlug[] {
  return React.useContext(AuthorizationContext).capabilities;
}

export interface CanProps extends CanRequirement {
  /** Shown when the requirement is not met (nothing by default). */
  readonly fallback?: React.ReactNode;
  readonly children: React.ReactNode;
}

/** Renders `children` only when the session meets the requirement: `<Can permission={PERMISSION.SERVER_METRIC.LIST}>`. */
export function Can({ fallback = null, children, ...requirement }: CanProps): React.ReactNode {
  const checker = useAuthorization();
  return meetsRequirement(checker, requirement) ? children : fallback;
}
