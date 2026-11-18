// ============================================
// feature-flags-provider.tsx - feature flags, from sample data (UI only)
// ============================================
// The same hooks and gate the starter kit's mobile app reads flags with
// (useFeatureFlag, useEnabledFeatureFlags, FeatureFlagGate), answered from a
// fixed set of sample flags made on the device: this app calls no API. A
// product wiring it to a server replaces the provider; the screens stay as they are.

import * as React from "react";

import { FEATURE_FLAG_DEFAULTS, type FeatureFlagKey, type FeatureFlagValues } from "./flags";

const FeatureFlagsContext = React.createContext<FeatureFlagValues | null>(null);
FeatureFlagsContext.displayName = "FeatureFlagsContext";

export interface FeatureFlagsProviderProps {
  /** Which flags are on; the sample defaults unless a test or preview passes its own. */
  readonly flags?: FeatureFlagValues;
  readonly children: React.ReactNode;
}

/** Mount once, at the root of the app (and of a screen rendered in a test). */
export function FeatureFlagsProvider({ flags = FEATURE_FLAG_DEFAULTS, children }: FeatureFlagsProviderProps): React.JSX.Element {
  return <FeatureFlagsContext.Provider value={flags}>{children}</FeatureFlagsContext.Provider>;
}

function useFlagValues(): FeatureFlagValues {
  const context = React.useContext(FeatureFlagsContext);
  if (context === null) {
    throw new Error("Feature flags are read inside FeatureFlagsProvider");
  }
  return context;
}

/** Whether a feature flag is on. */
export function useFeatureFlag(key: FeatureFlagKey): boolean {
  return useFlagValues()[key];
}

/** Which of `keys` are on: for the tab bar and the drawer, whose entries may each carry a flag. */
export function useEnabledFeatureFlags(keys: readonly FeatureFlagKey[]): readonly FeatureFlagKey[] {
  const flags = useFlagValues();
  return React.useMemo(() => keys.filter((key) => flags[key]), [flags, keys]);
}

export interface FeatureFlagGateProps {
  readonly flag: FeatureFlagKey;
  /** Shown while the flag is off (nothing by default). */
  readonly fallback?: React.ReactNode;
  readonly children: React.ReactNode;
}

/** Renders `children` only while `flag` is on. */
export function FeatureFlagGate({ flag, fallback = null, children }: FeatureFlagGateProps): React.JSX.Element {
  return <>{useFeatureFlag(flag) ? children : fallback}</>;
}
