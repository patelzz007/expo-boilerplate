// ============================================
// flags.ts - the app's feature flags and their sample values
// ============================================
// Keys are declared in code, as in the starter kit (ADR 087 there): a screen
// names a flag it sits behind, and the provider says whether it is on. Here
// the values are sample data, not a server's answer.

import { z } from "zod";

/** Every flag the app reads. */
export const FeatureFlagKeySchema = z.enum(["mobile-analytics"]);
export type FeatureFlagKey = z.output<typeof FeatureFlagKeySchema>;

/** Whether each flag is on. */
export type FeatureFlagValues = Readonly<Record<FeatureFlagKey, boolean>>;

/** The sample values every screen sees: everything on, as a product starts. */
export const FEATURE_FLAG_DEFAULTS: FeatureFlagValues = { "mobile-analytics": true };

/** The Analytics tab (`src/app/(app)/analytics.tsx`): its tab, its drawer link and the screen carry this flag. */
export const MOBILE_ANALYTICS_FEATURE: FeatureFlagKey = "mobile-analytics";

/** Every flag, for the tab bar and the drawer. */
export const MOBILE_FEATURE_FLAGS: readonly FeatureFlagKey[] = FeatureFlagKeySchema.options;
