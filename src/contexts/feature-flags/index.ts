// ============================================
// contexts/feature-flags — the context's public surface
// ============================================
// Feature flags from sample data (UI only): the provider the app shell mounts and
// the hooks screens read flags with. Code outside this folder imports from here,
// never from a file inside it.

export {
  FEATURE_FLAG_DEFAULTS,
  FeatureFlagKeySchema,
  MOBILE_ANALYTICS_FEATURE,
  MOBILE_FEATURE_FLAGS,
  type FeatureFlagKey,
  type FeatureFlagValues,
} from "./flags";
export {
  FeatureFlagGate,
  FeatureFlagsProvider,
  useEnabledFeatureFlags,
  useFeatureFlag,
  type FeatureFlagGateProps,
  type FeatureFlagsProviderProps,
} from "./feature-flags-provider";
